// Vehicles, people and animals: procedural models.
import * as THREE from 'three';
import {Geo,C,label,canvas,tex,rnd} from './world.js';
const GL=C('#34495a'),BL=C('#17181b'),HUB=C('#aeb4b9'),Y=C('#f2c200'),WH=C('#f3f3f1'),RD=C('#c4171d');
const paint=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.15}),matte=new THREE.MeshLambertMaterial({vertexColors:true});
export const lightMats={head:new THREE.MeshBasicMaterial({color:'#fff6df'}),tail:new THREE.MeshBasicMaterial({color:'#a31218'}),red:new THREE.MeshBasicMaterial({color:'#ff2020'}),blue:new THREE.MeshBasicMaterial({color:'#2a6bff'}),off:new THREE.MeshBasicMaterial({color:'#3a3f55'})};
const wheelG=r=>{const G=new Geo;G.cyl(0,0,0,r,r,.26,14,BL,0,Math.PI/2);G.cyl(0,0,0,r*.6,r*.6,.28,8,HUB,0,Math.PI/2);return G.build()};
export const SPEC={
  car:{he:'רכב פרטי',L:4.4,W:1.8,max:33,acc:8,cam:7.5,eye:[-.36,1.18,.15],wb:2.6},
  police:{he:'ניידת משטרה',L:4.7,W:1.9,max:42,acc:11,cam:8,eye:[-.38,1.35,.2],wb:2.8,em:1},
  amb:{he:'אמבולנס',L:5.7,W:2.1,max:37,acc:9,cam:10,eye:[-.45,1.95,1.5],wb:3.5,em:1},
  fire:{he:'כבאית',L:8,W:2.5,max:31,acc:6.5,cam:13,eye:[-.6,2.35,3.1],wb:4.6,em:1},
  bus:{he:'אוטובוס קו 49',L:12,W:2.55,max:24,acc:4.6,cam:17,eye:[-.7,2.2,5.3],wb:6.2}};
const geoCache={};
function body(type,col){const key=type+col;if(geoCache[key])return geoCache[key];const G=new Geo,c=C(col),dk=C('#3b4046');
  const wheels=[];
  const wh=(r,w,...zs)=>zs.forEach(z=>{for(const s of[-1,1])wheels.push([s*w,r,z,r])});
  const arch=(r,w,...zs)=>zs.forEach(z=>{for(const s of[-1,1])G.cyl(s*w,r+.03,z,r+.09,r+.09,.12,14,C('#101113'),0,Math.PI/2)});
  if(type==='car'||type==='police'){const s=type==='police'?1.12:1;
    G.loft([[2.2,.34,.6,.66,.76,.66],[1.95,.24,.7,.78,.88,.76],[1.05,.22,.84,.94,.9,.76],[.25,.22,.9,1.42*s,.9,.63],[-.95,.22,.92,1.45*s,.9,.63],[-1.75,.22,.95,s>1?1.3:1.04,.9,s>1?.64:.76],[-2.1,.28,.9,1,.87,.76],[-2.2,.36,.8,.86,.82,.7]],(i,k)=>i<0?dk:(k===2&&(i===2||i===4))?GL:((k===1||k===3)&&i>=2&&i<=4)?GL:c);
    for(const x of[-.905,.905]){G.box(x*.86,1.18*s,-.33,.05,.5,.07,c,0);G.box(x,.32,-.1,.03,.12,2.3,dk);G.box(x*1.06,1,.72,.16,.13,.1,c);G.box(x,.8,-.45,.02,.03,.16,HUB)}
    G.box(0,.5,2.2,.9,.16,.04,dk);G.box(0,.52,-2.23,.52,.13,.03,type==='police'?RD:Y);G.box(0,.38,2.22,.52,.12,.03,type==='police'?RD:Y);arch(.33,.86,1.38,-1.35);wh(.33,.83,1.38,-1.35);
    if(type==='police'){for(const x of[-.905,.905]){G.box(x,.72,-.1,.02,.34,3.7,C('#f4f5f6'));G.box(x*1.002,.5,-.1,.02,.05,3.7,C('#2a6bd8'))};G.box(0,1.63,-.3,1.15,.05,.3,dk)}}
  if(type==='amb'){G.loft([[2.8,.4,.8,.9,.9,.8],[2.6,.3,1.05,1.12,1,.86],[2,.28,1.2,1.3,1.03,.9],[1.2,.28,1.3,2.2,1.03,.86],[.9,.28,1.3,2.5,1.03,.9],[-2.8,.32,1.3,2.5,1.03,.92]],(i,k)=>i<0?WH:(i===2&&k>0&&k<4)||(i===3&&(k===1||k===3))?GL:c);
    for(const x of[-1.035,1.035]){{for(let i=0;i<12;i++)for(const j of[0,1])G.box(x,.95+j*.15,-2.55+i*.3,.02,.15,.3,(i+j)%2?RD:WH)};G.box(x*.97,1.95,-.6,.05,.42,1.2,GL)}G.box(0,1.3,-2.81,.04,2,.03,dk);for(const x of[-.48,.48])G.box(x,1.85,-2.82,.6,.5,.03,GL);G.box(0,.85,-2.82,1.9,.22,.03,RD);G.box(0,1.12,2.72,1.5,.16,.05,RD);G.box(0,.5,-2.83,.52,.13,.03,Y);G.box(0,2.55,.7,1.4,.1,.35,dk);arch(.38,.98,1.9,-1.75);wh(.38,.95,1.9,-1.75)}
  if(type==='fire'){G.loft([[4,.5,1.3,2.55,1.22,1.12],[3.85,.45,1.35,2.85,1.24,1.14],[2,.45,1.4,2.9,1.24,1.16]],(i,k)=>i===-1?c:(i>=0&&(k===1||k===3))?GL:c);G.box(0,2.05,4,2.05,.85,.06,GL);G.box(0,.75,4.02,2.4,.45,.14,WH);G.box(0,1.35,4.02,1.7,.35,.06,BL);
    G.box(0,1.75,-1,2.46,2.3,5.7,c);for(const x of[-1.24,1.24]){for(const z of[1,-.6,-2.2])G.box(x,1.75,z,.03,1.35,1.4,C('#b9bec2'));G.box(x,.98,-.9,.04,.16,5.8,Y)}G.box(0,1.8,-3.87,1.5,1.7,.04,C('#b9bec2'));G.box(0,.8,-3.88,2.4,.3,.05,Y);
    for(const x of[-.32,.32])G.box(x,3.12,-.9,.09,.1,6.2,HUB);for(let i=0;i<12;i++)G.box(0,3.12,-3.8+i*.52,.62,.06,.06,HUB);G.box(0,2.98,2.7,1.9,.1,.4,dk);G.box(0,.52,-3.9,.52,.13,.03,Y);arch(.5,1.16,2.75,-2.1);wh(.5,1.12,2.75,-2.1)}
  if(type==='bus'){G.box(0,1.75,0,2.5,2.65,11.8,c);G.box(0,3.2,-.6,2,.3,8.5,c);for(const x of[-1.26,1.26]){G.box(x,2.05,-.2,.03,1.15,11,GL);for(let i=-4;i<5;i++)G.box(x*1.006,2.05,i*1.2,.03,1.2,.07,C('#0e151a'));G.box(x,.55,0,.03,.16,11.4,WH)}G.box(1.27,1.5,4.6,.03,2.1,1.2,GL);G.box(1.27,1.5,-.4,.03,2.1,1.3,GL);G.box(0,1.95,5.91,2.3,1.5,.05,GL);G.box(0,2.1,-5.91,2,.9,.04,GL);G.box(0,.5,5.93,.52,.13,.03,Y);for(const x of[-1.45,1.45])G.box(x,2.35,5.9,.2,.5,.1,BL);arch(.48,1.2,3.3,-2.9);wh(.48,1.14,3.3,-2.9)}
  return geoCache[key]={g:G.build(.55),wheels}}
const wg={},txt={};const T=(s,...a)=>txt[s]??=new THREE.MeshLambertMaterial({map:label(s,...a),transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
const CAR=['#c9151e','#e9eaeb','#1f2a38','#8f979e','#f4f4f2','#2d5f9a','#5b6168','#b7bcc0','#37413a','#d8cfc0'];
export function makeVehicle(type,color,simple){const S=SPEC[type],o=new THREE.Group,col=color||{car:CAR[Math.floor(rnd()*CAR.length)],police:'#141c2e',amb:'#d6e021',fire:'#b8141b',bus:'#1d9a55'}[type],{g,wheels}=body(type,col);
  const m=new THREE.Mesh(g,paint);m.castShadow=true;m.receiveShadow=true;o.add(m);o.userData={type,wheels:[],S};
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
export function parkedGeo(col){const{g,wheels}=body('car',col);const G=new Geo;for(const[x,y,z,r]of wheels)G.cyl(x,y,z,r,r,.26,10,BL,0,Math.PI/2);for(const s of[-1,1]){G.box(s*.64,.64,2.15,.28,.12,.08,C('#dfe5e8'));G.box(s*.64,.76,-2.18,.26,.14,.06,C('#7d1015'))}const w=G.build(),n=new THREE.BufferGeometry();for(const k of['position','normal','color','uv']){const a=g.attributes[k],b=w.attributes[k],f=new Float32Array(a.array.length+b.array.length);f.set(a.array);f.set(b.array,a.array.length);n.setAttribute(k,new THREE.BufferAttribute(f,a.itemSize))}return n}
export {paint,CAR};

// ---------- people
const SK=['#e8b796','#c98e68','#8a5a3c','#f0c9aa','#a9734d'],SH=['#4e79a7','#e15759','#f1f1ee','#59a14f','#5b4a6f','#2f3e4e','#edc948','#00A8CB','#b07aa1'],PT=['#28344a','#3b3b3d','#6b5b48','#1f2430','#54667a'],HR=['#2a1d14','#111','#5a3a1e','#8e8e8e','#c79a55'];
const pick=a=>a[Math.floor(rnd()*a.length)];
const cap=(G,x,y,z,r,l,c,sx=1,sz=1)=>G.geo(new THREE.CapsuleGeometry(r,l,3,9).scale(sx,1,sz).translate(x,y,z),c);
export function makePerson(o={}){const sk=C(o.skin||pick(SK)),sh=C(o.shirt||pick(SH)),pt=C(o.pants||pick(PT)),hr=C(o.hair||pick(HR)),f=o.f??rnd()<.5,g=new THREE.Group;
  let G=new Geo;cap(G,0,1.2,0,.17,.34,sh,1.18,.78);cap(G,0,.95,0,.155,.06,pt,1.12,.85);G.cyl(0,1.5,0,.055,.05,.12,7,sk);G.geo(new THREE.SphereGeometry(.115,12,9).scale(.92,1.15,1).translate(0,1.65,.01),sk);G.geo(new THREE.SphereGeometry(.125,12,8,0,6.3,0,1.75).scale(.98,1.1,1.05).translate(0,1.675,-.02),hr);if(f)G.geo(new THREE.CapsuleGeometry(.085,.16,3,8).translate(0,1.55,-.085),hr);G.box(0,1.64,.125,.03,.04,.03,sk);
  const b=new THREE.Mesh(G.build(1),matte);b.castShadow=true;g.add(b);const limb=(x,y,mk)=>{const L=new Geo;mk(L);const m=new THREE.Mesh(L.build(1),matte);m.position.set(x,y,0);m.castShadow=true;g.add(m);return m};
  const leg=x=>limb(x,.93,L=>{cap(L,0,-.42,0,.075,.68,pt);L.box(0,-.88,.05,.1,.09,.25,C('#22252b'))}),arm=x=>limb(x,1.4,L=>{cap(L,0,-.12,0,.052,.18,sh);cap(L,0,-.36,.01,.042,.28,sk)});
  g.userData={l:leg(-.085),r:leg(.085),a:arm(-.245),d:arm(.245),ph:rnd()*6};g.scale.setScalar(o.s||.94+rnd()*.12);return g}
export function walk(g,dt,v){const u=g.userData;u.ph+=dt*(v>4?11:v*4.6);const a=v<.1?0:Math.min(1,.35+v*.13),s=Math.sin(u.ph)*a;u.l.rotation.x=s;u.r.rotation.x=-s;u.a.rotation.x=-s*.8;u.d.rotation.x=s*.8}
// ---------- animals
export function makeCat(dog){const c=C(pick(dog?['#7a5230','#e8e0d0','#2a2522','#b98a55']:['#d98a3d','#8c8378','#26231f','#e9e2d3','#a8794a'])),c2=c.clone().multiplyScalar(.75),g=new THREE.Group;let G=new Geo;G.geo(new THREE.CapsuleGeometry(.085,.26,3,9).rotateX(Math.PI/2).translate(0,.27,0),(x,y,z)=>Math.sin(z*42)>.35?c2:c);G.geo(new THREE.SphereGeometry(.085,9,7).translate(0,.37,.24),c);for(const s of[-1,1]){G.geo(new THREE.ConeGeometry(.032,.07,4).translate(s*.045,.465,.23),c2);G.geo(new THREE.SphereGeometry(.012,5,4).translate(s*.032,.385,.32),C('#2c6b3a'))}for(let i=0;i<5;i++)G.geo(new THREE.SphereGeometry(.026,6,5).translate(0,.32+i*.055,-.24-Math.sin(i*.8)*.05),i%2?c2:c);const m=new THREE.Mesh(G.build(1),matte);m.castShadow=true;g.add(m);g.userData.legs=[];for(const[x,z]of[[-.05,.13],[.05,.13],[-.05,-.13],[.05,-.13]]){const L=new Geo;L.cyl(0,-.11,0,.022,.028,.24,6,c);const q=new THREE.Mesh(L.build(),matte);q.position.set(x,.23,z);g.add(q);g.userData.legs.push(q)}return g}
export function makeBird(col,s=1,hd='#3c4350'){const g=new THREE.Group,c=C(col),G=new Geo;G.geo(new THREE.SphereGeometry(.09,8,6).scale(.85,.85,1.7).translate(0,.13,0),c);G.geo(new THREE.SphereGeometry(.05,7,6).translate(0,.22,.14),C(hd));G.geo(new THREE.ConeGeometry(.016,.06,5).rotateX(1.57).translate(0,.215,.21),C('#42352a'));G.box(0,.12,-.2,.08,.02,.16,C('#2f343d'));g.add(new THREE.Mesh(G.build(),matte));g.userData.w=[-1,1].map(d=>{const W=new Geo;W.quad([0,0,.09],[d*.3,0,.03],[d*.26,0,-.12],[0,0,-.1],C(s>1?'#17191c':'#4a505c'));const m=new THREE.Mesh(W.build(),new THREE.MeshLambertMaterial({vertexColors:true,side:2}));m.position.set(d*.05,.17,0);g.add(m);return m});g.scale.setScalar(s);return g}
