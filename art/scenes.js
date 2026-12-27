// Every picture in the README: [width, height, paint]. Sizes are README pixels.
const SCENES={};
// letters along a slanted line, each one cut a little differently
function cut(text,x,y,size,rot,gap,odd){const g=sheet(10,10),o=[];[...text].forEach((c,i)=>{const[dy,turn,k,sx]=odd[i]||[0,0,1,1],s=size*k;g.font=`900 ${s}px Archivo`;g.fontStretch='semi-expanded';const w=g.measureText(c).width*(sx||1);o.push([c,x,y+dy,s,rot+turn,sx||1]);const q=w+gap+((odd[i]||[])[4]||0);x+=cos(rot)*q;y+=sin(rot)*q});return o}
// how paint moves in the sky, and which colours it carries there
const drift=(cx,cy,r=300)=>(x,y)=>{const d=hypot(x-cx,y-cy),k=1-ss(r*.7,r*1.5,d),a=atan2(y-cy,x-cx)+PI/2,b=.42*sin(x*.0085+y*.004)+(noise(x*.005+7,y*.008)-.5)*.9-.12;return atan2(lerp(sin(b),sin(a),k),lerp(cos(b),cos(a),k))};
const skyCol=(th,cx,cy,reach)=>(x,y)=>{const n=noise(x*.007+3,y*.010+9),d=hypot(x-cx,(y-cy)*1.1)/reach+(n-.5)*.5;
 if(th.light){const c=ramp(th.set('amber pink lavender sky teal lavender pink'),noise(x*.005+20,y*.007)*1.5-.25+rr(-.05,.05));return mix(c,[255,255,255],.42)}
 const r=rnd();if(r<.05)return mix(n>.5?th.teal:th.magenta,th.deep,.55);return mix(ramp([mix(th.magenta,th.deep,.5),mix(th.violet,th.deep,.55),mix(th.indigo,th.deep,.55),th.deep,th.navy,th.navy],d),th.indigo,rnd()*.22)};
const night=(g,th,cx,cy,r,o={})=>air(g,th,{wash:th.night,washAlpha:th.light?.0:.97,soft:24,margin:54,n:round(g.W*g.H/(th.light?1500:900)),len:190,w:th.light?15:12,flow:drift(cx,cy,r),col:skyCol(th,cx,cy,o.reach||560),alpha:th.light?.55:.75,full:th.light?1.1:1.5,relief:th.light?.25:.5,...o});
const L2=(th,dark,light)=>th.light?light:dark;

// the torn name and its notes. Reseeded, so the lettering never changes when the creature does
const letters=(g,th)=>{reseed(L2(th,417095454,940806422));
 const L=[...cut('ADITYA',26,178,120,-.085,-7,[[0,.03,1.06],[2,-.03,.96,1,3],[0,.03,1.0,1,9],[6,-.04,.96],[2,.03,1.02],[-4,-.03,1.06]]),...cut('RAJ',38,308,142,-.075,-6,[[0,-.03,1],[2,.03,1.04],[-6,.05,1.06]])];
 cutout(g,th,L,{from:[182,190],to:[420,336],pieces:46,hot:[th.coral,th.orange],move:([x,y])=>{const e=pow(cl((x-250)/140),1.6)*(.5+.5*cl((300-y)/110)),fly=x>358&&y<262&&rnd()<.40;return fly?{dx:rr(14,66),dy:rr(-50,-6),turn:rr(-1.2,1.2),s:rr(.6,.95),hot:rnd()<.8,far:.5}:{dx:e*rr(0,7),dy:e*rr(-4,4),turn:e*rr(-.10,.10),hot:rnd()<.10+e*.55,far:e*.2}}});
 for(let k=0;k<12;k++){const t=rnd();shard(g,th,lerp(396,470,t)+rr(-14,14),lerp(266,140,t)+rr(-26,26),rr(5,17)*(1.1-t*.4),pick([th.coral,th.orange,th.coral,th.name]))}
 mark(g,th,[[42,360,19],[150,353,22],[290,349,22],[414,338,17]],th.orange,{to:th.amber,dry:.08,full:4.4,relief:.32,thick:1.25});
 hand(g,th,'My name means sun.',62,369,38,{rot:-.035,c:hex(L2(th,'#1A1140','#33245E'))});
 hand(g,th,'My username eats it.',618,530,33,{rot:-.05,c:th.text});
 mark(g,th,[[624,540,1],[718,537,2.6],[852,525,1]],th.coral,{dry:.05,full:4,relief:.3})};
// the colours down the body, from neck to tail tip
const SILK=[[0,'violet indigo blue blue lavender'],[.32,'indigo blue indigo violet'],[.60,'indigo violet violet pink'],[.80,'violet magenta coral pink'],[1,'coral orange amber']];
SCENES.hero=[900,650,(g,th)=>{reseed(41);night(g,th,748,236,250);dust(g,th,40,24,820,560,120,.03);
 const o={x:676,y:234,s:.79,mouth:'open',mood:'calm',crest:{a:-.74,k:.46,f:2.7,L:.76}},[sx,sy]=onPage(o,BALL[0],BALL[1]),r=BALL[2]*o.s,X=[...Array(6).keys()].map(k=>196+k*103),row=591,swell=x=>25+16*X.reduce((a,b)=>a+Math.exp(-pow(abs(x-b)/33,2.6)),0),light=[.25,-.97];
 Object.assign(o,{sunny:[sx,sy,r*.92,96,1],inside(){sun(g,th,sx,sy,r*.93,{petals:0,halo:th.light?.35:.55,reach:2});whirl(g,th,sx,sy,r*.93,{n:190,out:1.24})}});
 wind(g,th,[[560,470,8],[660,440,20],[770,450,24],[868,410,10]],{n:26,w:.9,a:.7});
 billow(g,th,8,566,262,96,{far:.22,light:[.6,-.8]});billow(g,th,664,482,228,72,{far:.26,light:[-.2,-.95]});
 arc(g,th,sx,sy,136,184,0,-2.5,.95,{w:1.9,stars:[[.405,20],[.90,9]]});
 const line=[];for(let x=132;x<=752;x+=10)line.push([x,row+3*sin(x/70),swell(x)]);
 const C=[[622,262,72],[572,330,58],[506,390,48],[424,424,44],[336,434,45],[246,444,43],[162,456,37],[94,486,30],[58,538,26],[88,582,24],...line,[786,589,18],[818,574,13],[848,571,10],[869,588,8],[859,611,6],[835,613,4],[826,600,2]];
 const B=body(g,th,C,{light,loose:9,stray:.45,tip:4,cap:0,point:9,bands:[[0,'violet indigo blue blue sky'],[.22,'violet blue blue indigo lavender'],[.42,'indigo blue violet pink'],[.60,'blue indigo violet pink'],[.80,'indigo violet magenta pink'],[.95,'magenta coral orange'],[1,'coral orange amber']]});
 Object.keys(SIGNS).forEach((n,k)=>lamp(g,th,n,X[k],row+3*sin(X[k]/70),33));
 const F=head(g,th,o);nape(g,th,B,F,{inner:44,reach:110,n:560,thick:1.2});
 mantle(g,th,B,{sd:1,light,set:[[268,.42,176,17,.05,.30,.8],[226,.72,170,17,.10,.34,.9],[196,.12,160,16,-.02,.30,.8],[158,.52,150,16,.10,.36,.9]]});moons(g,th,B,{a:.292,b:.352,u:-.05,r:5});
 face(g,th,o);letters(g,th)}];

// asleep on its own tail, with dinner still glowing in one cheek
SCENES.rest=[430,390,(g,th)=>{reseed(23);g.save();g.translate(430,0);g.scale(-1,1);night(g,th,215,190,330,{reach:300,n:190,len:130,margin:60});dust(g,th,30,20,370,330,46,.04);g.restore();
 const light=[-.2,-.98],o={x:172,y:222,s:.45,flip:1,rot:-.26,mouth:'shut',mood:'rest',full:.9,smile:1.5,crest:{a:-.10,k:.50,f:1.9,L:.72,fan:.55}};
 arc(g,th,96,120,74,78,0,-3.5,-.45,{w:1.2,dry:4,stars:[[.52,10]]});
 billow(g,th,6,380,200,74,{far:.10,light:[.3,-.95]});billow(g,th,236,381,188,72,{far:.12,light:[-.4,-.9]});
 const M=[[196,232,42],[244,232,42],[292,248,48],[328,284,43],[326,318,28]],T=[[150,258,16],[94,260,20],[50,294,23],[66,336,28],[138,349,37],[224,343,43],[300,320,39],[350,270,31],[372,202,25],[366,128,20],[330,66,15],[280,42,12],[238,60,10],[229,99,8],[252,121,6.5],[278,108,4.5],[275,87,2]];
 const B=body(g,th,M,{loose:2,stray:.2,ph:4,tip:4,cap:0,warm:0,light,bands:[[0,'lavender blue blue indigo violet'],[1,'violet indigo blue indigo violet']]});
 const under=body(g,th,[[338,308,30],[270,306,36],[190,304,36],[110,298,32],[70,298,26]],{loose:0,tip:4,cap:0,warm:0,light:[0,1],bands:[[0,'violet indigo blue indigo violet'],[1,'violet indigo blue indigo violet']]});g.save();g.clip(under.shape());g.fillStyle=rgb(th.sink,th.light?.30:.46);g.fillRect(0,0,430,390);g.restore();
 const coil=body(g,th,T,{loose:8,stray:.4,tip:4,cap:0,point:9,light:[.2,-.98],bands:SILK});moons(g,th,coil,{a:.225,b:.335,u:.10,r:4});mantle(g,th,coil,{sd:-1,light,set:[[432,.66,108,13,.10,.42,1],[398,.34,122,14,.03,.40,.9],[366,.70,116,13,.12,.42,1]]});
 const F=head(g,th,o);nape(g,th,B,F,{inner:22,reach:60,n:360,u:[-1,.9],under:coil.shape()});
 face(g,th,o);
 hand(g,th,'z',72,96,36,{rot:-.12,c:th.lavender});hand(g,th,'z',50,66,26,{rot:-.16,c:th.pink});hand(g,th,'z',36,42,18,{rot:-.2,c:th.amber})}];

SCENES.about=[360,74,(g,th)=>{reseed(11);hand(g,th,'A little about me',12,50,48,{rot:-.02,c:th.text});mark(g,th,[[14,61,1.6],[130,60,3.6],[322,52,1.4]],th.coral,{to:th.amber,dry:.06,full:4,relief:.4});star(g,th,340,24,9)}];

SCENES.built=[900,186,(g,th)=>{reseed(77);dust(g,th,60,16,790,150,60,.10);
 ribbon(g,th,[[14,72,6],[110,112,20],[250,146,28],[420,134,30],[590,112,28],[740,128,24],[888,82,8]],{bands:[[0,'violet blue teal'],[.3,'coral magenta violet blue'],[.6,'amber coral violet blue teal'],[1,'pink violet blue']],fray:[90,110],loose:26,folds:1.9,stray:1.3});
 mark(g,th,[[318,120,2],[470,113,4],[640,98,2]],th.orange,{dry:.06,full:4,relief:.4});
 hand(g,th,'Things I’ve built',290,104,82,{rot:-.05,c:th.text,shadow:9});
 const P=scrap(g,th,[[38,26],[218,14],[232,120],[152,132],[46,142]],{lift:10});['I build things,','then find out','how they break.'].forEach((t,k)=>hand(g,th,t,60+k*3,58+k*30,27,{rot:-.06,c:hex('#241A4A')}));mark(g,th,[[130,128,2],[206,123,2]],th.coral,{full:4,dry:.1})}];

// NeuroForge: a tree of nerves, grown by the two signals in its roots
SCENES.neuroforge=[450,440,(g,th)=>{reseed(19);night(g,th,225,190,10,{reach:260,n:150,len:110,margin:70,wash:th.light?null:th.night,washAlpha:.8});
 const cx=225,cy=196,rx=190,ry=158,tips=[],root=[226,306];
 // a wide crown of leaves, loose at the rim, leaving air between the clumps
 const R=th.set('indigo blue violet magenta pink coral orange pink violet blue teal teal'),crown=(n,q,k)=>{for(let i=0;i<n;i++){const a=rr(-PI*1.07,PI*.07),d=pow(rnd(),.55),x=cx+cos(a)*rx*d,y=cy+34+sin(a)*ry*d*(sin(a)>0?.5:1);if(noise(x*.028+k,y*.032)<.36||hypot(x-root[0],(y-root[1])*.8)<62)continue;const b=atan2(y-332,x-226)+rr(-.42,.42),l=rr(12,27)*(.7+.5*d),t=cl((x-cx)/rx*.5+.5+rr(-.13,.13)),c=th.tone(rnd()<.06?th.amber:mix(ramp(R,t),th.lavender,rnd()*.22),q+rr(-.22,.26)-(y-150)*.0013);mark(g,th,[[x,y,rr(1.4,2.4)],[x+cos(b)*l*.5+rr(-2,2),y+sin(b)*l*.5+rr(-2,2),rr(2.8,5)],[x+cos(b)*l,y+sin(b)*l,rr(1.2,2.4)]],c,{full:2.7,dry:.10,relief:.7,step:4})}};
 crown(820,-.42,4);
 // roots flow outwards as ribbons
 for(const[C,b]of[[[[222,350,15],[196,380,13],[130,394,10],[40,406,3]],'amber coral magenta violet'],[[[230,350,15],[262,380,13],[330,392,10],[416,400,3]],'amber coral violet blue'],[[[226,354,13],[222,390,11],[176,414,8],[96,428,2]],'coral violet blue'],[[[228,354,13],[240,390,11],[290,412,8],[366,426,2]],'coral magenta indigo teal']])ribbon(g,th,C,{bands:b,fray:[2,40],loose:5,folds:1.2});
 // seven boughs, each splitting towards the rim
 for(let k=0;k<7;k++){const a=-PI*(.94-.88*k/6)+rr(-.05,.05),d=rr(.60,.76),x=cx+cos(a)*rx*d,y=cy+34+sin(a)*ry*d,mx=lerp(root[0],x,.45)+rr(-6,6),my=lerp(root[1],y,.55)-14;const P=[[...root,8],[lerp(root[0],mx,.5),lerp(root[1],my,.6),7],[mx,my,5],[x,y,2.4]];ribbon(g,th,P,{bands:'orange brown bark',fray:[0,8],loose:0,folds:1.3,fine:20});tips.push([x,y]);for(const e of[-.5,.42]){const f=a+e*rr(.7,1),q=rr(.80,.94),u=cx+cos(f)*rx*q,v=cy+34+sin(f)*ry*q;mark(g,th,[[mx,my,3.4],[lerp(mx,u,.5)+rr(-5,5),lerp(my,v,.5)-6,2.6],[u,v,1.2]],th.brown,{to:th.orange,full:3.4,dry:.02,step:4});tips.push([u,v])}}
 ribbon(g,th,[[226,376,31],[222,350,20],[225,322,15],[227,296,13]],{bands:'amber orange brown bark',fray:[10,8],loose:3,folds:1.7,fine:18});
 crown(700,.10,11);
 // synapses
 for(let k=0;k<26;k++){const a=pick(tips),b=pick(tips);if(hypot(a[0]-b[0],a[1]-b[1])>104||a==b)continue;g.strokeStyle=rgb(L2(th,th.gold,th.indigo),.75);g.lineWidth=1.1;g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2-14,b[0],b[1]);g.stroke();for(const p of[a,b]){glow(g,th.amber,p[0],p[1],0,11,.7);g.fillStyle=rgb(th.ivory);g.beginPath();g.arc(p[0],p[1],2.4,0,TAU);g.fill()}}
 // brain wave on one side, muscle burst on the other
 const wave=(f,c)=>{for(const[w,a]of[[7,.16],[2.6,1]]){g.strokeStyle=rgb(c,a);g.lineWidth=w;g.beginPath();for(let i=0;i<=120;i++)g.lineTo(...f(i/120));g.stroke()}};
 wave(t=>[lerp(204,34,t),lerp(388,410,t)+sin(t*22)*8*sin(PI*cl(t*1.05))],L2(th,th.teal,hex('#4FA08E')));wave(t=>[lerp(250,420,t),lerp(388,404,t)+sin(t*96)*13*pow(sin(PI*cl(t*1.3-.12)),2)],L2(th,th.gold,th.coral))}];

// Sentinel-X: one message on one sheet, broken before it arrives
SCENES['sentinel-x']=[500,350,(g,th)=>{reseed(58);g.save();g.translate(250,175);g.rotate(-.2);g.strokeStyle=rgb(L2(th,th.lavender,th.indigo),.30);g.lineWidth=1;for(let k=-7;k<8;k++){g.beginPath();g.moveTo(k*30+rr(-2,2),rr(-150,-104));g.lineTo(k*30+rr(-2,2),rr(104,150));g.stroke()}for(let k=-4;k<5;k++){g.beginPath();g.moveTo(rr(-240,-206),k*30);g.lineTo(rr(200,240),k*30+rr(-2,2));g.stroke()}g.restore();
 for(const[C,c,t]of[[[[20,262,10],[130,226,13],[250,190,8]],'indigo','violet'],[[[486,96,8],[400,130,14],[300,168,8]],'coral','magenta'],[[[60,96,6],[150,120,10],[220,156,6]],'blue','teal']])mark(g,th,C,th[c],{to:th[t],dry:.4,full:1.8});
 const box=[[70,86],[398,38],[440,250],[104,304]],S=[];for(let k=0;k<13;k++){const u=rr(.06,.94),v=rr(.08,.92);S.push([lerp(lerp(70,398,u),lerp(104,440,u),v),lerp(lerp(86,38,u),lerp(304,250,u),v)])}
 const route=[[60,246],[128,206],[190,232],[236,170],[300,186],[342,118],[430,96]],paintRoute=()=>{const R=route.map(p=>[...p,9]);mark(g,th,R,th.coral,{to:th.violet,dry:.01,full:3.4,relief:.7});for(const[a,b,c]of[[104,132,60],[118,150,44],[250,226,66],[262,244,40],[330,212,52]])mark(g,th,[[a,b,2.4],[a+c,b-c*.15,2.4]],mix(th.indigo,th.paperShade,.35),{dry:.04,full:4,relief:.3})};
 shatter(S,box).sort((a,b)=>a[0][0]-b[0][0]).forEach(([p,P],i)=>{if(P.length<3)return;const e=pow(cl((p[0]-90)/320),1.1),lost=i==8||i==11,dx=(p[0]-230)*.20*(.4+e)+rr(-4,4),dy=(p[1]-172)*.30*(.4+e)+rr(-10,10)*e;if(lost)return;g.save();g.translate(p[0]+dx,p[1]+dy);g.rotate(rr(-.34,.34)*(.15+e));const k=1-.10*e;g.scale(k,k);g.translate(-p[0],-p[1]);const Q=P.map(v=>[lerp(v[0],p[0],.05),lerp(v[1],p[1],.05)]),R=scrap(g,th,Q,{lift:11,tear:1.7,dir:rr(-.4,.8)});g.clip(poly(R.map(v=>[lerp(v[0],p[0],.03),lerp(v[1],p[1],.03)])));paintRoute();const G=g.createLinearGradient(p[0]-50,p[1]-50,p[0]+50,p[1]+50);G.addColorStop(0,'rgba(255,255,255,.16)');G.addColorStop(1,rgb(th.violet,.05+.30*rnd()));g.fillStyle=G;g.fillRect(0,0,500,350);g.restore()});
 for(let k=0;k<21;k++){const t=rnd();shard(g,th,lerp(292,474,t)+rr(-16,16),lerp(180,70,t)+rr(-92,128)*(.3+t*.8),rr(4,17),pick([th.coral,th.orange,th.coral,th.magenta,th.paper]))}dust(g,th,20,16,460,310,36,.10)}];

// Project Argus: an eye made of everything it heard
SCENES.argus=[900,330,(g,th)=>{reseed(64);const cx=450,cy=166;dust(g,th,40,16,820,290,70,.08);
 ribbon(g,th,[[16,214,4],[130,232,18],[262,246,27],[380,274,30],[500,278,30],[640,238,26],[770,178,18],[886,146,4]],{bands:[[0,'violet blue teal'],[.4,'coral magenta violet indigo'],[.7,'amber coral violet blue'],[1,'pink violet']],fray:[110,110],loose:26,folds:1.8});
 // the white, painted in layers
 const E=new Path2D('M252 196C320 96 392 74 458 74C540 74 610 110 664 176C600 232 530 262 452 262C372 262 306 240 252 196Z');g.save();g.shadowColor=th.drop;g.shadowBlur=16*D;g.fillStyle=rgb(th.ivory);g.fill(E);g.restore();
 daub(g,E,[250,70,418,196],(x,y)=>atan2(y-cy,x-cx)+PI/2,(x,y)=>{const d=hypot((x-cx)/210,(y-cy)/104);return mix(mix(th.ivory,th.lavender,ss(.35,1,d)*.75),th.pink,ss(.7,1.05,d)*(x<cx?.6:.2))},{cell:7,fine:13,len:30,vary:.4,lift:th.lift,sink:th.sink});
 // the iris: ring over ring, each a different listener
 const r0=92,I=new Path2D();I.arc(cx,cy,r0,0,TAU);g.save();g.clip(E);g.save();g.shadowColor=th.drop;g.shadowBlur=14*D;g.fillStyle=rgb(th.indigo);g.fill(I);g.restore();
 const rings=th.set('sky amber orange coral magenta violet blue teal blue indigo');daub(g,I,[cx-r0,cy-r0,2*r0,2*r0],(x,y)=>atan2(y-cy,x-cx)+PI/2+.12,(x,y)=>{const q=hypot(x-cx,y-cy)/r0,a=atan2(y-cy,x-cx);return ramp(rings,cl((q-.36)/.64+.10*sin(a*3+q*9)+(noise(x*.06,y*.06)-.5)*.16))},{cell:5,fine:5,len:44,vary:.8,thick:2.4,lift:th.lift,sink:th.sink});
 for(let k=0;k<90;k++){const a=rnd()*TAU,q=rr(.44,.62)*r0,l=rr(8,30);g.strokeStyle=rgb(mix(th.amber,th.ivory,rnd()*.6),rr(.35,.9));g.lineWidth=rr(.6,2);g.beginPath();g.moveTo(cx+cos(a)*q,cy+sin(a)*q);g.lineTo(cx+cos(a+.12)*(q+l),cy+sin(a+.12)*(q+l));g.stroke()}
 g.fillStyle='#0E0930';g.beginPath();g.arc(cx,cy,39,0,TAU);g.fill();g.fillStyle='rgba(255,252,240,.96)';g.beginPath();g.ellipse(cx+20,cy-23,11,8,-.6,0,TAU);g.fill();g.beginPath();g.arc(cx-17,cy+17,3.6,0,TAU);g.fill();
 const Gs=g.createLinearGradient(0,72,0,150);Gs.addColorStop(0,rgb(th.sink,.75));Gs.addColorStop(1,rgb(th.sink,0));g.fillStyle=Gs;g.fillRect(240,70,440,90);g.restore();
 // lids that run off into the page
 ribbon(g,th,[[34,292,3],[128,262,14],[236,206,24],[330,116,28],[452,72,30],[574,90,28],[668,162,22],[760,216,15],[872,238,3]],{bands:[[0,'teal blue violet'],[.35,'lavender blue indigo violet'],[.65,'teal blue violet magenta coral'],[1,'amber coral pink']],fray:[90,100],shadow:12,loose:30,folds:1.9,stray:.9});
 ribbon(g,th,[[86,96,2],[196,120,8],[300,74,13],[440,30,15],[590,40,13],[716,104,9],[846,82,2]],{bands:[[0,'pink coral amber'],[.5,'violet magenta coral amber'],[1,'teal blue']],fray:[110,110],loose:16,folds:1.2})}];

// Aura: the sun going down over water, nothing asked of you
SCENES.aura=[450,390,(g,th)=>{reseed(36);const sx=268,sy=196,R=th.set(L2(th,'indigo violet magenta coral orange amber','lavender lavender pink coral orange amber'));
 for(let k=0;k<150;k++){const t=pow(rnd(),.85),y=lerp(34,212,t),half=lerp(112,184,sqrt(t))*rr(.35,1),x=225+rr(-34,34)*(.3+t),d=cl(1-hypot((x-sx)/300,(y-sy)/170)*.9+rr(-.10,.10));mark(g,th,[[x-half,y+rr(-3,3),4],[x-half*.3,y-5+rr(-4,4),rr(6,11)],[x+half*.4,y+rr(-4,4),rr(6,10)],[x+half,y+4,3]],ramp(R,cl(.12+t*.42+d*.42)),{full:1.7,dry:.35,relief:.7})}
 sun(g,th,sx,sy,58,{petals:0,halo:.75,reach:2.4,pale:1});for(const[y,w]of[[176,60],[190,74],[202,82]])mark(g,th,[[sx-w,y+3,1],[sx,y,3.4],[sx+w*.9,y-2,1]],mix(th.coral,th.pink,rnd()),{dry:.3,full:3});
 cloud(g,th,24,212,190,74,{ramp:L2(th,'indigo violet magenta pink ivory','lavender pink ivory ivory')});cloud(g,th,304,206,116,50,{ramp:L2(th,'violet magenta coral amber ivory','lavender pink ivory ivory')});
 // slow waves, each one a ribbon
 const W=[[214,'orange coral magenta violet',15,10],[242,'coral violet blue indigo',20,16],[272,'teal blue indigo violet',24,22],[306,'sky blue teal indigo',26,26],[338,'violet indigo blue teal',22,20]];W.forEach(([y,b,w,h],k)=>{const p=k*1.3;ribbon(g,th,[0,1,2,3,4,5,6].map(i=>{const t=i/6;return[lerp(22+k*6,430-k*10,t),y+sin(t*5.2+p)*h*.55-(t-.5)*(k-1)*9,w*pow(sin(PI*cl(t*.9+.05)),.6)+1]}),{bands:b,fray:[60,80],loose:8,folds:1.8,stray:.7})});
 for(let k=0;k<46;k++){const t=rnd(),y=lerp(216,330,t),w=lerp(16,64,t)*rr(.3,1),x=sx+rr(-1,1)*lerp(20,60,t);g.strokeStyle=rgb(mix(th.amber,th.ivory,rnd()),rr(.4,.95)*(1-t*.5));g.lineWidth=rr(1,3);g.beginPath();g.moveTo(x-w/2,y);g.quadraticCurveTo(x,y-3,x+w/2,y+1);g.stroke()}
 dust(g,th,60,20,320,90,22,.12)}];

// Clarify: a tangle that slowly becomes one answer
SCENES.clarify=[900,300,(g,th)=>{reseed(143);const cx=752,cy=150,r=92,B=['coral orange amber','violet indigo blue','amber orange coral','blue sky teal','magenta pink violet','indigo violet lavender','coral magenta violet'];
 // seven arguments talking over each other
 B.forEach((b,k)=>{const P=[],a=rnd()*TAU,turns=[2.2,1.6,2.8,1.9,2.5,1.4,2.1][k],way=k%2?1:-1,ax=rr(62,104),by=rr(66,100),n=30;for(let i=0;i<=n;i++){const t=i/n,z=1-ss(.10,.86,t),q=a+way*(1-pow(1-t,1.9))*TAU*turns;P.push([lerp(150,566,t)+cos(q)*ax*z,150+sin(q)*by*z+(k-3)*8*ss(.55,1,t),lerp(4+k%4*2.4,6.5,t)])}ribbon(g,th,P,{bands:b,fray:[46,30],loose:3,folds:1.0,shadow:5,wave:.05,stray:1.3})});
 // which settle into one line and close the circle
 ribbon(g,th,[[498,156,30],[570,172,30],[640,214,24],[704,238,20],[770,242,18],[836,196,18],[848,120,18],[796,64,18],[716,62,18],[664,116,17],[666,178,15],[700,226,9]],{bands:[[0,'coral violet blue teal'],[.3,'magenta violet blue teal'],[.6,'orange amber gold'],[1,'amber teal blue']],fray:[60,60],shadow:12,loose:14,folds:1.6,stray:.5});
 mark(g,th,[[712,152,9],[728,170,11],[744,188,10],[766,156,9],[806,104,6]],L2(th,th.ivory,th.ink),{dry:.03,full:4.2,relief:.5});
 for(let k=0;k<16;k++)shard(g,th,rr(40,430),rr(24,276),rr(3,9),pick([th.coral,th.amber,th.violet,th.paper]));dust(g,th,470,20,400,260,34,.12)}];

// Artisti: a flower still wet from the brush
SCENES.artisti=[430,520,(g,th)=>{reseed(72);const cx=206,cy=196;for(let k=0;k<16;k++){const a=k/16*TAU+rr(-.2,.2),l=rr(130,184);mark(g,th,[[cx+cos(a)*70,cy+sin(a)*60,10],[cx+cos(a+.1)*l*.8,cy+sin(a+.1)*l*.75,16],[cx+cos(a+.16)*l,cy+sin(a+.16)*l*.92,6]],pick(th.set('violet indigo blue teal magenta')),{dry:.5,full:1.4,alpha:.75})}
 // stem and drips
 ribbon(g,th,[[206,236,9],[214,320,10],[196,392,10],[214,470,7]],{bands:'teal green blue',fray:[2,20],loose:4,folds:1.1});
 for(const[x,y,l,c]of[[150,300,84,'magenta'],[118,262,58,'coral'],[262,296,106,'pink'],[286,270,60,'amber'],[178,316,60,'violet']]){ribbon(g,th,[[x,y-26,5],[x+.6,y+l*.5,3],[x,y+l,3.4]],{bands:[[0,c+' '+c]],fray:[0,0],loose:0,folds:.8,fine:12,wave:0});g.fillStyle=rgb(th.tone(th[c],.1));g.beginPath();g.ellipse(x,y+l+2,5.2,8,0,0,TAU);g.fill();g.fillStyle=rgb(th.ivory,.8);g.beginPath();g.ellipse(x-1.6,y+l,1.2,2.6,0,0,TAU);g.fill()}
 // three rings of petals, back to front
 const petal=(a,l,w,R)=>{const p=(q,s)=>[cx+cos(a)*q-sin(a)*s,cy+(sin(a)*q+cos(a)*s)*.92],F=new Path2D(),b=rr(-.12,.12)*l;F.moveTo(...p(16,-7));F.bezierCurveTo(...p(l*.35,-w),...p(l*.8,-w*.95+b),...p(l,b+rr(-6,6)));F.bezierCurveTo(...p(l*.86,w*.8+b),...p(l*.35,w),...p(16,7));F.closePath();g.save();g.shadowColor=th.drop;g.shadowBlur=9*D;g.fillStyle=rgb(R[1]);g.fill(F);g.restore();daub(g,F,[cx-l-20,cy-l-20,2*l+40,2*l+40],(x,y)=>atan2((y-cy)/.92,x-cx)+(noise(x*.04,y*.04)-.5)*.5,(x,y)=>{const dx=x-cx,dy=(y-cy)/.92,q=hypot(dx,dy)/l,s=(-dx*sin(a)+dy*cos(a))/w;if(q>1.15||abs(s)>1.3||dx*cos(a)+dy*sin(a)<0)return null;return th.tone(ramp(R,cl(q+.10*sin(s*9+a*5))),.24-abs(s)*.5+.22*sin(s*13+a*3))},{cell:6,fine:20,len:44,vary:.8,thick:2.4,lift:th.lift,sink:L2(th,hex('#3A0A4C'),th.sink)})};
 const P1=th.set('coral magenta pink lavender'),P2=th.set('amber coral pink pink ivory'),P3=th.set('orange amber coral magenta pink');
 for(let k=0;k<11;k++)petal(k/11*TAU+.2+rr(-.09,.09),rr(140,172),rr(26,34),k%4==1?th.set('violet indigo blue sky'):P1);for(let k=0;k<10;k++)petal(k/10*TAU+.5+rr(-.10,.10),rr(108,138),rr(22,30),k%5==2?P3:P2);for(let k=0;k<8;k++)petal(k/8*TAU+rr(-.12,.12),rr(66,92),rr(15,21),P3);
 g.save();g.shadowColor=th.drop;g.shadowBlur=10*D;g.fillStyle=rgb(hex('#24103F'));g.beginPath();g.ellipse(cx,cy,30,27,0,0,TAU);g.fill();g.restore();for(let k=0;k<150;k++){const q=sqrt(k/150)*31,a=k*2.4;g.fillStyle=rgb(ramp([hex('#4A1F6B'),th.magenta,th.orange,th.amber,th.gold],q/31+rr(-.2,.2)));g.beginPath();g.arc(cx+cos(a)*q,cy+sin(a)*q*.9,rr(1.1,2.5),0,TAU);g.fill()}
 // the brush that did it
 ribbon(g,th,[[20,452,3],[96,486,13],[186,478,17],[270,440,13],[304,418,7]],{bands:[[0,'violet blue teal'],[.5,'pink magenta violet blue'],[1,'amber coral magenta']],fray:[70,4],loose:10,folds:1.5});
 g.save();g.translate(302,420);g.rotate(-.62);const H=new Path2D('M-16 0C-4 -13 14 -13 30 -9L30 9C14 13 -4 13 -16 0Z');daub(g,H,[-18,-14,50,28],()=>0,(x,y)=>ramp(th.set('coral magenta violet brown'),(x+16)/46),{cell:4,fine:3,len:22,vary:1,lift:th.lift,sink:th.sink});const M=new Path2D('M30 -9L56 -7.5L56 7.5L30 9Z');daub(g,M,[28,-10,30,20],()=>PI/2,(x,y)=>mix(hex('#F4F0FF'),hex('#7C7AA8'),cl(abs(y+3)/9)),{cell:3,fine:3,len:8,vary:.4});const T=new Path2D('M56 -7.5C90 -8.5 120 -5 142 -1.5C144 0 144 1 142 2C120 5.5 90 8.5 56 7.5Z');daub(g,T,[56,-9,90,18],()=>0,(x,y)=>th.tone(mix(th.orange,th.brown,cl((x-60)/80)),-y*.09),{cell:4,fine:3,len:26,vary:.7,lift:th.lift,sink:hex('#3A0F2E')});g.restore();dust(g,th,20,20,390,480,30,.10)}];

// ---- what I work with ----
const label=(g,th,text,x,y,w,h,size)=>{scrap(g,th,[[x,y+8],[x+w*.45,y+3],[x+w,y],[x+w-7,y+h*.55],[x+w+4,y+h-4],[x+w*.5,y+h+1],[x+6,y+h+6]],{lift:11,tear:3.4});hand(g,th,text,x+w/2+1,y+h/2+size*.31,size,{rot:-.022,c:hex('#241A4A'),align:'center'})};
SCENES.tools=[900,170,(g,th)=>{reseed(33);dust(g,th,60,12,800,140,50,.10);ribbon(g,th,[[886,40,4],[770,84,20],[620,118,27],[460,92,28],[300,80,30],[150,116,28],[30,154,12]],{bands:[[0,'amber coral pink'],[.35,'coral magenta violet blue'],[.7,'teal blue indigo violet'],[1,'violet blue teal']],fray:[110,40],loose:26,folds:1.9,stray:1.2});label(g,th,'What I work with',46,36,400,86,53)}];

// six strands out of one tail, one for each kind of tool, level with the six lines beside them
SCENES.strands=[380,372,(g,th)=>{reseed(15);const C=['coral orange amber','magenta pink coral','teal green sky','blue sky teal','amber gold orange','violet lavender blue'],sign=[
  c=>{g.beginPath();g.moveTo(-7,-9);g.lineTo(-17,0);g.lineTo(-7,9);g.moveTo(7,-9);g.lineTo(17,0);g.lineTo(7,9);g.moveTo(3,-12);g.lineTo(-3,12);g.stroke()},
  c=>{for(const y of[7,0,-7]){g.beginPath();g.moveTo(-16,y);g.lineTo(0,y-8);g.lineTo(16,y);g.lineTo(0,y+8);g.closePath();if(y==-7){g.fillStyle=c;g.fill()}g.stroke()}},
  c=>{g.beginPath();g.moveTo(-11,10);g.bezierCurveTo(-23,10,-22,-5,-11,-4);g.bezierCurveTo(-9,-17,9,-16,10,-5);g.bezierCurveTo(22,-6,22,10,11,10);g.closePath();g.stroke()},
  c=>{g.beginPath();g.ellipse(0,-9,14,5.4,0,0,TAU);g.moveTo(-14,-9);g.lineTo(-14,10);g.ellipse(0,10,14,5.4,0,PI,0,true);g.lineTo(14,-9);g.moveTo(-14,.5);g.ellipse(0,.5,14,5.4,0,PI,0,true);g.stroke()},
  c=>{star(g,th,0,0,19,{c:th.amber});star(g,th,14,-13,7,{c:th.coral})},
  c=>{g.beginPath();for(let k=0;k<32;k++){const a=(k+.5)/32*TAU,q=k%4<2?16.5:11.5;g.lineTo(cos(a)*q,sin(a)*q)}g.closePath();g.stroke();g.beginPath();g.arc(0,0,5,0,TAU);g.stroke()}];
 const Y=k=>24+64*k;[0,5,1,4,2,3].forEach(k=>{const y=Y(k),m=186+(k-2.5)*13;ribbon(g,th,[[10,70+k*9,7],[66,120+k*13,10],[132,m+10,12],[206,lerp(m,y,.55),13],[266,lerp(m,y,.95),11],[318,y,7]],{bands:[[0,'violet blue indigo'],[.45,'violet indigo blue'],[1,C[k]]],fray:[60,34],loose:7,folds:1.2,shadow:7})});
 sign.forEach((f,k)=>{const c=th.set(C[k])[th.light?0:1];g.save();g.translate(350,Y(k));g.strokeStyle=rgb(L2(th,mix(c,th.ivory,.2),th.tone(c,-.35)));g.lineWidth=3.2;f(rgb(c,.35));g.restore()});dust(g,th,20,10,300,350,26,.10)}];

// ---- experience ----
SCENES.path=[900,230,(g,th)=>{reseed(52);
 ridge(g,th,250,196,670,120,{n:11,ramp:L2(th,'deep indigo violet magenta coral','lavender lavender pink ivory'),mist:'violet'});ridge(g,th,-20,214,640,112,{n:10,ramp:L2(th,'night deep indigo violet pink amber','violet lavender pink amber'),mist:'indigo'});ridge(g,th,470,222,450,84,{n:8,ramp:L2(th,'night deep blue violet coral','indigo sky lavender ivory'),mist:'indigo'});
 for(const[x,w,h]of[[-10,330,56],[360,220,44],[580,330,60]])cloud(g,th,x,226,w,h,{ramp:L2(th,'indigo violet magenta pink','lavender pink ivory ivory')});melt(g,{bottom:36,left:70,right:70});dust(g,th,60,10,780,90,46,.12);
 label(g,th,'Experience and learning',30,26,536,88,54)}];
// out hunting: the small one, high up, after the next bright thing
SCENES.hunt=[360,440,(g,th)=>{reseed(29);night(g,th,180,150,10,{reach:300,n:170,len:120,margin:66});dust(g,th,24,16,312,400,46,.05);
 const sx=66,sy=100,light=[-.5,-.86],o={x:198,y:130,s:.42,flip:1,rot:.22,mouth:'open',mood:'look',gaze:[19,-1],sunny:[sx,sy,20,150,.5],crest:{a:-.66,k:.46,f:2.6,L:.66}};
 wind(g,th,[[18,190,8],[70,226,18],[130,248,16],[190,250,8]],{n:16,w:.7,a:.6});wind(g,th,[[210,330,5],[270,304,13],[330,318,8]],{n:14,w:.7,a:.6});
 arc(g,th,sx,sy,50,54,0,.9,5.0,{w:1.1,dry:4,stars:[[.62,9]]});
 const C=[[214,162,40],[252,212,33],[250,256,31],[204,286,32],[134,300,29],[84,330,24],[98,374,23],[176,384,24],[244,378,21],[300,356,15],[316,320,11],[294,297,8],[271,309,6],[277,329,4],[291,327,1.8]];
 const B=body(g,th,C,{light,loose:9,stray:.45,tip:4,cap:0,point:9,bands:SILK});
 for(const[t,r]of[[.225,8.5],[.305,8.5],[.385,8.5],[.465,8.5]]){const i=round(t*B.N),x=B.S.x[i],y=B.S.y[i];glow(g,th.amber,x,y,1,r*3,.75);sun(g,th,x,y,r,{petals:0,halo:0,pale:1})}
 const F=head(g,th,o);nape(g,th,B,F,{inner:22,reach:56,n:360});mantle(g,th,B,{sd:-1,light:[.5,-.86],set:[[80,.62,70,9,.03,.45,.8],[58,.84,82,10,.08,.55,.8]]});face(g,th,o);
 reseed(L2(th,253014006,1677231779));
 sun(g,th,sx,sy,19,{petals:0,halo:.6,reach:2.8});whirl(g,th,sx,sy,19,{n:110,out:1.7,w:1.2});
 billow(g,th,6,444,240,58,{light:[-.3,-.95]});billow(g,th,96,446,258,56,{light:[-.3,-.95]});melt(g,{bottom:22})}];

// ---- still curious ----
SCENES.curious=[900,450,(g,th)=>{reseed(84);const sx=770,sy=130,r=50,light=[.5,-.86];night(g,th,sx,sy,230,{reach:480});dust(g,th,40,20,820,300,96,.04);
 glow(g,th.orange,sx,sy,r,270,th.light?.18:.28);
 constellation(g,th,[[486,46,3.6],[528,30,2.6],[572,42,4.6],[604,74,3],[606,112,3.6],[574,140,2.6]],[[0,1],[1,2],[2,3],[3,4],[4,5]],{a:.45});
 arc(g,th,sx,sy,120,112,0,-3.5,.35,{w:1.6,stars:[[.66,14]]});
 sun(g,th,sx,sy,r,{petals:0,halo:.55,reach:2.6});whirl(g,th,sx,sy,r,{n:170,out:1.42});
 billow(g,th,590,250,370,62,{far:.10,light:[.1,-1]});
 // mountains, far to near: the far ones are nearly air
 const air=(n,k)=>mix(th[n],L2(th,mix(th.night,th.indigo,.22),[255,255,255]),k);Object.assign(th,{f0:air(L2(th,'deep','lavender'),.5),f1:air('indigo',L2(th,.52,.74)),f2:air('violet',L2(th,.50,.66)),f3:air('magenta',L2(th,.52,.62)),f4:air('coral',L2(th,.42,.55))});
 ridge(g,th,440,430,540,226,{n:9,floor:450,ramp:'f0 f1 f2 f3 f4',mist:'f1',side:false});ridge(g,th,-60,424,470,180,{n:8,floor:450,ramp:'f0 f1 f1 f2 f3',mist:'f1'});
 billow(g,th,560,384,420,66,{far:.14,light:[.3,-.95]});billow(g,th,-70,380,330,60,{far:.22,light:[.6,-.8]});
 ridge(g,th,500,412,440,120,{n:9,floor:450,ramp:L2(th,'deep indigo violet magenta coral','lavender lavender pink ivory'),mist:'violet',side:false});ridge(g,th,-30,400,400,92,{n:7,floor:450,ramp:L2(th,'deep indigo violet magenta','lavender lavender pink ivory'),mist:'violet'});
 const o={x:596,y:206,s:.45,rot:-.16,mouth:'shut',mood:'look',gaze:[19,-3],sunny:[sx,sy,r,300,.55],smile:.5,crest:{a:-.12,k:.46,f:2.1,L:.84}};
 const C=[[600,226,54],[582,286,57],[532,344,60],[434,372,55],[322,358,43],[240,314,32],[208,254,25],[230,198,19],[280,176,15],[322,200,12],[320,240,10],[288,252,8],[266,234,5.5],[270,216,3.4],[282,214,1.6]];
 const B=body(g,th,C,{light,loose:9,stray:.45,tip:4,cap:0,point:9,bands:SILK});
 const F=head(g,th,o);nape(g,th,B,F,{inner:24,reach:64,n:400});
 mantle(g,th,B,{sd:1,light:[-.3,-.95],set:[[300,.45,200,21,.10,.30,.9],[262,.75,196,21,.16,.34,1],[232,.25,190,21,.06,.32,.9],[196,.62,184,20,.16,.36,1],[164,.10,170,19,.04,.32,.9],[132,.55,164,18,.18,.40,1],[98,.15,140,16,.08,.36,.9]]});
 face(g,th,o);
 ridge(g,th,330,418,620,92,{n:11,floor:450,ramp:L2(th,'night deep indigo violet pink amber','violet lavender pink amber'),mist:'indigo',side:false});
 billow(g,th,-60,462,400,58,{light:[.6,-.8]});billow(g,th,500,464,470,56,{light:[.1,-1]});melt(g,{bottom:36,left:60,right:60});
 reseed(L2(th,1745579901,277609204));mark(g,th,[[48,118,30],[170,104,40],[300,100,40],[432,82,28]],th.coral,{to:th.orange,dry:.08,full:4.4,relief:.38,thick:1.25});
 hand(g,th,'Still curious?',70,128,72,{rot:-.07,c:hex(L2(th,'#1A1140','#33245E'))})}];

// ---- links ----
const OCTO='M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12';
const link=(name,text,w,a,b,icon)=>{SCENES[name]=[w,58,(g,th)=>{reseed(w);mark(g,th,[[8,31,18],[w*.35,28,22],[w*.7,30,22],[w-8,28,17]],th.tone(th[a],-.18),{to:th.tone(th[b],-.18),dry:.05,full:4.2,relief:.55});g.save();g.translate(22,17);const c=L2(th,'#FFF9EE','#2B1C58');g.fillStyle=g.strokeStyle=c;icon(g);g.restore();hand(g,th,text,56,39.5,30,{c:hex(c)})}]};
link('to-email','Email me',178,'coral','magenta',g=>{g.lineWidth=2.4;g.strokeRect(0,3,24,18);g.beginPath();g.moveTo(1,5);g.lineTo(12,14);g.lineTo(23,5);g.stroke()});
link('to-linkedin','LinkedIn',172,'blue','indigo',g=>{g.fillRect(0,8.5,5,14.5);g.beginPath();g.arc(2.5,3.4,2.9,0,TAU);g.fill();g.beginPath();g.moveTo(8.5,8.5);g.lineTo(13.2,8.5);g.lineTo(13.2,10.6);g.bezierCurveTo(15.6,6.8,24,6.9,24,14.4);g.lineTo(24,23);g.lineTo(19.1,23);g.lineTo(19.1,15.4);g.bezierCurveTo(19.1,11.4,13.4,11.6,13.4,15.6);g.lineTo(13.4,23);g.lineTo(8.5,23);g.closePath();g.fill()});
link('to-github','GitHub',154,'violet','indigo',g=>g.fill(new Path2D(OCTO)));
