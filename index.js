import axios from 'axios';

const values = process.argv.slice(2);

function getArgsValue(flag, defaultValue){
  const idx = values.indexOf(flag);
  return idx == -1 ? defaultValue : values[idx+1];
}

const dur = getArgsValue('--duration','weeks');
const limit = parseInt(getArgsValue('--limit', "10"));

const validDuration = ['days', 'weeks', 'months', 'years'];
if(!validDuration.includes(dur)){
  console.error('Invalid duration. Valid options are: days, weeks, months, years');
  process.exit(1);
}

function getDateByDuration(duration) {
  const date = new Date();

  switch (duration) {
    case "day":
    case "days":
      date.setDate(date.getDate() - 1);
      break;
    case "week":
    case "weeks":
      date.setDate(date.getDate() - 7);
      break;
    case "month":
    case "months":
      date.setMonth(date.getMonth() - 1);
      break;
    case "year":
    case "years":
      date.setFullYear(date.getFullYear() - 1);
      break;
    default:
      console.error("Invalid duration. Use day | week | month | year");
      process.exit(1);
  }

  return date.toISOString().split("T")[0];
}

const sinceDate = getDateByDuration(dur);


async function fetchTrending(){
  const url = `https://api.github.com/search/repositories`;

  try{
    const response = await axios.get(url,{
      params:{
        q:`created:>${sinceDate}`,
        sort:'stars',
        order:'desc',
        per_page:limit
      },
      headers: {
        "Accept": "application/vnd.github+json",
        "User-Agent": "github-trending-cli"
      }
    });
      const data = response.data;

console.log(`\nTop ${limit} trending repositories (last ${dur}):\n`);

data.items.forEach((repo, index) => {
  console.log(
    `${index + 1}. ${repo.full_name}
   ⭐ Stars: ${repo.stargazers_count}
   📝 ${repo.description || "No description"}
   🔗 ${repo.html_url}\n`
  );
});


  }catch(e){
    console.error('Error fetching data from GitHub API:', e.message);
    process.exit(1);
  }
}

fetchTrending();



