// Modern passenger cars, generated: smooth bodies with real wheel arches, glasshouse, light strips and alloy wheels.
// Each vertex carries its own surface finish: uv.x = roughness (+2 where the paint colour applies), uv.y = metalness.
import * as THREE from 'three';
import {Geo,C} from './world.js';
export const FIN={paint:[2.2,.05],glass:[.05,.62],black:[.32,0],trim:[.75,0],chrome:[.16,.95],alloy:[.28,.85],lamp:[.12,.1],rubber:[.92,0]};
const K={white:C('#fff'),glass:C('#4d5d68'),black:C('#0b0c0e'),trim:C('#1b1d20'),chrome:C('#cfd4d8'),alloy:C('#a9afb5'),rubber:C('#131415'),lens:C('#e9f1f7'),red:C('#8f0d14'),plate:C('#f2c200'),gap:C('#15171a'),disc:C('#6e7276')};
class CG extends Geo{
  constructor(){super();this.fin=FIN.trim;this.ref=null}
  use(f){this.fin=FIN[f];return this}
  tri(a,b,c,col){if(this.ref){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],r=this.ref;if(n[0]*(a[0]+b[0]+c[0]-3*r[0])+n[1]*(a[1]+b[1]+c[1]-3*r[1])+n[2]*(a[2]+b[2]+c[2]-3*r[2])<0){const t=b;b=c;c=t}if(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]<1e-13)return}super.tri(a,b,c,col,this.fin,this.fin,this.fin)}
  quad(a,b,c,d,col){this.tri(a,b,c,col);this.tri(a,c,d,col)}
  geo(g,col,m){const n=this.p.length/3;super.geo(g,col,m);for(let i=n;i<this.p.length/3;i++){this.u[i*2]=this.fin[0];this.u[i*2+1]=this.fin[1]}}
}
// smooth curve through [x,y] points, x ascending
const curve=p=>{const n=p.length,m=p.map((q,i)=>i===0?(p[1][1]-q[1])/(p[1][0]-q[0]):i===n-1?(q[1]-p[i-1][1])/(q[0]-p[i-1][0]):(p[i+1][1]-p[i-1][1])/(p[i+1][0]-p[i-1][0]));return x=>{if(x<=p[0][0])return p[0][1];if(x>=p[n-1][0])return p[n-1][1];let i=0;while(x>p[i+1][0])i++;const h=p[i+1][0]-p[i][0],t=(x-p[i][0])/h,a=t*t,b=a*t;return(2*b-3*a+1)*p[i][1]+(b-2*a+t)*h*m[i]+(3*a-2*b)*p[i+1][1]+(b-a)*h*m[i+1]}};
const sp=(v,e)=>Math.sign(v)*Math.abs(v)**e;
// quarter of a superellipse, evenly spaced along its length
const quarter=(w,l,n,k)=>{const P=[],L=[0];for(let i=0;i<=600;i++){const a=i/600*Math.PI/2;P.push([w*Math.cos(a)**(2/n),l*Math.sin(a)**(2/n),a]);if(i)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]))}const o=[];for(let q=0,i=0;q<=k;q++){const t=L[600]*q/k;while(i<600&&L[i]<t)i++;o.push(P[i][2])}o[0]=0;o[k]=Math.PI/2;return o};

export const MODELS={
  sedan:{W:.915,zf:2.25,zr:2.22,bot:.2,n:4.4,belt:[[-2.22,.93],[-1.5,.94],[-.6,.9],[.4,.875],[1.1,.86],[1.75,.81],[2.25,.71]],crown:[[-2.2,.03],[-1.7,.045],[.9,.085],[1.6,.085],[2.25,.015]],
    gh:{w:.775,f:1.06,r:-1.86,n:4},rf:{w:.545,f:.12,r:-1.02,y:1.43},wh:[1.42,-1.36,.345],clad:0,pil:[-.12],nose:0},
  suv:{W:.93,zf:2.24,zr:2.2,bot:.27,n:4.8,belt:[[-2.2,1.06],[-1.4,1.06],[-.4,1.02],[.5,1],[1.1,.985],[1.75,.93],[2.24,.8]],crown:[[-2.2,.02],[.9,.09],[1.7,.08],[2.24,.02]],
    gh:{w:.8,f:1.1,r:-2.1,n:5},rf:{w:.6,f:.3,r:-1.72,y:1.66},wh:[1.4,-1.34,.375],clad:1,pil:[-.08,-1.12],nose:1},
  hatch:{W:.9,zf:2.12,zr:1.98,bot:.21,n:4,belt:[[-1.98,1],[-1.2,.98],[-.4,.93],[.5,.9],[1.1,.875],[1.65,.835],[2.12,.74]],crown:[[-1.98,.02],[1,.09],[1.6,.08],[2.12,.015]],
    gh:{w:.78,f:1.2,r:-1.92,n:4.6},rf:{w:.565,f:.28,r:-1.42,y:1.52},wh:[1.34,-1.27,.345],clad:0,pil:[-.1,-1],nose:2}};
const WF=curve([[0,.93],[.1,.972],[.33,1],[.58,.984],[.8,1],[.92,.978],[1,.93]]),
  ZF=curve([[0,-.13],[.14,-.03],[.34,0],[.6,-.015],[.84,-.09],[1,-.24]]),ZR=curve([[0,-.16],[.2,-.03],[.4,0],[.7,-.03],[.9,-.05],[1,-.12]]);
const cache={};
// low: 0 = close up, 1 = nearby parked, 2 = distant
export function carGeo(name,low=0){const key=name+low,tiny=low===2;if(cache[key])return cache[key];const M=MODELS[name],G=new CG,belt=curve(M.belt),crown=curve(M.crown),kq=tiny?5:low?9:26;
  const AF=quarter(M.W,M.zf,M.n,kq),AR=quarter(M.W,M.zr,M.n,kq),T=tiny?[0,.12,.8,1]:low?[0,.12,.34,.58,.8,.93,1]:[0,.05,.13,.22,.33,.45,.58,.7,.8,.88,.95,1];
  const pt=(a,t,o=0)=>{const c=Math.cos(a),s=Math.sin(a),e=2/M.n,x=(M.W*WF(t)+o)*sp(c,e),z=s>=0?(M.zf+ZF(t)+o)*sp(s,e):(M.zr+ZR(t)+o)*sp(s,e);return[x,M.bot+(belt(z)-M.bot)*t,z]};
  const loop=[...AF.map(a=>a),...AF.slice(0,-1).reverse().map(a=>Math.PI-a),...AR.slice(1).map(a=>Math.PI+a),...AR.slice(1,-1).reverse().map(a=>2*Math.PI-a)],N=loop.length;
  const R=M.wh[2]+.065,wy=M.wh[2],arches=M.wh.slice(0,2);
  // side skin
  const V=T.map(t=>loop.map(a=>{const p=pt(a,t);p.in=0;if(!tiny&&Math.abs(p[0])>.5)for(const zc of arches){const dy=p[1]-wy,dz=p[2]-zc,d=Math.hypot(dy,dz);if(d<R-1e-6){p.in=1;if(dy<=0)p[2]=zc+Math.sign(dz||1)*Math.sqrt(R*R-dy*dy);else{p[1]=wy+dy/(d||1)*R;p[2]=zc+dz/(d||1)*R}}}return p}));
  const cl=M.clad?.16:.07;
  for(let k=0;k<T.length-1;k++)for(let i=0;i<N;i++){const j=(i+1)%N,a=V[k][i],b=V[k][j],c=V[k+1][j],d=V[k+1][i];if(a.in&&b.in&&c.in&&d.in)continue;G.ref=[0,.6,(a[2]+c[2])*.4];const dark=(T[k]+T[k+1])/2<cl;G.use(dark?'trim':'paint').quad(a,b,c,d,dark?K.trim:K.white)}
  // hood, cowl and rear deck
  const F=tiny?[-1,0,1]:low?[-1,-.6,0,.6,1]:[-1,-.94,-.82,-.6,-.3,0,.3,.6,.82,.94,1],top=(a,f,o=0)=>{const p=pt(a,1);return[p[0]*f,p[1]+crown(p[2])*(1-Math.abs(f)**2.6)+o,p[2]]};
  const line=[...AF.slice().reverse(),...AR.slice(1).map(a=>-a)];G.ref=[0,-9,0];G.use('paint');for(let i=0;i<line.length-1;i++)for(let k=0;k<F.length-1;k++)G.quad(top(line[i],F[k]),top(line[i],F[k+1]),top(line[i+1],F[k+1]),top(line[i+1],F[k]),K.white);
  // underbody, wheel wells
  G.ref=[0,9,0];G.use('trim').quad([-.8,M.bot+.02,M.zf-.25],[.8,M.bot+.02,M.zf-.25],[.8,M.bot+.02,-M.zr+.25],[-.8,M.bot+.02,-M.zr+.25],K.black);G.ref=null;
  const xs=(z,t)=>{const l=z>0?M.zf+ZF(t):M.zr+ZR(t);return M.W*WF(t)*(1-Math.min(1,Math.abs(z)/l)**M.n)**(1/M.n)};
  if(!tiny)for(const zc of arches)for(const s of[-1,1]){const n=low?8:18;for(let i=0;i<n;i++){const q=u=>-.42+u/n*(Math.PI+.84),a=q(i),b=q(i+1),P=(g,r,x)=>[s*x,wy+Math.sin(g)*r,zc+Math.cos(g)*r],X=g=>{const y=wy+Math.sin(g)*R,z=zc+Math.cos(g)*R;return xs(z,Math.max(0,Math.min(1,(y-M.bot)/(belt(z)-M.bot))))};
        const A=P(a,R,X(a)-.004),B=P(b,R,X(b)-.004),D=P(a,R,.5),E=P(b,R,.5);G.use('trim').quad(A,B,E,D,K.black);G.quad(D,E,B,A,K.black);G.tri(P(a,R,.52),P(b,R,.52),[s*.52,wy,zc],K.black);G.tri(P(b,R,.52),P(a,R,.52),[s*.52,wy,zc],K.black);
        if(M.clad||!low){const w=M.clad?.055:.012,o=M.clad?.012:.006,c1=P(a,R-.004,X(a)+o),c2=P(b,R-.004,X(b)+o),c3=P(b,R+w,X(b)+o),c4=P(a,R+w,X(a)+o);if(Math.min(c3[1],c4[1])>M.bot){G.ref=[0,.6,zc];G.quad(c1,c2,c3,c4,M.clad?K.trim:K.black);G.ref=null}}}}
  // glasshouse
  const g=M.gh,r=M.rf,gf=quarter(g.w,(g.f-g.r)/2,g.n,tiny?4:low?7:20),gl=[...gf,...gf.slice(0,-1).reverse().map(a=>Math.PI-a),...gf.slice(1).map(a=>Math.PI+a),...gf.slice(1,-1).reverse().map(a=>2*Math.PI-a)],GN=gl.length;
  const RW=[[0,0],[.07,.05],[.3,.23],[.58,.49],[.84,.78],[.93,.915],[.98,1.03],[1,1.16]],gp=(a,k,o=0)=>{const[h,q]=RW[k],e=2/g.n,hw=g.w+(r.w-g.w)*q+o,f=g.f+(r.f-g.f)*q+o,b=g.r+(r.r-g.r)*q-o,z=(f+b)/2+(f-b)/2*sp(Math.sin(a),e),x=hw*sp(Math.cos(a),e),y0=belt(z)-.012+crown(z)*.35*Math.abs(Math.sin(a))**2;return[x,y0+(r.y-.035-y0)*h,z]};
  const kind=(a,k)=>{if(k===0)return'black';if(k>=4)return'paint';const e=2/g.n,X=Math.abs(sp(Math.cos(a),e)),s=Math.sin(a),z=gp(a,2)[2];if(s>0&&X>.83&&X<.965)return'paint';if(s<0&&X>(M.pil.length>1?.83:.8)&&X<.975)return'paint';if(X>=.96&&M.pil.some(p=>Math.abs(z-p)<(tiny?0:low?.13:.055)))return'black';return'glass'};
  for(let k=0;k<RW.length-1;k++)for(let i=0;i<GN;i++){const j=(i+1)%GN,a=gl[i],b=j?gl[j]:Math.PI*2,m=(a+b)/2,t=kind(m,k);const A=gp(a,k);G.ref=[0,.5,(g.f+g.r)/2+(A[2]-(g.f+g.r)/2)*.3];G.use(t==='glass'?'glass':t).quad(A,gp(b,k),gp(b,k+1),gp(a,k+1),t==='paint'?K.white:t==='glass'?K.glass:K.black)}
  G.ref=[0,-9,0];{const kT=RW.length-1,q=[...gf.slice().reverse(),...gf.slice(1).map(a=>-a)],roof=(a,f)=>{const p=gp(a,kT);return[p[0]*f,p[1]+.035*(1-f*f)*Math.min(1,(1-Math.abs(Math.sin(a))**6)*1.6),p[2]]},pano=M.nose===2;for(let i=0;i<q.length-1;i++)for(let k=0;k<F.length-1;k++){const dark=pano&&Math.abs(F[k]+F[k+1])<1.7&&i>1&&i<q.length-3;G.use(dark?'glass':'paint').quad(roof(q[i],F[k]),roof(q[i],F[k+1]),roof(q[i+1],F[k+1]),roof(q[i+1],F[k]),dark?K.black:K.white)}}
  // details that follow the skin
  const ax=(x,rear)=>{const a=Math.acos(Math.min(1,Math.abs(x)/M.W)**(M.n/2)),b=x<0?Math.PI-a:a;return rear?-b:b},az=(z,s)=>{const l=z>0?M.zf:M.zr,a=Math.asin((Math.abs(z)/l)**(M.n/2))*Math.sign(z);return s<0?Math.PI-a:a};
  const PI2=Math.PI*2,band=(H,a0,a1,t0,t1,o,col,fin)=>{H.use(fin);while(a1-a0>Math.PI)a1-=PI2;while(a0-a1>Math.PI)a1+=PI2;if(a0>a1)[a0,a1]=[a1,a0];
    // follow the same facets as the skin underneath, so nothing pokes through
    const A=[a0,a1],Y=[t0,...T.filter(t=>t>t0+.004&&t<t1-.004),t1];for(const l of loop)for(const q of[l-PI2,l,l+PI2])if(q>a0+.004&&q<a1-.004)A.push(q);A.sort((x,y)=>x-y);
    for(let i=0;i<A.length-1;i++)for(let k=0;k<Y.length-1;k++){const p=pt(A[i],Y[k],o);H.ref=[0,.6,p[2]*.4];H.quad(p,pt(A[i+1],Y[k],o),pt(A[i+1],Y[k+1],o),pt(A[i],Y[k+1],o),col)}H.ref=null};
  const seg=low?3:12,hd=new CG,tl=new CG,H=low?G:hd,TL=low?G:tl;
  for(const s of[-1,1]){const A=(x,rear)=>ax(s*x,rear),S=(z)=>az(z,s),fx=(a,b,...q)=>band(G,a,b,...q);
    if(M.nose===1){fx(A(.36),S(M.zf-.3),.83,.93,.006,K.black,'lamp',seg);band(H,A(.4),S(M.zf-.24),.88,.915,.011,K.lens,'lamp',seg);fx(A(.5),A(.8),.5,.7,.006,K.black,'black',seg);band(H,A(.56),A(.74),.56,.65,.012,K.lens,'lamp',low?1:4)}
    else{fx(A(.42),S(M.zf-.42),.72,.88,.006,K.black,'lamp',seg);band(H,A(.45),S(M.zf-.36),.84,.868,.011,K.lens,'lamp',seg);band(H,A(.5),A(.72),.745,.81,.012,K.lens,'lamp',low?1:5);fx(A(.62),A(.82),.2,.46,.006,K.black,'black',low?1:5)}
    band(TL,A(M.nose===0?.4:.02,1),S(-M.zr+.34),M.nose===0?.76:.8,M.nose===0?.9:.88,.008,K.red,'lamp',seg);
    if(!low){for(const z of M.gh.r<-1.9?[1,-.08,-1.03]:[1,-.1,-1]){const w=.007;if(Math.abs(z-M.wh[1])<R)fx(S(z+w),S(z-w),.84,.985,.002,K.gap,'trim',1);else for(let q=0;q<6;q++)fx(S(z+w),S(z-w),.14+q*.14,.14+(q+1)*.14,.002,K.gap,'trim',1)}
      for(const z of[.12,-.86]){const y=M.bot+(belt(z)-M.bot)*.83;G.use('paint').box(s*(xs(z,.83)+.012),y,z,.022,.026,.2,K.white)}
      for(let i=0;i<8;i++){const a=1.02+i*.12,b=a+.12,f=.84,Q=(z,d)=>{const p=top(az(z,1),f,.0035);return[s*(p[0]+d),p[1],p[2]]};if(b<M.zf-.24){G.ref=[0,-9,0];G.use('trim').quad(Q(a,0),Q(b,0),Q(b,.008),Q(a,.008),K.gap);G.ref=null}}}
    if(tiny)continue;
    // mirrors
    const mz=M.gh.f-.42,my=belt(mz)+.09,mx=M.W+.085;G.use('paint').geo(new THREE.SphereGeometry(1,low?6:14,low?5:10).scale(.105,.068,.075).translate(s*mx,my,mz),(x,y,z)=>K.white);G.use('trim').box(s*(mx-.12),my-.05,mz,.16,.025,.05,K.black);G.use('glass').box(s*mx,my,mz-.07,.16,.09,.012,K.glass)}
  // front: intake and grille; rear: diffuser
  const n2=low?2:14;band(G,ax(.56),ax(-.56),M.nose===2?.1:.12,.36,.007,K.black,'black',n2);if(M.nose===1){band(G,ax(.34),ax(-.34),.52,.9,.007,K.black,'black',n2);if(!low)for(let i=0;i<4;i++)band(G,ax(.32),ax(-.32),.56+i*.085,.575+i*.085,.012,K.chrome,'chrome',8)}else if(M.nose===0){band(G,ax(.4),ax(-.4),.7,.85,.007,K.black,'black',n2);if(!low)band(G,ax(.4),ax(-.4),.845,.856,.011,K.chrome,'chrome',10)}
  if(!low)for(let i=0;i<3;i++)band(G,ax(.52),ax(-.52),.17+i*.06,.178+i*.06,.013,K.alloy,'trim',8);
  band(G,ax(-.66,1),ax(.66,1),.06,.27,.008,K.trim,'trim',n2);
  G.use('trim');{const f=pt(Math.PI/2,.36,.02),b=pt(-Math.PI/2,.55,.016);G.box(0,f[1],f[2],.52,.115,.012,K.plate);G.box(0,b[1],b[2],.52,.115,.012,K.plate)}
  if(M.nose&&!low){const y=r.y-.055,z=r.r-.07;G.use('paint').box(0,y,z,1.02,.03,.24,K.white)}
  const wheels=[];for(const z of arches)for(const s of[-1,1])wheels.push([s*.775,wy,z,wy]);
  if(tiny)for(const[x,y,z,q]of wheels)G.use('rubber').cyl(x+Math.sign(x)*.13,y,z,q,q,.1,8,K.rubber,0,Math.PI/2),G.use('alloy').cyl(x+Math.sign(x)*.14,y,z,q*.6,q*.6,.1,6,K.disc,0,Math.PI/2);
  else if(low)for(const[x,y,z,q]of wheels)wheel(G,q,x,y,z,1,Math.sign(x));
  return cache[key]={g:G.build(.75),hd:low?null:hd.build(.8),tl:low?null:tl.build(.8),wheels}}
function wheel(G,r,x=0,y=0,z=0,low=0,side=0){const w=.112,ri=r*.7,n=low?12:30,pr=[[ri,-w],[r*.93,-w],[r,-w*.7],[r,w*.7],[r*.93,w],[ri,w]],P=(q,k)=>{const a=q/n*Math.PI*2;return[x+pr[k][1],y+Math.sin(a)*pr[k][0],z+Math.cos(a)*pr[k][0]]};G.ref=[x,y,z];
  G.use('rubber');for(let i=0;i<n;i++)for(let k=0;k<5;k++){if(low&&(side>0?k<2:k>2))continue;G.quad(P(i,k),P(i+1,k),P(i+1,k+1),P(i,k+1),K.rubber)}
  const S=side?[side]:[-1,1];for(const s of S){const D=(a,q,o)=>[x+s*o,y+Math.sin(a)*q,z+Math.cos(a)*q],m=low?10:24;for(let i=0;i<m;i++){const a=i/m*6.2832,b=(i+1)/m*6.2832;G.use('trim');G.ref=[x-s,y,z];G.tri([x+s*.05,y,z],D(a,ri,.05),D(b,ri,.05),K.black);if(!low)G.use('alloy').quad(D(a,ri*.92,w*.9),D(b,ri*.92,w*.9),D(b,ri*1.03,w),D(a,ri*1.03,w),K.alloy)}
    if(!low)for(let i=0;i<20;i++){const a=i/20*6.2832,b=(i+1)/20*6.2832;G.use('alloy').tri([x+s*.06,y,z],D(a,ri*.6,.06),D(b,ri*.6,.06),K.disc)}
    G.use('alloy');for(let i=0;i<5;i++){const a=i*1.2566+.3;for(const d of low?[0]:[-.13,.13]){const h=low?.2:.085,A=D(a+d*.6-h,ri*.2,.085),B=D(a+d*.6+h,ri*.2,.085),E=D(a+d*1.5+h*.55,ri,w*.88),F=D(a+d*1.5-h*.55,ri,w*.88);G.quad(A,B,E,F,K.alloy);if(!low){const q=p=>[p[0]-s*.03,p[1],p[2]];G.ref=[x,y+Math.sin(a+d)*ri*.6,z+Math.cos(a+d)*ri*.6];G.quad(A,F,q(F),q(A),K.disc);G.quad(B,E,q(E),q(B),K.disc);G.ref=[x-s,y,z]}}}
    G.use('alloy');for(let i=0;i<8;i++)G.tri([x+s*.1,y,z],D(i*.7854,ri*.22,.092),D((i+1)*.7854,ri*.22,.092),K.alloy)}G.ref=null}
const wc={};export const wheelGeo=r=>wc[r]??=(()=>{const G=new CG;wheel(G,r);return G.build(.6)})();
// give a plain model (bus, ambulance, fire engine) the same finishes
export function finish(g,isGlass){const c=g.attributes.color,u=g.attributes.uv;for(let i=0;i<c.count;i++){const gl=isGlass(c.getX(i),c.getY(i),c.getZ(i));u.setXY(i,gl?.06:.34,gl?.6:.04);if(gl)c.setXYZ(i,K.glass.r,K.glass.g,K.glass.b)}return g}
export function tinted(g,col){const o=g.clone(),c=o.attributes.color,u=o.attributes.uv,q=C(col);for(let i=0;i<c.count;i++)if(u.getX(i)>=2)c.setXYZ(i,q.r,q.g,q.b);return o}
// one material for everything on a car; instanced cars get their paint from instanceColor
export const paint=new THREE.MeshStandardMaterial({vertexColors:true,envMapIntensity:1});
paint.onBeforeCompile=s=>{s.vertexShader='varying vec2 vFin;\n'+s.vertexShader.replace('#include <color_vertex>',`vFin=vec2(uv.x>=2.?uv.x-2.:uv.x,uv.y);vColor=vec3(color.rgb);
#ifdef USE_INSTANCING_COLOR
 if(uv.x>=2.)vColor*=instanceColor.rgb;
#endif`);s.fragmentShader='varying vec2 vFin;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=vFin.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vFin.y;')};
