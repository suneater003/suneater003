// Draws the two activity pictures as SVG text. No network, no storage: data in, picture out.
//
// Each picture has a fixed height and a fluid width. Under 620 px it switches to a second layout, so labels stay
// readable on a phone instead of shrinking with the picture.
import {TITLES,DIGITS} from './lettering.js';

export const THEMES={
 // Cosmic Fusion, for GitHub's dark mode
 dark:{sky:'#0B1038',streak:'#3B34C4',streakA:.62,ink:'#FBEFD9',soft:'#B9B4DC',line:'#FBEFD9',lineA:.10,star:'#FFD98A',
  empty:'#1A2054',levels:['#403DBB','#5F45E2','#8858FF','#BC80FF','#FFB936'],ring:'#FFD98A',glow:.55,before:'#5A5F9C',
  low:'#7B57FF',mid:'#B26BFF',high:'#FFB936',area:.34},
 // Soft Pastel, for GitHub's light mode
 light:{sky:'#F7F2FC',streak:'#D3BDF8',streakA:.75,ink:'#33245E',soft:'#6A5A93',line:'#33245E',lineA:.12,star:'#E0A03A',
  empty:'#E8DFF5',levels:['#B49CE8','#987ADD','#7750CC','#542F9C','#F2A01F'],ring:'#A85F00',glow:.30,before:'#A79BC6',
  low:'#7B57DE',mid:'#A45BD8',high:'#E8920C',area:.26}};

const DAY=864e5,MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const at=iso=>Date.parse(iso+'T00:00:00Z'),iso=ms=>new Date(ms).toISOString().slice(0,10);
const num=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,','),r1=n=>Math.round(n*10)/10;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const long=d=>{const t=new Date(at(d));return`${t.getUTCDate()} ${MONTHS[t.getUTCMonth()]} ${t.getUTCFullYear()}`};
const FONT=`-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif`;

// ---- shared pieces ----
// a fixed seed, so the brushwork is the same every time
function dice(seed){let a=seed;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
const title=(name,x,y,size,c)=>`<path transform="translate(${x} ${y}) scale(${size/100})" fill="${c}" d="${TITLES[name].d}"/>`;
const figureWidth=(text,size)=>[...text].reduce((w,c)=>w+DIGITS[c].w,0)*size/100;
function figure(text,right,y,size,c){let x=right-figureWidth(text,size),o='';for(const ch of text){o+=`<path transform="translate(${r1(x)} ${y}) scale(${size/100})" d="${DIGITS[ch].d}"/>`;x+=DIGITS[ch].w*size/100}return`<g fill="${c}">${o}</g>`}
const say=(s,x,y,c,o={})=>`<text x="${r1(x)}" y="${r1(y)}" fill="${c}" font-size="${o.size||12.5}"${o.anchor?` text-anchor="${o.anchor}"`:''}${o.bold?' font-weight="600"':''}${o.halo?` stroke="${o.halo}" stroke-width="4" stroke-linejoin="round" paint-order="stroke"`:''}>${esc(s)}</text>`;
const star=(x,y,r,c)=>`<path fill="${c}" d="M${x} ${y-r}Q${x+r*.12} ${y-r*.12} ${x+r*.62} ${y}Q${x+r*.12} ${y+r*.12} ${x} ${y+r}Q${x-r*.12} ${y+r*.12} ${x-r*.62} ${y}Q${x-r*.12} ${y-r*.12} ${x} ${y-r}Z"/>`;
// one wide brush stroke of night sky. The middle is calm; the paint only breaks up where the brush lands and lifts.
const painted=new Map();
function stroke(H,th,seed){const key=H+th.sky+seed;if(painted.has(key))return painted.get(key);
 const R=dice(seed),bumps=[...Array(5)].map(()=>[R()*6.3,.02+R()*.07,R()]),reach=y=>bumps.reduce((a,[p,f,w])=>a+w*Math.sin(p+y*f),0)*3.2;
 // side 1 is the left end, -1 the right end; x runs inwards from the edge
 const end=side=>{let d='',dry='',y=5;while(y<H-5){const h=Math.min(.9+R()*2.6,H-5-y),x=Math.max(.5,8+reach(y)*.8+(R()-.5)*7-(R()<.08?9:0));d+=`M${side*30} ${r1(y)}H${r1(side*x)}V${r1(y+h+.3)}H${side*30}Z`;y+=h}
  for(let k=0;k<44;k++){const y=8+R()*(H-18),x=4+R()*7,l=8+R()*R()*24;dry+=`M${r1(side*x)} ${r1(y)}h${r1(side*l)}v${r1(.5+R()*1.2)}h${r1(-side*l*.92)}Z`}return[d,dry]};
 const[l,ld]=end(1),[r,rd]=end(-1);let rim='';for(let k=0;k<16;k++){const w=12+R()*40,low=k%2;rim+=`<rect x="${r1(3+R()*(94-w))}%" width="${r1(w)}%" y="${r1(low?H-6+R()*2.6:2.4+R()*2.6)}" height="${r1(.8+R()*1.2)}" rx=".6"/>`}
 let sky='';for(let k=0;k<9;k++)sky+=`<circle cx="${r1(40+k*4.2+R()*3)}%" cy="${r1(20+R()*62)}" r="${r1(.5+R()*.8)}"/>`;
 const fade=(id,s)=>`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${s*14}" x2="${s*46}"><stop stop-color="${th.streak}" stop-opacity="${th.streakA}"/><stop offset="1" stop-color="${th.streak}" stop-opacity="0"/></linearGradient>`;
 const o=`<defs>${fade('dl',1)}${fade('dr',-1)}</defs><g fill="${th.sky}"><path d="${l}"/><svg x="100%" overflow="visible"><path d="${r}"/></svg><rect x="28" y="5" width="100%" height="${H-10}" style="width:calc(100% - 56px)"/>${rim}</g><path fill="url(#dl)" d="${ld}"/><svg x="100%" overflow="visible"><path fill="url(#dr)" d="${rd}"/></svg><g fill="${th.star}" opacity=".55">${sky}</g>`;
 painted.set(key,o);return o}
const sheet=(H,label,defs,back,wide,small)=>`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="${H}" role="img" aria-label="${esc(label)}" font-family="${FONT}"><style>.s{display:none}@media(max-width:620px){.w{display:none}.s{display:inline}}</style><defs>${defs}</defs>${back}<svg class="w" width="100%" height="${H}" viewBox="0 0 846 ${H}">${wide}</svg><svg class="s" width="100%" height="${H}" viewBox="0 0 340 ${H}">${small}</svg></svg>`;

// ---- the heatmap ----
// days: {'2026-12-27': 4, …}, only days that were really counted. since: the first day of counting. today: the last day drawn.
// unit: ['view','views']. A day before "since" is drawn as a dot, never as a zero.
export function heatmap({days,since,today,total,theme='dark',name='views',unit=['view','views'],floor=20,note}){
 const th=THEMES[theme]||THEMES.dark,H=292,end=at(today),first=end-364*DAY,start=first-new Date(first).getUTCDay()*DAY,weeks=Math.floor((end-start)/DAY/7)+1;
 const seen=Object.entries(days).filter(([d,n])=>n>0&&at(d)>=first&&at(d)<=end).map(e=>e[1]).sort((a,b)=>a-b);
 // the top of the scale is a busy day, not the single biggest one, and never less than "floor"
 const top=Math.max(floor,seen.length?seen[Math.floor((seen.length-1)*.95)]:0),level=n=>n>0?Math.min(5,Math.ceil(5*Math.sqrt(n/top))):0;
 const P=14.04,C=11.3,cell=(x,y,l,tip='')=>l==5?`<g filter="url(#g)"><rect x="${x+.5}" y="${y+.5}" width="${C-1}" height="${C-1}" rx="2.6" fill="${th.levels[4]}" stroke="${th.ring}">${tip}</rect></g>`:`<rect x="${x}" y="${y}" width="${C}" height="${C}" rx="2.6" fill="${l?th.levels[l-1]:th.empty}">${tip}</rect>`;
 const week=w=>{let o='';for(let k=0;k<7;k++){const t=start+(w*7+k)*DAY;if(t<first||t>end)continue;const d=iso(t),y=r1(k*P);
   if(d<since){o+=`<circle cx="${C/2}" cy="${r1(y+C/2)}" r="1.1" fill="${th.before}" opacity=".7"/>`;continue}
   const n=days[d]||0;o+=cell(0,y,level(n),`<title>${long(d)}: ${num(n)} ${unit[n==1?0:1]}</title>`)}return o};
 // a month is named over the first full week that starts in it
 const names=(a,b,x0,p,y,size)=>{let o='',last=-9;for(let w=a;w<b;w++){const t=new Date(start+w*7*DAY);if(t.getUTCDate()<=7&&w-last>2&&b-w>1){o+=say(MONTHS[t.getUTCMonth()].slice(0,3),x0+(w-a)*p,y,th.soft,{size});last=w}}return o};
 const legend=(right,y,k)=>{const w=6*P*k,x=right-(k<1?33:32)-w;return say('Less',x-6,y,th.soft,{size:k<1?11:12,anchor:'end'})+`<g transform="translate(${r1(x)} ${r1(y-9.6*k)}) scale(${k})">${[0,1,2,3,4,5].map(l=>cell(r1(l*P),0,l)).join('')}</g>`+say('More',right,y,th.soft,{size:k<1?11:12,anchor:'end'})};
 const big=num(total),label=since<iso(first)?`total since ${long(since)}`:`since ${long(since)}`,said=note||['Approximate: page loads, not people','Page loads, not people'];
 const X=68,Y=128;let wide=title(name,34,60,38,th.ink)+figure(big,812,56,36,th.ink)+say(label,812,78,th.soft,{anchor:'end'})+star(34+TITLES[name].w*.38+20,38,8,th.star)+names(0,weeks,X,P,Y-11,12);
 for(const[k,n]of[[1,'Mon'],[3,'Wed'],[5,'Fri']])wide+=say(n,34,Y+k*P+9.6,th.soft,{size:12});
 for(let w=0;w<weeks;w++)wide+=`<g id="w${w}" transform="translate(${r1(X+w*P)} ${Y})">${week(w)}</g>`;
 wide+=say(said[0],34,260,th.soft,{size:12})+legend(812,260,1);
 // phone: the year in two halves, one above the other. A week is moved here from its place in the wide layout.
 const half=Math.floor(weeks/2),k=.758,p=P*k,sx=34;let small=title(name,18,42,29,th.ink)+figure(big,322,40,27,th.ink)+say(label,322,57,th.soft,{size:11,anchor:'end'});
 for(const[a,b,y]of[[0,half,86],[half,weeks,182]]){small+=names(a,b,sx,p,y-7,11);for(const[d,n]of[[1,'M'],[3,'W'],[5,'F']])small+=say(n,18,y+d*p+8,th.soft,{size:10.5});
  for(let w=a;w<b;w++)small+=`<use href="#w${w}" transform="translate(${r1(sx+(w-a)*p)} ${y}) scale(${k}) translate(${-r1(X+w*P)} ${-Y})"/>`}
 small+=say(said[1],18,278,th.soft,{size:11})+legend(322,278,.8);
 return sheet(H,`${num(total)} ${unit[total==1?0:1]} ${label}`,`<filter id="g" x="-80%" y="-80%" width="260%" height="260%"><feDropShadow dx="0" dy="0" stdDeviation="2.2" flood-color="${th.levels[4]}" flood-opacity="${th.glow}"/></filter>`,stroke(H,th,7),wide,small)}

// ---- the monthly line ----
// twelve calendar months ending with the current one, so the months always add up to the total above them
export function lastTwelve(days,today){const t=new Date(at(today)),o=[];for(let k=11;k>=0;k--){const d=new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth()-k,1)),key=d.toISOString().slice(0,7);let n=0;for(const[x,v]of Object.entries(days))if(x.slice(0,7)==key&&x<=today)n+=v;o.push({key,month:d.getUTCMonth(),year:d.getUTCFullYear(),n})}return o}
// a smooth line that never dips below or rises above the real points (Fritsch and Carlson)
function smooth(P){const n=P.length,s=[],m=[];for(let i=0;i<n-1;i++)s.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]));m[0]=s[0];m[n-1]=s[n-2];for(let i=1;i<n-1;i++)m[i]=s[i-1]*s[i]<=0?0:2/(1/s[i-1]+1/s[i]);
 let d=`M${r1(P[0][0])} ${r1(P[0][1])}`;for(let i=0;i<n-1;i++){const h=(P[i+1][0]-P[i][0])/3;d+=`C${r1(P[i][0]+h)} ${r1(P[i][1]+m[i]*h)} ${r1(P[i+1][0]-h)} ${r1(P[i+1][1]-m[i+1]*h)} ${r1(P[i+1][0])} ${r1(P[i+1][1])}`}return d}
const step=max=>{const raw=max/3,p=10**Math.floor(Math.log10(raw||1));return[1,2,2.5,5,10].map(k=>k*p).find(k=>k>=raw&&k>=1)||1};

// days: contributions for each day. parts: {commits, hidden, other} from GitHub, for the same twelve months. updated: the day it was fetched.
export function velocity({days,today,parts,updated,theme='dark'}){
 const th=THEMES[theme]||THEMES.dark,H=356,M=lastTwelve(days,today),total=M.reduce((a,m)=>a+m.n,0),max=Math.max(...M.map(m=>m.n),1),gap=step(max),top=Math.max(gap*Math.ceil(max/gap),max*1.06),peak=M.findIndex(m=>m.n==max);
 const range=`${MONTHS[M[0].month]} ${M[0].year==M[11].year?'':M[0].year+' '}to ${MONTHS[M[11].month]} ${M[11].year}`;
 const plot=(id,x0,x1,y0,y1,o)=>{const X=i=>x0+(x1-x0)*i/11,Y=n=>y1-(y1-y0)*n/top,P=M.map((m,i)=>[X(i),Y(m.n)]),line=smooth(P);let s='';
  for(let v=0;v<=top+.01;v+=gap){const y=r1(Y(v))+.5;s+=`<path stroke="${th.line}" stroke-opacity="${v?th.lineA:th.lineA*2}" d="M${x0-o.out} ${y}H${x1+o.out}"/>`+(o.axis?say(num(v),x0-o.out-10,y+4,th.soft,{size:o.small,anchor:'end'}):'')}
  s+=`<path fill="url(#${id}a)" d="${line}L${r1(x1)} ${y1}L${r1(x0)} ${y1}Z"/><path fill="none" stroke="url(#${id}l)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="${line}"/>`;
  P.forEach(([x,y],i)=>{const m=M[i],sun=i==peak&&m.n>0,now=i==11,up=i<11&&M[i+1].n-m.n>top*.12,down=i&&M[i-1].n-m.n>top*.12,dx=sun?0:up&&!down?-o.nudge:down&&!up?o.nudge:0;
   // the busiest month is the sun; the month still running is a hollow point
   const tip=`<title>${MONTHS[m.month]} ${m.year}: ${num(m.n)} ${m.n==1?'contribution':'contributions'}</title>`;
   s+=sun?`<circle cx="${r1(x)}" cy="${r1(y)}" r="11" fill="none" stroke="${th.star}" stroke-width="1" stroke-dasharray="50 20" transform="rotate(-150 ${r1(x)} ${r1(y)})"/><circle cx="${r1(x)}" cy="${r1(y)}" r="5.6" fill="${th.high}" filter="url(#g)">${tip}</circle>`
    :`<circle cx="${r1(x)}" cy="${r1(y)}" r="${o.dot}" fill="${now?th.sky:th.ink}" stroke="${now?th.ink:th.sky}" stroke-width="${now?1.8:2}">${tip}</circle>`;
   s+=say(num(m.n),x+dx,y-(sun?18:o.lift),th.ink,{size:sun?o.big:o.value,anchor:'middle',bold:true,halo:th.sky})+say(MONTHS[m.month].slice(0,3),x,y1+o.names,th.soft,{size:o.small,anchor:'middle'})});
  return s};
 const grad=(id,y0,y1)=>`<linearGradient id="${id}l" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y1}" y2="${y0}"><stop stop-color="${th.low}"/><stop offset=".5" stop-color="${th.mid}"/><stop offset=".95" stop-color="${th.high}"/></linearGradient><linearGradient id="${id}a" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y1}" y2="${y0}"><stop stop-color="${th.low}" stop-opacity="0"/><stop offset=".5" stop-color="${th.mid}" stop-opacity="${th.area*.55}"/><stop offset="1" stop-color="${th.high}" stop-opacity="${th.area}"/></linearGradient>`;
 // GitHub counts private work without saying what it was, so it is never called commits
 const p=parts,split=p?[`${num(p.commits)} public ${p.commits==1?'commit':'commits'}`,p.hidden?`${num(p.hidden)} private ${p.hidden==1?'contribution':'contributions'}`:'',p.other?`${num(p.other)} other`:''].filter(Boolean).join(', '):'';
 const foot=`GitHub’s own count, ${long(updated)}`,big=num(total),top1=[132,282],top2=[122,284];
 const wide=title('contributions',34,60,38,th.ink)+figure(big,812,56,36,th.ink)+say(range,812,78,th.soft,{anchor:'end'})+say(split,34,84,th.soft)+plot('w',82,794,...top1,{out:18,axis:1,small:12,value:13,big:16,dot:4.2,lift:12,nudge:9,names:24})+say(foot,34,330,th.soft,{size:12})+say(`${MONTHS[M[11].month]} is still running`,812,330,th.soft,{size:12,anchor:'end'});
 const small=title('contributions',18,42,29,th.ink)+figure(big,322,40,27,th.ink)+say(range,322,57,th.soft,{size:11,anchor:'end'})+say(split,18,78,th.soft,{size:11})+plot('s',28,312,...top2,{out:10,small:10.5,value:11.5,big:14,dot:3.4,lift:10,nudge:5,names:18})+say(foot,18,324,th.soft,{size:11})+say(`${MONTHS[M[11].month]} is still running`,18,340,th.soft,{size:11});
 return sheet(H,`${big} contributions, ${range}`,grad('w',...top1)+grad('s',...top2)+`<filter id="g" x="-150%" y="-150%" width="400%" height="400%"><feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="${th.high}" flood-opacity="${th.glow}"/></filter>`,stroke(H,th,19),wide,small)}

// shown when there is nothing to draw yet, or the database can't be reached
export function resting(theme,name,line){const th=THEMES[theme]||THEMES.dark,H=120;return sheet(H,line,'',stroke(H,th,3),title(name,34,58,38,th.ink)+say(line,34,88,th.soft),title(name,18,50,29,th.ink)+say(line,18,76,th.soft,{size:11}))}
