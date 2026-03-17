// --- Reddit Upvoted Post Fetcher (Agent Skill source entry) ---
// Uses env-injected Reddit credentials from process.env and is intended
// to be bundled into a single-file script under skills/fetch-posts/index.js.

const snoowrap = require('snoowrap');

function formatDate(timestamp) {
  const date = new Date(timestamp * 1000);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

async function runFetchPosts({ allTime = false } = {}) {
  console.error(
    `🚀 Initializing... Fetching posts for timeframe: ${allTime ? 'All Time' : 'Last 7 Days'}`
  );

  try {
    const r = new snoowrap({
      userAgent: process.env.REDDIT_USER_AGENT,
      clientId: process.env.REDDIT_CLIENT_ID,
      clientSecret: process.env.REDDIT_CLIENT_SECRET,
      username: process.env.REDDIT_USERNAME,
      password: process.env.REDDIT_PASSWORD,
    });

    console.error(
      '🔒 Authenticating and fetching all upvoted content... (This might take a while for all-time fetches)'
    );
    const me = await r.getMe();
    const allUpvotedContent = await me.getUpvotedContent({ limit: Infinity });
    console.error(
      `✅ Fetched a total of ${allUpvotedContent.length} items. Now filtering and formatting...`
    );

    let filteredPosts;

    if (allTime) {
      filteredPosts = allUpvotedContent;
    } else {
      const oneWeekAgoTimestamp = Date.now() / 1000 - 7 * 24 * 60 * 60;
      filteredPosts = allUpvotedContent.filter(
        (post) => post.created_utc >= oneWeekAgoTimestamp
      );
    }

    console.error('--------------------------------------------------');

    if (filteredPosts.length > 0) {
      filteredPosts.forEach((post) => {
        const formattedDate = formatDate(post.created_utc);
        const fullPermalink = `https://www.reddit.com${post.permalink}`;
        console.log(
          `${formattedDate} - ${post.subreddit_name_prefixed} - [${post.title}](${fullPermalink})`
        );
      });
    } else {
      console.error('No matching upvoted posts found for the selected timeframe.');
    }

    console.error(`\n✨ Done! Processed ${filteredPosts.length} posts.`);

    return { total: allUpvotedContent.length, matched: filteredPosts.length };
  } catch (error) {
    console.error('\n❌ An error occurred:', error.message);
    console.error(
      'Please check your Reddit API credentials in the environment and ensure they are correct.'
    );
    throw error;
  }
}

if (require.main === module) {
  const allTime = process.argv.includes('--all-time');
  runFetchPosts({ allTime }).catch(() => {
    process.exitCode = 1;
  });
}

module.exports = {
  runFetchPosts,
};

