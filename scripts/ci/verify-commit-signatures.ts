#!/usr/bin/env tsx
/**
 * Verify that every commit introduced by a PR (or push range) is
 * cryptographically verified according to GitHub's commit verification.
 *
 * Uses the GitHub REST API (`gh api` when available, otherwise `fetch`) and
 * checks `commit.verification.verified === true` with an acceptable reason.
 * Fails on unsigned, unknown, invalid, missing, indeterminate, or otherwise
 * unverified commits. A "skipped" state is never treated as PASS.
 *
 * Environment (as provided by GitHub Actions):
 *   GITHUB_REPOSITORY   owner/repo
 *   GITHUB_EVENT_NAME   "pull_request" | "push" | ...
 *   PR_NUMBER           pull request number (for PR events)
 *   GITHUB_SHA          head sha (for push events)
 *   GITHUB_TOKEN        token used for API auth
 *   GITHUB_BASE_REF / GITHUB_HEAD_REF   branch names (informational)
 */
import { execFileSync } from "node:child_process";

interface Verification {
  verified: boolean;
  reason: string;
}

interface CommitEntry {
  sha: string;
  verification: Verification;
  author?: string;
}

const ACCEPTABLE_REASONS = new Set(["valid"]);

const FAIL_REASONS = new Set([
  "unsigned",
  "unknown_key",
  "unknown_signature_type",
  "unverified_email",
  "bad_email",
  "no_user",
  "invalid",
  "malformed_signature",
  "not_signing_key",
  "expired_key",
  "gpgverify_error",
  "gpgverify_unavailable",
  "bad_cert",
  "ocsp_pending",
  "ocsp_error",
  "ocsp_revoked",
]);

function getRepo(): { owner: string; repo: string } {
  const full = process.env.GITHUB_REPOSITORY;
  if (!full || !full.includes("/")) {
    throw new Error("GITHUB_REPOSITORY must be set to owner/repo");
  }
  const [owner, repo] = full.split("/");
  return { owner, repo };
}

function hasGh(): boolean {
  try {
    execFileSync("gh", ["--version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

async function githubApi<T>(apiPath: string): Promise<T> {
  if (hasGh()) {
    const out = execFileSync("gh", ["api", apiPath, "--paginate", "-H", "Accept: application/vnd.github+json"], {
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    });
    return parsePossiblyConcatenatedJson<T>(out);
  }
  const token = process.env.GITHUB_TOKEN;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "disputelens-signature-verifier",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`https://api.github.com${apiPath}`, { headers });
  if (!res.ok) {
    throw new Error(`GitHub API ${apiPath} failed: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as T;
}

/**
 * `gh api --paginate` concatenates JSON arrays across pages. Normalize both a
 * single JSON value and concatenated arrays into one array (or object).
 */
function parsePossiblyConcatenatedJson<T>(text: string): T {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    // Attempt to merge concatenated arrays: "][" -> ","
    const merged = trimmed.replace(/\]\s*\[/g, ",");
    return JSON.parse(merged) as T;
  }
}

function toEntry(raw: any): CommitEntry {
  return {
    sha: raw.sha,
    verification: {
      verified: Boolean(raw.commit?.verification?.verified),
      reason: String(raw.commit?.verification?.reason ?? "missing"),
    },
    author: raw.commit?.author?.email ?? raw.author?.login,
  };
}

async function getPrCommits(owner: string, repo: string, pr: number): Promise<CommitEntry[]> {
  const raw = await githubApi<any[]>(`/repos/${owner}/${repo}/pulls/${pr}/commits?per_page=100`);
  return raw.map(toEntry);
}

async function getSingleCommit(owner: string, repo: string, sha: string): Promise<CommitEntry> {
  const raw = await githubApi<any>(`/repos/${owner}/${repo}/commits/${sha}`);
  return toEntry(raw);
}

async function getCompareCommits(
  owner: string,
  repo: string,
  base: string,
  head: string,
): Promise<CommitEntry[]> {
  const raw = await githubApi<any>(`/repos/${owner}/${repo}/compare/${base}...${head}`);
  const commits = Array.isArray(raw.commits) ? raw.commits : [];
  return commits.map(toEntry);
}

async function resolveCommits(owner: string, repo: string): Promise<CommitEntry[]> {
  const eventName = process.env.GITHUB_EVENT_NAME ?? "";
  const prNumber = process.env.PR_NUMBER;

  if (eventName === "pull_request" || eventName === "pull_request_target") {
    if (!prNumber) throw new Error("PR_NUMBER is required for pull_request events");
    return getPrCommits(owner, repo, Number(prNumber));
  }

  if (eventName === "push") {
    const before = process.env.GITHUB_EVENT_BEFORE;
    const head = process.env.GITHUB_SHA;
    if (!head) throw new Error("GITHUB_SHA is required for push events");
    const zero = "0000000000000000000000000000000000000000";
    if (before && before !== zero) {
      try {
        return await getCompareCommits(owner, repo, before, head);
      } catch {
        // Fall through to single-commit verification.
      }
    }
    return [await getSingleCommit(owner, repo, head)];
  }

  // Fallback: verify head sha if we can determine one.
  const head = process.env.GITHUB_SHA;
  if (head) return [await getSingleCommit(owner, repo, head)];
  if (prNumber) return getPrCommits(owner, repo, Number(prNumber));
  throw new Error("Unable to determine commit range: set PR_NUMBER or GITHUB_SHA");
}

function classify(entry: CommitEntry): { ok: boolean; message: string } {
  const { verified, reason } = entry.verification;
  const shortSha = entry.sha.slice(0, 10);
  if (verified && ACCEPTABLE_REASONS.has(reason)) {
    return { ok: true, message: `${shortSha} verified (${reason})` };
  }
  if (FAIL_REASONS.has(reason)) {
    return { ok: false, message: `${shortSha} FAILED: verified=${verified} reason=${reason}` };
  }
  // Any other reason (including "skipped", unknown reasons) is a failure.
  return {
    ok: false,
    message: `${shortSha} FAILED: verified=${verified} reason=${reason} (not an accepted verified state)`,
  };
}

async function main(): Promise<void> {
  const { owner, repo } = getRepo();
  const commits = await resolveCommits(owner, repo);

  if (commits.length === 0) {
    console.error("FAIL: no commits found to verify");
    process.exit(1);
  }

  let failures = 0;
  for (const entry of commits) {
    const result = classify(entry);
    if (result.ok) {
      console.log(`PASS: ${result.message}`);
    } else {
      failures++;
      console.error(`FAIL: ${result.message}`);
    }
  }

  if (failures > 0) {
    console.error(`\nFAIL: ${failures} of ${commits.length} commit(s) are not verified.`);
    process.exit(1);
  }
  console.log(`\nPASS: all ${commits.length} commit(s) are cryptographically verified.`);
}

main().catch((err) => {
  console.error(`FAIL: ${(err as Error).message}`);
  process.exit(1);
});
