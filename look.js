// The look: physically based materials with real surface grain, and the film-like image pipeline (contact shading, haze, glow, grading).
import * as THREE from 'three';
let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
// tiling surface: r = height, g/b = slope
const surf=(N,oct,shape)=>{const h=new Float32Array(N*N);for(const[f,a]of oct){const g=new Float32Array(f*f).map(()=>rn());for(let y=0;y<N;y++){const v=y/N*f,j=v|0,q=v-j,qs=q*q*(3-2*q),j1=(j+1)%f;for(let x=0;x<N;x++){const u=x/N*f,i=u|0,p=u-i,ps=p*p*(3-2*p),i1=(i+1)%f;const t=g[j*f+i]*(1-ps)+g[j*f+i1]*ps,b=g[j1*f+i]*(1-ps)+g[j1*f+i1]*ps;h[y*N+x]+=(t*(1-qs)+b*qs-.5)*a}}}
  shape?.(h,N);const d=new Uint8Array(N*N*4),c=v=>Math.max(0,Math.min(255,v));for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=y*N+x,dx=h[y*N+(x+1)%N]-h[y*N+(x+N-1)%N],dy=h[((y+1)%N)*N+x]-h[((y+N-1)%N)*N+x];d[k*4]=c(128+h[k]*150);d[k*4+1]=c(128+dx*420);d[k*4+2]=c(128+dy*420);d[k*4+3]=255}
  const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t};
export const grain=surf(256,[[4,.5],[9,.4],[23,.35],[61,.45],[128,.6]]);
// Standard material + grain laid on the object's own surfaces. o.g=[tiles per metre, bump, tone]
export class Mat extends THREE.MeshStandardMaterial{constructor(o={}){const{g=[.55,.55,.16],inj,...r}=o;super({roughness:.9,metalness:0,...r});const on=g&&!o.transparent;let u=null;
  const hook=(s,R)=>{u?.(s,R);inj?.(s);if(!on)return;s.uniforms.grn={value:grain};s.uniforms.grp={value:new THREE.Vector3(g[0],g[1]*.35,g[2]*.8)};
    s.vertexShader='varying vec3 vLp,vLn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLp=position;vLn=normal;');
    s.fragmentShader='varying vec3 vLp,vLn;uniform sampler2D grn;uniform vec3 grp;uniform mat3 normalMatrix;vec3 gA,gB,gN;float gF;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      {vec3 a=abs(vLn);vec2 q;if(a.y>a.x&&a.y>a.z){q=vLp.xz;gA=vec3(1,0,0);gB=vec3(0,0,1);}else if(a.x>a.z){q=vLp.zy;gA=vec3(0,0,1);gB=vec3(0,1,0);}else{q=vLp.xy;gA=vec3(1,0,0);gB=vec3(0,1,0);}
      gF=smoothstep(70.,6.,length(vViewPosition));vec3 f=texture2D(grn,q*grp.x).rgb-.502,c=texture2D(grn,q*grp.x*.13+.37).rgb-.502;gN=vec3(f.gb*gF+c.gb*.35,0.);diffuseColor.rgb*=1.+f.r*grp.z*(.4+.6*gF)*2.+c.r*grp.z*1.7;}`)
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=normalize(normal-normalMatrix*(gA*gN.x+gB*gN.y)*grp.y);')};
  Object.defineProperty(this,'onBeforeCompile',{get:()=>hook,set:f=>{u=f},configurable:true});this.customProgramCacheKey=()=>(u?u.toString():'')+(inj?inj.toString():'')+on}}

// ---------- image pipeline
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function makeLook(R,S,cam,Q){
  const sc=new THREE.Scene,oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qd=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qd.frustumCulled=false;sc.add(qd);
  const M=(u,f)=>new THREE.ShaderMaterial({uniforms:Object.fromEntries(Object.entries(u).map(([k,v])=>[k,{value:v}])),vertexShader:VS,fragmentShader:'varying vec2 v;\n'+f,depthTest:false,depthWrite:false,toneMapped:false});
  const HF={type:THREE.HalfFloatType,depthBuffer:false},rt=(o={})=>new THREE.WebGLRenderTarget(4,4,{...HF,...o});
  const main=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:Q.high?4:2,depthTexture:new THREE.DepthTexture(4,4,THREE.UnsignedIntType)});
  const u8={type:THREE.UnsignedByteType},ao=rt(u8),ao2=rt(u8),b=[0,1,2].map(()=>[rt(),rt()]);
  const DP='uniform sampler2D td;uniform mat4 ip;vec3 vp(vec2 q){vec4 p=ip*vec4(q*2.-1.,texture2D(td,q).r*2.-1.,1.);return p.xyz/p.w;}\n';
  const mAO=M({td:main.depthTexture,ip:new THREE.Matrix4,px:new THREE.Vector2,ps:1},DP+`uniform vec2 px;uniform float ps;
    void main(){vec3 p=vp(v);if(-p.z>260.){gl_FragColor=vec4(1.);return;}
    vec3 r=vp(v+vec2(px.x,0.)),l=vp(v-vec2(px.x,0.)),t=vp(v+vec2(0.,px.y)),b=vp(v-vec2(0.,px.y));vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(b.z-p.z)?t-p:p-b;vec3 n=normalize(cross(dx,dy));
    float R0=1.5+min(-p.z*.02,2.),rs=min(ps*R0/-p.z,.22),a0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,o=0.;
    for(int i=0;i<NS;i++){float f=(float(i)+.5)/float(NS),a=a0+f*6.2832*3.;vec2 d=vec2(cos(a)*px.x/px.y,sin(a))*rs*f*f;vec3 w=vp(v+d)-p;float q=dot(w,w);o+=max(0.,dot(w,n)-.02-.0012*-p.z)/(q+.05)*step(q,R0*R0*2.);}
    float k=max(0.,1.-o*1.35/float(NS));k=mix(k,1.,smoothstep(150.,260.,-p.z));gl_FragColor=vec4(k,k,k,1.);}`.replaceAll('NS',Q.high?'14':'8'));
  const mBl=M({t:null,td:main.depthTexture,ip:new THREE.Matrix4,px:new THREE.Vector2},DP+`uniform sampler2D t;uniform vec2 px;void main(){float z=vp(v).z,s=0.,w=0.;for(int i=-2;i<=1;i++)for(int j=-2;j<=1;j++){vec2 q=v+(vec2(i,j)+.5)*px;float k=max(.001,1.-abs(vp(q).z-z)*2.5/(1.+.04*-z));s+=texture2D(t,q).r*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}`);
  const mBr=M({t:main.texture,px:new THREE.Vector2,ex:1},`uniform sampler2D t;uniform vec2 px;uniform float ex;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec3 c=min(texture2D(t,v+(vec2(i%2,i/2)-.5)*px*2.).rgb*ex,vec3(9.));float l=max(c.r,max(c.g,c.b));s+=c*smoothstep(.95,2.2,l);}gl_FragColor=vec4(s*.25,1.);}`);
  const mG=M({t:null,d:new THREE.Vector2},`uniform sampler2D t;uniform vec2 d;void main(){vec3 s=texture2D(t,v).rgb*.227;s+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;s+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(s,1.);}`);
  const mF=M({t:main.texture,a:ao2.texture,b0:b[0][0].texture,b1:b[1][0].texture,b2:b[2][0].texture,td:main.depthTexture,ip:new THREE.Matrix4,cw:new THREE.Matrix4,cp:new THREE.Vector3,sd:new THREE.Vector3,hz:new THREE.Color,su:new THREE.Color,ex:1,ng:0,tm:0,on:1,sh:null,as:1},DP+`uniform sampler2D t,a,b0,b1,b2,sh;uniform float as;
    vec3 film(vec3 x){return clamp((x*(2.35*x+.02))/(x*(2.2*x+.68)+.16),0.,1.);}uniform mat4 cw;uniform vec3 cp,sd,hz,su;uniform float ex,ng,tm,on;
    vec3 aces(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;vec3 p=c*(c+.0245786)-.000090537,q=c*(.983729*c+.432951)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(p/q),0.,1.);}
    void main(){vec3 c=texture2D(t,v).rgb;float z=texture2D(td,v).r;vec3 p=vp(v),w=(cw*vec4(p,1.)).xyz-cp;float d=length(w);vec3 vd=w/d;float sg=pow(max(dot(vd,sd),0.),6.);
    if(z<.9999995){float k=mix(1.,texture2D(a,v).r,on);c*=mix(vec3(k*k*.55+k*.45),vec3(pow(k,.75),k*.98,k*1.02),k*k);
      float hf=exp(-max(0.,cp.y+w.y*.5)*.0035),f=1.-exp(-pow(d*.00052*(.55+.6*hf),1.25));c=mix(c,mix(hz,hz*.7+su*.55,sg*(1.-ng)),min(f,.985));}
    c+=(texture2D(b0,v).rgb*.35+texture2D(b1,v).rgb*.3+texture2D(b2,v).rgb*.3)/ex*(.30+.5*ng)*on+texture2D(sh,v).rgb*on;
    c=mix(film(c*ex*.92),aces(c*ex/.6),ng);
    // grading: cool shadows, warm light, a gentle S curve
    float l=dot(c,vec3(.2126,.7152,.0722)),gm=clamp(c.g-max(c.r,c.b),0.,1.);c=vec3(c.r+gm*.2,c.g-gm*.16,c.b+gm*.03);c=mix(vec3(l),c,.97);c=mix(c,c*c*(3.-2.*c),.26);c+=mix(vec3(-.003,.005,.014),vec3(.024,.008,-.024),smoothstep(.04,.62,l))*(1.-ng*.6);
    vec2 q=v-.5;c*=1.-smoothstep(.1,.62,dot(q*vec2(1.,.8),q*vec2(1.,.8))*1.6)*.3;c+=(fract(sin(dot(gl_FragCoord.xy+tm,vec2(12.9898,78.233)))*43758.5453)-.5)*mix(.014,.006,ng);
    c=clamp(c,0.,1.);gl_FragColor=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);}`);
  const sh=rt(),NSH=Q.high?28:14,mSh=M({t:main.texture,td:main.depthTexture,sp:new THREE.Vector2,k:1,as:1},`uniform sampler2D t,td;uniform vec2 sp;uniform float k,as;void main(){vec2 d=(sp-v)/float(${NSH})*.85,q=v+d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec3 s=vec3(0.);float w=1.;for(int i=0;i<${NSH};i++){vec2 u=clamp(q,0.,1.),e=(q-sp)*vec2(as,1.);s+=min(texture2D(t,u).rgb,vec3(3.))*step(.99999,texture2D(td,u).r)*w*exp(-dot(e,e)*5.);w*=.95;q+=d;}gl_FragColor=vec4(s/float(${NSH})*k,1.);}`);mF.uniforms.sh.value=sh.texture;const sv=new THREE.Vector3,fw=new THREE.Vector3;
  const V=new THREE.Vector2;let W=0,H=0;const L={level:2,sun:null,hor:null,sc:null,night:0};
  const fit=()=>{R.getDrawingBufferSize(V);if(V.x===W&&V.y===H)return;W=V.x;H=V.y;main.setSize(W,H);const w=W>>1,h=H>>1;ao.setSize(w,h);ao2.setSize(w,h);sh.setSize(W>>2,H>>2);b.forEach((p,i)=>p.forEach(t=>t.setSize(Math.max(2,W>>(2+i)),Math.max(2,H>>(2+i)))))};
  const go=(m,t)=>{qd.material=m;R.setRenderTarget(t);R.render(sc,oc)};
  L.draw=(c=cam)=>{if(!L.level){R.setRenderTarget(null);R.render(S,c);return}fit();const ar=R.shadowMap.autoUpdate;R.setRenderTarget(main);R.render(S,c);L.calls=R.info.render.calls;L.tris=R.info.render.triangles;R.shadowMap.autoUpdate=false;const F=mF.uniforms,full=L.level>1;
    if(full){for(const m of[mAO,mBl])m.uniforms.ip.value.copy(c.projectionMatrixInverse);mAO.uniforms.px.value.set(2/W,2/H);mBl.uniforms.px.value.set(2/W,2/H);mAO.uniforms.ps.value=c.projectionMatrix.elements[5]*.5;go(mAO,ao);mBl.uniforms.t.value=ao.texture;go(mBl,ao2);
      sv.copy(L.sun).multiplyScalar(4000).add(fw.setFromMatrixPosition(c.matrixWorld)).project(c);c.getWorldDirection(fw);mSh.uniforms.sp.value.set(sv.x*.5+.5,sv.y*.5+.5);mSh.uniforms.as.value=W/H;mSh.uniforms.k.value=Math.max(0,Math.min(1,fw.dot(L.sun)*3))*.42*(1-L.night);go(mSh,sh);
      mBr.uniforms.px.value.set(1/W,1/H);mBr.uniforms.ex.value=R.toneMappingExposure;let s=null;b.forEach(([A,B],i)=>{if(!i)go(mBr,A);else{mG.uniforms.t.value=s;mG.uniforms.d.value.set(0,0);go(mG,A)}const w=A.width,h=A.height;for(let k=0;k<2;k++){mG.uniforms.t.value=A.texture;mG.uniforms.d.value.set((1+k)/w,0);go(mG,B);mG.uniforms.t.value=B.texture;mG.uniforms.d.value.set(0,(1+k)/h);go(mG,A)}s=A.texture})}
    F.ip.value.copy(c.projectionMatrixInverse);F.cw.value.copy(c.matrixWorld);F.cp.value.setFromMatrixPosition(c.matrixWorld);F.sd.value.copy(L.sun);F.hz.value.copy(L.hor);F.su.value.copy(L.sc);F.ng.value=L.night;F.ex.value=R.toneMappingExposure;F.tm.value=(F.tm.value+1.7)%97;F.on.value=full?1:0;go(mF,null);R.shadowMap.autoUpdate=ar};
  return L}

// ---------- living grass around the player: a wrapping grid of tufts, planted only where the ground is lawn
export function makeGrass(W,Q){
  const CS=Q.high?.27:.3,N=Q.high?150:84,RR=N*CS/2,pos=[],col=[],nor=[],idx=[];
  for(let b=0;b<7;b++){const a=b*2.4+rn(),r=.02+rn()*.13,x=Math.cos(a*1.7)*r,z=Math.sin(a*1.7)*r,h=.09+rn()*.11,w=.011+rn()*.008,l=.03+rn()*.07,c=Math.cos(a),s=Math.sin(a),k=pos.length/3;
    for(const[u,y,q,t]of[[-1,0,0,.5],[1,0,0,.5],[-.75,.55,.3,.92],[.75,.55,.3,.92],[0,1,1,1.35]]){pos.push(x+c*w*u-s*l*q,y*h,z+s*w*u+c*l*q);col.push(t,t,t*.9);nor.push(-s*.25,1,c*.25)}idx.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(idx);
  const U={t:{value:0},f:{value:new THREE.Vector3}},m=new Mat({g:null,vertexColors:true,side:THREE.DoubleSide,roughness:.75,inj:s=>{Object.assign(s.uniforms,{gt:U.t,gf:U.f});s.vertexShader='uniform float gt;uniform vec3 gf;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec3 ip=instanceMatrix[3].xyz;float fd=smoothstep(gf.y,gf.y*.62,distance(ip.xz,gf.xz));transformed*=vec3(1.,fd,1.);transformed.xz+=vec2(sin(gt*1.6+ip.x*.6+ip.z*.4),cos(gt*1.3+ip.z*.7))*.12*position.y;`);
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;',''))}});
  const I=new THREE.InstancedMesh(g,m,N*N);I.frustumCulled=false;I.receiveShadow=true;I.instanceMatrix.setUsage(THREE.DynamicDrawUsage);I.setColorAt(0,new THREE.Color);I.renderOrder=0;W.group.add(I);
  const gx=new Int32Array(N*N).fill(1e9),gz=new Int32Array(N*N),M=I.instanceMatrix.array,K=I.instanceColor.array,c=new THREE.Color,h=(a,b,k)=>{const s=Math.sin(a*127.1+b*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};let lx=1e9,lz=1e9;
  return(x,z,t)=>{U.t.value=t;U.f.value.set(x,RR,z);const bx=Math.floor(x/CS-N/2),bz=Math.floor(z/CS-N/2);if(bx===lx&&bz===lz)return;lx=bx;lz=bz;let ch=0;
    for(let j=0;j<N;j++){const wz=bz+((j-bz)%N+N)%N;for(let i=0;i<N;i++){const k=j*N+i,wx=bx+((i-bx)%N+N)%N;if(gx[k]===wx&&gz[k]===wz)continue;gx[k]=wx;gz[k]=wz;ch=1;const X=(wx+h(wx,wz,1))*CS,Z=(wz+h(wx,wz,2))*CS,o=k*16;M.fill(0,o,o+16);M[o+15]=1;const q=W.lawn(X,Z);if(!q)continue;
      const a=h(wx,wz,3)*6.283,s=(.75+h(wx,wz,4)*.75)*(q[3]<1?1.25:1),p=1+h(wx>>3,wz>>3,5)*.35,C1=Math.cos(a)*s,S1=Math.sin(a)*s;M[o]=C1;M[o+2]=-S1;M[o+5]=s*p;M[o+8]=S1;M[o+10]=C1;M[o+12]=X;M[o+13]=W.height(X,Z)-.01;M[o+14]=Z;c.setRGB(q[0]/255,q[1]/255,q[2]/255,THREE.SRGBColorSpace);const v=1.25+h(wx,wz,6)*.7;K[k*3]=c.r*v*(1+h(wx,wz,7)*.25);K[k*3+1]=c.g*v;K[k*3+2]=c.b*v*.8}}
    if(ch){I.instanceMatrix.needsUpdate=true;I.instanceColor.needsUpdate=true}}}
