// Repaints the README pictures. See art/README.md.
//   node art/build.cjs                     every picture, both palettes
//   node art/build.cjs cosmic              only this palette
//   node art/build.cjs cosmic hero,argus   only these pictures
const fs=require('fs'),os=require('os'),path=require('path'),url=require('url'),{execFileSync}=require('child_process');
let P;try{P=require('puppeteer-core')}catch{P=require('puppeteer')}
const here=__dirname,out=path.join(here,'..','assets','sun-eater'),ALL=['cosmic','pastel'];
const themes=(process.argv[2]||ALL.join()).split(','),only=process.argv[3]&&process.argv[3].split(',');
const browser=process.env.BROWSER_PATH||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(fs.existsSync);
// Each picture is its own job, a few at a time.
(async()=>{const drawn=fs.mkdtempSync(path.join(os.tmpdir(),'sun-eater-')),b=await P.launch({executablePath:browser,headless:'new',args:['--allow-file-access-from-files','--disable-gpu']}),page=url.pathToFileURL(path.join(here,'index.html')).href+'?quiet';let failed=false,jobs;
 await Promise.all([...Array(Math.min(4,os.cpus().length))].map(async()=>{const p=await b.newPage();p.on('pageerror',e=>{console.error(e.message);failed=true});await p.goto(page);await p.waitForFunction(()=>window.done);
  jobs??=(only||await p.evaluate(()=>Object.keys(SCENES))).flatMap(n=>themes.map(t=>[n,t]));for(const t of themes)fs.mkdirSync(path.join(drawn,t),{recursive:true});
  while(jobs.length){const[n,t]=jobs.shift();fs.writeFileSync(path.join(drawn,t,n+'.png'),Buffer.from(await p.evaluate((n,t)=>picture(n,t),n,t),'base64'))}}));
 await b.close();if(!failed)execFileSync(process.env.PYTHON||'python',[path.join(here,'shrink.py'),drawn,out],{stdio:'inherit'});
 fs.rmSync(drawn,{recursive:true});process.exitCode=failed?1:0})().catch(e=>{console.error(e);process.exit(1)});
