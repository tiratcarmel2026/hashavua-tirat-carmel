// Vehicles, people and animals: procedural models.
import * as THREE from 'three';
import {Mat} from './look.js';
import {Geo,C,label,canvas,tex,rnd} from './world.js';
import {carGeo,wheelGeo,tinted,finish,paint,MODELS} from './cars.js';
const GL=C('#34495a'),BL=C('#17181b'),HUB=C('#aeb4b9'),Y=C('#f2c200'),WH=C('#f3f3f1'),RD=C('#c4171d');
const matte=new Mat({vertexColors:true});
export const lightMats={head:new THREE.MeshBasicMaterial({color:'#fff6df'}),tail:new THREE.MeshBasicMaterial({color:'#a31218'}),red:new THREE.MeshBasicMaterial({color:'#ff2020'}),blue:new THREE.MeshBasicMaterial({color:'#2a6bff'}),off:new THREE.MeshBasicMaterial({color:'#3a3f55'})};
const wheelG=r=>{const G=new Geo;G.cyl(0,0,0,r,r,.26,14,BL,0,Math.PI/2);G.cyl(0,0,0,r*.6,r*.6,.28,8,HUB,0,Math.PI/2);return G.build()};
export const SPEC={
  car:{he:'רכב פרטי',L:4.4,W:1.8,max:33,acc:8,cam:6.3,eye:[-.36,1.15,.1],wb:2.6},
  police:{he:'ניידת משטרה',L:4.7,W:1.9,max:42,acc:11,cam:7,eye:[-.38,1.36,.2],wb:2.8,em:1},
  patrol:{he:'שיטור עירוני',L:4.7,W:1.9,max:38,acc:10,cam:7,eye:[-.38,1.36,.2],wb:2.8,em:1},
  amb:{he:'אמבולנס',L:5.7,W:2.1,max:37,acc:9,cam:10,eye:[-.45,1.95,1.5],wb:3.5,em:1},
  fire:{he:'כבאית',L:8,W:2.5,max:31,acc:6.5,cam:13,eye:[-.6,2.35,3.1],wb:4.6,em:1},
  bus:{he:'אוטובוס קו 49',L:12,W:2.55,max:24,acc:4.6,cam:17,eye:[-.7,2.2,5.3],wb:6.2}};
const geoCache={};
function body(type,col){const key=type+col;if(geoCache[key])return geoCache[key];const G=new Geo,c=C(col),dk=C('#3b4046');
  const wheels=[];
  const wh=(r,w,...zs)=>zs.forEach(z=>{for(const s of[-1,1])wheels.push([s*w,r,z,r])});
  const arch=(r,w,...zs)=>zs.forEach(z=>{for(const s of[-1,1])G.cyl(s*w,r+.03,z,r+.09,r+.09,.12,14,C('#101113'),0,Math.PI/2)});
  if(type==='amb'){G.loft([[2.8,.4,.8,.9,.9,.8],[2.6,.3,1.05,1.12,1,.86],[2,.28,1.2,1.3,1.03,.9],[1.2,.28,1.3,2.2,1.03,.86],[.9,.28,1.3,2.5,1.03,.9],[-2.8,.32,1.3,2.5,1.03,.92]],(i,k)=>i<0?WH:(i===2&&k>0&&k<4)||(i===3&&(k===1||k===3))?GL:c);
    for(const x of[-1.035,1.035]){{for(let i=0;i<12;i++)for(const j of[0,1])G.box(x,.95+j*.15,-2.55+i*.3,.02,.15,.3,(i+j)%2?RD:WH)};G.box(x*.97,1.95,-.6,.05,.42,1.2,GL)}G.box(0,1.3,-2.81,.04,2,.03,dk);for(const x of[-.48,.48])G.box(x,1.85,-2.82,.6,.5,.03,GL);G.box(0,.85,-2.82,1.9,.22,.03,RD);G.box(0,1.12,2.72,1.5,.16,.05,RD);G.box(0,.5,-2.83,.52,.13,.03,Y);G.box(0,2.55,.7,1.4,.1,.35,dk);arch(.38,.98,1.9,-1.75);wh(.38,.95,1.9,-1.75)}
  if(type==='fire'){G.loft([[4,.5,1.3,2.55,1.22,1.12],[3.85,.45,1.35,2.85,1.24,1.14],[2,.45,1.4,2.9,1.24,1.16]],(i,k)=>i===-1?c:(i>=0&&(k===1||k===3))?GL:c);G.box(0,2.05,4,2.05,.85,.06,GL);G.box(0,.75,4.02,2.4,.45,.14,WH);G.box(0,1.35,4.02,1.7,.35,.06,BL);
    G.box(0,1.75,-1,2.46,2.3,5.7,c);for(const x of[-1.24,1.24]){for(const z of[1,-.6,-2.2])G.box(x,1.75,z,.03,1.35,1.4,C('#b9bec2'));G.box(x,.98,-.9,.04,.16,5.8,Y)}G.box(0,1.8,-3.87,1.5,1.7,.04,C('#b9bec2'));G.box(0,.8,-3.88,2.4,.3,.05,Y);
    for(const x of[-.32,.32])G.box(x,3.12,-.9,.09,.1,6.2,HUB);for(let i=0;i<12;i++)G.box(0,3.12,-3.8+i*.52,.62,.06,.06,HUB);G.box(0,2.98,2.7,1.9,.1,.4,dk);G.box(0,.52,-3.9,.52,.13,.03,Y);arch(.5,1.16,2.75,-2.1);wh(.5,1.12,2.75,-2.1)}
  if(type==='bus'){G.box(0,1.75,0,2.5,2.65,11.8,c);G.box(0,3.2,-.6,2,.3,8.5,c);for(const x of[-1.26,1.26]){G.box(x,2.05,-.2,.03,1.15,11,GL);for(let i=-4;i<5;i++)G.box(x*1.006,2.05,i*1.2,.03,1.2,.07,C('#0e151a'));G.box(x,.55,0,.03,.16,11.4,WH)}G.box(1.27,1.5,4.6,.03,2.1,1.2,GL);G.box(1.27,1.5,-.4,.03,2.1,1.3,GL);G.box(0,1.95,5.91,2.3,1.5,.05,GL);G.box(0,2.1,-5.91,2,.9,.04,GL);G.box(0,.5,5.93,.52,.13,.03,Y);for(const x of[-1.45,1.45])G.box(x,2.35,5.9,.2,.5,.1,BL);arch(.48,1.2,3.3,-2.9);wh(.48,1.14,3.3,-2.9)}
  return geoCache[key]={g:finish(G.build(.55),(r,g,b)=>Math.abs(r-GL.r)+Math.abs(g-GL.g)+Math.abs(b-GL.b)<.004),wheels}}
const wg={},txt={};const T=(s,...a)=>txt[s]??=new Mat({map:label(s,...a),transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
// Mostly white and silver, as on Israeli streets.
const CAR=['#cdd0d3','#cdd0d3','#c6cacd','#d2d2ce','#cdd0d3','#8f959b','#8d9297','#54585d','#17191c','#1b2a44','#7d1218'],MOD=Object.keys(MODELS);export const pickCar=()=>[MOD[Math.floor(rnd()*3)],CAR[Math.floor(rnd()*CAR.length)]];
// soft contact shadow under every vehicle
export const blobM=new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-14,polygonOffsetUnits:-60,alphaMap:null,map:tex(canvas(64,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.filter='blur(7px)';g.fillStyle='#000';g.fillRect(12,12,w-24,h-24)}),false)}),blobG=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
export function makeVehicle(type,color,simple,model){const S=SPEC[type],o=new THREE.Group,pc=type==='car'?pickCar():null,col=color||{car:pc?.[1],police:'#cdd0d3',patrol:'#cdd0d3',amb:'#d6e021',fire:'#b8141b',bus:'#1d9a55'}[type];
  if(type==='car'||type==='police'||type==='patrol')return modern(o,type,S,model||(pc?pc[0]:'suv'),col);
  const{g,wheels}=body(type,col);
  const m=new THREE.Mesh(g,paint);m.castShadow=true;m.receiveShadow=true;o.add(m);o.userData={type,wheels:[],S};blobFor(o,S);
  for(const[x,y,z,r]of wheels){const w=new THREE.Mesh(wg[r]??=wheelG(r),matte);w.position.set(x,y,z);w.rotation.order='YXZ';o.add(w);o.userData.wheels.push({w,f:z>0,r})}
  const L=S.L/2,big=type==='bus'||type==='fire',hy=type==='amb'?.95:big?.85:.64,bx=(x,y,z,w,h,d,mt)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mt);q.position.set(x,y,z);o.add(q);return q},hx=S.W*.36,zf=type==='bus'?5.94:type==='fire'?4.1:L-.1;
  for(const s of[-1,1]){bx(s*hx,hy,zf,.3,.13,.08,lightMats.head);bx(s*hx,hy+.12,-(type==='bus'?5.93:type==='fire'?3.9:type==='amb'?2.82:L-.02),.26,.16,.06,lightMats.tail)}
  if(S.em){const y=type==='police'?1.7:type==='amb'?2.66:3.1,z=type==='police'?-.3:type==='amb'?.7:2.7,w=type==='police'?.5:.65;o.userData.bar=[bx(-w*.62,y,z,w,.14,.26,lightMats.off),bx(w*.62,y,z,w,.14,.26,lightMats.off)]}
  const dec=(s,w,h,x,y,z,r,a)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),T(s,...a));q.position.set(x,y,z);q.rotation.y=r;o.add(q)};
  if(!simple||type!=='car'){const H=Math.PI/2;if(type==='police')for(const s of[-1,1]){dec('משטרת ישראל',1.7,.3,s*.935,.73,.1,s*H,[384,64,null,'#0F1C70',.85]);dec('POLICE',.8,.2,s*.935,.73,-1.35,s*H,[192,48,null,'#0F1C70',.85])};
    if(type==='amb')for(const s of[-1,1]){dec('טיפול נמרץ',1.9,.4,s*1.05,1.5,-1.1,s*H,[256,54,null,'#c4171d',.9]);dec('101',.6,.4,s*1.05,1.5,.6,s*H,[96,64,null,'#c4171d',.95])};
    if(type==='fire'){for(const s of[-1,1])dec('כבאות והצלה',3.2,.42,s*1.245,2.68,-1,s*H,[384,52,null,'#fff',.85]);for(const s of[-1,1]){dec('חירום 102',1.3,.3,s*1.262,.98,-3,s*H,[256,60,null,'#b8141b',.85]);dec('14',.7,.55,s*1.245,1.9,2.3,s*H,[96,76,null,'#fff',.9])}dec('כבאות והצלה',1.6,.28,0,1.36,4.07,0,[256,46,null,'#fff',.85])}
    if(type==='bus'){dec('49 חוף הכרמל',2,.34,0,2.9,5.915,0,[384,64,'#111','#ffb02e',.8]);for(const s of[-1,1])dec('49 חוף הכרמל',2.2,.32,s*1.28,2.86,3.2,s*H,[384,64,'#111','#ffb02e',.8])}}
  return o}
const tint={};
function modern(o,type,S,model,col){const m=carGeo(model),q=new THREE.Mesh(tint[model+col]??=tinted(m.g,col),paint);q.castShadow=q.receiveShadow=true;o.add(q,new THREE.Mesh(m.hd,lightMats.head),new THREE.Mesh(m.tl,lightMats.tail));o.userData={type,wheels:[],S,model,col};
  for(const[x,y,z,r]of m.wheels){const w=new THREE.Mesh(wheelGeo(r),paint);w.position.set(x,y,z);w.rotation.order='YXZ';w.castShadow=true;o.add(w);o.userData.wheels.push({w,f:z>0,r})}
  blobFor(o,S);
  if(type==='police'||type==='patrol'){const city=type==='patrol',H=Math.PI/2,pl=(w,h,x,y,z,mt)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mt);p.position.set(x,y,z);p.rotation.y=Math.sign(x)*H;o.add(p)};for(const s of[-1,1]){pl(1.86,.13,s*.943,.56,.03,city?cyanM:blueM);pl(1.75,.3,s*.944,.79,.02,T(city?'שיטור עירוני':'משטרת ישראל',420,72,null,city?'#005589':'#0F1C70',.86));}
    const w=.52,b=(x,mt)=>{const p=new THREE.Mesh(new THREE.BoxGeometry(w,.12,.24),mt);p.position.set(x,1.76,-.35);o.add(p);return p};const base=new THREE.Mesh(new THREE.BoxGeometry(1.16,.04,.28),matteK);base.position.set(0,1.69,-.35);o.add(base);o.userData.bar=[b(-.29,lightMats.off),b(.29,lightMats.off)]}
  return o}
const cyanM=new Mat({color:'#00BFDD'}),blueM=new Mat({color:'#1550b5'}),matteK=new Mat({color:'#17191c'});
function blobFor(o,S){const b=new THREE.Mesh(blobG,blobM);b.scale.set(S.W*1.42,1,S.L*1.18);b.position.y=.02;b.renderOrder=1;o.add(b)}
export {paint,CAR};

// ---------- people
const SK=['#e8b796','#c98e68','#8a5a3c','#f0c9aa','#a9734d'],SH=['#4e79a7','#e15759','#f1f1ee','#59a14f','#5b4a6f','#2f3e4e','#edc948','#00A8CB','#b07aa1'],PT=['#28344a','#3b3b3d','#6b5b48','#1f2430','#54667a'],HR=['#2a1d14','#111','#5a3a1e','#8e8e8e','#c79a55'];
const pick=a=>a[Math.floor(rnd()*a.length)];
const cap=(G,x,y,z,r,l,c,sx=1,sz=1)=>G.geo(new THREE.CapsuleGeometry(r,l,3,9).scale(sx,1,sz).translate(x,y,z),c);
// lofted torso, head with hair and features, jointed knees and elbows
let SEG=1;const ell=(G,rows,c,n=14)=>{n=n*SEG|0;for(let k=0;k<rows.length-1;k++)for(let i=0;i<n;i++){const P=(q,r)=>{const a=q/n*6.2832,[y,w,d,z=0]=r;return[Math.cos(a)*w,y,Math.sin(a)*d+z]};G.quad(P(i,rows[k]),P(i,rows[k+1]),P(i+1,rows[k+1]),P(i+1,rows[k]),typeof c==='function'?c(k):c)}};
const BK={};
export function makePerson(o={}){const sk=C(o.skin||pick(SK)),sh=C(o.shirt||pick(SH)),pt=C(o.pants||pick(PT)),hr=C(o.hair||pick(HR)),f=o.f??rnd()<.5,g=new THREE.Group,dark=C('#1c1d21'),W=f?.9:1;SEG=o.hi?2:1;const lea=C('#5a3621'),shD=sh.clone().multiplyScalar(.72);
  let G=new Geo;ell(G,[[.86,.01,.01],[.87,.12,.09],[.94,.158*(f?1.04:1),.108],[1.0,.15,.102]],pt);
  ell(G,[[.955,.156,.108],[1.05,.142*W,.098],[1.2,.162*W,.112,.006],[1.31,.188*W,.12,.006],[1.385,.194*W,.108],[1.425,.166*W,.09],[1.455,.112*W,.07],[1.475,.06,.056],[1.48,.03,.03]],sh);
  // belt with a buckle, collar, bag on a shoulder strap
  ell(G,[[.957,.158,.11],[.96,.166,.119],[.998,.163,.117],[1.001,.15,.1]],C('#2b1d14'));G.box(0,.979,.121,.045,.034,.012,C('#b9a36a'));ell(G,[[1.445,.074,.07],[1.462,.074,.072,.004],[1.487,.061,.063,.008],[1.484,.05,.05,.006]],shD);
  if(o.gear&&!o.vest){const n=40,TW=[[.93,.16,.11],[1.05,.143*W,.1],[1.2,.162*W,.112],[1.31,.188*W,.12],[1.385,.194*W,.108],[1.44,.14*W,.08],[1.5,.06,.05]],D2=(x,y)=>{let k=0;while(k<5&&TW[k+1][0]<y)k++;const A=TW[k],B=TW[k+1],q=(y-A[0])/(B[0]-A[0]),w=A[1]+(B[1]-A[1])*q,d=A[2]+(B[2]-A[2])*q;return d*Math.sqrt(Math.max(.02,1-(x/w)**2))+.012},P=(i,u)=>{const a=i/n*6.2832,s=Math.sin(a),x=.125*Math.cos(a)-.042+u*.019,y=1.205+.245*Math.cos(a)-u*.009;return[x*(1+.02*Math.abs(u)),y,Math.max(-1,Math.min(1,s*3.2))*D2(x,y)]};for(let i=0;i<n;i++)G.quad(P(i,-1),P(i+1,-1),P(i+1,1),P(i,1),lea);G.geo(new THREE.CapsuleGeometry(.055,.1,4,10).rotateX(Math.PI/2).scale(.62,1.5,1.15).translate(-.205,.93,-.02),C(o.gear));G.box(-.238,.965,-.02,.012,.07,.17,C(o.gear).multiplyScalar(.7));G.box(-.246,.945,-.02,.01,.02,.03,C('#b9a36a'))}
  ell(G,[[1.44,.054,.054],[1.52,.05,.052,.008],[1.56,.05,.055,.012]],sk,10);
  ell(G,[[1.515,.012,.012,.05],[1.53,.045,.05,.03],[1.56,.064,.078,.018],[1.61,.074,.092,.01],[1.67,.077,.097,.004],[1.72,.07,.09],[1.755,.045,.06],[1.77,.005,.005]],sk);
  G.geo(new THREE.ConeGeometry(.013,.04,5).rotateX(-.25).translate(0,1.633,.108),sk);for(const s of[-1,1]){G.geo(new THREE.SphereGeometry(.016,6,5).scale(.5,1.2,.9).translate(s*.078,1.635,0),sk);G.geo(new THREE.SphereGeometry(.009,6,5).translate(s*.029,1.652,.09),dark);G.box(s*.029,1.673,.094,.03,.006,.008,hr)}G.box(0,1.588,.092,.036,.007,.008,C('#9c5a4c'));
  {const n=o.hi?36:16,H=[[1.775,.004,.004],[1.77,.05,.065],[1.735,.079,.101],[1.69,.086,.108],[1.64,.085,.105],[1.585,.074,.09]],P=(q,r)=>{const a=q/n*6.2832,s=Math.sin(a),fr=Math.max(0,s-.25),y=r[0]<1.7?r[0]+(1.712-r[0])*Math.min(1,fr*2.2):r[0];const j=o.hi?1+.045*Math.sin(a*5+r[0]*60)+.03*Math.sin(a*11-r[0]*90):1;return[Math.cos(a)*r[1]*j,y,s*r[2]*j-.006]};for(let k=0;k<H.length-1;k++)for(let i=0;i<n;i++)G.quad(P(i,H[k]),P(i+1,H[k]),P(i+1,H[k+1]),P(i,H[k+1]),hr);if(f)ell(G,[[1.32,.03,.02,-.112],[1.42,.07,.034,-.1],[1.55,.08,.045,-.07],[1.66,.07,.05,-.055]],hr,10)}
  // outfits: reflective vest, hats, backpack, name on the back
  if(o.vest){const v=C(o.vest),q=C(o.band||'#f4f4ee'),z=[[.985,.166*W,.119],[1.05,.156*W,.113],[1.1,.158*W,.114],[1.2,.168*W,.119,.006],[1.25,.175*W,.12,.007],[1.31,.199*W,.13,.007],[1.39,.203*W,.118],[1.43,.174*W,.099],[1.456,.128*W,.085]];ell(G,z,k=>k===1||k===3?q:v)}
  if(o.hat){const h=C(o.hatC);if(o.hat==='cap'){ell(G,[[1.695,.092,.113,-.006],[1.74,.09,.11,-.006],[1.785,.066,.082,-.006],[1.803,.03,.04,-.006],[1.806,.004,.004,-.006]],h);G.geo(new THREE.SphereGeometry(1,14,6).scale(.078,.011,.095).rotateX(.16).translate(0,1.706,.135),h)}
    if(o.hat==='wide')ell(G,[[1.715,.2,.215],[1.722,.2,.215],[1.728,.1,.12],[1.79,.088,.108],[1.815,.05,.066],[1.816,.004,.004]],h);
    if(o.hat==='helmet'){ell(G,[[1.69,.135,.175,-.02],[1.7,.135,.175,-.02],[1.715,.105,.13],[1.77,.098,.122],[1.82,.068,.088],[1.842,.005,.005]],h);G.box(0,1.8,0,.022,.09,.2,h);G.box(0,1.745,.125,.07,.07,.02,C('#e6d42a'))}}
  if(o.pack){G.geo(new THREE.CapsuleGeometry(.12,.16,4,10).scale(1,1,.62).translate(0,1.22,-.17),C(o.pack));for(const x of[-1,1])G.box(x*.09,1.3,.112,.03,.24,.012,C(o.pack))}
  const b=new THREE.Mesh(G.build(1.2),bodyM);b.castShadow=true;g.add(b);
  if(o.back){const m=new THREE.Mesh(new THREE.PlaneGeometry(.24,.075),BK[o.back]??=new Mat({map:label(o.back,320,100,null,/d8e021|F5BD17/.test(o.vest)?'#1D1D1B':'#ffffff',o.back.length>8?.52:.8),transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.position.set(0,1.29,-.134);m.rotation.y=Math.PI;g.add(m)}
  const part=(p,x,y,mk)=>{const L=new Geo;mk(L);const m=new THREE.Mesh(L.build(1.2),bodyM);m.position.set(x,y,0);m.castShadow=true;p.add(m);return m};
  const leg=x=>{const t=part(g,x,.92,L=>ell(L,[[.03,.07,.08],[-.1,.079,.09],[-.3,.062,.07],[-.45,.05,.056],[-.47,.03,.03]],pt,10));t.userData.k=part(t,0,-.44,L=>{ell(L,[[.03,.045,.05],[-.08,.052,.058,-.006],[-.3,.045,.046],[-.42,.046,.05,.005],[-.421,.01,.01]],pt,10);L.geo(new THREE.CapsuleGeometry(.043,.15,3,8).rotateX(Math.PI/2).scale(1,.8,1).translate(0,-.436,.045),dark);L.box(0,-.465,.045,.088,.02,.25,C('#d9d7d0'))});return t};
  const arm=x=>{const t=part(g,x,1.378,L=>{ell(L,[[.05,.008,.01],[.042,.024,.032],[.022,.041,.05],[-.02,.049,.057],[-.07,.05,.058],[-.12,.049,.055],[-.172,.05,.055],[-.178,.035,.04]],sh,10);ell(L,[[-.158,.0515,.0565],[-.176,.052,.057]],shD,10);ell(L,[[-.16,.042,.046],[-.24,.038,.041],[-.29,.03,.034],[-.31,.015,.015]],sk,8)});t.rotation.z=x<0?-.07:.07;t.userData.k=part(t,0,-.27,L=>{ell(L,[[.03,.03,.034],[-.02,.038,.041],[-.09,.039,.041],[-.17,.03,.031],[-.225,.024,.028],[-.26,.022,.026]],sk,8);L.geo(new THREE.SphereGeometry(.036,8,7).scale(.55,1.15,.98).translate(0,-.28,.006),sk);for(let i=0;i<4;i++)L.geo(new THREE.CapsuleGeometry(.0092,.05-Math.abs(i-1.4)*.007,2,5).rotateX(-.22).translate(0,-.332,-.018+i*.019),sk);L.geo(new THREE.CapsuleGeometry(.0105,.034,2,5).rotateX(-.65).translate(0,-.285,.046),sk);if(o.hi&&x>0){ell(L,[[-.212,.029,.032],[-.236,.028,.032]],C('#22242a'),10);L.box(.03,-.224,0,.01,.03,.03,C('#cfd4d8'))}});return t};
  g.userData={l:leg(-.082),r:leg(.082),a:arm(-.186*W),d:arm(.186*W),ph:rnd()*6};g.scale.setScalar(o.s||.96+rnd()*.1);return g}
const bodyM=new Mat({g:[2.6,.55,.2],roughness:.86,vertexColors:true,side:THREE.DoubleSide});
export function walk(g,dt,v){const u=g.userData;u.ph+=dt*(v>4?10:v*4.4);const a=v<.1?0:Math.min(1.05,.3+v*.13),s=Math.sin(u.ph)*a,c=Math.cos(u.ph)*a;u.l.rotation.x=-s*.85;u.r.rotation.x=s*.85;u.l.userData.k.rotation.x=Math.max(0,-c)*1.25+a*.1;u.r.userData.k.rotation.x=Math.max(0,c)*1.25+a*.1;u.a.rotation.x=s*.75;u.d.rotation.x=-s*.75;const e=-(.12+a*(v>4?1.25:.35));u.a.userData.k.rotation.x=e;u.d.userData.k.rotation.x=e}
// ---------- animals
export function makeCat(dog){const c=C(pick(dog?['#7a5230','#e8e0d0','#2a2522','#b98a55']:['#d98a3d','#8c8378','#26231f','#e9e2d3','#a8794a'])),c2=c.clone().multiplyScalar(.75),g=new THREE.Group;let G=new Geo;G.geo(new THREE.CapsuleGeometry(.085,.26,3,9).rotateX(Math.PI/2).translate(0,.27,0),(x,y,z)=>Math.sin(z*42)>.35?c2:c);G.geo(new THREE.SphereGeometry(.085,9,7).translate(0,.37,.24),c);for(const s of[-1,1]){G.geo(new THREE.ConeGeometry(.032,.07,4).translate(s*.045,.465,.23),c2);G.geo(new THREE.SphereGeometry(.012,5,4).translate(s*.032,.385,.32),C('#2c6b3a'))}for(let i=0;i<5;i++)G.geo(new THREE.SphereGeometry(.026,6,5).translate(0,.32+i*.055,-.24-Math.sin(i*.8)*.05),i%2?c2:c);const m=new THREE.Mesh(G.build(1),matte);m.castShadow=true;g.add(m);g.userData.legs=[];for(const[x,z]of[[-.05,.13],[.05,.13],[-.05,-.13],[.05,-.13]]){const L=new Geo;L.cyl(0,-.11,0,.022,.028,.24,6,c);const q=new THREE.Mesh(L.build(),matte);q.position.set(x,.23,z);g.add(q);g.userData.legs.push(q)}return g}
export function makeBird(col,s=1,hd='#3c4350'){const g=new THREE.Group,c=C(col),G=new Geo;G.geo(new THREE.SphereGeometry(.09,8,6).scale(.85,.85,1.7).translate(0,.13,0),c);G.geo(new THREE.SphereGeometry(.05,7,6).translate(0,.22,.14),C(hd));G.geo(new THREE.ConeGeometry(.016,.06,5).rotateX(1.57).translate(0,.215,.21),C('#42352a'));G.box(0,.12,-.2,.08,.02,.16,C('#2f343d'));g.add(new THREE.Mesh(G.build(),matte));g.userData.w=[-1,1].map(d=>{const W=new Geo;W.quad([0,0,.09],[d*.3,0,.03],[d*.26,0,-.12],[0,0,-.1],C(s>1?'#17191c':'#4a505c'));const m=new THREE.Mesh(W.build(),new Mat({vertexColors:true,side:2}));m.position.set(d*.05,.17,0);g.add(m);return m});g.scale.setScalar(s);return g}
