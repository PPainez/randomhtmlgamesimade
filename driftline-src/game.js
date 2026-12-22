{
const $=i=>document.getElementById(i), T=THREE, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, TAU=Math.PI*2, PI=Math.PI;
const ss=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const wrap=(a,m)=>a-Math.round(a/m)*m;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('driftline.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('driftline.'+k,JSON.stringify(v))}catch{}}};

/* ---------- mountains ---------- */
const MTS=[
 {name:'First chair',note:'Mellow, dawn',seed:11,len:1900,size:.85,
  sky:[0x5f8fd0,0xf7c9a8,0xffe0c2],fog:0xf3d3c0,sun:0xffdcb4,sunI:3.7,hemi:[0xa9c8ff,0xf0d4d0,1.75],dir:[.55,.42,.75],mt:0x8d9cc9,star:0,snow:.25,
  goals:[['Score 8,000',s=>s.score>=8000],['Land a 360',s=>s.spin>=360],['Grind 30 m',s=>s.grind>=30]]},
 {name:'Bluebird',note:'Big jumps, noon',seed:29,len:2300,size:1,
  sky:[0x1659b8,0x7fbcf0,0xd8ecfb],fog:0xcfe3f6,sun:0xfff3dc,sunI:3.4,hemi:[0x9cc6ff,0xe8f0fb,1.6],dir:[-.5,.8,.35],mt:0x6f93c4,star:0,snow:0,
  goals:[['Score 25,000',s=>s.score>=25000],['Land 2 flips',s=>s.flips>=2],['Reach a 5x combo',s=>s.combo>=5]]},
 {name:'Last light',note:'Steep, dusk',seed:47,len:2700,size:1.18,
  sky:[0x1d1f5c,0xb8568f,0xff9a72],fog:0xc58aa0,sun:0xffb184,sunI:3.6,hemi:[0x8f9cf0,0xc9a0b8,1.6],dir:[-.6,.3,.75],mt:0x4b3f86,star:1,snow:.7,
  goals:[['Score 50,000',s=>s.score>=50000],['Land a 720',s=>s.spin>=720],['Land 4 different grabs',s=>s.grabs.size>=4]]}];
let M=MTS[clamp(store.get('mt',0),0,2)], endless=false;

/* ---------- terrain function ---------- */
const h1=(a,b)=>{let n=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(M.seed,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
 return lerp(lerp(h1(i,j),h1(i+1,j),u),lerp(h1(i,j+1),h1(i+1,j+1),u),v)*2-1};
const cen=s=>30*Math.sin(s/260+M.seed)+10*Math.sin(s/110+M.seed*2);
const cenD=s=>30/260*Math.cos(s/260+M.seed)+10/110*Math.cos(s/110+M.seed*2);
const CELL=.8, GAP=125;
let feats=new Map();
function feat(i){
 if(i<0)return null;let f=feats.get(i);if(f)return f;
 const r=k=>h1(i*17+k,991), lip=Math.round((105+i*GAP+r(0)*14)/CELL)*CELL, z=M.size;
 f={lip,ramps:[],rails:[],kind:''};
 const ramp=(L,H,hw,ox,land=1,flat=0,at=lip)=>f.ramps.push({s0:at-L,L,H:H*z,hw,ox,land,flat});
 const rail=(ox,len,arc,type,at=lip)=>{ramp(6,1.05/z,1.3,ox,0,0,at);f.rails.push({s1:at+.5,s2:at+.5+len,ox,arc,type})};
 const k=i%5===0?0:i%5===1?1:Math.floor(r(1)*5);
 if(k===0){ramp(14,4.1,4.5,-5.5);ramp(12,2.7,4,6)}
 else if(k===1){rail(-6,24,0,'rail');rail(0,20,0,'box');rail(6,26,.9,'log')}
 else if(k===2){ramp(17,5.2,6,0)}
 else if(k===3){ramp(26,3.4,15,0,0,1)}
 else{ramp(12,3.6,3.5,-9);ramp(12,3.6,3.5,9);rail(0,28,1.1,'rail')}
 feats.set(i,f);return f}
const nearF=s=>Math.floor((s-90)/GAP);
function rampH(r,s,d){const t=s-r.s0;if(t<0||t>r.L+60)return 0;const e=Math.abs(d-r.ox),q=t-r.L;let y=0;
 if(e<r.hw+2.2){const m=1-ss(r.hw,r.hw+2.2,e);if(q<=0){const u=t/r.L;y=r.H*(r.flat?u*u*(3-2*u):u*u)*m}else if(q<CELL)y=r.H*(1-q/CELL)*m}
 if(r.land&&q>4&&e<r.hw+9)y=Math.max(y,.62*r.H*ss(5,13,q)*(1-ss(17,58,q))*(1-ss(r.hw+3,r.hw+9,e)));
 return y}
function H(x,s){
 const d=x-cen(s),a=Math.abs(d),w=Math.max(0,a-16);
 let y=-.3*s+5*Math.sin(s/97)+1.6*Math.sin(s/37)+.55*w*w/(w+45);
 y+=noise(x/23,s/23)*(.12+1.7*ss(12,34,a));
 if(a>30)y+=(noise(x/70+9,s/70)*13+noise(x/31,s/31+50)*4)*ss(30,110,a);
 if(a<32){let m=0;const i=nearF(s);for(let k=i-1;k<=i+1;k++){const f=feat(k);if(f)for(const r of f.ramps){const v=rampH(r,s,d);if(v>m)m=v}}y+=m}
 return y}
const N=V();
function normal(x,s,e=.35){N.set(H(x-e,s)-H(x+e,s),2*e,H(x,s-e)-H(x,s+e));return N.normalize()}

/* ---------- renderer ---------- */
const touch=matchMedia('(pointer:coarse)').matches, lite=touch;
document.body.classList.toggle('notouch',!touch);
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;
document.body.prepend(R.domElement);
const S=new T.Scene(), C=new T.PerspectiveCamera(62,1,.1,3000);S.fog=new T.Fog(0xffffff,60,480);
let pr=Math.min(devicePixelRatio||1,lite?1.75:2);
function size(){R.setPixelRatio(pr);R.setSize(innerWidth,innerHeight,false);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()}
addEventListener('resize',size);size();
const sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.setScalar(lite?1024:2048);
Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:240});sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;
const hemi=new T.HemisphereLight();S.add(sun,sun.target,hemi);

const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},c:{value:new T.Color()},f:{value:new T.Color()},l:{value:V()},sc:{value:new T.Color()},st:{value:0},t:{value:0}},
 vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 p;uniform vec3 a,b,c,f,l,sc;uniform float st,t;
 float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}
 float n(vec2 q){vec2 i=floor(q),u=fract(q);u=u*u*(3.-2.*u);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+1.),u.x),u.y);}
 void main(){vec3 d=normalize(p);float y=d.y;vec3 k=mix(c,b,smoothstep(0.,.22,y));k=mix(k,a,smoothstep(.15,.75,y));k=mix(f,k,smoothstep(-.12,.06,y));
 float g=max(dot(d,l),0.);
 if(y>.02){vec2 q=d.xz/(y+.18)*1.5+t*.006;float v=n(q)*.55+n(q*2.3)*.3+n(q*5.)*.15;v=smoothstep(.52,.85,v)*smoothstep(.02,.25,y);k=mix(k,mix(c,sc,.4)*1.05,v*.6);
 vec2 sq=floor(d.xz/(y+.4)*190.);k+=st*step(.9965,h(sq))*smoothstep(.2,.6,y)*(1.-v)*.8;}
 k+=sc*(pow(g,900.)*3.+pow(g,60.)*.35+pow(g,7.)*.16);gl_FragColor=vec4(k,1.);
 #include <colorspace_fragment>
 }`});
const sky=new T.Mesh(new T.SphereGeometry(2400,32,20),skyM);sky.renderOrder=-2;sky.frustumCulled=false;S.add(sky);

/* geometry merge helper: flat-shaded, vertex-coloured */
function merge(list){let n=0;const g=list.map(([geo,col,mat])=>{geo=geo.index?geo.toNonIndexed():geo;if(mat)geo.applyMatrix4(mat);n+=geo.attributes.position.count;return[geo,col]});
 const p=new Float32Array(n*3),c=new Float32Array(n*3);let o=0;const k=new T.Color();
 for(const[geo,col]of g){const a=geo.attributes.position;p.set(a.array,o*3);for(let i=0;i<a.count;i++){k.set(typeof col==='function'?col(a.getX(i),a.getY(i),a.getZ(i),i):col);k.toArray(c,(o+i)*3)}o+=a.count}
 const out=new T.BufferGeometry();out.setAttribute('position',new T.BufferAttribute(p,3));out.setAttribute('color',new T.BufferAttribute(c,3));out.computeVertexNormals();return out}
const at=(x,y,z,rx=0,ry=0,rz=0)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z);

/* distant ridges */
const ridgeM=new T.ShaderMaterial({side:T.DoubleSide,fog:false,uniforms:{f:{value:new T.Color()},m:{value:new T.Color()},l:{value:V()},s:{value:new T.Color()}},
 vertexShader:'varying vec3 p;varying float q;attribute float r;void main(){p=position;q=r;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 p;varying float q;uniform vec3 f,m,l,s;void main(){vec3 n=normalize(cross(dFdx(p),dFdy(p)));if(dot(n,-p)<0.)n=-n;
 float d=max(dot(n,l),0.);float w=smoothstep(.12,.42,n.y+.05*sin(p.x*.021+p.z*.017)+.0006*p.y);
 vec3 k=mix(m*.62,mix(m,s,.25+.75*d)*1.15,w);k=mix(k,f,clamp(q+.8*smoothstep(150.,-220.,p.y),0.,1.));gl_FragColor=vec4(k,1.);
 #include <colorspace_fragment>
 }`});
let ridge;
function buildRidge(){if(ridge){S.remove(ridge);ridge.geometry.dispose()}
 const p=[],q=[],ix=[],A=150,B=9;
 for(const[rad,top,hz]of[[1900,430,.5],[1250,235,.2]]){const o=p.length/3;
  for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const a=i/A*TAU,k=i%A,v=j/B;
   const pk=.45+.55*Math.abs(noise(k*.13+rad,3))+.35*Math.abs(noise(k*.37,rad))+.14*noise(k*.9,rad+7);
   const rr=rad+(1-v)*-260+noise(k*.5,j*.9+rad)*70*(1-v*.5);
   p.push(Math.cos(a)*rr,-420+(420+top*pk)*Math.pow(v,1.25)+noise(k*.8,j+rad)*26*v*(1-v)*4,Math.sin(a)*rr);q.push(hz)}
  for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=o+j*(A+1)+i,b=a+A+1;ix.push(a,b,a+1,a+1,b,b+1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('r',new T.Float32BufferAttribute(q,1));g.setIndex(ix);
 ridge=new T.Mesh(g,ridgeM);ridge.frustumCulled=false;ridge.renderOrder=-1;S.add(ridge)}

/* snow */
const snowM=new T.MeshStandardMaterial({vertexColors:true,roughness:.82});
snowM.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aD;varying float vD;varying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvD=aD;vW=(modelMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying float vD;varying vec3 vW;float hh(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.54);}
 float nn(vec2 q){vec2 i=floor(q),u=fract(q);u=u*u*(3.-2.*u);return mix(mix(hh(i),hh(i+vec2(1,0)),u.x),mix(hh(i+vec2(0,1)),hh(i+1.),u.x),u.y);}`)
 .replace('#include <color_fragment>',`#include <color_fragment>
 float cd=length(vW-cameraPosition),near=1.-smoothstep(8.,38.,cd),gr=1.-smoothstep(13.,17.,abs(vD));
 float w=nn(vW.xz*vec2(.55,.22))*.6+nn(vW.xz*2.3)*.4;
 diffuseColor.rgb*=.93+.09*w;
 diffuseColor.rgb*=1.-gr*near*.085*(.5+.5*sin(vD*22.));`)
 .replace('#include <opaque_fragment>',`vec2 sc=floor(vW.xz*17.);float sh=hh(sc);float tw=step(.985,sh)*pow(abs(sin(sh*900.+dot(normalize(vW-cameraPosition),vec3(31.,17.,23.)))),14.);
 outgoingLight+=tw*(1.-smoothstep(3.,24.,cd))*1.1*step(.25,outgoingLight.r);
 #include <opaque_fragment>`)};
const cols=[];{let d=0,st=.9;const h=[];while(d<250){h.push(d);if(d>21)st*=1.16;d+=st}for(let i=h.length-1;i>0;i--)cols.push(-h[i]);cols.push(...h)}
const LEN=40,ROWS=50,NC=cols.length,AHEAD=lite?10:12;
const grid=[];for(let j=0;j<ROWS;j++)for(let i=0;i<NC-1;i++){const a=j*NC+i,b=a+NC;grid.push(a,b,a+1,a+1,b,b+1)}
const gridIx=new T.BufferAttribute(new Uint16Array(grid),1);

const treeG=(()=>{const L=[[new T.CylinderGeometry(.16,.26,1.6,6),0x4b3a35,at(0,.6,0)]];const tiers=5;
 for(let k=0;k<tiers;k++){const r=1.95*(1-k/(tiers+.6)),hh=2.1-.16*k,g=new T.ConeGeometry(r,hh,9,2),a=g.attributes.position;
  for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),an=Math.round(Math.atan2(z,x)/TAU*9+9)%9,f=1+(an%2?.13:-.13)+Math.sin(an*7+k*3)*.08;a.setX(i,x*f);a.setZ(i,z*f);if(a.getY(i)<-hh/2+.1&&an%2)a.setY(i,a.getY(i)-.22)}
  const base=1.9+k*1.22;L.push([g,(x,y,z,i)=>{const v=(y-(base-hh/2))/hh;return v>.42?0xf4f8ff:(Math.round(x*7+z*5)%3===0?0xc6d6ea:k%2?0x24504d:0x1d4347)},at(0,base,0,0,k*1.1,0)])}
 return merge(L)})();
const rockG=(()=>{const g=new T.IcosahedronGeometry(1,1),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),f=1+.22*Math.sin(x*5+y*3)+.16*Math.cos(z*6+x*2);a.setXYZ(i,x*f,y*f*.75,z*f)}return merge([[g,(x,y)=>y>.32?0xf6f9ff:0x5a607c]])})();
const poleG=merge([[new T.CylinderGeometry(.035,.035,1.7,5),0xff4f2e,at(0,.8,0)],[new T.CylinderGeometry(.04,.04,.3,5),0xffffff,at(0,1.25,0)]]);
const towerG=merge([[new T.CylinderGeometry(.2,.34,11,8),0x5b6788,at(0,5,0)],[new T.BoxGeometry(5.4,.3,.35),0x5b6788,at(0,10.4,0)],[new T.BoxGeometry(.5,.35,1.5),0xffb62e,at(-2.5,10.6,0)],[new T.BoxGeometry(.5,.35,1.5),0xffb62e,at(2.5,10.6,0)],[new T.BoxGeometry(5.5,.12,.5),0xffffff,at(0,10.62,0)]]);
const chairG=merge([[new T.CylinderGeometry(.04,.04,2.3,5),0x39415f,at(0,-1.15,0)],[new T.BoxGeometry(2,.1,.55),0x1f2850,at(0,-2.3,.1)],[new T.BoxGeometry(2,.65,.08),0xff4f2e,at(0,-1.95,-.2)]]);
const flat=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.85});
const steel=new T.MeshStandardMaterial({color:0xffc23d,metalness:.5,roughness:.35}),steel2=new T.MeshStandardMaterial({color:0x39415f,metalness:.4,roughness:.5}),plastic=new T.MeshStandardMaterial({color:0x14b8b0,roughness:.35}),bark=new T.MeshStandardMaterial({color:0x7a5442,roughness:.95,flatShading:true}),cable=new T.LineBasicMaterial({color:0x343d60});
const LIFT=27,SPAN=80,liftY=s=>H(cen(s)+LIFT,s)+10.4;
const tmpM=new T.Matrix4(),tmpQ=new T.Quaternion(),tmpE=new T.Euler();
const railEnds=r=>{if(r.a)return r;const x1=cen(r.s1)+r.ox,x2=cen(r.s2)+r.ox;r.a=V(x1,H(x1,r.s1)+.8,r.s1);r.b=V(x2,H(x2,r.s2)+.8,r.s2);r.len=r.a.distanceTo(r.b);return r};
const railY=(r,t)=>lerp(r.a.y,r.b.y,t)+r.arc*Math.sin(PI*t);

let chunks=new Map();
function build(ci){
 const G=new T.Group(),s0=ci*LEN,W=NC,hh=new Float32Array((ROWS+3)*W),p=new Float32Array((ROWS+1)*W*3),n=new Float32Array(p.length),c=new Float32Array(p.length),dA=new Float32Array((ROWS+1)*W),cx=[];
 const fs=[];for(let k=nearF(s0)-1;k<=nearF(s0+LEN)+1;k++){const f=feat(k);if(f)fs.push(...f.ramps)}
 for(let j=-1;j<=ROWS+1;j++){const s=s0+j*CELL,cc=cen(s);cx.push(cc);for(let i=0;i<W;i++)hh[(j+1)*W+i]=H(cc+cols[i],s)}
 for(let j=0;j<=ROWS;j++){const s=s0+j*CELL,sk=(cx[j+2]-cx[j])/(2*CELL);for(let i=0;i<W;i++){const o=j*W+i,q=(j+1)*W+i,d=cols[i];
  p[o*3]=cx[j+1]+d;p[o*3+1]=hh[q];p[o*3+2]=s;dA[o]=d;
  const i0=i?i-1:0,i1=i<W-1?i+1:i,hx=(hh[q-i+i1]-hh[q-i+i0])/(cols[i1]-cols[i0]),hz=(hh[q+W]-hh[q-W])/(2*CELL)-hx*sk,l=1/Math.hypot(hx,1,hz);
  n[o*3]=-hx*l;n[o*3+1]=l;n[o*3+2]=-hz*l;
  let r=.93,g=.96,b=1;
  const st=1-n[o*3+1],rk=Math.abs(d)>34?ss(.17,.3,st+noise(d/5,s/5)*.05):0;r=lerp(r,.33,rk);g=lerp(g,.36,rk);b=lerp(b,.5,rk);
  for(const f of fs){const q2=s-f.s0-f.L,e=Math.abs(d-f.ox);if(e<f.hw+.3&&f.hw>1.5&&((q2>-1.2&&q2<.1)||(e>f.hw-.7&&q2<.1&&s>f.s0+f.L*.3))){r=.1;g=.42;b=.95}}
  c[o*3]=r;c[o*3+1]=g;c[o*3+2]=b}}
 const g=new T.BufferGeometry();for(const[k,a,z]of[['position',p,3],['normal',n,3],['color',c,3],['aD',dA,1]])g.setAttribute(k,new T.BufferAttribute(a,z));g.setIndex(gridIx);
 const m=new T.Mesh(g,snowM);m.receiveShadow=true;G.add(m);
 const obs=[],tr=[],ro=[];
 for(let k=0;k<78;k++){const a=h1(ci*131+k,5),b=h1(ci*131+k,6),q=h1(ci*131+k,7),s=s0+a*LEN,d=(b<.5?-1:1)*(20+Math.pow(q,1.5)*150);
  if(d>LIFT-5&&d<LIFT+5||s<50&&Math.abs(d)<30)continue;const x=cen(s)+d;
  if(noise(x/38+3,s/38)<-.12)continue;const z=.75+h1(ci*131+k,8)*.95,y=H(x,s);
  if(k%13===0){ro.push(tmpM.compose(V(x,y,s),tmpQ.setFromEuler(tmpE.set(0,a*9,0)),V(z*1.3,z*1.2,z)).clone());obs.push({x,z:s,r:z*1.1,y:y+z})}
  else{tr.push(tmpM.compose(V(x,y-.2,s),tmpQ.setFromEuler(tmpE.set((a-.5)*.1,b*20,(q-.5)*.1)),V(z,z*(.95+a*.4),z)).clone());obs.push({x,z:s,r:.5*z,y:y+7*z})}}
 const inst=(geo,mats,sh=true)=>{if(!mats.length)return;const I=new T.InstancedMesh(geo,flat,mats.length);mats.forEach((q,i)=>I.setMatrixAt(i,q));I.castShadow=sh;I.receiveShadow=true;G.add(I)};
 inst(treeG,tr);inst(rockG,ro);
 const po=[];for(let k=0;k<4;k++)for(const e of[-17.5,17.5]){const s=s0+k*10,x=cen(s)+e;po.push(tmpM.makeTranslation(x,H(x,s),s).clone())}inst(poleG,po);
 if(ci%2===0){const x=cen(s0)+LIFT,y=liftY(s0);inst(towerG,[tmpM.makeTranslation(x,y-10.4,s0).clone()]);obs.push({x,z:s0,r:.6,y:y});
  const x2=cen(s0+SPAN)+LIFT,y2=liftY(s0+SPAN),L=[];for(const o of[-2.5,2.5])for(let k=0;k<10;k++)for(const u of[k/10,(k+1)/10])L.push(lerp(x,x2,u)+o,lerp(y,y2,u)+.35-Math.sin(PI*u)*1.6,s0+SPAN*u);
  const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(L,3));G.add(new T.LineSegments(lg,cable))}
 for(let k=nearF(s0)-1;k<=nearF(s0+LEN)+1;k++){const f=feat(k);if(f&&f.lip>=s0&&f.lip<s0+LEN)for(const r of f.rails){railEnds(r);
  const n=r.arc?12:2,w=r.type==='box'?.34:r.type==='log'?.24:.065;
  for(let i=0;i<n;i++){const A=r.a.clone().lerp(r.b,i/n),B=r.a.clone().lerp(r.b,(i+1)/n);A.y=railY(r,i/n);B.y=railY(r,(i+1)/n);const l=A.distanceTo(B);
   const me=new T.Mesh(r.type==='box'?new T.BoxGeometry(w*2,.14,l+.02):new T.CylinderGeometry(w,w,l+.04,r.type==='log'?8:10).rotateX(PI/2),r.type==='box'?plastic:r.type==='log'?bark:steel);
   me.position.copy(A).add(B).multiplyScalar(.5);me.position.y-=r.type==='box'?.07:w;me.lookAt(B.x,B.y-(r.type==='box'?.07:w),B.z);me.castShadow=me.receiveShadow=true;G.add(me)}
  for(const t of r.arc?[.08,.35,.65,.92]:[.08,.5,.92]){const x=lerp(r.a.x,r.b.x,t),z=lerp(r.a.z,r.b.z,t),y=railY(r,t)-.08,b=H(x,z)-.3,me=new T.Mesh(new T.BoxGeometry(r.type==='box'?.5:.1,y-b,.1),r.type==='log'?bark:steel2);me.position.set(x,(y+b)/2,z);me.castShadow=true;G.add(me)}}}
 if(!endless&&M.len>=s0&&M.len<s0+LEN)G.add(gate(M.len,'Finish'));
 if(ci===0)G.add(gate(26,'Driftline'));
 S.add(G);chunks.set(ci,{G,obs})}
function gate(s,txt){const g=new T.Group(),x=cen(s),y=H(x,s),k=document.createElement('canvas');k.width=1024;k.height=128;const q=k.getContext('2d');q.fillStyle='#ff4f2e';q.fillRect(0,0,1024,128);q.fillStyle='#fff';q.font='900 108px "Big Shoulders Display",Impact,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(txt,512,70);
 const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;
 for(const e of[-9,9]){const yy=H(x+e,s),p=new T.Mesh(new T.CylinderGeometry(.22,.22,y+7-yy,8),steel2);p.position.set(x+e,(y+7+yy)/2,s);p.castShadow=true;g.add(p)}
 const b=new T.Mesh(new T.PlaneGeometry(18,2.25),new T.MeshStandardMaterial({map:t,roughness:.8}));b.position.set(x,y+6,s-.05);b.rotation.y=PI;const b2=b.clone();b2.rotation.y=0;b2.position.z+=.1;b.castShadow=true;g.add(b,b2);return g}
function drop(k){const c=chunks.get(k);S.remove(c.G);c.G.traverse(o=>{if(o.geometry&&![treeG,rockG,poleG,towerG].includes(o.geometry)){if(o.geometry.index===gridIx)o.geometry.setIndex(null);o.geometry.dispose()}if(o.isInstancedMesh)o.dispose()});chunks.delete(k)}
function stream(s,max=1){const c=Math.floor(s/LEN);for(const k of[...chunks.keys()])if(k<c-2||k>c+AHEAD+1)drop(k);for(let k=c-1;k<=c+AHEAD&&max>0;k++)if(!chunks.has(k)){build(k);max--}}
const chairs=new T.InstancedMesh(chairG,flat,16);chairs.frustumCulled=false;chairs.castShadow=true;S.add(chairs);
function moveChairs(s,t){for(let i=0;i<16;i++){const up=i%2,sp=52,o=up?-t*4:t*4;let z=((i*sp/2+o)%(8*sp)+8*sp)%(8*sp);const b=Math.floor((s-60-z)/(8*sp))+1;z+=b*8*sp;
 const k=Math.floor(z/SPAN)*SPAN,u=(z-k)/SPAN;tmpM.makeTranslation(lerp(cen(k),cen(k+SPAN),u)+LIFT+(up?2.5:-2.5),lerp(liftY(k),liftY(k+SPAN),u)+.35-Math.sin(PI*u)*1.6,z);chairs.setMatrixAt(i,tmpM)}chairs.instanceMatrix.needsUpdate=true}
function world(){
 for(const k of[...chunks.keys()])drop(k);feats=new Map();const u=skyM.uniforms,L=V(...M.dir).normalize();
 u.a.value.set(M.sky[0]);u.b.value.set(M.sky[1]);u.c.value.set(M.sky[2]);u.f.value.set(M.fog);u.l.value.copy(L);u.sc.value.set(M.sun);u.st.value=M.star;
 ridgeM.uniforms.f.value.set(M.fog);ridgeM.uniforms.m.value.set(M.mt);ridgeM.uniforms.l.value.copy(L);ridgeM.uniforms.s.value.set(M.sun).lerp(new T.Color(0xffffff),.45);
 S.fog.color.set(M.fog);sun.color.set(M.sun);sun.intensity=M.sunI;hemi.color.set(M.hemi[0]);hemi.groundColor.set(M.hemi[1]);hemi.intensity=M.hemi[2];buildRidge();stream(0,99)}

/* ---------- rider ---------- */
const KITS=[[0xff4f2e,0x232c5e,0xffc23d],[0x14b8b0,0x3b2a4f,0xff8fb0],[0xffc23d,0x2c3b36,0x17204a],[0xf4f1ea,0x6a3fa0,0xff4f2e]];
let kit=clamp(store.get('kit',0),0,3);
const mat=(c,r=.75,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const jM=mat(0),pM=mat(0),aM=mat(0),dark=mat(0x1a1f36),skin=mat(0xd9a07c),helm=mat(0xf7f8fc,.35),lens=mat(0x37e0d0,.08,.7);
const rider=new T.Group(),body=new T.Group();rider.add(body);S.add(rider);
const add=(g,m,p=body)=>{const o=new T.Mesh(g,m);o.castShadow=true;p.add(o);return o};
const board=new T.Group();body.add(board);
let boardTex;
{const sh=new T.Shape(),w=.135,l=.8;sh.moveTo(-w*.93,-l+.16);sh.bezierCurveTo(-w*.95,-l-.04,w*.95,-l-.04,w*.93,-l+.16);sh.quadraticCurveTo(w*.76,0,w*.93,l-.16);sh.bezierCurveTo(w*.95,l+.04,-w*.95,l+.04,-w*.93,l-.16);sh.quadraticCurveTo(-w*.76,0,-w*.93,-l+.16);
 const g=new T.ExtrudeGeometry(sh,{depth:.022,bevelEnabled:false,curveSegments:14}).rotateX(-PI/2),a=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<a.count;i++){const z=a.getZ(i),k=Math.max(0,Math.abs(z)-.56);a.setY(i,a.getY(i)+k*k*1.9+.01);uv.setXY(i,(a.getX(i)+.14)/.28,(z+.8)/1.6)}g.computeVertexNormals();
 const c=document.createElement('canvas');c.width=128;c.height=512;boardTex=new T.CanvasTexture(c);boardTex.colorSpace=T.SRGBColorSpace;
 add(g,new T.MeshStandardMaterial({map:boardTex,roughness:.35}),board);
 for(const z of[-.27,.27]){const b=add(new T.BoxGeometry(.27,.1,.13),dark,board);b.position.set(-.01,.085,z);const h=add(new T.CylinderGeometry(.085,.095,.2,10),dark,board);h.position.set(.035,.2,z)}}
function dress(){const[a,b,c]=KITS[kit];jM.color.set(a);pM.color.set(b);aM.color.set(c);const q=boardTex.image.getContext('2d'),x=n=>'#'+n.toString(16).padStart(6,'0');
 q.fillStyle=x(b);q.fillRect(0,0,128,512);q.fillStyle=x(a);for(let i=0;i<5;i++){q.beginPath();q.moveTo(0,60+i*88);q.lineTo(128,20+i*88);q.lineTo(128,50+i*88);q.lineTo(0,104+i*88);q.fill()}q.fillStyle=x(c);q.beginPath();q.arc(64,256,40,0,7);q.fill();boardTex.needsUpdate=true}
dress();
const limb=(r1,r2,m)=>add(new T.CylinderGeometry(r2,r1,1,9),m),ball=(r,m)=>add(new T.SphereGeometry(r,12,9),m);
const P={ll:[],lu:[],kn:[],al:[],au:[],el:[],gl:[],sh:[]};
for(let i=0;i<2;i++){P.ll.push(limb(.092,.1,pM));P.lu.push(limb(.1,.125,pM));P.kn.push(ball(.103,pM));P.au.push(limb(.088,.075,jM));P.al.push(limb(.078,.066,jM));P.el.push(ball(.077,jM));P.gl.push(ball(.072,dark));P.sh.push(ball(.095,jM))}
const pelvis=ball(.165,pM),torso=add(new T.CylinderGeometry(.2,.185,1,12),jM),chest=ball(.2,jM),hood=ball(.13,aM),hem=add(new T.CylinderGeometry(.2,.215,.13,12),aM);
const head=new T.Group();body.add(head);
{const n=add(new T.CylinderGeometry(.065,.07,.12,8),aM,head);n.position.y=-.12;const f=add(new T.SphereGeometry(.118,14,12),skin,head);f.scale.set(.92,1.1,1);const h=add(new T.SphereGeometry(.142,16,10,0,TAU,0,PI*.56),helm,head);h.position.y=.02;const g=add(new T.SphereGeometry(.134,14,8,PI*.18,PI*.64,PI*.36,PI*.24),lens,head);g.position.set(0,.02,.012);const s=add(new T.CylinderGeometry(.146,.146,.03,16,1,true),dark,head);s.position.y=.035;const m=add(new T.SphereGeometry(.1,10,8),aM,head);m.position.set(0,-.075,.035)}
const Y=V(0,1,0),va=V(),vb=V(),vc=V(),vd=V();
const seg=(m,a,b)=>{va.subVectors(b,a);const l=va.length()||.001;m.position.addVectors(a,b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(Y,va.multiplyScalar(1/l));m.scale.y=l};
const joint=(a,b,l1,l2,pole,out)=>{va.subVectors(b,a);const L=clamp(va.length(),.05,l1+l2-.005);va.normalize();const k=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-k*k));vb.copy(pole).addScaledVector(va,-pole.dot(va)).normalize();return out.copy(a).addScaledVector(va,k).addScaledVector(vb,h)};
const pose={cr:.3,lean:0,arm:0,tw:0,g:0,gn:'',look:1,flail:0,bx:0};
const GR={Indy:{h:1,p:[-.13,.05,-.02],bx:.1},Mute:{h:0,p:[-.13,.05,.1],bx:.25},Method:{h:0,p:[.13,.05,.1],bx:-.75},Nose:{h:0,p:[-.03,.1,.74],bx:.1,tilt:-.3},Tail:{h:1,p:[-.03,.1,-.74],bx:.1,tilt:.3}};
const hipP=V(),chP=V(),kP=V(),eP=V(),fP=V(),sP=V(),hP=V(),pole=V();
function drawPose(t){
 const g=GR[pose.gn],G=pose.g,cr=lerp(pose.cr,1,G*.9),fl=pose.flail;
 const boardX=pose.bx+(g?g.bx*G:0);board.rotation.set(g?.tilt?g.tilt*G:0,0,boardX*.8);board.position.set(boardX*-.18,G*.1,0);
 hipP.set(.07+cr*.13,lerp(.93,.5,cr),pose.tw*.03);
 const tip=.12+cr*.62;chP.set(hipP.x-Math.sin(tip)*.44,hipP.y+Math.cos(tip)*.44,hipP.z+pose.look*.05+(g?(g.h?-1:1)*Math.abs(g.p[2])*.22*G:0));
 pelvis.position.copy(hipP);seg(torso,hipP,chP);chest.position.copy(chP);vd.subVectors(chP,hipP).normalize();
 hem.position.copy(hipP).addScaledVector(vd,.06);hem.quaternion.setFromUnitVectors(Y,vd);
 hood.position.copy(chP).addScaledVector(vd,.09);hood.position.x+=.09;
 head.position.copy(chP).addScaledVector(vd,.3);head.position.x-=.03;head.rotation.set(.12,-PI/2+pose.look*1.15+pose.tw*.3,0);
 board.updateMatrix();
 for(let i=0;i<2;i++){const z=i?-.27:.27,s=i?-1:1;
  fP.set(0,.16,z).applyMatrix4(board.matrix);hP.copy(hipP);hP.z+=s*.09;pole.set(-1,.15,s*.55);joint(hP,fP,.43,.43,pole,kP);seg(P.lu[i],kP,hP);seg(P.ll[i],fP,kP);P.kn[i].position.copy(kP);
  sP.copy(chP);sP.z+=s*.2;sP.y+=.03;P.sh[i].position.copy(sP);
  const sw=Math.sin(t*2.2+i*2)*.03;
  hP.set(chP.x-.22+pose.tw*s*.22-Math.abs(pose.lean)*.05,chP.y-.27+pose.arm*.3+sw+pose.lean*.12*s,chP.z+s*(.43+pose.arm*.1)+pose.tw*.12);
  if(fl)hP.add(vd.set(Math.sin(t*17+i*2)*.3,Math.cos(t*14+i*3)*.35+.2,0).multiplyScalar(fl));
  if(g){if(g.h===i)hP.lerp(vd.set(...g.p).applyMatrix4(board.matrix),G);else hP.lerp(vd.set(chP.x+.1,chP.y+.36,chP.z+s*.42),G)}
  vd.subVectors(hP,sP);if(vd.length()>.62)hP.copy(sP).addScaledVector(vd.normalize(),.62);
  pole.set(.6,-.6,s*.5);joint(sP,hP,.32,.31,pole,eP);seg(P.au[i],eP,sP);seg(P.al[i],hP,eP);P.el[i].position.copy(eP);P.gl[i].position.copy(hP)}}

/* ---------- snow spray, flakes, track ---------- */
const NP=lite?420:800,NF=lite?260:600;
const ptM=(col,o)=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new T.Color(col)},k:{value:600}},vertexShader:`attribute vec2 a;varying float v;uniform float k;void main(){v=a.y;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(a.x*k/max(-m.z,.3),90.);gl_Position=projectionMatrix*m;}`,fragmentShader:`varying float v;uniform vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c,(1.-smoothstep(.1,1.,d))*v*${o});\n#include <colorspace_fragment>\n}`});
const pts=(n,m)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('a',new T.BufferAttribute(new Float32Array(n*2),2));const o=new T.Points(g,m);o.frustumCulled=false;S.add(o);return o};
const spray=pts(NP,ptM(0xffffff,'.75')),flakes=pts(NF,ptM(0xffffff,'.8'));
const pv=new Float32Array(NP*3),pl=new Float32Array(NP),pm=new Float32Array(NP),ps=new Float32Array(NP);let pi=0;
function puff(x,y,z,vx,vy,vz,life,sz){const i=pi=(pi+1)%NP,p=spray.geometry.attributes.position.array;p[i*3]=x;p[i*3+1]=y;p[i*3+2]=z;pv[i*3]=vx;pv[i*3+1]=vy;pv[i*3+2]=vz;pl[i]=pm[i]=life;ps[i]=sz}
const rnd=(a=1)=>(Math.random()-.5)*2*a;
function burst(n,f){for(let i=0;i<n;i++)puff(G.p.x+rnd(.5),G.p.y+.1,G.p.z+rnd(.5),G.v.x*.55+rnd(f),Math.random()*f*.8+.5,G.v.z*.55+rnd(f),.5+Math.random()*.8,.15+Math.random()*.35)}
function parts(dt){const p=spray.geometry.attributes.position,a=spray.geometry.attributes.a;for(let i=0;i<NP;i++){if(pl[i]<=0){a.array[i*2+1]=0;continue}pl[i]-=dt;const k=Math.exp(-1.6*dt);pv[i*3]*=k;pv[i*3+2]*=k;pv[i*3+1]=pv[i*3+1]*k-6*dt;for(let j=0;j<3;j++)p.array[i*3+j]+=pv[i*3+j]*dt;const u=Math.max(0,pl[i]/pm[i]);a.array[i*2]=ps[i]*(1.9-u);a.array[i*2+1]=u*.8}p.needsUpdate=a.needsUpdate=true;
 const f=flakes.geometry.attributes.position,b=flakes.geometry.attributes.a;flakes.visible=M.snow>0;if(M.snow)for(let i=0;i<NF;i++){const o=i*3,q=f.array;q[o]+=dt*(1.2+Math.sin(i));q[o+1]-=dt*(1.6+i%5*.3);const B=[24,13,24],c=[C.position.x,C.position.y,C.position.z];for(let j=0;j<3;j++){let v=q[o+j]-c[j];v=((v+B[j])%(2*B[j])+2*B[j])%(2*B[j])-B[j];q[o+j]=c[j]+v}b.array[i*2]=.035+(i%4)*.012;b.array[i*2+1]=i/NF<M.snow?.9:0}f.needsUpdate=b.needsUpdate=true;
 const k=innerHeight*pr/(2*Math.tan(C.fov*PI/360));spray.material.uniforms.k.value=flakes.material.uniforms.k.value=k}
for(let i=0;i<NF*3;i++)flakes.geometry.attributes.position.array[i]=rnd(24);
const NT=700,trG=new T.BufferGeometry(),trP=new Float32Array(NT*12);trG.setAttribute('position',new T.BufferAttribute(trP,3));{const x=[];for(let i=0;i<NT;i++){const o=i*4;x.push(o,o+2,o+1,o+1,o+2,o+3)}trG.setIndex(x)}
const trail=new T.Mesh(trG,new T.MeshBasicMaterial({color:0x7f9fdc,transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}));trail.frustumCulled=false;S.add(trail);
let ti=0,tl=null;
function track(on){if(!on){tl=null;return}const p=G.p;if(tl&&Math.hypot(p.x-tl.x,p.z-tl.z)<.4)return;const sl=Math.abs(wrap(G.yaw-Math.atan2(G.v.x,G.v.z),PI)),w=.14+Math.sin(sl)*.5,a=Math.atan2(G.v.x,G.v.z),cx=Math.cos(a)*w,cz=-Math.sin(a)*w;
 const y=(x,z)=>H(x,z)+.045,n={x:p.x,z:p.z,l:[p.x+cx,y(p.x+cx,p.z+cz),p.z+cz],r:[p.x-cx,y(p.x-cx,p.z-cz),p.z-cz]};if(tl){trP.set([...tl.l,...tl.r,...n.l,...n.r],ti*12);ti=(ti+1)%NT;trG.attributes.position.needsUpdate=true}tl=n}

/* ---------- input ---------- */
const I={x:0,y:0,jump:false,grab:''},keys={},tc={x:0,y:0,jump:false,grab:''};
const GK={KeyU:'Indy',ShiftLeft:'Indy',KeyJ:'Method',KeyL:'Mute',KeyI:'Nose',KeyK:'Tail'};
addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='KeyP'){if(state==='ride')pause(true);else if(state==='pause')pause(false);return}
 if(state==='ride'){if(/^(Arrow|Space)/.test(e.code))e.preventDefault();keys[e.code]=1}});
addEventListener('keyup',e=>{delete keys[e.code]});addEventListener('blur',()=>{for(const k in keys)delete keys[k];if(state==='ride')pause(true)});
const tp={};
const hitPad=(id,x,y,m=1.25)=>{const r=$(id).getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2;return Math.hypot(x-cx,y-cy)<r.width/2*m};
const dirG=(x,y)=>Math.hypot(x,y)<.5?'Indy':Math.abs(x)>Math.abs(y)?(x<0?'Method':'Mute'):y<0?'Nose':'Tail';
R.domElement.addEventListener('pointerdown',e=>{if(state!=='ride'||e.pointerType==='mouse')return;e.preventDefault();document.body.classList.remove('notouch');const x=e.clientX,y=e.clientY;
 if(hitPad('grab',x,y,1.1)){tp[e.pointerId]={k:'g',x,y};tc.grab='Indy';$('grab').classList.add('on')}
 else if(x>innerWidth*.55){tp[e.pointerId]={k:'j'};tc.jump=true;$('jump').classList.add('on')}
 else{tp[e.pointerId]={k:'s',x,y};const s=$('stick').style;s.left=clamp(x-60,4,innerWidth)+'px';s.bottom=clamp(innerHeight-y-60,4,innerHeight)+'px'}});
addEventListener('pointermove',e=>{const t=tp[e.pointerId];if(!t)return;const dx=e.clientX-(t.x??0),dy=e.clientY-(t.y??0);
 if(t.k==='s'){const l=Math.hypot(dx,dy),k=Math.min(1,46/(l||1));$('knob').style.transform=`translate(${dx*k}px,${dy*k}px)`;const z=v=>{v=clamp(v/46,-1,1);return Math.abs(v)<.18?0:v};tc.x=z(dx);tc.y=z(-dy)}
 if(t.k==='g')tc.grab=dirG(dx/36,dy/36)});
const up=e=>{const t=tp[e.pointerId];if(!t)return;delete tp[e.pointerId];if(t.k==='s'){tc.x=tc.y=0;$('knob').style.transform='';$('stick').style.left=$('stick').style.bottom=''}if(t.k==='j'){tc.jump=false;$('jump').classList.remove('on')}if(t.k==='g'){tc.grab='';$('grab').classList.remove('on')}};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
document.addEventListener('contextmenu',e=>e.preventDefault());
let padStart=false;
function readInput(){let x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+tc.x,y=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)+tc.y,j=!!keys.Space||tc.jump,g=tc.grab;for(const k in GK)if(keys[k])g=GK[k];
 let gp;try{gp=[...navigator.getGamepads()].find(p=>p&&p.connected)}catch{}
 if(gp){const d=v=>Math.abs(v)<.18?0:v,b=i=>gp.buttons[i]?.pressed;x+=d(gp.axes[0]||0);y-=d(gp.axes[1]||0);j=j||b(0);const gx=gp.axes[2]||0,gy=gp.axes[3]||0;if(Math.hypot(gx,gy)>.5)g=dirG(gx,gy);else if(b(2)||b(5)||b(7))g='Indy';if(b(9)&&!padStart){if(state==='ride')pause(true);else if(state==='pause')pause(false)}padStart=b(9)}
 I.x=clamp(x,-1,1);I.y=clamp(y,-1,1);I.jump=j;I.grab=g}

/* ---------- game state + physics ---------- */
let state='menu';
const G={p:V(),v:V(),yaw:0,up:V(0,1,0)};
const GRAV=13,fresh=()=>({score:0,spin:0,flips:0,grind:0,combo:0,grabs:new Set(),best:0,bestN:'',tricks:0,air:0,falls:0});
let st=fresh(),combo=0,cT=0,seen={},hintI=0;
function reset(s=30,sp=0){const x=cen(s),a=Math.atan(cenD(s));G.p.set(x,H(x,s),s);G.yaw=a;G.v.set(Math.sin(a)*sp,0,Math.cos(a)*sp);Object.assign(G,{mode:'ground',sw:false,charge:0,held:false,spin:0,flip:0,flipV:0,turn:0,airT:0,rail:null,bail:0,wob:0,edge:0,forgive:false,grabT:{},done:false,cd:0});G.up.copy(normal(x,s));tl=null}
function takeoff(pop){const c=G.charge;G.mode='air';G.airT=0;G.turn=0;G.flip=0;G.y0=G.yaw;G.wasSw=G.sw;G.trav=Math.atan2(G.v.x,G.v.z);G.grabT={};G.forgive=false;G.fromRail=!!G.rail;G.rail=null;G.spin=-I.x*(1.5+4*c);G.flipV=(c>.05||pop)?I.y*(1.2+2.6*c):0;if(pop){G.v.y+=2.4+4.2*c;sfx('pop');burst(8,2)}G.charge=0;G.held=false}
function bail(why){if(G.mode==='bail')return;G.mode='bail';G.bail=0;G.tum=rnd(4)+6;st.falls++;combo=0;cT=0;G.v.multiplyScalar(.6);G.v.y=Math.max(G.v.y,2.5);say(why||'Bail','');burst(60,5);sfx('land',1)}
function award(name,pts,q=1){const rep=seen[name]=(seen[name]||0)+1;combo=cT>0?combo+1:1;cT=6;st.combo=Math.max(st.combo,combo);pts=Math.round(pts*q/Math.min(rep,3)/10)*10*combo;st.score+=pts;st.tricks++;if(pts>st.best){st.best=pts;st.bestN=name}return pts}
const CNT=['','','Double ','Triple ','Quad '];
function land(){
 const n=normal(G.p.x,G.p.z),tr=Math.atan2(G.v.x,G.v.z),ey=Math.abs(wrap(G.yaw-tr,PI)),ef=Math.abs(wrap(G.flip,TAU)),deg=Math.round(Math.abs(G.turn)*180/PI/180)*180,fl=Math.round(Math.abs(G.flip)/TAU);
 let gN='',gT=0;for(const k in G.grabT)if(G.grabT[k]>gT){gT=G.grabT[k];gN=k}if(gT<.18)gN='';
 const vn=-G.v.dot(n);G.v.addScaledVector(n,vn);const sp=Math.hypot(G.v.x,G.v.z);if(sp>31){G.v.x*=31/sp;G.v.z*=31/sp}
 const soft=G.airT<.45||(G.fromRail&&G.airT<.7);
 if(!soft&&(ey>1||ef>1.05)){G.mode='ground';bail(ef>1.05?'Under-rotated':'Caught an edge');return}
 G.mode='ground';G.up.copy(n);G.sw=Math.cos(G.yaw-tr)<0;const tgt=tr+(G.sw?PI:0);G.settle=wrap(tgt-G.yaw,TAU);G.flip=0;G.flipV=0;G.spin=0;G.wob=Math.min(1,Math.max(0,vn)/14);burst(Math.min(46,8+vn*3|0),2+vn*.22);sfx('land',clamp(vn/14,.15,1));st.air=Math.max(st.air,G.airT);
 if(I.grab&&gN&&!soft){G.v.multiplyScalar(.8)}
 if(deg||fl||gN){const left=(G.turn>0);const side=deg?(left!==G.wasSw?'Frontside ':'Backside '):'';
  let nm='';if(fl&&deg>=360)nm=side+(CNT[fl]||'')+'cork '+deg;else{if(fl)nm=(CNT[fl]||'')+(G.flip0>0?'front flip':'back flip');if(deg)nm+=(nm?' ':side)+deg}
  if(gN)nm+=nm?' '+gN.toLowerCase():gN+' grab';if(G.wasSw)nm='Switch '+nm;nm=nm[0].toUpperCase()+nm.slice(1).toLowerCase();
  const sty=ey<.22&&ef<.4?1.25:ey<.6&&ef<.75?1:.6;if(sty<1){G.v.multiplyScalar(.75);G.wob=1}
  const k=deg/180;const pts=k*90+k*k*28+fl*420+(fl>1?500:0)+(gN?120+gT*260:0)+G.airT*60;
  const got=award(nm,pts*(G.wasSw?1.2:1),sty);st.spin=Math.max(st.spin,deg);st.flips+=fl;if(gN)st.grabs.add(gN);
  say(nm,`${got.toLocaleString()}${sty>1?' · stomped':sty<1?' · sketchy':''}`)}
}
function catchRail(){if(G.cd>0)return false;const i=nearF(G.p.z);for(let k=i-1;k<=i+1;k++){const f=feat(k);if(f)for(const r of f.rails){if(G.p.z<r.s1-.2||G.p.z>r.s2-1)continue;railEnds(r);const t=(G.p.z-r.a.z)/(r.b.z-r.a.z),x=lerp(r.a.x,r.b.x,t),y=railY(r,t);
  if(Math.abs(G.p.x-x)<.95&&G.p.y>y-.55&&G.p.y<y+.35&&G.v.y<2.5&&G.mode==='air'){
   const ef=Math.abs(wrap(G.flip,TAU));if(ef>1.1){bail('Under-rotated');return true}
   if(Math.abs(G.turn)>2.6||Math.abs(G.flip)>5)land();if(G.mode==='bail')return true;
   G.mode='rail';G.rail=r;G.rt=t;G.rs=Math.max(7,Math.hypot(G.v.x,G.v.z));G.gd=0;G.slide=0;G.flip=G.flipV=0;G.ry=Math.atan2(r.b.x-r.a.x,r.b.z-r.a.z);G.sw=Math.cos(G.yaw-G.ry)<0;G.rYaw=wrap(G.yaw-G.ry-(G.sw?PI:0),TAU);sfx('clank');return true}}}return false}
function endRail(pop){const r=G.rail,pts=G.gd*22+G.slide*30;if(G.gd>2.5){const n=G.slide>G.gd*.4?(r.type==='log'?'Log slide':'Boardslide'):(r.type==='log'?'Log ride':'50-50');const g=award(n,pts+60);st.grind+=G.gd;say(n+' '+Math.round(G.gd)+' m',g.toLocaleString())}G.cd=.4;takeoff(pop)}
function step(dt){
 const p=G.p,v=G.v;G.cd-=dt;if(cT>0){if(G.mode==='ground')cT-=dt;if(cT<=0)combo=0}
 if(G.mode!=='bail'){if(I.jump){G.charge=Math.min(1,G.charge+dt/.65);G.held=true}}
 if(G.mode==='ground'){
  const sp=Math.hypot(v.x,v.z),e=.3,gx=(H(p.x+e,p.z)-H(p.x-e,p.z))/(2*e),gz=(H(p.x,p.z+e)-H(p.x,p.z-e))/(2*e),k=GRAV/(1+gx*gx+gz*gz);
  v.x-=gx*k*dt;v.z-=gz*k*dt;
  if(G.settle){const q=G.settle*Math.min(1,dt*12);G.yaw+=q;G.settle-=q;if(Math.abs(G.settle)<.01)G.settle=0}
  const tr=Math.atan(cenD(p.z)),flp=G.sw?PI:0;
  const rate=(1.15+1.25*Math.exp(-sp/14))*(G.held?.55:1);G.edge=lerp(G.edge,I.x,1-Math.exp(-9*dt));G.yaw-=G.edge*rate*dt;
  const off=wrap(tr-(G.yaw-flp),TAU);if(!I.x)G.yaw+=clamp(off,-.6,.6)*dt*.8;if(Math.abs(off)>1.35)G.yaw+=Math.sign(off)*(Math.abs(off)-1.35)*dt*6;
  const f=G.yaw-flp,fx=Math.sin(f),fz=Math.cos(f);let al=v.x*fx+v.z*fz,la=v.x*fz-v.z*fx;const l0=Math.abs(la);la*=Math.exp(-(I.y<-.3&&!G.held?2:4.2)*dt);al+=(l0-Math.abs(la))*.55;
  const tuck=I.y>.3&&!G.held;al-=al*Math.abs(al)*(tuck?.0042:.0058)*dt+Math.sign(al)*.3*dt;if(I.y<-.3&&!G.held)al-=Math.min(al,9*dt*-I.y);if(G.done)al-=al*1.6*dt;else if(al<6&&I.y>-.3)al+=6*dt;
  v.x=al*fx+la*fz;v.z=al*fz-la*fx;G.lat=l0;
  const nx=p.x+v.x*dt,nz=p.z+v.z*dt,ny=H(nx,nz);
  if(G.held&&!I.jump&&!G.done){takeoff(true)}
  else if(p.y+v.y*dt-2.3*GRAV*dt*dt>ny+.004){const c=G.charge;if(G.held&&c>.1)takeoff(true);else takeoff(false)}
  else{v.y=lerp(v.y,(ny-p.y)/dt,.6);p.set(nx,ny,nz);G.up.lerp(normal(nx,nz,.6),1-Math.exp(-14*dt)).normalize();hits(sp)}
  if(Math.random()<dt*(l0*9+Math.abs(G.edge)*sp*2.2+sp*.7)*(I.y<-.3?2:1)){const s=Math.sign(la)||Math.sign(-G.edge)||1;for(let i=0;i<2;i++)puff(p.x-fx*.6*Math.random()+rnd(.2),p.y+.06,p.z-fz*.6*Math.random()+rnd(.2),v.x*.45+fz*s*(1+Math.random()*3),1+Math.random()*2.4,v.z*.45-fx*s*(1+Math.random()*3),.35+Math.random()*.6,.08+Math.random()*.22)}
  track(G.mode==='ground')}
 else if(G.mode==='air'){
  tl=null;G.airT+=dt;v.y-=GRAV*dt;p.addScaledVector(v,dt);
  if(!I.jump&&G.held){G.held=false;G.charge=0;if(G.airT<.16){v.y+=3.5}}
  const free=G.airT>.05&&!G.done;
  if(free&&Math.abs(I.x)>.15)G.spin=lerp(G.spin,-I.x*7.4,1-Math.exp(-4.5*dt));else{const pr=G.yaw+G.spin*.22-G.trav,er=Math.round(pr/PI)*PI+G.trav-G.yaw;G.spin+=(er*34-G.spin*9)*dt}
  if(free&&Math.abs(I.y)>.3)G.flipV=lerp(G.flipV,I.y*5.4,1-Math.exp(-4.2*dt));else{const er=Math.round((G.flip+G.flipV*.42)/TAU)*TAU-G.flip;G.flipV+=(er*20-G.flipV*7.2)*dt;G.flipV=clamp(G.flipV,-6.5,6.5)}
  G.yaw+=G.spin*dt;G.turn+=G.spin*dt;G.flip+=G.flipV*dt;if(Math.abs(G.flip)>1)G.flip0=G.flip;
  if(I.grab)G.grabT[I.grab]=(G.grabT[I.grab]||0)+dt;
  G.up.lerp(normal(p.x,p.z,1),1-Math.exp(-2.2*dt)).normalize();
  if(!catchRail()&&G.mode==='air'){hits(Math.hypot(v.x,v.z));const g=H(p.x,p.z);if(p.y<=g&&G.mode==='air'){p.y=g;land();v.y=Math.min(v.y,0)}}}
 else if(G.mode==='rail'){
  const r=G.rail;G.rs+=clamp(-(r.b.y-r.a.y)/r.len*GRAV-.6,-3,3)*dt;const u=G.rs*dt/r.len;G.rt+=u;G.gd+=G.rs*dt;
  G.rYaw=lerp(G.rYaw,-I.x*1.5,1-Math.exp(-7*dt));if(Math.abs(G.rYaw)>.7)G.slide+=G.rs*dt;G.yaw=G.ry+(G.sw?PI:0)+G.rYaw;
  const t=Math.min(1,G.rt),y0=p.y;p.set(lerp(r.a.x,r.b.x,t),railY(r,t),lerp(r.a.z,r.b.z,t));v.set((r.b.x-r.a.x)/r.len*G.rs,clamp((p.y-y0)/dt,-12,6),(r.b.z-r.a.z)/r.len*G.rs);G.up.lerp(Y,1-Math.exp(-8*dt));
  if(Math.random()<dt*30)puff(p.x,p.y,p.z,rnd(1),1,v.z*.5,.3,.07);
  if(G.held&&!I.jump)endRail(true);else if(G.rt>=1)endRail(G.held)}
 else{G.bail+=dt;v.y-=GRAV*dt;p.addScaledVector(v,dt);const g=H(p.x,p.z);if(p.y<g){p.y=g;if(v.y<-3)burst(10,2.5);v.y=Math.abs(v.y)*.22;v.x*=Math.exp(-2.2*dt);v.z*=Math.exp(-2.2*dt);G.tum*=Math.exp(-2*dt)}G.flip+=G.tum*dt;G.yaw+=G.tum*.4*dt;
  if(G.bail>1.9||(G.bail>.7&&I.jump)){reset(p.z+3,9);G.cd=0}}
 if(Math.abs(p.x-cen(p.z))>150&&G.mode!=='bail')bail('Off the map');
 if(!endless&&state==='ride'&&!G.done&&p.z>M.len){G.done=true;setTimeout(()=>{if(G.done&&state==='ride')finish()},1500)}}
function hits(sp){const c=Math.floor(G.p.z/LEN);for(let k=c-1;k<=c+1;k++){const o=chunks.get(k)?.obs;if(o)for(const q of o)if(Math.abs(q.z-G.p.z)<2&&G.p.y<q.y&&Math.hypot(q.x-G.p.x,q.z-G.p.z)<q.r+.25&&sp>3){const d=Math.atan2(G.p.x-q.x,G.p.z-q.z);G.v.set(Math.sin(d)*3,2,Math.cos(d)*3+2);bail('Timber');return}}}

/* ---------- render pose + camera ---------- */
const qa=new T.Quaternion(),qb=new T.Quaternion(),qc=new T.Quaternion(),qd=new T.Quaternion(),ax=V(),camD=V(0,0,1),camP=V(),look=V();let camInit=true,lift=0;
function visual(dt,t){
 const gr=G.mode==='ground',air=G.mode==='air',sp=Math.hypot(G.v.x,G.v.z),e=k=>1-Math.exp(-k*dt);
 G.wob*=Math.exp(-3.2*dt);
 const want=G.mode==='bail'?.5:air?(I.x||I.y?.62:.42):gr?clamp(.3+G.charge*.6+G.wob*.7+(I.y>.3?.3:0)+Math.abs(G.edge)*.16,0,1):.5;pose.cr=lerp(pose.cr,want,e(gr?14:7));
 const s=G.sw?-1:1;pose.look=lerp(pose.look,s,e(6));pose.lean=lerp(pose.lean,gr?G.edge*clamp(sp/18,.15,1)*.62:0,e(9));
 pose.arm=lerp(pose.arm,air?.75:G.mode==='rail'?.7:.15+G.wob*.8,e(7));pose.tw=lerp(pose.tw,air?clamp(-G.spin*.2,-1,1):G.held?I.x*.9:pose.lean*.6,e(7));
 const g=air&&I.grab;if(g)pose.gn=g;pose.g=lerp(pose.g,g?1:0,e(g?11:9));pose.flail=G.mode==='bail'?clamp(1.6-G.bail,0,1):0;
 const br=gr&&I.y<-.3&&!G.held&&sp>2;G.skid=lerp(G.skid||0,br?1.1:0,e(8));
 drawPose(t);
 const th=G.trav||0;qa.setFromUnitVectors(Y,G.up);qb.setFromAxisAngle(ax.set(Math.cos(th),0,-Math.sin(th)),gr||G.mode==='rail'?0:G.flip);qc.setFromAxisAngle(Y,G.yaw+G.skid);
 const roll=-pose.lean*s+(air?clamp(G.spin*.045,-.35,.35):0);qd.setFromAxisAngle(ax.set(0,0,1),roll+G.skid*.3);
 rider.quaternion.copy(qa).multiply(qb).multiply(qc).multiply(qd);
 lift=lerp(lift,air||G.mode==='bail'?1:0,e(20));va.set(0,.75*lift,0);vb.copy(va).applyQuaternion(rider.quaternion);rider.position.copy(G.p).add(va).sub(vb);rider.position.y+=.02;
 if(state==='menu'){const a=Math.sin(t*.12)*.5+2.55,po=innerHeight>innerWidth,r=po?5.2:4.6;C.fov=po?52:42;camP.set(G.p.x+Math.sin(a)*r,0,G.p.z+Math.cos(a)*r);camP.y=Math.max(G.p.y+1.0,H(camP.x,camP.z)+.7);C.position.copy(camP);C.lookAt(G.p.x-(po?0:1.2),G.p.y+(po?.35:.45),G.p.z);C.updateProjectionMatrix();camInit=true}
 else{const po=innerHeight>innerWidth;if(sp>2){va.set(G.v.x/sp,0,G.v.z/sp);if(camInit)camD.copy(va);camD.lerp(va,e(3.4)).normalize()}else if(camInit)camD.set(Math.sin(G.yaw),0,Math.cos(G.yaw));
  const r=(po?6.4:5.4)+sp*.055+(air?.9:0);va.copy(G.p).addScaledVector(camD,-r);va.y=Math.max(G.p.y+2.5+(air?.4:0),H(va.x,va.z)+1.35);
  if(camInit){camP.copy(va);look.copy(G.p)}camP.x=lerp(camP.x,va.x,e(16));camP.z=lerp(camP.z,va.z,e(16));camP.y=lerp(camP.y,va.y,e(7));
  va.copy(G.p).addScaledVector(camD,4);va.y=G.p.y+(gr?-.1:.35);look.x=va.x;look.z=va.z;look.y=lerp(look.y,va.y,camInit?1:e(9));camInit=false;
  C.position.copy(camP);const sh=G.wob*.07;C.position.x+=rnd(sh);C.position.y+=rnd(sh);C.up.set(-pose.lean*.07*-camD.z,1,0).normalize();C.lookAt(look);C.up.copy(Y);
  C.fov=lerp(C.fov,(po?70:60)+sp*.55,e(3));C.updateProjectionMatrix()}
 sky.position.copy(C.position);ridge.position.set(C.position.x,C.position.y-30,C.position.z);skyM.uniforms.t.value=t;
 const q=3.2,fx=Math.round((G.p.x)/q)*q,fz=Math.round((G.p.z+12)/q)*q;sun.target.position.set(fx,G.p.y-3,fz);sun.position.copy(sun.target.position).addScaledVector(skyM.uniforms.l.value,110);
 parts(dt);moveChairs(G.p.z,t)}

/* ---------- sound: all synthesised ---------- */
let AC,wind,edgeN,grindO,music,mus=store.get('snd',true),nb;
function audio(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||webkitAudioContext)()}catch{return}
 nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const loop=(type,f,q)=>{const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nb;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b).connect(g).connect(AC.destination);s.start();return{b,g}};
 wind=loop('bandpass',500,.6);edgeN=loop('highpass',1800,.4);grindO=loop('bandpass',2300,9);music=AC.createGain();music.gain.value=mus?.5:0;music.connect(AC.destination);nextT=AC.currentTime+.1}
function env(node,g,t,a,d,out){const e=AC.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+a);e.gain.exponentialRampToValueAtTime(.0005,t+a+d);node.connect(e).connect(out);node.start(t);node.stop(t+a+d+.05)}
const osc=(ty,f,t,f2,d)=>{const o=AC.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);return o};
const nz=(t,f,g,d,out,ty='highpass')=>{const s=AC.createBufferSource(),b=AC.createBiquadFilter();s.buffer=nb;b.type=ty;b.frequency.value=f;s.connect(b);const e=AC.createGain();e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(.0005,t+d);b.connect(e).connect(out);s.start(t,Math.random());s.stop(t+d)};
function sfx(k,v=1){if(!AC)return;const t=AC.currentTime,o=AC.destination;if(k==='pop'){env(osc('sine',160,t,70,.12),.35,t,.004,.13,o);nz(t,1500,.12,.12,o)}if(k==='land'){env(osc('sine',120,t,40,.2),.5*v,t,.004,.22,o);nz(t,900,.35*v,.3,o,'lowpass')}if(k==='clank')for(const f of[820,1310,2110])env(osc('triangle',f,t),.07,t,.002,.25,o)}
let nextT=0,bt=0;const mf=n=>440*Math.pow(2,(n-69)/12),CH=[[50,57,60,65,69],[46,53,57,62,65],[43,50,58,62,69],[48,55,58,64,67]],PEN=[74,77,79,81,84,86];
function tune(){if(!AC||!mus||AC.state!=='running')return;if(nextT<AC.currentTime-.5)nextT=AC.currentTime+.05;const q=60/92/4;while(nextT<AC.currentTime+.25){const s=bt%16,bar=Math.floor(bt/16),c=CH[bar%4],t=nextT+(s%2?q*.18:0);
 if(s===0)for(const n of c.slice(1)){const o=osc('triangle',mf(n),t);env(o,.05,t,.25,q*15,music)}
 if(s===0||s===7||s===10)env(osc('sine',130,t,42,.14),.5,t,.003,.2,music);if(s===4||s===12)nz(t,1700,.16,.15,music);if(s%2===0)nz(t,7500,s%4===2?.07:.035,.05,music);
 if([0,3,6,11].includes(s))env(osc('triangle',mf(c[0]-12+(s===11?7:0)),t),.3,t,.01,q*2.6,music);
 if(bar%8>1&&Math.random()<(s%4===2?.4:.12))env(osc('square',mf(PEN[Math.random()*6|0]),t),.022,t,.006,.4,music);bt++;nextT+=q}}
function mix(){if(!AC)return;const t=AC.currentTime,r=state==='ride',sp=G.v.length();wind.g.gain.setTargetAtTime(r?Math.min(.2,sp*sp*.00022):0,t,.1);wind.b.frequency.setTargetAtTime(300+sp*32,t,.1);edgeN.g.gain.setTargetAtTime(r&&G.mode==='ground'?Math.min(.11,sp*.0012+(G.lat||0)*.014+Math.abs(G.edge)*sp*.0014):0,t,.04);grindO.g.gain.setTargetAtTime(r&&G.mode==='rail'?.3:0,t,.02)}

/* ---------- interface ---------- */
let sayT=0;function say(a,b){$('tn').textContent=a;$('pts').textContent=b;$('trick').style.opacity=1;sayT=1.9}
const HINT=()=>{const t=!document.body.classList.contains('notouch');return[[()=>G.p.z>34,t?'Left thumb steers. Up to tuck, down to brake.':'A and D steer. W to tuck, S to brake.'],[()=>G.p.z>72,t?'Hold Jump on the ramp, let go at the blue lip.':'Hold Space on the ramp, let go at the blue lip.'],[()=>G.mode==='air'&&G.airT>.1,t?'Push the stick to spin or flip. Hold Grab too.':'A/D spin, W/S flip, hold U to grab.'],[()=>G.p.z>190&&G.mode==='ground','Let go of the stick before landing to straighten out.'],[()=>G.p.z>G.railHint,'Ride the small ramp to hop on a rail.']]};
let hintT=0;
function hud(dt){$('score').textContent=st.score.toLocaleString();$('kmh').textContent=Math.round(Math.hypot(G.v.x,G.v.z)*3.6);$('cx').textContent=combo>1?combo+'x combo':'';$('cbar').style.transform=`scaleX(${combo?clamp(cT/6,0,1):0})`;$('prog').style.transform=`scaleX(${endless?0:clamp(G.p.z/M.len,0,1)})`;
 if(sayT>0&&(sayT-=dt)<=0)$('trick').style.opacity=0;
 if(hintI<5&&!store.get('taught',false)){const h=HINT()[hintI];if(hintT<=0&&h[0]()){$('hint').textContent=h[1];$('hint').hidden=false;hintT=3.6;hintI++;if(hintI===5)store.set('taught',true)}}if(hintT>0&&(hintT-=dt)<=0)$('hint').hidden=true}
const done=()=>store.get('goals.'+MTS.indexOf(M),[false,false,false]);
function menu(){$('mts').innerHTML=MTS.map((m,i)=>`<button id="m${i}" aria-pressed="${m===M}">${m.name}<small>${m.note}</small></button>`).join('');MTS.forEach((m,i)=>$('m'+i).onclick=()=>{if(M===m)return;M=m;store.set('mt',i);endless=false;world();reset();menu()});
 $('goals').innerHTML=M.goals.map((g,i)=>`<li class="${done()[i]?'ok':''}">${g[0]}</li>`).join('');$('kit').innerHTML=KITS.map((k,i)=>`<button id="k${i}" aria-label="Outfit ${i+1}" aria-pressed="${i===kit}"><i style="background:linear-gradient(135deg,#${k[0].toString(16).padStart(6,0)} 50%,#${k[1].toString(16).padStart(6,0)} 50%)"></i></button>`).join('');KITS.forEach((k,i)=>$('k'+i).onclick=()=>{kit=i;store.set('kit',i);dress();menu()});$('snd').textContent=mus?'Music on':'Music off'}
function show(s){state=s;$('menu').hidden=s!=='menu';$('hud').hidden=s==='menu'||s==='res';$('res').hidden=s!=='res';$('psd').hidden=s!=='pause'}
function start(e){audio();const ch=endless!==e;endless=e;if(ch||!chunks.has(0))world();reset(30,4);st=fresh();combo=cT=0;seen={};hintI=0;hintT=0;$('hint').hidden=true;$('trick').style.opacity=0;sayT=0;camInit=true;trP.fill(0);trG.attributes.position.needsUpdate=true;G.railHint=205;Object.assign(I,{x:0,y:0,jump:false,grab:''});for(const k in keys)delete keys[k];show('ride')}
function finish(){show('res');const i=MTS.indexOf(M),key=(endless?'be.':'b.')+i,old=store.get(key,0);if(st.score>old)store.set(key,st.score);const d=done();if(!endless){M.goals.forEach((g,k)=>{if(g[1](st))d[k]=true});store.set('goals.'+i,d)}
 $('rt').textContent=endless?M.name+', endless':M.name;$('rs').textContent=st.score.toLocaleString();$('rb').textContent=st.score>old?'New best':'Best '+old.toLocaleString();$('rgoals').innerHTML=endless?'':M.goals.map((g,k)=>`<li class="${d[k]?'ok':''}">${g[0]}</li>`).join('');
 $('rd').innerHTML=[['Best trick',st.bestN||'None yet'],['Longest air',st.air.toFixed(1)+' s'],['Rail distance',Math.round(st.grind)+' m'],['Top combo',st.combo+'x'],['Falls',st.falls]].map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}
function pause(p){show(p?'pause':'ride');if(p)for(const k in keys)delete keys[k]}
const home=()=>{world();reset();menu();show('menu')};
$('play').onclick=()=>start(false);$('endless').onclick=()=>start(true);$('again').onclick=$('restart').onclick=()=>start(endless);$('toMenu').onclick=home;$('quit').onclick=()=>{if(endless&&st.score)finish();else home()};$('pause').onclick=()=>pause(true);$('resume').onclick=()=>pause(false);
$('how').onclick=()=>$('help').hidden=false;$('hclose').onclick=()=>$('help').hidden=true;$('snd').onclick=()=>{mus=!mus;store.set('snd',mus);audio();if(music)music.gain.value=mus?.5:0;$('snd').textContent=mus?'Music on':'Music off'};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(state==='ride')pause(true);AC?.suspend()}else AC?.resume()});

/* ---------- loop ---------- */
let last=0,acc=0,clock=0,slow=0,man=false;
function advance(dt){clock+=dt;if(state==='ride'){acc+=dt;while(acc>=1/120){step(1/120);acc-=1/120}stream(G.p.z,1);hud(dt)}visual(state==='pause'?0:dt,clock)}
function frame(t){if(man)return;requestAnimationFrame(frame);const raw=(t-last)/1000;last=t;const dt=clamp(raw,0,.05);readInput();if(state==='pause'||state==='res'){mix();tune();if(state==='pause')return}advance(dt);
 if(state==='ride'&&raw<.3){slow=lerp(slow,raw>.024?1:0,.02);if(slow>.8&&pr>.9){pr=Math.max(.9,pr*.82);slow=0;size()}}
 R.render(S,C);mix();tune()}
world();reset();menu();requestAnimationFrame(frame);
window.driftline={G,I,step,advance,start,feat,H,cen,get st(){return st},get state(){return state},stop(){man=true},shot(){R.render(S,C)},pick(i){M=MTS[i];world();reset();menu()},R};
}
