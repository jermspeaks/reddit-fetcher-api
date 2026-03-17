---
name: fetch-posts
description: Fetch a markdown-formatted list of your own Reddit upvoted posts using snoowrap and env-injected credentials from process.env. Use when the user asks for a weekly or all-time summary of their upvoted Reddit posts, a markdown list of links from their Reddit upvotes, or a digest of recent favorites.
metadata:
  author: jeremywong
  version: "1.0.0"
---

## When to use this skill

Activate this skill when the user:

- Explicitly asks for **their Reddit upvoted posts** or **favorites**
- Wants a **weekly recap** or **all-time list** of links they have upvoted
- Wants a **markdown list of Reddit links** sourced from their own account activity

Examples of triggering requests:

- "Create a markdown list of my Reddit upvoted posts from the last week."
- "Give me an all-time list of my favorite Reddit posts."
- "Generate a digest of my recently upvoted Reddit links."

Do **not** use this skill for generic Reddit browsing or scraping arbitrary subreddits that are not tied to the authenticated user.

## Environment and prerequisites

- This skill runs inside the `reddit-fetcher` project using **Node.js**.
- It expects Reddit API credentials to already be injected into `process.env`:
  - `REDDIT_USER_AGENT`
  - `REDDIT_CLIENT_ID`
  - `REDDIT_CLIENT_SECRET`
  - `REDDIT_USERNAME`
  - `REDDIT_PASSWORD`

The skill **does not** load a `.env` file. If authentication fails or the environment variables are missing or invalid, the script will print a clear error message to **stderr**. Surface that error to the user and suggest they fix their environment configuration (for example, how their host injects these variables).

## How to execute

Run the bundled script from the project root. Choose the timeframe based on the user request:

- **Last 7 days of upvoted posts (default)** – use when the user mentions "recent", "this week", or does not specify a timeframe:

```bash
node skills/fetch-posts/index.js
```

- **All-time upvoted posts** – use only when the user explicitly asks for "all time", "everything", or a full history:

```bash
node skills/fetch-posts/index.js --all-time
```

Behavior:

- The script writes **progress and errors** to **stderr**.
- The script writes the **final markdown list** to **stdout**.

When responding to the user, use the markdown emitted on **stdout** directly, preserving its formatting. Do not re-link or restructure it unless the user asks for a different format.

## Output format

Each upvoted post is emitted on its own line in markdown:

```text
YYYY-MM-DD - r/subreddit - [Post title](https://www.reddit.com/...)
```

For example:

```text
2026-03-10 - r/javascript - [Great writeup on async patterns](https://www.reddit.com/r/javascript/comments/abc123/great_writeup_on_async_patterns/)
```

You can:

- Return this list as-is to the user
- Optionally group, sort, or summarize **after** capturing the raw output, if the user requests additional processing

## Gotchas and edge cases

- **Credentials / auth failures**:
  - The script prints messages like "An error occurred" and guidance to check `.env` on **stderr**.
  - In this case, report the failure to the user and recommend verifying their Reddit credentials and API configuration.

- **Long-running all-time fetches**:
  - For accounts with many upvotes, `--all-time` can take noticeable time because it paginates through all upvoted content.
  - Before running an all-time fetch, tell the user it may take a while and confirm they actually want the full history.

- **No matching posts**:
  - If there are no upvoted posts in the selected timeframe, the script prints a message to **stderr** and emits no markdown lines to **stdout**.
  - Explain to the user that nothing matched their timeframe and, if appropriate, offer to try a wider range (for example, switch from last 7 days to all-time if they agree).

## Internal API (for advanced use)

The bundled script also exports a Node.js function for direct programmatic use:

- File: `skills/fetch-posts/index.js`
- Exported function:
  - `runFetchPosts({ allTime?: boolean }): Promise<{ total: number, matched: number }>`

Notes:

- `runFetchPosts` **still writes** markdown lines to `stdout` and logs to `stderr`, just like the CLI.
- For most workflows, prefer the **CLI commands** documented above; use the function export only if the surrounding tooling is designed to call Node functions directly.

## Build and maintenance (informational)

- The runtime file `skills/fetch-posts/index.js` is a **bundled artifact** produced from the source entry `src/fetch-posts-entry.js` using esbuild:
  - `npm run build:fetch-posts-skill`
- When changing behavior, edit `src/fetch-posts-entry.js` and re-run the build command instead of editing the bundled file directly.

## Future improvements (informational)

This section is informational only; do not implement these behaviors unless the repository actually adds them:

- Support additional timeframes (e.g., last 30 days, custom date ranges)
- Allow filtering by subreddit or minimum score threshold
- Emit structured JSON alongside markdown for richer downstream processing

