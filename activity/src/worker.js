// Serves two pictures for the profile README:
//   /views.svg?theme=dark|light           counts one view, then draws the last 365 days
//   /contributions.svg?theme=dark|light   draws twelve months of GitHub contributions
// Needs: a D1 database bound as DB, a LOGIN variable, and a GITHUB_TOKEN secret.
import {heatmap,velocity,resting} from './render.js';

const PER_MINUTE=60; // never count faster than this, whoever is asking
const DAY=864e5,today=()=>new Date().toISOString().slice(0,10);
const theme=url=>url.searchParams.get('theme')=='light'?'light':'dark';
const svg=(body,cache)=>new Response(body,{headers:{'Content-Type':'image/svg+xml; charset=utf-8','Cache-Control':cache,'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'",'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
const FRESH='no-cache, no-store, must-revalidate, max-age=0',SHORT='public, max-age=300',HALF_HOUR='public, max-age=1800';

// README pictures always arrive through GitHub's image proxy, which hides the reader completely. Anything that comes
// another way (search engines, scripts, someone opening the picture itself) still gets the picture but isn't counted.
const fromReadme=req=>req.method=='GET'&&/^github-camo\b/i.test(req.headers.get('user-agent')||'');

async function count(db,now=new Date()){const minute=now.toISOString().slice(0,16);
 const{n}=await db.prepare('INSERT INTO pace VALUES (?1,1) ON CONFLICT(minute) DO UPDATE SET n=n+1 RETURNING n').bind(minute).first();
 if(n>PER_MINUTE)return false;
 // one statement, so two views at the same moment are both kept
 await db.prepare('INSERT INTO views VALUES (?1,1) ON CONFLICT(day) DO UPDATE SET n=n+1').bind(minute.slice(0,10)).run();return true}

async function drawViews(db,look){const day=today(),from=new Date(Date.parse(day)-364*DAY).toISOString().slice(0,10);
 const[days,all,since]=await db.batch([db.prepare('SELECT day,n FROM views WHERE day>=?1').bind(from),db.prepare('SELECT COALESCE(SUM(n),0) AS n FROM views'),db.prepare("SELECT value FROM facts WHERE name='since'")]);
 return heatmap({days:Object.fromEntries(days.results.map(r=>[r.day,r.n])),since:since.results[0]?.value||day,today:day,total:all.results[0].n,theme:look})}

const QUERY=`query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){
 totalCommitContributions restrictedContributionsCount contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}rateLimit{remaining resetAt}}`;

// Asks GitHub once and keeps the answer only if it is complete. Otherwise the last good answer stays.
export async function refresh(env,ask=fetch,now=new Date()){
 const from=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-11,1));
 const res=await ask('https://api.github.com/graphql',{method:'POST',headers:{Authorization:`Bearer ${env.GITHUB_TOKEN}`,'Content-Type':'application/json','User-Agent':'profile-activity'},body:JSON.stringify({query:QUERY,variables:{login:env.LOGIN,from:from.toISOString(),to:now.toISOString()}})});
 if(!res.ok)throw new Error(`GitHub answered ${res.status}`);
 const c=(await res.json())?.data?.user?.contributionsCollection;if(!c)throw new Error('GitHub sent no contribution data');
 const first=from.toISOString().slice(0,10),last=now.toISOString().slice(0,10),days={};let total=0;
 for(const w of c.contributionCalendar.weeks)for(const d of w.contributionDays)if(d.date>=first&&d.date<=last){total+=d.contributionCount;if(d.contributionCount)days[d.date]=d.contributionCount}
 if(total!==c.contributionCalendar.totalContributions)throw new Error('GitHub’s days do not add up to its total');
 const commits=c.totalCommitContributions,hidden=c.restrictedContributionsCount,value=JSON.stringify({days,updated:last,parts:{commits,hidden,other:Math.max(0,total-commits-hidden)}});
 await env.DB.prepare("INSERT INTO facts VALUES ('contributions',?1) ON CONFLICT(name) DO UPDATE SET value=?1").bind(value).run()}

export default{
 async fetch(req,env){const url=new URL(req.url),look=theme(url);
  if(req.method!='GET'&&req.method!='HEAD')return new Response('Not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
  if(url.pathname=='/views.svg'){const counted=fromReadme(req);
   try{if(counted)await count(env.DB);return svg(await drawViews(env.DB,look),counted?FRESH:SHORT)}
   catch(e){console.error('views:',e.message);return svg(resting(look,'views','The counter is resting. It will be back.'),FRESH)}}
  if(url.pathname=='/contributions.svg'){
   try{const row=await env.DB.prepare("SELECT value FROM facts WHERE name='contributions'").first();
    if(!row)return svg(resting(look,'contributions','Waiting for the first answer from GitHub.'),FRESH);
    const d=JSON.parse(row.value);return svg(velocity({...d,today:d.updated,theme:look}),HALF_HOUR)}
   catch(e){console.error('contributions:',e.message);return svg(resting(look,'contributions','This picture is resting. It will be back.'),FRESH)}}
  return new Response('Not found',{status:404})},
 async scheduled(event,env){
  await env.DB.prepare('DELETE FROM pace WHERE minute<?1').bind(new Date(Date.now()-36e5).toISOString().slice(0,16)).run();
  // leaves a note of how the last try went, for whoever looks after this: npx wrangler d1 execute … "SELECT * FROM facts"
  let note='ok';try{await refresh(env)}catch(e){note=e.message.slice(0,200);console.error('GitHub refresh:',note)}
  await env.DB.prepare("INSERT INTO facts VALUES ('last_refresh',?1) ON CONFLICT(name) DO UPDATE SET value=?1").bind(`${new Date().toISOString()} ${note}`).run()}};
