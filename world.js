// Builds the city from city.json: terrain, roads, buildings, trees, landmarks.
import * as THREE from 'three';
export const rnd=(s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(42);
export const C=h=>new THREE.Color(h);
const DRIVE=new Set(['motorway','trunk','primary','secondary','tertiary','residential','unclassified','living_street']);
const dec=(a)=>{const o=new Float32Array(a.length);for(let i=0;i<a.length;i++)o[i]=a[i]/10;return o};

// ---------- small geometry builder (flat shaded, vertex colours)
export class Geo{
  constructor(){this.p=[];this.c=[];this.u=[]}
  tri(a,b,c,col,ua=[0,0],ub=[0,0],uc=[0,0]){this.p.push(...a,...b,...c);for(let i=0;i<3;i++)this.c.push(col.r,col.g,col.b);this.u.push(...ua,...ub,...uc)}
  quad(a,b,c,d,col,u0=0,v0=0,u1=0,v1=0){this.tri(a,b,c,col,[u0,v0],[u1,v0],[u1,v1]);this.tri(a,c,d,col,[u0,v0],[u1,v1],[u0,v1])}
  box(x,y,z,w,h,d,col,ry=0){const c=Math.cos(ry),s=Math.sin(ry),P=(a,b,e)=>{const lx=a*w/2,lz=e*d/2;return[x+lx*c+lz*s,y+b*h/2,z-lx*s+lz*c]};
    const v=[P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1),P(-1,-1,-1),P(1,-1,-1),P(1,1,-1),P(-1,1,-1)];
    for(const[i,j,k,l]of[[0,1,2,3],[5,4,7,6],[1,5,6,2],[4,0,3,7],[3,2,6,7],[4,5,1,0]])this.quad(v[i],v[j],v[k],v[l],col)}
  geo(g,col,m){g=g.index?g.toNonIndexed():g;if(m)g.applyMatrix4(m);const p=g.attributes.position;for(let i=0;i<p.count;i++){this.p.push(p.getX(i),p.getY(i),p.getZ(i));const c=typeof col==='function'?col(p.getX(i),p.getY(i),p.getZ(i)):col;this.c.push(c.r,c.g,c.b);this.u.push(0,0)}}
  cyl(x,y,z,r0,r1,h,n,col,rx=0,rz=0){const g=new THREE.CylinderGeometry(r1,r0,h,n);g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,0,rz)).setPosition(x,y,z));this.geo(g,col)}
  loft(st,colf){for(let i=0;i<st.length-1;i++){const S=s=>[[s[4],s[1],s[0]],[s[4],s[2],s[0]],[s[5],s[3],s[0]],[-s[5],s[3],s[0]],[-s[4],s[2],s[0]],[-s[4],s[1],s[0]]],a=S(st[i]),b=S(st[i+1]);
      for(let k=0;k<6;k++){const l=(k+1)%6;this.quad(a[k],b[k],b[l],a[l],colf(i,k))}}
    const cap=(s,f)=>{const q=[[s[4],s[1],s[0]],[s[4],s[2],s[0]],[s[5],s[3],s[0]],[-s[5],s[3],s[0]],[-s[4],s[2],s[0]],[-s[4],s[1],s[0]]];for(let k=1;k<5;k++)f?this.tri(q[0],q[k],q[k+1],colf(-1,0)):this.tri(q[0],q[k+1],q[k],colf(-2,0))};cap(st[0],1);cap(st[st.length-1],0)}
  build(smooth){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.computeVertexNormals();if(smooth){const n=g.attributes.normal,p=this.p,m=new Map,cs=Math.cos(smooth);for(let i=0;i<n.count;i++){const k=Math.round(p[i*3]*500)+','+Math.round(p[i*3+1]*500)+','+Math.round(p[i*3+2]*500);(m.get(k)||m.set(k,[]).get(k)).push(i)}const o=n.array.slice();for(const a of m.values())for(const i of a){let x=0,y=0,z=0;for(const j of a)if(o[i*3]*o[j*3]+o[i*3+1]*o[j*3+1]+o[i*3+2]*o[j*3+2]>cs){x+=o[j*3];y+=o[j*3+1];z+=o[j*3+2]}const l=Math.hypot(x,y,z)||1;n.setXYZ(i,x/l,y/l,z/l)}}return g}
}
export function canvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
export function tex(c,rep=true,aniso=8){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=aniso;return t}
const noise=(g,w,h,n,a)=>{for(let i=0;i<n;i++){g.fillStyle=rnd()<.5?`rgba(0,0,0,${rnd()*a})`:`rgba(255,255,255,${rnd()*a})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*3)}};
export function label(text,w,h,bg,fg,size=.62,font='800'){return tex(canvas(w,h,g=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.direction='rtl';let s=h*size;do{g.font=`${font} ${s}px Assistant, Arial, sans-serif`;s-=2}while(g.measureText(text).width>w*.92&&s>8);g.fillText(text,w/2,h*.54)}),false)}

export function buildWorld(D,Q,images){
  const W={group:new THREE.Group(),night:{v:0},mats:{}};const scene=W.group;
  // ---------- terrain
  const T=D.t,H=new Float32Array(T.d.length);for(let i=0,q=0;i<H.length;i++){q+=T.d[i];H[i]=q/10}const {nx,nz,s:ST,x:X0,z:Z0}=T,X1=X0+(nx-1)*ST,Z1=Z0+(nz-1)*ST;
  Object.assign(W,{X0,X1,Z0,Z1});
  // level ground under the two fountain plazas
  for(const[x,z,R]of[[476,-62,30],[385,-69,34]]){const L=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const d=Math.hypot(X0+i*ST-x,Z0+j*ST-z);if(d<R+ST*.6)L.push(j*nx+i)}const a=L.reduce((q,k)=>q+H[k],0)/L.length;L.forEach(k=>H[k]=a)}
  const height=W.height=(x,z)=>{const u=(x-X0)/ST,v=(z-Z0)/ST,i=Math.max(0,Math.min(nx-2,u|0)),j=Math.max(0,Math.min(nz-2,v|0)),f=u-i,g=v-j,k=j*nx+i,a=H[k],b=H[k+1],c=H[k+nx],d=H[k+nx+1];return f+g<1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g)};
  // ---------- roads
  const E=W.edges=D.e.map(e=>{const p=dec(e[6]),n=p.length/2,cum=new Float32Array(n);for(let i=1;i<n;i++)cum[i]=cum[i-1]+Math.hypot(p[i*2]-p[i*2-2],p[i*2+1]-p[i*2-1]);return{c:e[0],w:e[1]/10,n:e[2]<0?'':D.names[e[2]],o:e[3],a:e[4],b:e[5],p,cum,len:cum[n-1],d:DRIVE.has(e[0])}});
  const nodes=W.nodes=D.nn.map(([x,z])=>({x:x/10,z:z/10,out:[]}));
  E.forEach((e,i)=>{if(e.d||e.c==='service'||e.c==='unknown'){nodes[e.a].out.push({e:i,r:0});if(!e.o)nodes[e.b].out.push({e:i,r:1})}});
  {const N=nodes.length,rv=nodes.map(()=>[]);nodes.forEach((n,i)=>n.out.forEach(o=>{const e=E[o.e];if(e.d)rv[o.r?e.a:e.b].push(i)}));
    const fl=(s,nx)=>{const v=new Uint8Array(N),st=[s];v[s]=1;let c=1;while(st.length)for(const m of nx(st.pop()))if(!v[m]){v[m]=1;c++;st.push(m)}return[v,c]},fw=i=>nodes[i].out.filter(o=>E[o.e].d).map(o=>o.r?E[o.e].a:E[o.e].b);
    let best=[null,0];for(const s of E.filter(e=>e.n==='הרצל').slice(0,6).map(e=>e.a)){const[a]=fl(s,fw),[b]=fl(s,i=>rv[i]),v=a.map((x,i)=>x&b[i]),c=v.reduce((x,y)=>x+y,0);if(c>best[1])best=[v,c]}
    for(const e of E)e.m=e.d&&!!best[0][e.a]&&!!best[0][e.b]}
  W.at=(e,s,o)=>{const p=e.p,c=e.cum;let i=1;while(i<c.length-1&&c[i]<s)i++;const f=(s-c[i-1])/((c[i]-c[i-1])||1),x0=p[i*2-2],z0=p[i*2-1],dx=p[i*2]-x0,dz=p[i*2+1]-z0,l=Math.hypot(dx,dz)||1;o.x=x0+dx*f;o.z=z0+dz*f;o.dx=dx/l;o.dz=dz/l;return o};
  const EG=new Map(),ek=(x,z)=>Math.floor(x/40)*10007+Math.floor(z/40);
  E.forEach((e,i)=>{const o={},seen=new Set;for(let s=0;s<=e.len;s+=15){W.at(e,Math.min(s,e.len),o);const k=ek(o.x,o.z);if(!seen.has(k)){seen.add(k);(EG.get(k)||EG.set(k,[]).get(k)).push(i)}}});
  W.nearEdge=(x,z,ok=e=>true,R=1)=>{let best=null,bd=1e9;for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++)for(const i of EG.get(ek(x+a*40,z+b*40))||[]){const e=E[i];if(!ok(e))continue;for(let k=1;k<e.cum.length;k++){const p=e.p,x0=p[k*2-2],z0=p[k*2-1],dx=p[k*2]-x0,dz=p[k*2+1]-z0,f=Math.max(0,Math.min(1,((x-x0)*dx+(z-z0)*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(x-x0-dx*f,z-z0-dz*f);if(d<bd){bd=d;best={e,i,d,s:e.cum[k-1]+f*(e.cum[k]-e.cum[k-1]),x:x0+dx*f,z:z0+dz*f}}}}return best};

  // ---------- ground texture: land use painted once over the whole terrain
  const GS=Q.high?4096:2048,sx=GS/(X1-X0),sz=GS/(Z1-Z0),PC=['','#7f9f4c','#c98f5a','#4f8f45','#8c9552','#a9a05a','#7d8f58','#b49a72','#a8a49a','#aea79a','#e0cd98','#b9ae93','#6e6d6c'];
  const ground=canvas(GS,GS,g=>{const im=g.createImageData(nx,nz);
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i,h=H[k],x=X0+i*ST,sl=Math.abs(H[k]-(H[k+1]??H[k]))+Math.abs(H[k]-(H[k+nx]??H[k]));let c=h<.2?[206,188,140]:h<3&&x<-1500?[214,196,146]:[150,156,98];const f=Math.min(1,Math.max(0,(h-45)/60));c=c.map((v,q)=>v+([128,130,74][q]-v)*f-sl*2.2+rnd()*8);im.data.set([...c,255],k*4)}
    const t=document.createElement('canvas');t.width=nx;t.height=nz;t.getContext('2d').putImageData(im,0,0);g.imageSmoothingQuality='high';g.drawImage(t,0,0,GS,GS);if(images.ground){g.globalAlpha=.86;g.drawImage(images.ground,0,0,GS,GS);g.globalAlpha=1}
    const path=r=>{for(let i=0;i<r.length;i+=2)g[i?'lineTo':'moveTo']((r[i]/10-X0)*sx,(r[i+1]/10-Z0)*sz);g.closePath()};
    for(const[k,rs]of D.p){g.globalAlpha=k===4||k===5?.22:k===1?.8:.88;g.fillStyle=PC[k];g.beginPath();rs.forEach(path);g.fill('evenodd');if(k===3){g.globalAlpha=.8;g.strokeStyle='#fff';g.lineWidth=1;g.stroke()}
      if(k===5){g.save();g.clip('evenodd');g.globalAlpha=.16;g.strokeStyle='#5c5a24';for(let q=0;q<GS;q+=5){g.beginPath();g.moveTo(q,0);g.lineTo(q+GS*.08,GS);g.stroke()}g.restore()}}
    g.globalAlpha=.9;g.fillStyle='#7f9f4c';g.beginPath();g.arc((322-X0)*sx,(-1118-Z0)*sz,30*sx,0,7);g.fill();
    g.globalAlpha=.75;g.strokeStyle='#b5ab98';g.lineWidth=5*sx;g.lineJoin='round';g.fillStyle='#b5ab98';for(const b of D.b){if(b[0]===0)continue;g.beginPath();path(b[5]);g.stroke();g.fill()}
    g.globalAlpha=1;g.strokeStyle='#8b8073';g.lineWidth=5*sx;for(const r of D.ra){g.beginPath();for(let i=0;i<r.length;i+=2)g[i?'lineTo':'moveTo']((r[i]/10-X0)*sx,(r[i+1]/10-Z0)*sz);g.stroke()}
  });
  const tp=new Float32Array(nx*nz*3),tu=new Float32Array(nx*nz*2),ti=[];
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i;tp.set([X0+i*ST,H[k],Z0+j*ST],k*3);tu.set([i/(nx-1),1-j/(nz-1)],k*2);const[c0,c1,r0,r1]=T.c,fine=i>=c0-2&&i<c1+2&&j>=r0-2&&j<r1+2;if(i<nx-1&&j<nz-1&&fine)ti.push(k,k+nx,k+1,k+1,k+nx,k+nx+1)}
  {const[c0,c1,r0,r1]=T.c,fin=(i,j)=>i>=c0-2&&i<c1+2&&j>=r0-2&&j<r1+2;for(let j=0;j<nz-2;j+=2)for(let i=0;i<nx-2;i+=2){const F=[[i,j],[i+1,j],[i,j+1],[i+1,j+1]],n=F.filter(q=>fin(...q)).length,k=j*nx+i;if(!n)ti.push(k,k+2*nx,k+2,k+2,k+2*nx,k+2*nx+2);else if(n<4)for(const[a,b]of F)if(!fin(a,b)){const m=b*nx+a;ti.push(m,m+nx,m+1,m+1,m+nx,m+nx+1)}}}
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(tp,3));tg.setAttribute('uv',new THREE.BufferAttribute(tu,2));tg.setIndex(ti);tg.computeVertexNormals();
  const detail=tex(canvas(256,256,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);noise(g,w,h,9000,.32)}));detail.colorSpace=THREE.NoColorSpace;
  const tm=new THREE.MeshLambertMaterial({map:tex(ground,false)});tm.onBeforeCompile=s=>{s.uniforms.dt={value:detail};s.fragmentShader='uniform sampler2D dt;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n float dn=texture2D(dt,vMapUv*1300.).r+texture2D(dt,vMapUv*170.).r;diffuseColor.rgb*=.62+dn*.46;')};
  const terr=new THREE.Mesh(tg,tm);terr.receiveShadow=true;terr.renderOrder=-10;scene.add(terr);
  // sea
  const nrm=tex(canvas(256,256,(g,w,h)=>{const N=16,ph=[...Array(N)].map(()=>[Math.round(rnd()*8-4),Math.round(rnd()*8-4),rnd()*6.3,.4+rnd()]),im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let a=0,b=0;for(const[p,q,o,m]of ph){const c=Math.cos((x*p+y*q)/w*6.283+o)*m;a+=c*p;b+=c*q}im.data.set([128+a*5,128+b*5,240,255],(y*w+x)*4)}g.putImageData(im,0,0)}));nrm.colorSpace=THREE.NoColorSpace;nrm.repeat.set(260,260);
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(9000,14000),new THREE.MeshPhongMaterial({color:'#1f7fa8',specular:'#9fc6d6',shininess:70,normalMap:nrm,normalScale:new THREE.Vector2(.55,.55)}));sea.rotation.x=-Math.PI/2;sea.position.set(X0-2600,.05,0);scene.add(sea);W.sea=nrm;

  // ---------- ribbons draped on terrain, painted in order (no depth writes, so junctions stay clean)
  const layer=(o,opt)=>{const m=new THREE.MeshLambertMaterial({polygonOffset:true,polygonOffsetFactor:-2-o,polygonOffsetUnits:-8-o*4,depthWrite:false,...opt});return{o,m,p:[],u:[],c:[],vc:!!opt.vertexColors}};
  const LY={},CH=600,ck=(x,z)=>Math.floor((x-X0)/CH)*100+Math.floor((z-Z0)/CH);
  const put=(L,a,b,c,d,ua,ub,uc,ud,col)=>{const k=ck(a[0],a[1]);const B=(L.ch??=new Map).get(k)||L.ch.set(k,{p:[],u:[],c:[]}).get(k);for(const[q,u]of[[a,ua],[b,ub],[c,uc],[a,ua],[c,uc],[d,ud]]){B.p.push(q[0],height(q[0],q[1])+.03,q[1]);B.u.push(u[0],u[1]);if(L.vc)B.c.push(col.r,col.g,col.b)}};
  const flush=L=>{for(const B of L.ch?.values()||[]){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(B.u,2));if(L.vc)g.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3));const n=new Float32Array(B.p.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(n,3));const m=new THREE.Mesh(g,L.m);m.receiveShadow=true;m.renderOrder=-9+L.o;scene.add(m)}};
  const ribbon=(L,e,l,r,col,us=4,s0=0,s1=e.len)=>{ // l..r = signed offsets to the right
    const pts=[];const o={};const st=[];for(let s=s0;s<s1;s+=7)st.push(s);for(const c of e.cum)if(c>s0&&c<s1)st.push(c);st.push(s1);st.sort((a,b)=>a-b);
    let last=-9;for(const s of st){if(s-last<.4&&s!==s1)continue;last=s;W.at(e,Math.max(.01,s),o);const q={};W.at(e,Math.min(e.len,s+.3),q);let dx=o.dx+q.dx,dz=o.dz+q.dz;const n=Math.hypot(dx,dz)||1,k=Math.min(1.5,2/n);dx=dx/n*k;dz=dz/n*k;pts.push([[o.x-dz*l,o.z+dx*l],[o.x-dz*r,o.z+dx*r],s])}
    const w=Math.abs(r-l);for(let i=1;i<pts.length;i++){const A=pts[i-1],B=pts[i];put(L,A[0],A[1],B[1],B[0],[0,A[2]/us],[w/us,A[2]/us],[w/us,B[2]/us],[0,B[2]/us],col)}};
  const disc=(L,x,z,r,col)=>{for(let i=0;i<10;i++){const a=i*.6283,b=a+.6283,A=[x+Math.cos(a)*r,z+Math.sin(a)*r],B=[x+Math.cos(b)*r,z+Math.sin(b)*r];put(L,[x,z],B,A,[x,z],[x/4,z/4],[B[0]/4,B[1]/4],[A[0]/4,A[1]/4],[x/4,z/4],col)}};
  const paver=tex(canvas(256,256,(g,w,h)=>{g.fillStyle='#968a80';g.fillRect(0,0,w,h);for(let y=0;y<16;y++)for(let x=0;x<8;x++){g.fillStyle=`hsl(${14+rnd()*10},${13+rnd()*8}%,${50+rnd()*11}%)`;g.fillRect(x*32+(y%2)*16-16+1,y*16+1,30,14);if(x===0)g.fillRect(x*32+(y%2)*16+w-16+1,y*16+1,30,14)}noise(g,w,h,1500,.1)}));
  const asph=tex(canvas(512,512,(g,w,h)=>{g.fillStyle='#6b6c70';g.fillRect(0,0,w,h);noise(g,w,h,42000,.2);noise(g,w,h,5000,.3)}));
  const kerb=tex(canvas(8,64,g=>{g.fillStyle='#e8e4dc';g.fillRect(0,0,8,64);g.fillStyle='#b8322c';g.fillRect(0,0,8,32)}));
  LY.dirt=layer(0,{color:'#b19a70',map:detail,transparent:false});LY.side=layer(1,{map:paver});LY.kerb=layer(2,{map:kerb});LY.kerbg=layer(2,{color:'#c9c5bb'});LY.foot=layer(3,{color:'#cdbfa4',map:detail});LY.road=layer(4,{map:asph,color:'#e9e7e4'});LY.road.m.onBeforeCompile=s=>{s.uniforms.dt={value:asph};s.fragmentShader='uniform sampler2D dt;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n float rn=texture2D(dt,vMapUv*.021,2.).r*.6+texture2D(dt,vMapUv*.11,1.).r*.4;diffuseColor.rgb*=clamp(1.+(rn-.18)*2.6,.72,1.25);')};LY.mark=layer(5,{color:'#f1efe8'});LY.rail=layer(4,{color:'#6d6660'});
  LY.dirt.m.color.set('#e0c795');LY.foot.m.color.set('#fff0d2');
  const deg=nodes.map(()=>0);E.forEach(e=>{if(e.d){deg[e.a]++;deg[e.b]++}});W.deg=deg;
  const big=c=>c==='motorway'||c==='trunk'||c==='primary';
  for(const e of E){const h=e.w/2;
    if(e.c==='track'||e.c==='path'||e.c==='bridleway')ribbon(LY.dirt,e,-h,h);
    else if(e.c==='footway'||e.c==='steps'||e.c==='cycleway')ribbon(LY.foot,e,-h,h);
    else if(e.c==='pedestrian')ribbon(LY.side,e,-h,h);
    else{if(e.d&&!big(e.c)){const sw=e.c==='tertiary'?3.2:2.4;ribbon(LY.side,e,-h-sw,h+sw);ribbon(e.c==='tertiary'||((e.a*7+e.b)%5<2)?LY.kerb:LY.kerbg,e,-h-.28,h+.28,null,2.4)}
      ribbon(LY.road,e,-h,h);
      if(e.d){const m0=deg[e.a]>2?9:0,m1=deg[e.b]>2?9:0;if(!e.o&&e.c!=='residential'||big(e.c))for(let s=m0+2;s<e.len-m1-2;s+=8)ribbon(LY.mark,e,-.07,.07,null,4,s,Math.min(s+3,e.len));
        if(big(e.c)){ribbon(LY.mark,e,-h+.5,-h+.65);ribbon(LY.mark,e,h-.65,h-.5)}}}}
  nodes.forEach((n,i)=>{if(deg[i]>1){const es=n.out.map(o=>E[o.e]).filter(e=>e.d);if(!es.length)return;const w=Math.min(...es.map(e=>e.w));if(!big(es[0].c)){disc(LY.side,n.x,n.z,w/2+2.4);disc(LY.kerbg,n.x,n.z,w/2+.28)}disc(LY.road,n.x,n.z,w/2)}});
  for(const e of E)if(e.d&&!big(e.c)&&e.len>26)for(const[n,s]of[[e.a,8.5],[e.b,e.len-8.5]])if(deg[n]>2)for(let q=-e.w/2+.5;q<e.w/2-.4;q+=1.05)ribbon(LY.mark,e,q,q+.52,null,4,s-1.5,s+1.5);
  for(const r of D.ra){const p=dec(r),n=p.length/2,cum=[0];for(let i=1;i<n;i++)cum[i]=cum[i-1]+Math.hypot(p[i*2]-p[i*2-2],p[i*2+1]-p[i*2-1]);const e={p,cum,len:cum[n-1]};ribbon(LY.rail,e,-.8,-.65);ribbon(LY.rail,e,.65,.8)}
  // parking lots: asphalt strips, bays, white lines, blue bays for people with disabilities
  {const mk2=(p,l)=>({p,cum:[0,l],len:l});LY.blue=layer(5,{color:'#1f6fc0'});LY.ln=layer(6,{color:'#f4f3ec'});
    for(const[p,l,r]of D.ls){const q=dec(p),n=q.length/2,cum=[0];for(let i=1;i<n;i++)cum[i]=cum[i-1]+Math.hypot(q[i*2]-q[i*2-2],q[i*2+1]-q[i*2-1]);ribbon(LY.road,{p:q,cum,len:cum[n-1]},l/10,r/10)}
    W.bays=D.ps.map(([X,Z,a,t])=>{const x=X/10,z=Z/10,r=a/100,s=Math.sin(r),c=Math.cos(r),e=mk2([x-s*2.6,z-c*2.6,x+s*2.5,z+c*2.5],5.1);ribbon(LY.road,e,-1.3,1.3);if(t>9)ribbon(LY.blue,e,-1.15,1.15,null,4,.2,5);ribbon(LY.ln,e,-1.31,-1.21);ribbon(LY.ln,e,1.21,1.31);ribbon(LY.kerbg,e,-1.35,1.35,null,2.4,5.1-.2,5.1);return{x,z,r,d:t>9}})}
  W.ped=[[175.2,-88],[173.4,-40],[171.4,9]];LY.slab=layer(6,{map:tex(canvas(128,128,(g,w,h)=>{g.fillStyle='#c9c6bd';g.fillRect(0,0,w,h);noise(g,w,h,900,.07);g.strokeStyle='#9f9b91';g.lineWidth=2;g.strokeRect(0,0,w,h)}))});LY.brick=layer(5,{map:paver,color:'#ffd9cf'});
  const mk=p=>{const f=p.flat(),cum=[0];for(let i=1;i<p.length;i++)cum[i]=cum[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return{p:f,cum,len:cum[p.length-1]}},pm=mk(W.ped);ribbon(LY.brick,pm,-6,6);ribbon(LY.slab,pm,-1.5,1.5,null,3);W.pedE=pm;
  for(const[a,b,w]of[[[118,-66],[118,-12],6],[[134,-60],[134,-14],9],[[150,-66],[150,-10],7]])ribbon(LY.brick,mk([a,b]),-w,w);
  W.isl=[];for(const[X,Z,r0]of D.rb){const x=X/10,z=Z/10;let q=W.nearEdge(x,z,e=>e.d,1);if(!q||q.d>32)continue;let R=q.d-q.e.w/2-.35;if(R<1.3)continue;R=Math.min(R,15);W.isl.push([x,z,R]);disc(LY.slab,x,z,R,null);if(R>3)disc(LY.brick,x,z,R-.2,null)}
  Object.values(LY).forEach(flush);

  // ---------- facades. One tile = 4 bays x 4 floors, with a matching map of lit windows
  const facade=(base,f)=>{const day=canvas(512,512,g=>{g.fillStyle=base;g.fillRect(0,0,512,512);noise(g,512,512,5000,.05)}),lit=canvas(512,512,g=>{g.fillStyle='#000';g.fillRect(0,0,512,512)}),a=day.getContext('2d'),b=lit.getContext('2d');
    for(let y=0;y<4;y++)for(let x=0;x<4;x++)f(a,(px,py,w,h)=>{const gr=a.createLinearGradient(0,py,0,py+h);gr.addColorStop(0,'#5f7f93');gr.addColorStop(1,'#2c3d4a');a.fillStyle=gr;a.fillRect(px,py,w,h);a.strokeStyle='#e9e6df';a.lineWidth=4;a.strokeRect(px,py,w,h);if(rnd()<.45){b.fillStyle=rnd()<.8?'#ffc873':'#cfe4ff';b.globalAlpha=.5+rnd()*.5;b.fillRect(px+2,py+2,w-4,h-4)}},x*128,y*128,x,y);
    return new THREE.MeshLambertMaterial({map:tex(day),emissiveMap:tex(lit),emissive:'#ffffff',emissiveIntensity:0,vertexColors:true})};
  const M=W.mats={
    0:facade('#f6f0e2',(g,win,x,y,i)=>{if(i%2===0){win(x+34,y+36,60,54);g.fillStyle='#c9bda6';g.fillRect(x+28,y+92,72,6)}else win(x+42,y+40,44,46)}),
    1:facade('#f4f1ea',(g,win,x,y,i)=>{g.fillStyle='#d9d4c9';g.fillRect(x,y+122,128,6);if(i===1){g.fillStyle='#b9473a';g.fillRect(x+14,y+78,100,40);g.fillStyle='#5a5148';g.fillRect(x+14,y+28,100,50);win(x+34,y+30,58,46)}else if(i===3){g.fillStyle='#cfc7b8';g.fillRect(x+36,y,56,128);win(x+50,y+40,28,44)}else{win(x+22,y+34,54,52);g.fillStyle='#e4e4e2';g.fillRect(x+86,y+66,30,20);g.strokeStyle='#999';g.lineWidth=2;g.strokeRect(x+86,y+66,30,20)}}),
    5:facade('#f3f1ec',(g,win,x,y,i)=>{g.fillStyle='#cfd2cf';g.fillRect(x,y+122,128,6);if(i%2===0){g.fillStyle='#4aa5a8';g.fillRect(x+10,y+80,108,40);win(x+18,y+30,92,48)}else{win(x+34,y+36,46,46);g.fillStyle='#e4e4e2';g.fillRect(x+88,y+70,28,18);g.strokeStyle='#999';g.lineWidth=2;g.strokeRect(x+88,y+70,28,18)}}),
    6:facade('#e6e1d6',(g,win,x,y,i,j)=>{g.strokeStyle='#bdb7aa';g.lineWidth=2;for(let k=0;k<4;k++)for(let l=0;l<4;l++)g.strokeRect(x+k*32,y+l*32,32,32);if(j===1){g.fillStyle=i%2?'#5d9a9c':'#7f8a8a';g.fillRect(x,y+40,128,44)}}),
    2:facade('#eee4d2',(g,win,x,y,i)=>{g.fillStyle='#d5c5a7';g.fillRect(x,y+118,128,10);if(i<2){win(x+8,y+24,112,70);g.fillStyle='#ffffff55';g.fillRect(x+4,y+76,120,40);g.fillStyle='#8a7a62';g.fillRect(x+4,y+74,120,4)}else win(x+32,y+30,64,60)}),
    3:facade('#c9cdd0',(g,win,x,y,i,j)=>{g.fillStyle='#b3b8bc';for(let k=0;k<16;k+=2)g.fillRect(x+k*8,y,4,128);if(j%2===0)win(x+10,y+30,108,34)}),
    4:facade('#eee9df',(g,win,x,y,i)=>{g.strokeStyle='#d2ccbf';g.lineWidth=2;for(let k=0;k<4;k++)for(let l=0;l<4;l++)g.strokeRect(x+k*32,y+l*32,32,32);win(x+12,y+40,46,44);win(x+70,y+40,46,44);g.fillStyle='#cfc9bb';g.fillRect(x,y+118,128,10);if(i===2){g.fillStyle='#e6e6e2';g.fillRect(x+80,y+90,28,18);g.strokeStyle='#999';g.strokeRect(x+80,y+90,28,18)}}),
    r:new THREE.MeshLambertMaterial({vertexColors:true,map:detail}),
    t:new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map:tex(canvas(128,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.fillStyle=`rgba(60,10,0,${.05+rnd()*.22})`;g.fillRect(x*16,y*16,16,16);g.fillStyle='rgba(30,0,0,.35)';g.fillRect(x*16,y*16+13,16,3)}}))})};
  const TI=[['#fff','#fbeedb','#f7e6cb','#f2f2f0','#f6ddc4','#eae6da','#fff3dd','#f0e2d2'],['#fff','#f7f3e8','#efe9da','#fff','#e9ecec','#f5ead6','#fff','#f2efe8'],['#fff','#f3e6cf','#e8dcc6','#f4f4f4','#ead9c0','#fff','#efe3cf','#e5e5e2'],['#fff','#dfe6ea','#e8e2d6','#cfd8de','#fff','#e4e4e4','#d8dfd8','#f0ece2'],['#fff','#f4ecdd','#e6edf0','#fff','#f1e9d9','#fff','#efe6dc','#f7f7f7']].map(a=>a.map(C)),TR=['#c4532f','#b8482b','#cf6236','#a9442c','#c75a34','#bd5030','#d06a3c','#b24a2e'].map(C),FR=['#c9c6bf','#bdbab2','#d3cfc6','#b9b8b4'].map(C),WH=C('#f4f4f2'),DK=C('#28384a'),PL=C('#b9b2a4');
  const BC=new Map(),BH=new Map(),B=W.blds=[],hk=(x,z)=>Math.floor(x/24)*10007+Math.floor(z/24);
  const bg=(k,m)=>{const q=k+'|'+m;return BC.get(q)||BC.set(q,Object.assign(new Geo,{m})).get(q)};
  for(const b of D.b){const[t,h10,fl,tint,roof,pr,obb]=b,p=dec(pr),n=p.length/2,h=h10/10;let lo=1e9,hi=-1e9,cx=0,cz=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
    for(let i=0;i<n;i++){const y=height(p[i*2],p[i*2+1]);lo=Math.min(lo,y);hi=Math.max(hi,y);cx+=p[i*2]/n;cz+=p[i*2+1]/n;x0=Math.min(x0,p[i*2]);x1=Math.max(x1,p[i*2]);z0=Math.min(z0,p[i*2+1]);z1=Math.max(z1,p[i*2+1])}
    const top=hi+h,rec={p,n,top,cx,cz,lo,hi,t,fl,roof};B.push(rec);for(let a=Math.floor(x0/24);a<=Math.floor(x1/24);a++)for(let c=Math.floor(z0/24);c<=Math.floor(z1/24);c++){const k=a*10007+c;(BH.get(k)||BH.set(k,[]).get(k)).push(rec)}
    if(n>=8&&Math.hypot(cx-322,cz+1118)<18&&!W.synB){W.synB=rec;rec.top=hi+8;continue}const mall=t===4&&Math.hypot(cx+66,cz+439)<25,ch=Math.floor((cx-X0)/500)*100+Math.floor((cz-Z0)/500),g=bg(ch,mall?6:t===1&&tint%3===1?5:t),col=TI[t][tint],R=bg(ch,'r'),par=!roof&&t!==3?.7:0,bay=t===3?5:t===4?4:3.4;
    let ar=0;for(let i=0,j=n-1;i<n;j=i++)ar+=p[j*2]*p[i*2+1]-p[i*2]*p[j*2+1];const s=ar>0?1:-1;
    for(let i=0;i<n;i++){let j=(i+1)%n,a=i,c=j;if(s>0){a=j;c=i}const ax=p[a*2],az=p[a*2+1],bx=p[c*2],bz=p[c*2+1],L=Math.hypot(bx-ax,bz-az),nb=L<1.8?0:Math.max(1,Math.round(L/bay)),off=(tint+i)%4;
      const U0=nb?off/4:.004,U1=nb?(off+nb)/4:.01;g.quad([ax,hi,az],[bx,hi,bz],[bx,top,bz],[ax,top,az],col,U0,nb?0:.004,U1,nb?fl/4:.01);
      R.quad([ax,lo-1,az],[bx,lo-1,bz],[bx,hi,bz],[ax,hi,az],PL,0,0,L/4,1);if(par)R.quad([ax,top,az],[bx,top,bz],[bx,top+par,bz],[ax,top+par,az],col,0,0,L/4,.2)}
    const ct=[];for(let i=0;i<n;i++)ct.push(new THREE.Vector2(p[i*2],p[i*2+1]));const fc=FR[tint%4];
    for(const f of THREE.ShapeUtils.triangulateShape(ct,[])){const v=f.map(i=>[ct[i].x,top+.02,ct[i].y]),cr=(v[1][0]-v[0][0])*(v[2][2]-v[0][2])-(v[1][2]-v[0][2])*(v[2][0]-v[0][0]);const u=v.map(q=>[q[0]/6,q[2]/6]);cr>0?R.tri(v[0],v[2],v[1],fc,u[0],u[2],u[1]):R.tri(v[0],v[1],v[2],fc,u[0],u[1],u[2])}
    if(roof){const o=dec(obb);let q=[0,1,2,3].map(i=>[o[i*2],o[i*2+1]]);if(Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1])<Math.hypot(q[2][0]-q[1][0],q[2][1]-q[1][1]))q=[q[1],q[2],q[3],q[0]];
      const m=[(q[0][0]+q[2][0])/2,(q[0][1]+q[2][1])/2];q=q.map(v=>{const dx=v[0]-m[0],dz=v[1]-m[1],l=Math.hypot(dx,dz);return[v[0]+dx/l*.8,v[1]+dz/l*.8]});const wd=Math.hypot(q[2][0]-q[1][0],q[2][1]-q[1][1]),ln=Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]),rh=Math.min(2.7,wd*.27),k=Math.max(.02,(ln-wd*.85)/ln/2),ux=q[1][0]-q[0][0],uz=q[1][1]-q[0][1],y=top-.15,r0=[m[0]-ux*k,top+rh,m[1]-uz*k],r1=[m[0]+ux*k,top+rh,m[1]+uz*k],P=q.map(v=>[v[0],y,v[1]]),G=bg(ch,'t'),c=TR[tint],su=ln/2.2,sv=wd/4.4;
      const up=(a,b,c2,d)=>{const nn=(b[0]-a[0])*(c2[2]-a[2])-(b[2]-a[2])*(c2[0]-a[0])>0;return nn};
      const face=(a,b,c1,d,u)=>{if(up(a,b,c1)){d?G.quad(b,a,d,c1,c,0,0,u,sv):G.tri(b,a,c1,c,[0,0],[u,0],[u/2,sv])}else{d?G.quad(a,b,c1,d,c,0,0,u,sv):G.tri(a,b,c1,c,[0,0],[u,0],[u/2,sv])}};
      face(P[0],P[1],r1,r0,su);face(P[2],P[3],r0,r1,su);face(P[1],P[2],r1,null,sv*2);face(P[3],P[0],r0,null,sv*2)}
    else if(t<3&&x1-x0>7&&z1-z0>5){const k=t===0?1:t===1?4:3;for(let i=0;i<k;i++){const f=(i+.5)/k-.5,x=cx+(x1-x0)*f*.55,z=cz+(z1-z0)*f*.55;R.box(x,top+.75,z,1.9,.08,1.3,DK);R.box(x,top+1.25,z+.9,1.5,.5,.5,WH)}if(t===2)R.box(cx,top+1.6,cz,5,3.2,4.5,col)}
  }
  for(const[,g]of BC){const m=new THREE.Mesh(g.build(),M[g.m]);m.castShadow=m.receiveShadow=true;scene.add(m)}
  const inside=(b,x,z)=>{let c=false;const p=b.p;for(let i=0,j=b.n-1;i<b.n;j=i++){const zi=p[i*2+1],zj=p[j*2+1];if(zi>z!==zj>z&&x<(p[j*2]-p[i*2])*(z-zi)/(zj-zi)+p[i*2])c=!c}return c};
  W.at2=(x,z)=>BH.get(hk(x,z))||[];
  W.solid=(x,y,z)=>{for(const b of BH.get(hk(x,z))||[])if(y<b.top&&inside(b,x,z))return true;return false};
  const posts=new Map;W.addPost=(x,z,r)=>{const k=hk(x,z),o={x,z,r};(posts.get(k)||posts.set(k,[]).get(k)).push(o);return()=>{const a=posts.get(k);a.splice(a.indexOf(o),1)}};
  W.collide=(o,r,np)=>{let hit=0;for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const k=hk(o.x+a*24,o.z+c*24);
      if(Math.abs(a)+Math.abs(c)===0||r>.1)for(const b of BH.get(k)||[]){let bd=1e9,nx=0,nz=0;const p=b.p;for(let i=0,j=b.n-1;i<b.n;j=i++){const x0=p[j*2],z0=p[j*2+1],dx=p[i*2]-x0,dz=p[i*2+1]-z0,f=Math.max(0,Math.min(1,((o.x-x0)*dx+(o.z-z0)*dz)/(dx*dx+dz*dz||1))),ex=o.x-x0-dx*f,ez=o.z-z0-dz*f,d=Math.hypot(ex,ez);if(d<bd){bd=d;nx=ex;nz=ez}}
        if(bd>r+30)continue;const ins=inside(b,o.x,o.z);if(ins||bd<r){const l=bd||1e-3,q=ins?-(bd+r):r-bd;o.x+=nx/l*q;o.z+=nz/l*q;o.nx=(ins?-nx:nx)/l;o.nz=(ins?-nz:nz)/l;hit=1}}
      if(!np)for(const t of posts.get(k)||[]){const dx=o.x-t.x,dz=o.z-t.z,d=Math.hypot(dx,dz);if(d<t.r+r&&d>1e-4){o.x=t.x+dx/d*(t.r+r);o.z=t.z+dz/d*(t.r+r);o.nx=dx/d;o.nz=dz/d;hit=1}}}return hit};

  // ---------- trees
  const TG=[],gr=(a,b)=>{const A=C(a),Bb=C(b);return(y0,y1)=>(x,y,z)=>A.clone().lerp(Bb,Math.max(0,Math.min(1,(y-y0)/(y1-y0)+Math.sin(x*9+z*7)*.12)))},BR=C('#6b5138');
  // leaf cards over a darker core; shaded as one round crown
  let lq=7;const lr=()=>(lq=(lq*16807)%2147483647)/2147483647,leafT=tex(canvas(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<620;i++){const a=lr()*6.283,q=Math.sqrt(lr())*104,x=128+Math.cos(a)*q,y=128+Math.sin(a)*q,v=150+lr()*105|0;g.save();g.translate(x,y);g.rotate(lr()*6.3);g.fillStyle=`rgb(${v},${v},${v*.93|0})`;g.beginPath();g.ellipse(0,0,4+lr()*3,9+lr()*7,0,0,7);g.fill();g.restore()}g.fillStyle='#fff';g.fillRect(0,h-16,16,16)}),false);
  const leaves=(G,x,y,z,r,sy,c,n,k=.8)=>{G.lf??=[];for(let i=0;i<n;i++){const u=lr()*2-1,a=lr()*6.283,q=Math.sqrt(1-u*u),d=new THREE.Vector3(q*Math.cos(a),u,q*Math.sin(a)),e=.8+lr()*.28,p=new THREE.Vector3(x+d.x*r*e,y+d.y*r*sy*e,z+d.z*r*e),t=new THREE.Vector3(lr()-.5,lr()-.5,lr()-.5).cross(d).normalize(),f=d.clone().cross(t).addScaledVector(d,(lr()-.5)*1.3).normalize(),s=r*k*(.75+lr()*.45)/2,P=(A,B)=>[p.x+(t.x*A+f.x*B)*s,p.y+(t.y*A+f.y*B)*s,p.z+(t.z*A+f.z*B)*s],m=c(p.x,p.y,p.z).multiplyScalar(1.05+lr()*.5);G.lf.push([G.p.length/3,x,y-r*sy*.35,z]);G.quad(P(-1,-1),P(1,-1),P(1,1),P(-1,1),m,.04,.04,.96,.96)}};
  const crown=(G,s)=>{const g=G.build(s),n=g.attributes.normal,p=g.attributes.position,v=new THREE.Vector3;for(const[i,x,y,z]of G.lf||[])for(let k=i;k<i+6;k++){v.set(p.getX(k)-x,(p.getY(k)-y)*1.2,p.getZ(k)-z).normalize();n.setXYZ(k,v.x,v.y,v.z)}return g};
  const NL=Q.high?1:.6;
  const blob=(G,x,y,z,r,sy,c,d=1)=>{const g=new THREE.IcosahedronGeometry(r,d),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),e=p.getZ(i),k=1+.16*Math.sin(a*5.1/r+b*3.7/r+x)*Math.cos(e*4.3/r+y);p.setXYZ(i,a*k+x,b*k*sy+y,e*k+z)}G.geo(g,c)};
  {let G=new Geo;const g=gr('#2c5227','#79a03f');G.cyl(0,1.1,0,.22,.15,2.4,6,BR);blob(G,0,3.7,0,1.7,.85,g(2.2,5.2));blob(G,1.1,3.1,.4,1.15,.85,g(2.2,5));blob(G,-.9,3.2,-.7,1.2,.85,g(2.2,5));blob(G,-.2,3.2,1.1,1.05,.8,g(2.2,5));for(const[x,y,z,r,k]of[[0,3.7,0,1.75,34],[1.1,3.1,.4,1.2,18],[-.9,3.2,-.7,1.25,18],[-.2,3.2,1.1,1.1,16]])leaves(G,x,y,z,r,.88,g(2,5.4),k*NL|0);TG[0]=crown(G,1.3);
   G=new Geo;for(let i=0;i<6;i++)G.cyl(Math.sin(i*.35)*.18,i*1.25+.6,0,.24-i*.014,.22-i*.014,1.3,7,C('#8b7355').multiplyScalar(i%2?.9:1.05));const f0=C('#3f6b2a'),f1=C('#9cb24c');for(let i=0;i<13;i++){const a=i/13*6.283+(i%2)*.2,up=i%2?.55:1.05,ca=Math.cos(a),sa=Math.sin(a);let pr=[.2,7.6];for(let s=1;s<=4;s++){const q=s/4,r=.2+q*2.9,y=7.6+up*Math.sin(q*2.4)*1.1-q*q*1.7,w0=.5*Math.sin((q-.25)*2.6+.35)+.08,w1=s===4?.03:.5*Math.sin(q*2.6+.35)+.08,P=(rr,yy,w)=>[ca*rr-sa*w+.3,yy-Math.abs(w)*.5,sa*rr+ca*w],M0=[ca*pr[0]+.3,pr[1],sa*pr[0]],M1=[ca*r+.3,y,sa*r],c=f0.clone().lerp(f1,q);G.quad(P(pr[0],pr[1],w0),P(r,y,w1),M1,M0,c);G.quad(M0,M1,P(r,y,-w1),P(pr[0],pr[1],-w0),c.clone().multiplyScalar(.85));pr=[r,y]}}TG[1]=G.build();
   G=new Geo;const cy=gr('#1d3a22','#4a6e35');G.cyl(0,.4,0,.15,.13,.9,5,BR);blob(G,0,3.6,0,.72,4,cy(0,7));for(let i=0;i<9;i++)leaves(G,0,.9+i*.72,0,.78*Math.sin(.5+i*.29),.9,cy(0,7),6*NL|0,1.15);TG[2]=crown(G,1.3);
   G=new Geo;const pi=gr('#2b4a2a','#6d8f45');G.cyl(0,2,0,.24,.14,4.2,6,C('#7a5a42'));blob(G,0,5,0,1.9,.5,pi(4,6.4));blob(G,.7,6,.2,1.3,.55,pi(4,6.6));blob(G,-1,4.3,.6,1.1,.5,pi(3.6,6));for(const[x,y,z,r,k]of[[0,5,0,1.95,34],[.7,6,.2,1.35,18],[-1,4.3,.6,1.15,16]])leaves(G,x,y,z,r,.55,pi(3.8,6.6),k*NL|0,.72);TG[3]=crown(G,1.3);
   G=new Geo;const bu=gr('#48592c','#8b954c');blob(G,0,.5,0,.95,.75,bu(-.2,1.2));blob(G,.7,.35,.3,.6,.75,bu(-.2,1.2));leaves(G,0,.5,0,.98,.78,bu(-.2,1.2),20*NL|0);leaves(G,.7,.35,.3,.62,.8,bu(-.2,1.2),8*NL|0);TG[4]=crown(G,1.3)}
  const tmat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map:leafT,alphaTest:.42});tmat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;',''))};const inst=(geo,mat,list,ch=400,shadow=true,far=Q.far)=>{const m=new Map;list.forEach(t=>{const k=Math.floor(t.x/ch)*1000+Math.floor(t.z/ch);(m.get(k)||m.set(k,[]).get(k)).push(t)});const o=new THREE.Object3D,out=[];for(const a of m.values()){const I=new THREE.InstancedMesh(geo,mat,a.length);let cx=0,cz=0;a.forEach((t,i)=>{o.position.set(t.x,t.y??height(t.x,t.z),t.z);o.rotation.set(0,t.r||0,0);o.scale.setScalar(t.s||1);o.updateMatrix();I.setMatrixAt(i,o.matrix);if(t.c)I.setColorAt(i,t.c);cx+=t.x/a.length;cz+=t.z/a.length});I.castShadow=shadow;I.receiveShadow=shadow;I.computeBoundingSphere();I.userData={cx,cz,far};a.forEach((t,i)=>{t.I=I;t.i=i});scene.add(I);W.lod.push(I);out.push(I)}return out};
  W.lod=[];W.inst=inst;
  const onRoad=W.onRoad=(x,z,m)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const i of EG.get(ek(x+a*40,z+b*40))||[]){const e=E[i];if(!e.d)continue;const l=e.w/2+m;for(let k=1;k<e.cum.length;k++){const p=e.p,x0=p[k*2-2],z0=p[k*2-1],dx=p[k*2]-x0,dz=p[k*2+1]-z0,f=Math.max(0,Math.min(1,((x-x0)*dx+(z-z0)*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(x-x0-dx*f,z-z0-dz*f)<l)return true}}return false};
  // playground sites: a flat clear spot in every park and mapped playground
  W.play=[];{const cs=[[448,-105],...D.pk.map(p=>[p[1]/10,p[2]/10]),...D.p.filter(p=>p[0]===2).map(p=>{const r=p[1][0],n=r.length/2;let x=0,z=0;for(let i=0;i<n;i++){x+=r[i*2]/10/n;z+=r[i*2+1]/10/n}return[x,z,1]})];
    for(const[cx,cz,small]of cs){if(W.play.some(p=>Math.hypot(p.x-cx,p.z-cz)<45))continue;const R=small?18:54,tr=D.tr.filter(t=>Math.abs(t[1]/10-cx)<R+10&&Math.abs(t[2]/10-cz)<R+10);let best=null,bc=1e9;
      for(let a=-R;a<=R;a+=6)for(let b=-R;b<=R;b+=6){const x=cx+a,z=cz+b,d=Math.hypot(a,b);if(d>R||Math.hypot(x-476,z+62)<27||Math.hypot(x-385,z+69)<35||W.isl.some(i=>Math.hypot(x-i[0],z-i[1])<i[2]+12))continue;const e=W.nearEdge(x,z,undefined,1);if(e&&e.d<(e.e.d?e.e.w/2+11:e.e.c==='service'?12:9.6))continue;let lo=1e9,hi=-1e9,bad=false;for(let i=0;i<13&&!bad;i++){const q=i?i*.5236:0,r=i?10.5:0,X=x+Math.cos(q)*r,Z=z+Math.sin(q)*r,h=height(X,Z);lo=Math.min(lo,h);hi=Math.max(hi,h);bad=W.solid(X,h+.5,Z)||h<0}if(bad||hi-lo>2.6)continue;const c=d+(hi-lo)*14+tr.filter(t=>Math.hypot(t[1]/10-x,t[2]/10-z)<9).length*1.5;if(c<bc){bc=c;best={x,z}}}
      if(best&&!W.play.some(p=>Math.hypot(p.x-best.x,p.z-best.z)<40))W.play.push(best)}}
  const tl=[[],[],[],[],[]];const noT=(x,z)=>W.play.some(p=>Math.hypot(x-p.x,z-p.z)<10)||Math.hypot(x-476,(z+62)*1.15)<20||Math.hypot(x-385,z+69)<20||Math.hypot(x-322,z+1118)<19||W.isl.some(i=>Math.hypot(x-i[0],z-i[1])<i[2]+.5)||(Math.abs(x-173)<8&&z>-90&&z<10);for(const[t,x,z,s]of D.tr){if(noT(x/10,z/10)||onRoad(x/10,z/10,t<4?1.1:1.8))continue;const v=.82+rnd()*.36;tl[t].push({x:x/10,z:z/10,s:s/10,r:rnd()*6.3,c:new THREE.Color(v,v*(.95+rnd()*.1),v*.95)});if(t<4)W.addPost(x/10,z/10,.25)}
  tl.forEach((l,i)=>inst(TG[i],tmat,l,400,true,i===4?Q.far*.8:Q.far*1.15));

  // ---------- street lamps and their light pools
  {let G=new Geo;const g=C('#2f5d50');G.cyl(0,2.9,0,.1,.06,5.8,6,g);G.box(0,5.75,.75,.1,.1,1.6,g);G.box(0,5.7,1.5,.34,.12,.7,C('#3b4a48'));const L=W.lamps=D.la.map(([x,z,r])=>({x:x/10,z:z/10,r:r/100})).filter(l=>!onRoad(l.x,l.z,.35));L.forEach(l=>W.addPost(l.x,l.z,.15));inst(G.build(),new THREE.MeshLambertMaterial({vertexColors:true}),L,400,false,Q.far*.6);
    const hd=new THREE.BoxGeometry(.3,.06,.6).translate(0,5.62,1.5);M.lampHead=new THREE.MeshBasicMaterial({color:'#8d8a80'});inst(hd,M.lampHead,L,400,false,Q.far*.8);
    const gl=tex(canvas(128,128,g=>{const r=g.createRadialGradient(64,64,2,64,64,64);r.addColorStop(0,'rgba(255,205,130,.75)');r.addColorStop(.5,'rgba(255,190,110,.25)');r.addColorStop(1,'rgba(255,180,90,0)');g.fillStyle=r;g.fillRect(0,0,128,128)}),false);
    M.pool=new THREE.MeshBasicMaterial({map:gl,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-60});W.pools=inst(new THREE.PlaneGeometry(17,17).rotateX(-Math.PI/2).translate(0,.12,2.4),M.pool,L,400,false,Q.far*.7)}

  // ---------- street name signs (real names)
  {const nm=D.names,cols=4,rows=Math.ceil(nm.length/cols),at=tex(canvas(1024,rows*52,g=>nm.forEach((n,i)=>{const x=(i%cols)*256,y=Math.floor(i/cols)*52;g.fillStyle='#0b4f9e';g.fillRect(x+2,y+2,252,48);g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(x+5,y+5,246,42);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';let s=30;do g.font=`700 ${s--}px Assistant, Arial`;while(g.measureText(n).width>230);g.fillText(n,x+128,y+27)})),false),G=new Geo,P=new Geo,w=C('#fff'),done=new Set,o={};
    for(const e of E)if(e.d&&e.n&&e.len>14)for(const[nd,s]of[[e.a,6.5],[e.b,e.len-6.5]]){if(deg[nd]<3||done.has(nd+e.n))continue;done.add(nd+e.n);W.at(e,s,o);const k=e.w/2+1,x=o.x-o.dz*k,z=o.z+o.dx*k,y=height(x,z),i=nm.indexOf(e.n),u=(i%cols)/cols,v=1-(Math.floor(i/cols)+1)/rows,ax=o.dx*.85,az=o.dz*.85;P.cyl(x,y+1.4,z,.04,.04,2.8,5,C('#8a8f92'));
      for(const q of[1,-1])G.quad([x-ax*q,y+2.35,z-az*q],[x+ax*q,y+2.35,z+az*q],[x+ax*q,y+2.72,z+az*q],[x-ax*q,y+2.72,z-az*q],w,u+.001,v+.0005,u+1/cols-.001,v+1/rows-.0005)}
    scene.add(new THREE.Mesh(G.build(),new THREE.MeshLambertMaterial({map:at,vertexColors:true})),new THREE.Mesh(P.build(),new THREE.MeshLambertMaterial({vertexColors:true})))}

  // ---------- bus stops
  W.stops=D.st.map(([x,z,n])=>{x/=10;z/=10;const q=W.nearEdge(x,z,e=>e.d);if(!q||q.d>25)return null;const o=W.at(q.e,q.s,{});let sd=(x-o.x)*-o.dz+(z-o.z)*o.dx<0?-1:1;if(!q.e.o)sd=sd;const k=q.e.w/2+2;return{n,x:o.x-o.dz*k*sd,z:o.z+o.dx*k*sd,rx:o.x-o.dz*q.e.w/4*sd,rz:o.z+o.dx*q.e.w/4*sd,r:Math.atan2(o.dz*sd,-o.dx*sd),e:q.i}}).filter(Boolean);
  {const G=new Geo,g=C('#3f8f86'),w=C('#dfe7e6');G.box(0,2.5,-.2,3.6,.1,1.6,g);for(const x of[-1.7,1.7])G.box(x,1.25,-.9,.08,2.5,.08,g);G.box(0,1.4,-.92,3.3,1.8,.04,C('#9fc3c7'));G.box(0,.48,-.55,2.6,.08,.45,C('#8d6a45'));G.box(-1,.24,-.55,.08,.45,.4,g);G.box(1,.24,-.55,.08,.45,.4,g);G.cyl(2.5,1.4,.6,.04,.04,2.8,5,w);G.box(2.5,2.6,.6,.5,.6,.05,C('#F5BD17'));inst(G.build(),new THREE.MeshLambertMaterial({vertexColors:true}),W.stops.map(s=>({x:s.x,z:s.z,r:s.r})),600,true,Q.far*.7);W.stops.forEach(s=>W.addPost(s.x,s.z,.9))}

  // ---------- landmarks
  const dm=new THREE.MeshLambertMaterial({vertexColors:true}),plane=(t,w,h,x,y,z,r,two)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t,side:two?THREE.DoubleSide:THREE.FrontSide,emissive:'#fff',emissiveMap:t,emissiveIntensity:.12}));m.position.set(x,y,z);m.rotation.y=r;scene.add(m);(M.signs??=[]).push(m.material);return m};
  const flagAt=(x,z,img,w,h)=>{const y=height(x,z);const G=new Geo;G.cyl(x,y+4.5,z,.07,.05,9,7,C('#d8dcde'));const m=new THREE.Mesh(G.build(),dm);m.castShadow=true;scene.add(m);const t=tex(canvas(512,Math.round(512*h/w),(g,W2,H2)=>{g.fillStyle='#fff';g.fillRect(0,0,W2,H2);const s=Math.min(W2*.84/img.width,H2*.84/img.height);g.drawImage(img,W2/2-img.width*s/2,H2/2-img.height*s/2,img.width*s,img.height*s)}),false),f=plane(t,w,h,x+w/2+.05,y+8.9-h/2,z,0,true);W.addPost(x,z,.15);return f};
  // playgrounds and goals on the real polygons
  {const G=new Geo,c=['#e2453c','#1f8fd1','#F5BD17','#BFD330'].map(C);for(const[k,rs]of D.p){if(k!==2&&k!==3)continue;const r=rs[0];let x=0,z=0;const n=r.length/2;let a=[1e9,-1e9,1e9,-1e9];for(let i=0;i<n;i++){const X=r[i*2]/10,Z=r[i*2+1]/10;x+=X/n;z+=Z/n;a=[Math.min(a[0],X),Math.max(a[1],X),Math.min(a[2],Z),Math.max(a[3],Z)]}if(Math.hypot(x-100,z)>1800)continue;const y=height(x,z);
      if(k===2&&W.play.some(p=>Math.hypot(p.x-x,p.z-z)<30))continue;if(k===2){G.box(x,y+1.6,z,1.8,.15,1.8,c[1]);for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])G.cyl(x+i*.8,y+1.5,z+j*.8,.07,.07,3,6,c[0]);G.geo(new THREE.ConeGeometry(1.5,1.1,4).rotateY(.785).translate(x,y+3.5,z),c[2]);for(let i=0;i<5;i++)G.box(x+1.2+i*.5,y+1.5-i*.33,z,.62,.1,.8,c[3]);for(const q of[-1.6,1.6])G.cyl(x-4,y+1.2,z+q,.06,.06,2.4,5,c[0]);G.box(x-4,y+2.4,z,.1,.1,3.4,c[0]);for(const q of[-.7,.7]){G.box(x-4,y+1.5,z+q,.03,1.8,.03,WH);G.box(x-4,y+.6,z+q,.3,.06,.5,c[1])}W.addPost(x,z,1.3)}
      else if(a[1]-a[0]>15){const lx=a[1]-a[0]>a[3]-a[2];for(const s of[-1,1]){const gx=lx?x+s*(a[1]-a[0])*.42:x,gz=lx?z:z+s*(a[3]-a[2])*.42,gy=height(gx,gz);for(const q of[-1.8,1.8])G.cyl(gx+(lx?0:q),gy+1.1,gz+(lx?q:0),.06,.06,2.2,6,WH);G.box(gx,gy+2.2,gz,lx?.12:3.7,.12,lx?3.7:.12,WH)}}}
    const m=new THREE.Mesh(G.build(),dm);m.castShadow=true;scene.add(m)}
  W.h={M,scene,inst,inside,B,height,TG,tmat,dm,plane,flagAt,nrm,noise,facade,deg,nodes,E,blob,gr};
  W.updateLOD=c=>{for(const I of W.lod){const u=I.userData;I.visible=Math.hypot(c.x-u.cx,c.z-u.cz)<u.far+200&&!(I.material===M.pool&&M.pool.opacity<.02)}};
  return W}
