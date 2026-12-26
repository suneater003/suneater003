// The Sun Eater. One head, drawn in its own coordinates (about 420 across, centre 0,0) and placed in any pose.
const bez=(L,n=26)=>{const P=[];let[x,y]=L[0];for(let k=1;k<L.length;k++){const[a,b,c,d,e,f]=L[k];for(let i=k==1?0:1;i<=n;i++){const t=i/n,m=1-t;P.push([m*m*m*x+3*m*m*t*a+3*m*t*t*c+t*t*t*e,m*m*m*y+3*m*m*t*b+3*m*t*t*d+t*t*t*f])}x=e;y=f}return P};
const even=(P,n=160)=>{const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const o=[];let k=0;for(let i=0;i<=n;i++){const s=L[L.length-1]*i/n;while(k<L.length-2&&L[k+1]<s)k++;const t=(s-L[k])/((L[k+1]-L[k])||1);o.push([lerp(P[k][0],P[k+1][0],t),lerp(P[k][1],P[k+1][1],t)])}return o};
const HEAD={
 open:{out:even(bez([[216,-96],[232,-124,206,-154,168,-172],[116,-203,60,-214,4,-208],[-112,-196,-200,-112,-206,-4],[-212,98,-150,188,-38,208],[74,226,196,168,240,56]])),
  inn:even(bez([[216,-96],[206,-80,178,-86,146,-96],[88,-112,18,-94,-8,-34],[-34,26,-10,94,46,120],[106,146,190,116,240,56]]))},
 shut:{out:even(bez([[214,30],[262,18,268,-58,206,-112],[150,-164,82,-204,4,-206],[-112,-196,-200,-112,-206,-4],[-212,98,-150,188,-38,206],[52,220,150,206,206,142],[246,96,246,44,214,30]])),
  inn:even(bez([[214,30],[166,74,94,80,36,54],[8,40,-8,22,-12,-2],[-8,22,8,40,36,54],[94,80,166,74,214,30]]))}};
const MOUTH=[92,6,92]; // where the sun sits
const onPage=(o,x,y)=>{const a=(o.flip?-1:1)*o.s*x,b=o.s*y,c=cos(o.rot||0),s=sin(o.rot||0);return[o.x+a*c-b*s,o.y+a*s+b*c]};
function posed(g,o,fn){g.save();g.translate(o.x,o.y);g.rotate(o.rot||0);g.scale((o.flip?-1:1)*o.s,o.s);fn();g.restore()}
// o: x, y, s, rot, flip, mouth 'open' or 'shut', eye 'smug', 'look' or 'shut', sun (is one in the mouth), warm (0 to 1)
function drawHead(g,th,o){const H=HEAD[o.mouth=='shut'?'shut':'open'],shut=o.mouth=='shut',warm=o.warm??(o.sun?1:.35);
 const P=(t,u)=>{const k=cl(t)*160,i=min(159,floor(k)),f=k-i,a=[lerp(H.out[i][0],H.out[i+1][0],f),lerp(H.out[i][1],H.out[i+1][1],f)],b=[lerp(H.inn[i][0],H.inn[i+1][0],f),lerp(H.inn[i][1],H.inn[i+1][1],f)];return[lerp(a[0],b[0],u),lerp(a[1],b[1],u)]};
 // violet over the crown, electric blue down the back, warm where the light falls
 const R=th.set('pink magenta violet violet indigo blue blue indigo violet magenta coral'),glowAt=shut?[140,6,18,150]:[MOUTH[0],MOUTH[1],84,112];
 const skin=(t,u)=>{const[x,y]=P(t,u);let c=ramp(R,t*.96+.02+(u-.5)*.05+.04*sin(u*7+t*20));const lit=(-y*.0016-x*.0006)+.10*sin(u*8+t*26)+.05*sin(u*19+t*11),edge=-ss(.24,0,u)*ss(-90,120,y)*.55+ss(.16,.02,u)*ss(-40,-150,y)*.34;c=th.tone(c,lit*.9+edge);
  const d=cl(1-(hypot(x-glowAt[0],y-glowAt[1])-glowAt[2])/glowAt[3]),w=warm*pow(d,1.5);return w>0?mix(mix(c,th.magenta,cl(w*1.5)*.62),ramp([th.coral,th.orange,th.amber],cl(w*1.35-.42)),ss(.18,.95,w)):c};
 posed(g,o,()=>{
  if(!shut){const T=new Path2D('M150 -120C60 -150 -20 -90 -30 0C-20 100 40 150 130 138C90 100 74 60 76 6C78 -50 100 -90 150 -120Z'),G=g.createLinearGradient(-30,0,120,0);th.mouth.forEach((c,i)=>G.addColorStop([0,.5,1][i],c));g.fillStyle=G;g.fill(T);if(o.sun)sun(g,th,MOUTH[0],MOUTH[1],MOUTH[2],{petals:13,flame:.9,halo:th.light?.35:.55,reach:2})}
  const shape=new Path2D();H.out.forEach((p,i)=>shape[i?'lineTo':'moveTo'](...p));if(!shut)[...H.inn].reverse().forEach(p=>shape.lineTo(...p));shape.closePath();
  g.save();g.shadowColor=th.drop;g.shadowBlur=(o.lift??22)*D*o.s;g.fillStyle=rgb(th.tone(th.indigo,-.6));g.fill(shape);g.restore();
  g.save();g.clip(shape);const tn=150,un=16;for(let i=0;i<tn;i++)for(let j=0;j<un;j++){const a=P(i/tn,j/un),b=P((i+1.35)/tn,j/un),c=P((i+1.35)/tn,(j+1.35)/un),d=P(i/tn,(j+1.35)/un);g.fillStyle=rgb(skin((i+.5)/tn,(j+.5)/un));g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c);g.lineTo(...d);g.fill()}
  for(let k=0;k<(o.hair??7600)*cl(o.s*1.25,.35,1);k++){const t=rnd()*1.04-.02,u=rnd(),l=rr(.025,.12),v=rr(-.40,.40);let c=skin(cl(t+l/2),u);c=rnd()<.035?mix(c,pick([th.teal,th.pink,th.sky,th.lavender]),rr(.3,.65)):th.tone(c,v);g.strokeStyle=rgb(c,rr(.4,.92));g.lineWidth=(.5+pow(rnd(),2)*2.3)/cl(o.s*1.1,.45,1);const du=rr(-.05,.05);g.beginPath();for(let q=0;q<=6;q++)g.lineTo(...P(t+l*q/6,u+du*q/6));g.stroke()}
  // rim light: sun on the lips, cool light along the back
  if(!shut&&warm>.2)for(let k=0;k<150;k++){const t=rr(.02,.98),u=rr(.93,1.0),l=rr(.02,.07);g.strokeStyle=rgb(mix(th.amber,th.ivory,rnd()*.6),rr(.25,.75)*warm);g.lineWidth=rr(.7,2.2);g.beginPath();for(let q=0;q<=4;q++)g.lineTo(...P(t+l*q/4,u));g.stroke()}
  for(let k=0;k<90;k++){const t=rr(.2,.72),l=rr(.02,.08);g.strokeStyle=rgb(mix(th.sky,th.lavender,rnd()),rr(.2,.6));g.lineWidth=rr(.6,2);g.beginPath();for(let q=0;q<=4;q++)g.lineTo(...P(t+l*q/4,rr(.012,.02)));g.stroke()}
  for(let k=0;k<46;k++){const[x,y]=P(rr(.12,.92),rr(.08,.74));if(hypot(x+96,y+62)<64)continue;star(g,th,x,y,rnd()<.20?rr(4.5,9):pow(rnd(),2)*1.5+.5,{c:hex('#FFF6E4'),a:rr(.6,1)})}
  g.restore();
  // the eye: heavy-lidded and unimpressed
  const mood=o.eye||'smug',r=36;g.save();g.translate(-92,-60);g.rotate(-.05);
  if(mood=='shut'){g.strokeStyle=rgb(th.ink);g.lineWidth=5;g.beginPath();g.arc(0,-10,r*.92,.28,PI-.28);g.stroke();for(const a of[.55,1.0]){g.lineWidth=3.4;g.beginPath();g.moveTo(cos(a)*r*.92,sin(a)*r*.92-10);g.lineTo(cos(a)*r*1.2,sin(a)*r*1.2-8);g.stroke()}}
  else{const cut=mood=='look'?-15:-3,ball=new Path2D();ball.arc(0,0,r,0,TAU);g.save();g.shadowColor=rgb(th.sink,.7);g.shadowBlur=10*D*o.s;g.fillStyle='#FFF7E8';g.fill(ball);g.restore();g.save();g.clip(ball);const E=g.createRadialGradient(4,16,6,0,4,r);E.addColorStop(0,'#FFFDF6');E.addColorStop(1,'#E8D6DC');g.fillStyle=E;g.fillRect(-r,-r,2*r,2*r);
   const[px,py]=mood=='look'?[13,-9]:[11,5];g.fillStyle=rgb(hex('#3A2A9A'));g.beginPath();g.arc(px,py,17,0,TAU);g.fill();g.fillStyle='#120B33';g.beginPath();g.arc(px,py,13.4,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(px+5,py+(mood=='look'?-6:5),4,0,TAU);g.fill();
   const lid=new Path2D();lid.moveTo(-r-4,-r-4);lid.lineTo(r+4,-r-4);lid.lineTo(r+4,cut+4);lid.quadraticCurveTo(0,cut-5,-r-4,cut-1);lid.closePath();daub(g,lid,[-r-4,-r-4,2*r+8,2*r],(x,y)=>x*.018,(x,y)=>th.tone(mix(th.blue,th.sky,cl((-y-4)/38)),(-y-22)*.018),{cell:5,fine:7,len:20,vary:.7,lift:th.lift,sink:th.sink});g.restore();
   g.strokeStyle=rgb(th.ink);g.lineWidth=5;g.beginPath();g.moveTo(-r-5,cut);g.quadraticCurveTo(0,cut-5,r+6,cut+4);g.stroke();g.lineWidth=2.6;g.beginPath();g.arc(0,0,r,.12,PI-.05);g.stroke();
   g.strokeStyle=rgb(th.tone(th.sky,.35),.8);g.lineWidth=2.4;g.beginPath();g.arc(0,0,r+6,PI+.35,TAU-.5);g.stroke()}g.restore();
  g.fillStyle=rgb(th.ink,.85);const nose=shut?[204,-74,.75]:[150,-140,.55];g.save();g.translate(nose[0],nose[1]);g.rotate(nose[2]);g.beginPath();g.ellipse(0,0,8.5,3.6,0,0,TAU);g.fill();g.restore();
  if(shut){g.strokeStyle=rgb(th.ink,.92);g.lineWidth=5;g.beginPath();H.inn.slice(4,80).forEach(p=>g.lineTo(...p));g.stroke();g.lineWidth=4;g.beginPath();g.moveTo(-22,-12);g.quadraticCurveTo(-14,-4,-2,-6);g.stroke()}
 })}
