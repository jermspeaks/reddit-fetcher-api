// --- Reddit Upvoted Post Fetcher (v2) ---
// Features: dotenv for security, markdown output, and all-time/weekly option.

// Load environment variables from the .env file
require('dotenv').config(); 
const snoowrap = require('snoowrap');

// --- Helper Function to Format Date ---
// Takes a Unix timestamp (in seconds) and returns "YYYY-MM-DD"
function formatDate(timestamp) {
  // Convert timestamp to milliseconds for the Date object
  const date = new Date(timestamp * 1000);
  const year = date.getFullYear();
  // Add 1 to month because it's 0-indexed, and pad with '0' if needed
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

async function main() {
  // --- Check for Command-Line Arguments ---
  // process.argv contains command line arguments. We check if '--all-time' is present.
  const fetchAllTime = process.argv.includes('--all-time');
  
  console.error(`🚀 Initializing... Fetching posts for timeframe: ${fetchAllTime ? 'All Time' : 'Last 7 Days'}`);

  try {
    // --- Initialize snoowrap with credentials from .env file ---
    const r = new snoowrap({
      userAgent: process.env.REDDIT_USER_AGENT,
      clientId: process.env.REDDIT_CLIENT_ID,
      clientSecret: process.env.REDDIT_CLIENT_SECRET,
      username: process.env.REDDIT_USERNAME,
      password: process.env.REDDIT_PASSWORD,
    });
    
    // Disable ratelimit warnings for a cleaner console during long fetches
    // r.config({ ratelimit_remaining: Infinity });

    // --- Fetch Content ---
    console.error("🔒 Authenticating and fetching all upvoted content... (This might take a while for all-time fetches)");
    const me = await r.getMe();
    // { limit: Infinity } tells snoowrap to handle pagination and get everything
    const allUpvotedContent = await me.getUpvotedContent({ limit: Infinity });
    console.error(`✅ Fetched a total of ${allUpvotedContent.length} items. Now filtering and formatting...`);
    
    let filteredPosts;

    if (fetchAllTime) {
      filteredPosts = allUpvotedContent;
    } else {
      // Calculate the timestamp for 7 days ago
      const oneWeekAgoTimestamp = (Date.now() / 1000) - (7 * 24 * 60 * 60);
      filteredPosts = allUpvotedContent.filter(post => {
        return post.created_utc >= oneWeekAgoTimestamp;
      });
    }

    console.error("--------------------------------------------------"); // Status message to stderr
    
    // --- Print Formatted Output ---
    // The actual markdown output goes to standard output (stdout)
    if (filteredPosts.length > 0) {
      filteredPosts.forEach(post => {
        const formattedDate = formatDate(post.created_utc);
        const fullPermalink = `https://www.reddit.com${post.permalink}`;
        // This is the clean, final output
        console.log(
          `${formattedDate} - ${post.subreddit_name_prefixed} - [${post.title}](${fullPermalink})`
        );
      });
    } else {
      console.error("No matching upvoted posts found for the selected timeframe.");
    }
    
    console.error(`\n✨ Done! Processed ${filteredPosts.length} posts.`);

  } catch (error) {
    console.error("\n❌ An error occurred:", error.message);
    console.error("Please check your credentials in the .env file and ensure they are correct.");
  }
}

main();