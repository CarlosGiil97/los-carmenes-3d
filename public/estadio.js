import * as T from '/vendor/three.module.min.js';
const $=i=>document.getElementById(i), D=Math.PI/180;
const movil=matchMedia('(pointer:coarse)').matches, quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
let sem=7; const rnd=()=>(sem=(sem*16807)%2147483647)/2147483647;

/* la letra debe estar lista antes de pintar los rótulos */
await Promise.race([document.fonts.load('700 58px "Barlow Condensed"','AÁ').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
/* ---------- escena ---------- */
let R;
try{R=new T.WebGLRenderer({canvas:$('v'),antialias:true,powerPreference:'high-performance'})}
catch(e){$('despegar').textContent='Tu navegador no tiene 3D (WebGL)';throw e}
R.setPixelRatio(Math.min(devicePixelRatio,movil?1.5:1.75));
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
R.toneMapping=T.ACESFilmicToneMapping;
const S=new T.Scene(), cam=new T.PerspectiveCamera(58,1,.3,9000);
S.fog=new T.Fog(0xc4d6e4,500,3800);
const mat=(c,o={})=>new T.MeshLambertMaterial({color:c,side:T.DoubleSide,...o});
const M={horm:mat(0xd3c9b6),hormO:mat(0x9b9284),osc:mat(0x3a3433),rojo:mat(0xb3142c),rojoO:mat(0x7d1526),suelo:mat(0xb9ae9c),albero:mat(0xc9a878),caj:mat(0xd8cbb4),grana:mat(0x8c2a2c),supl:mat(0x565a60),turf:mat(0x4d7a36),
 asf:mat(0x55565a),ladrillo:mat(0xa9654a),blanco:mat(0xf1efea),metal:mat(0xb9bdc0),negro:mat(0x17171a),cesped:mat(0x76865a),cristal:mat(0x6f8791,{emissive:0xffc978,emissiveIntensity:0}),
 arbol:mat(0x4c6b35),tronco:mat(0x6b5138),pal:mat(0xa39d90),tejaPal:mat(0xbfc0ba),foco:new T.MeshBasicMaterial({color:0xe9eef0}),andamio:mat(0x9aa0a4)};

/* ---------- geometría del estadio: curva base + distancia hacia fuera ----------
   x+ = Preferencia (este), x- = Tribuna (oeste), z- = Fondo Norte, z+ = Fondo Sur */
const EX=41.2,EZ=58.9;/* medido sobre la ortofoto PNOA del IGN */
const R1=350,A1=8.9*D,r0=3,A2=7*D,cx=EX-R1+(R1-r0)*Math.cos(A1),cz=(R1-r0)*Math.sin(A1),qx=cx+r0*Math.sin(A2),qz=cz+r0*Math.cos(A2),R2=qx/Math.sin(A2),z0=qz-R2*Math.cos(A2);
function P(th,d){const c=Math.cos(th),s=Math.sin(th),C=Math.abs(c),Z=Math.abs(s),f=Math.atan2(Z,C);let x,z;
 if(f<=A1+1e-9){x=EX-R1+(R1+d)*C;z=(R1+d)*Z}else if(f<Math.PI/2-A2-1e-9){const g=r0+d+2.5*Math.min(1,Math.max(0,(d-14)/12))*Math.sin(Math.PI*(f-A1)/(Math.PI/2-A2-A1));x=cx+g*C;z=cz+g*Z}else{x=(R2+d)*C;z=z0+(R2+d)*Z}
 return[c<0?-x:x,s<0?-z:z,c,s]}
const radio=(th,d)=>{const f=Math.atan2(Math.abs(Math.sin(th)),Math.abs(Math.cos(th)));return(f<=A1+1e-9?R1:f<Math.PI/2-A2-1e-9?r0:R2)+d};
const q=Math.PI/2, B=A1, C2=q-A2;
const Z={E:[-B,B],SE:[B,C2],S:[C2,q+A2],SW:[q+A2,2*q-B],W:[2*q-B,2*q+B],NW:[2*q+B,3*q-A2],N:[3*q-A2,3*q+A2],NE:[3*q+A2,4*q-B]};
const cortes=[-2*q+B,-q-A2,-q+A2,-C2,-B,B,C2,q+A2,2*q-B,2*q+B,3*q-A2,3*q+A2,4*q-B,4*q+B];
function angs(a,b,n=16){const out=[a];for(const k of[...cortes.filter(k=>k>a+1e-6&&k<b-1e-6),b]){const p=out[out.length-1];for(let i=1;i<=n;i++)out.push(p+(k-p)*i/n)}return out}
/* barrido de un perfil [distancia, altura] a lo largo del anillo */
function barrido(a,b,perf,m,o={}){const th=angs(a,b,o.n||14),pos=[],uv=[],ix=[];let len=0;const L=perf.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-perf[i][0],p[1]-perf[i][1]),0);
 for(let k=0;k<perf.length-1;k++){const base=pos.length/3,l=Math.hypot(perf[k+1][0]-perf[k][0],perf[k+1][1]-perf[k][1]);
  th.forEach((t,i)=>{for(const[j,e]of[[k,0],[k+1,1]]){const p=P(t,perf[j][0]);pos.push(p[0],perf[j][1],p[1]);uv.push(i/(th.length-1),(len+e*l)/L)}
   if(i){const v=base+i*2;ix.push(v-2,v-1,v,v,v-1,v+1)}});len+=l}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const me=new T.Mesh(g,m);me.castShadow=me.receiveShadow=true;(o.en||S).add(me);
 if(o.tapas)for(const t of[a,b]){const cont=perf.map(p=>new T.Vector2(p[0],p[1])),f=T.ShapeUtils.triangulateShape(cont,[]),v=[];
  for(const tr of f)for(const i of tr){const p=P(t,perf[i][0]);v.push(p[0],perf[i][1],p[1])}
  const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(v,3));gg.computeVertexNormals();const mm=new T.Mesh(gg,o.tapaM||m);mm.castShadow=true;(o.en||S).add(mm)}
 return me}
const caja=(w,h,d,m,x,y,z,en=S,ry=0)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.rotation.y=ry;b.castShadow=b.receiveShadow=true;en.add(b);return b};
function inst(g,m,lista,en=S,sombra=true){const im=new T.InstancedMesh(g,m,lista.length);const o=new T.Object3D();lista.forEach((l,i)=>{o.position.set(l[0],l[1],l[2]);o.rotation.set(l[5]||0,l[3]||0,0);const e=l[4]||1;Array.isArray(e)?o.scale.set(...e):o.scale.setScalar(e);o.updateMatrix();im.setMatrixAt(i,o.matrix);if(l[6]!==undefined)im.setColorAt(i,col.set(l[6]))});im.castShadow=sombra;im.receiveShadow=true;im.frustumCulled=false;en.add(im);return im}
const col=new T.Color();
/* barras rectas entre pares de puntos; sec = [ancho, alto] */
function barras(l,sec,m,en=S,sombra=true){const g=new T.BoxGeometry(sec[0],sec[1],1),im=new T.InstancedMesh(g,m,l.length),a=new T.Vector3,b=new T.Vector3,o=new T.Object3D();l.forEach(([p,q2],i)=>{a.set(...p);b.set(...q2);o.position.copy(a).add(b).multiplyScalar(.5);o.lookAt(b);o.scale.set(1,1,a.distanceTo(b));o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=sombra;im.receiveShadow=true;im.frustumCulled=false;en.add(im);return im}
const Q=(th,d,y)=>{const p=P(th,d);return[p[0],y,p[1]]};
function lienzo(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}

function L0(px,py){const x=px-529,y=py-551;return[(x*.989-y*.147)/2.1,(x*.149+y*.989)/2.1]}
/* cota del terreno: la plaza sur y el lado del Palacio quedan casi 5 m por encima de la calle norte (estimado con Street View) */
const sua=(v,a,b)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
function AL(x,z){const y=Math.min(4.7,Math.max(0,(z+25)*.036));return x<55?y:Math.max(y,4.7*sua(x,55,76)*sua(z,-112-Math.max(0,x-110)*1.2,-98))}
const dentro=(x,z,d=47)=>{const X=Math.abs(x),W=Math.abs(z);return X>34&&W>53.7?Math.hypot(X-34,W-53.7)<d+3:W<=56&&x<0?X<67:X<41.2+d-3&&W<58+d-1};
/* malla apoyada en el terreno */
function malla(x0,x1,z0,z1,p,m,dy,baja){const nx=Math.round((x1-x0)/p),nz=Math.round((z1-z0)/p),v=[],ix=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+(x1-x0)*i/nx,z=z0+(z1-z0)*j/nz;v.push(x,baja&&baja(x,z)?-6:AL(x,z)+dy,z);if(i&&j){const k=j*(nx+1)+i;ix.push(k,k-nx-1,k-1,k-1,k-nx-1,k-nx-2)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();const me=new T.Mesh(g,m);me.receiveShadow=true;S.add(me);return me}
/* muro que sigue el terreno a lo largo del anillo */
function muro(a,b,d,h,m,tapa){const n=Math.max(4,Math.round((b-a)*radio((a+b)/2,d)/3)),v=[],ix=[],t=[];for(let i=0;i<=n;i++){const th=a+(b-a)*i/n;for(const[e,k]of[[0,0],[0,1],[.35,1],[.35,0]]){const p=P(th,d+e),y=AL(p[0],p[1]);v.push(p[0],k?y+h:y-1,p[1])}if(i){const k=i*4;for(let j=0;j<3;j++)ix.push(k+j,k+j+1,k+j-4,k+j-4,k+j+1,k+j-3);t.push([Q(a+(b-a)*(i-1)/n,d+.17,0),Q(th,d+.17,0)].map(p=>[p[0],AL(p[0],p[2])+h+.08,p[2]]))}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);const g2=g.toNonIndexed();g2.computeVertexNormals();const me=new T.Mesh(g2,m);me.castShadow=me.receiveShadow=true;S.add(me);if(tapa)barras(t,[.55,.16],tapa)}
/* zonas: grupos nuevos y viejos */
const PALE=[['Rojo',0xb5142d],['Granate',0x6d1226],['Blanco',0xf3f1ec],['Negro',0x1d1d20],['Gris',0x8f9498],['Azul',0x1f6fc9],['Celeste',0x6db5e8],['Marino',0x16254d],['Verde',0x2f8a3e],['Botella',0x14503a],['Amarillo',0xf2c12e],['Naranja',0xe8762b],['Rosa',0xee8fb4],['Morado',0x6b3fa0],['Ocre',0xc9a66b],['Turquesa',0x1fa39a]];
const css=i=>'#'+PALE[i][1].toString(16).padStart(6,'0');
const gr=on=>{const g=new T.Group;g.visible=on!==false;S.add(g);return g};
const VJ={E:gr(),W:gr()},T4g={},CE={},SU={},TOR=[],gA=[gr(),gr(false)],PIC=[],AS=[];
for(const z of['E','SE','S','SW','W','NW','N','NE']){T4g[z]=gr(false);if(z.length>1){CE[z]=gr(false);SU[z]=gr()}}
const toca=(m,p)=>{m.userData.p=p;PIC.push(m);if(PIC.length>900)for(let i=PIC.length-1;i>=0;i--)if(!PIC[i].parent)PIC.splice(i,1);return m};

/* ---------- gradas ---------- */
const T1={d:2.6,y:1.2,f:12,p:.76,h:.34},T2={d:11.4,y:8.2,f:6,p:.95,h:.5},T3={d:17.9,y:13.8,f:9,p:.84,h:.56},T4={d:24.6,y:22.6,f:8,p:.85,h:.66},T4W={d:25.6,y:19.6,f:5,p:.85,h:.5};
const escal=t=>{const p=[[t.d,t.y]];for(let i=0;i<t.f;i++){p.push([t.d+(i+1)*t.p,t.y+i*t.h]);p.push([t.d+(i+1)*t.p,t.y+(i+1)*t.h])}return p};
const alto=t=>t.y+t.f*t.h, fin=t=>t.d+t.f*t.p;
const gli={},cG=document.createElement('canvas').getContext('2d',{willReadFrequently:true});cG.canvas.width=cG.canvas.height=48;
function glifo(l){if(gli[l])return gli[l];const x=cG;x.fillStyle='#000';x.fillRect(0,0,48,48);x.fillStyle='#fff';x.font='900 60px Arial,sans-serif';x.textAlign='center';x.textBaseline='alphabetic';x.save();x.translate(24,46);const w=x.measureText(l).width;x.scale(Math.min(.86,47/w),/[ÑÁÉÍÓÚÜÇ]/.test(l)?.8:1.02);x.fillText(l,0,l==='Ç'?-11:0);x.restore();const d=x.getImageData(0,0,48,48).data;return gli[l]=(u,v)=>d[((v*47|0)*48+(u*47|0))*4]>110}
const iT=t=>t===T1?0:t===T2?1:t===T3?2:3;
const gAsiento=(()=>{const g=new T.BufferGeometry(),w=.22;/* asiento, respaldo y frente */
 const v=[[-w,.4,-.22],[w,.4,-.22],[w,.38,.18],[-w,.38,.18],[-w,.38,.18],[w,.38,.18],[w,.8,.27],[-w,.8,.27],[-w,.1,-.2],[w,.1,-.2],[w,.4,-.22],[-w,.4,-.22]].flat();
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex([0,2,1,0,3,2,4,6,5,4,7,6,8,10,9,8,11,10]);g.computeVertexNormals();return g})();
/* afición: 24 personas dibujadas, sentadas, de espaldas y celebrando. Cada una mira a la cámara y ocupa solo dos triángulos */
const gPersona=(()=>{const g=new T.PlaneGeometry(1,1.5);g.translate(0,.75,0);const n=g.attributes.normal;for(let i=0;i<4;i++)n.setXYZ(i,0,.88,-.47);return g})();
const uAf={f:{value:0},t:{value:0}},NAF=24;
const tAf=lienzo(1536,1152,X=>{const PI=['#f0c8a6','#e3b28c','#d49e76','#c08a63','#9a6a48','#7a5238','#efd0b4','#dba981'],PE=['#17120f','#2a1c14','#3d2919','#57391f','#8a6236','#b9b3ab','#1c1613','#4a2f1e'],RO=[['#c8142f','#f4f1ec'],['#15171c'],['#1c2436'],['#c8142f'],['#23262c'],['#c8142f','#f4f1ec'],['#3a4152'],['#101216'],['#f2efe9'],['#5a5f66'],['#8c1226'],['#2c3a2f']],R1=n=>{const v=Math.sin(n*91.7+3.1)*43758.5;return v-Math.floor(v)};
 const pinta=(i,modo,ox,oy)=>{const h=k=>R1(i*7.3+k),x=X,piel=PI[h(1)*8|0],pelo=PE[h(2)*8|0],ropa=RO[i%12],muj=h(3)<.4,gorra=!muj&&h(4)<.2,buf=h(5)<.55,an=muj?.9:1,osc=c=>{const n=parseInt(c.slice(1),16);return`rgb(${(n>>16)*.68|0},${(n>>8&255)*.68|0},${(n&255)*.68|0})`};
  x.save();x.beginPath();x.rect(ox,oy,128,192);x.clip();x.translate(ox+64,oy);const E=(a,b,c,d,f)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,c,d,0,0,7);x.fill()},L=(p,w,c)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();p.forEach((q2,k)=>k?x.lineTo(...q2):x.moveTo(...q2));x.stroke()},esp=modo===2,arr=modo===1;
  const pant=['#1d2330','#2a3550','#191a1d','#40444c'][h(6)*4|0],up=arr?-4:0;
  if(!esp){L([[-12,148],[-15,166],[-14,190]],17,pant);L([[12,148],[15,166],[14,190]],17,pant);E(-13,160,11,9,osc(pant));E(13,160,11,9,osc(pant))}
  /* mangas por detrás del cuerpo si levanta los brazos */
  const man=ropa[0],mano=(a,b)=>E(a,b,5.5,6,piel);if(arr){L([[-22*an,92],[-35,68],[-33,36]],13,man);L([[22*an,92],[35,68],[33,36]],13,man);mano(-33,26);mano(33,26)}
  /* tronco */x.fillStyle=ropa[0];x.beginPath();x.moveTo(-9,78+up);x.bezierCurveTo(-24*an,80+up,-28*an,86+up,-28*an,98);x.lineTo(-23*an,152);x.lineTo(23*an,152);x.lineTo(28*an,98);x.bezierCurveTo(28*an,86+up,24*an,80+up,9,78+up);x.fill();
  if(ropa[1]){x.save();x.clip();x.fillStyle=ropa[1];for(let y=88;y<156;y+=18)x.fillRect(-40,y,80,9);x.restore()}
  {const g=x.createLinearGradient(-28,0,28,0);g.addColorStop(0,'rgba(0,0,0,.34)');g.addColorStop(.35,'rgba(255,255,255,.07)');g.addColorStop(1,'rgba(0,0,0,.36)');x.save();x.globalCompositeOperation='source-atop';x.fillStyle=g;x.fillRect(-30,78,60,76);x.restore()}
  if(!ropa[1]&&!esp)L([[0,92],[0,150]],1.6,'rgba(0,0,0,.4)');
  if(!arr){const c=osc(ropa[0]);L([[-24*an,94],[-29*an,120],[-14,142]],12,c);L([[24*an,94],[29*an,120],[14,142]],12,c);if(!esp){mano(-9,144);mano(9,144)}}
  /* cabeza */const y=58+up*2;x.fillStyle=osc(piel);x.fillRect(-6,y+10,12,14);if(muj){x.fillStyle=pelo;x.beginPath();x.ellipse(0,y+6,18,26,0,0,7);x.fill()}
  if(esp){E(0,y,14,17,pelo);if(gorra)E(0,y-4,15,14,ropa[1]?'#b3122b':'#1a1c22')}else{E(0,y,12.6,16,piel);E(-13,y+1,2.4,4,osc(piel));E(13,y+1,2.4,4,osc(piel));
   {const g=x.createRadialGradient(-3,y-3,3,0,y,17);g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(70,25,10,.3)');E(0,y,12.6,16,g)}
   /* pelo */x.fillStyle=pelo;x.beginPath();x.moveTo(-13.6,y+(muj?8:-1));x.bezierCurveTo(-17,y-20,-6,y-22,1,y-20);x.bezierCurveTo(12,y-21,16,y-12,13.6,y+(muj?8:-1));x.bezierCurveTo(12,y-9,6,y-11,-2+h(7)*6,y-9);x.bezierCurveTo(-8,y-9,-12,y-6,-13.6,y+(muj?8:-1));x.fill();
   if(gorra){x.fillStyle=h(8)<.5?'#b3122b':'#1a1c22';x.beginPath();x.ellipse(0,y-7,14.5,12,0,Math.PI,0);x.fill();x.beginPath();x.ellipse(1,y-6.5,16,3.6,0,0,7);x.fill()}
   E(-4.8,y-1,1.7,1.5,'#1b1412');E(4.8,y-1,1.7,1.5,'#1b1412');L([[-7.4,y-4.6],[-2.8,y-5]],1.4,osc(pelo));L([[7.4,y-4.6],[2.8,y-5]],1.4,osc(pelo));L([[0,y],[-.9,y+4.4]],1.3,'rgba(90,40,20,.45)');
   if(!muj&&h(9)<.4){x.save();x.globalAlpha=.6;x.fillStyle=pelo;x.beginPath();x.ellipse(0,y+8,10.5,8.4,0,0,Math.PI);x.fill();x.restore()}
   if(arr)E(0,y+8.6,4.2,3.7,'#5a1a18');else L([[-3.4,y+8.4],[3.4,y+8.4]],1.6,'rgba(120,40,35,.85)');if(h(10)<.18){L([[-8,y-1],[-2,y-1],[2,y-1],[8,y-1]],1.1,'#222');E(-5,y-1,3.6,3,'rgba(30,30,35,.35)');E(5,y-1,3.6,3,'rgba(30,30,35,.35)')}}
  /* bufanda: al cuello, o estirada en alto */if(buf){const c=['#c8142f','#f4f1ec'];if(arr){x.lineCap='butt';for(let k=0;k<8;k++){x.fillStyle=k===0||k===7||k%3===1?c[1]:c[0];x.fillRect(-40+k*10,17+Math.abs(k-3.5)*.9,10.5,15)}mano(-37,24);mano(37,24)}else{L([[-11,80],[0,85],[11,80]],9,c[0]);if(!esp){L([[7,84],[9,116]],8,c[0]);L([[9,104],[9,108]],8,c[1]);L([[8.6,114],[9,117]],8,c[1])}}}
  x.restore()};
 /* columnas 12; filas 0-1 sentados, 2-3 celebrando, 4-5 de espaldas */for(let i=0;i<NAF;i++)for(let m=0;m<3;m++)pinta(i,m,(i%12)*128,((i/12|0)+m*2)*192)});
const mAs=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide}),mPer=new T.MeshLambertMaterial({map:tAf,alphaTest:.3});tAf.anisotropy=4;
mPer.onBeforeCompile=o=>{o.uniforms.uF=uAf.f;o.uniforms.uT=uAf.t;o.vertexShader='uniform float uF,uT;\n'+o.vertexShader.replace('#include <begin_vertex>',`
 vec3 transformed=position;{vec3 pc=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float ha=fract(sin(dot(pc.xz,vec2(12.9898,78.233)))*43758.5453),hb=fract(ha*57.31);vec3 dc=cameraPosition-pc;vec2 fr=-normalize(instanceMatrix[2].xz);
 float va=floor(ha*${NAF}.),fi=step(.22,uF*(.35+hb)),es=step(dot(normalize(dc.xz),fr),-.15);float mo=mix(fi,2.,es);
 vec3 ri=normalize(vec3(dc.z,0.,-dc.x)),fo=normalize(vec3(dc.x,max(dc.y,0.)*.55,dc.z)),upv=cross(fo,ri);float sa=length(instanceMatrix[0].xyz);
 float sal=fi*(1.-es)*abs(sin(uT*(5.5+hb*2.)+ha*40.))*.26;vec3 wo=(ri*position.x+upv*(position.y+sin(uT*.9+ha*30.)*.006))*sa+vec3(0.,sal,0.);
 transformed=transpose(mat3(instanceMatrix))*wo/(sa*sa);vMapUv=vec2((mod(va,12.)+uv.x)/12.,1.-(floor(va/12.)+mo*2.+1.-uv.y)/6.);}`)};
const gentes=[];
/* límites de los bloques de butacas, de 0 a 1 */
const LB={E:[10,10],W:[10,10],N:[6,10.3],S:[6,10.3]};
function bloques(z,t,bl){const c=LB[z];if(!c)return Array.from({length:bl+1},(_,i)=>i/bl);const[a,b]=Z[z],w=c[1]/((b-a)*radio((a+b)/2,t.d+t.f*t.p/2)),m=(1-c[0]*w)/2;return[0,...Array.from({length:c[0]+1},(_,i)=>m+i*w),1]}
function butacas(z,t,en,o={}){const[a,b]=Z[z],bq=bloques(z,t,o.bl||10),bl=bq.length-1,ls=[],gs=[],uu=[],ff=[],jj=[],par=o.par||[z,iT(t)];
 for(let f=0;f<t.f;f++){const d=t.d+(f+.62)*t.p,rad=radio((a+b)/2,d),y=t.y+f*t.h;
  for(let k=0;k<bl;k++){const t0=a+(b-a)*bq[k]+.6/rad,t1=a+(b-a)*bq[k+1]-.6/rad,n=Math.floor((t1-t0)*rad/.5);
   if(n<1)continue;const vom=o.vom&&f>=1&&f<=5;
   for(let i=0;i<n;i++){const u=(i+.5)/n,th=t0+(t1-t0)*u;if(vom&&o.vom.some(m=>Math.abs((th-(a+b)/2)*rad-m)<2.3))continue;const p=P(th,d);
    uu.push((th-a)/(b-a));ff.push(f);jj.push(rnd());
    ls.push([p[0],y,p[1],q-th,1,0,0xffffff]);if(rnd()<.88)gs.push([p[0],y+.02,p[1],q-th,.92+rnd()*.14])}}}
 if(!ls.length)return;const im=inst(gAsiento,mAs,ls,en,false),pe=inst(gPersona,mPer,gs,en,false);pe.visible=false;gentes.push(pe);AS.push({z:par[0],t:par[1],F:t.f,im,pe,u:uu,f:ff,j:jj});
 /* escaleras */
 const es=[];for(let k=0;k<=bl;k++)for(let f=0;f<t.f;f++){const th=a+(b-a)*bq[k],p=P(th,t.d+(f+.5)*t.p);es.push([p[0],t.y+f*t.h+t.h*.25,p[1],q-th])}
 inst(new T.BoxGeometry(1.05,t.h*.5,t.p),o.esc||M.blanco,es,en,false)}
function vomitorios(z,t,en,bl,lista){const[a,b]=Z[z];for(const k of lista){const w=4,th=(a+b)/2+k/radio((a+b)/2,t.d+3.4*t.p),p=P(th,t.d+3.4*t.p),g=new T.Group();g.position.set(p[0],t.y+t.h,p[1]);g.rotation.y=q-th;en.add(g);
 caja(w,2.4,.2,M.osc,0,1.3,1.7,g);for(const s of[-1,1])caja(.22,2.9,4.2,M.horm,s*w/2,1.35,0,g);caja(w,.1,4,M.hormO,0,.12,0,g)}}
function grada(z,t,en,suelo,tapas=true){const[a,b]=Z[z],pf=escal(t);/* losa inclinada con frente */
 pf.push([fin(t),alto(t)-.9],[t.d+.6,t.y-1.1],[t.d-.05,t.y-1.1],[t.d-.05,t.y+.75],[t.d,t.y+.75],[t.d,t.y]);
 toca(barrido(a,b,suelo?[[t.d,0],...escal(t)]:pf.slice(0,-1),M.horm,{en,tapas:tapas&&!suelo,n:12}),['g',z,iT(t)]);
 if(suelo){barrido(a,b,[[t.d-.14,0],[t.d-.14,t.y+.7],[t.d+.04,t.y+.7],[t.d+.04,t.y]],M.rojo,{en,n:12});}
 else barrido(a,b,[[t.d-.12,t.y-.75],[t.d-.12,t.y+.85],[t.d+.02,t.y+.85]],M.rojo,{en,n:12})}
const conf={E:[10,[-42,-21,0,21,42]],W:[10,[-42,-21,0,21,42]],N:[6,[-21,0,21]],S:[6,[-21,0,21]]};
for(const z of['E','S','W','N']){const[bl,vo]=conf[z];
 grada(z,T1,S,true);butacas(z,T1,S,{bl});
 grada(z,T2,S);butacas(z,T2,S,{bl});
 grada(z,T3,S);butacas(z,T3,S,{bl,vom:vo});vomitorios(z,T3,S,bl,vo);
 /* cierre lateral del primer nivel */
 const[a,b]=Z[z];for(const t of[a,b]){const v=[],e=[[T1.d,0],...escal(T1),[fin(T1),0]],f=T.ShapeUtils.triangulateShape(e.map(p=>new T.Vector2(...p)),[]);for(const tr of f)for(const i of tr){const p=P(t,e[i][0]);v.push(p[0],e[i][1],p[1])}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();S.add(new T.Mesh(g,M.rojoO))}
 /* palcos entre segundo y tercer nivel */
 barrido(a,b,[[17.4,11.2],[17.4,13]],M.cristal,{n:12});barrido(a,b,[[18.9,5.2],[18.9,8.6],[17.9,11.2]],M.hormO,{n:12});
 const pil=[];for(let k=0;k<=bl*2;k++){const th=a+(b-a)*k/(bl*2),p=P(th,17.3);pil.push([p[0],12.1,p[1],q-th])}inst(new T.BoxGeometry(.35,1.9,.5),M.horm,pil,S,false)}

/* petos blancos en los costados de cada grada */
{const l=[],e=[],u=[];for(const z of['E','S','W','N'])for(const[t,s]of[[Z[z][0],-1],[Z[z][1],1]])for(const k of[T1,T2,T3]){const th=t+s*.28/radio((Z[z][0]+Z[z][1])/2,k.d);l.push([Q(th,k.d-.1,k.y+.55),Q(th,fin(k)+.2,alto(k)+.55)]);e.push([Q(th,k.d-.1,k.y+1.35),Q(th,fin(k)+.2,alto(k)+1.35)])}
 barras(l,[.34,1.5],M.blanco);barras(e,[.07,.07],M.metal,S,false);
 for(const z of['E','S','W','N'])for(const k of[T2,T3]){barrido(...Z[z],[[k.d-.1,k.y+1.06],[k.d-.1,k.y+1.13]],M.metal,{n:12}).castShadow=false;const n=z==='E'||z==='W'?40:26;for(let i=0;i<=n;i++){const th=Z[z][0]+(Z[z][1]-Z[z][0])*i/n;u.push([Q(th,k.d-.1,k.y+.8),Q(th,k.d-.1,k.y+1.1)])}}barras(u,[.06,.06],M.metal,S,false)}
/* explanada elevada, anillo perimetral y pilares inclinados */
const todo=[-B,4*q-B];let tAni,mAni,tPor;const mCan=mat(0xf3f1ec);
const sinW=[2*q+B-4*q,2*q-B];/* todo el perímetro menos Tribuna, donde el aparcamiento llega al pie */
barrido(...sinW,[[11.9,5.25],[37.35,5.25]],M.albero,{n:14});
{/* talud: donde la calle queda baja hay muro de ladrillo y una franja plantada; al sur y al este, todo a nivel */
 const th=angs(...sinW,16),mk=(f,m)=>{const v=[],ix=[];th.forEach((t,i)=>{const b=P(t,52),y=AL(b[0],b[1]);for(const[d,h]of f(y)){const p=P(t,d);v.push(p[0],h,p[1])}if(i)ix.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();const me=new T.Mesh(g,m);me.castShadow=me.receiveShadow=true;S.add(me)};
 mk(y=>[[37.35,5.25],[37.35,Math.min(5.25,y+2.2)]],M.ladrillo);mk(y=>[[37.35,Math.min(5.24,y+2.2)],[45.5,Math.min(5.1,y+.25)]],M.cesped);mk(y=>[[45.5,Math.min(5.1,y+.25)],[52,y]],M.albero);
 barrido(3*q-A2*.99-.5,4*q-B-.25,[[37,5.2],[37,6.2],[37.35,6.2],[37.35,5.2]],M.ladrillo,{n:14});barrido(2*q+B,3*q-A2*.99-.5,[[37,5.2],[37,6.2],[37.35,6.2],[37.35,5.2]],M.ladrillo,{n:14})}
/* soportal de Tribuna: paseo elevado con barandilla roja sobre columnas */
barrido(...Z.W,[[11.9,5.25],[30.8,5.25],[30.8,4.55],[26.6,4.55]],M.blanco,{n:14});barrido(...Z.W,[[26.6,4.6],[26.6,-.5]],M.caj,{n:14});
{const c=[],h=[],b=[];for(let i=0;i<=22;i++){const t=Z.W[0]+(Z.W[1]-Z.W[0])*i/22,p=P(t,30.3);c.push([p[0],2.2,p[1],q-t]);b.push([Q(t,30.7,5.2),Q(t,30.7,6.3)]);if(i<22){const t2=t+(Z.W[1]-Z.W[0])/44,p2=P(t2,26.68);h.push([p2[0],2.6,p2[1],q-t2])}}inst(new T.BoxGeometry(.5,4.9,.5),M.horm,c);inst(new T.BoxGeometry(2.6,1.5,.12),M.osc,h,S,false);barras(b,[.08,.08],M.rojo,S,false);
 for(const y of[5.5,5.8,6.1,6.35])barrido(...Z.W,[[30.68,y],[30.68,y+.08]],M.rojo,{n:14}).castShadow=false}
barrido(...todo,[[11.6,5.2],[11.6,0]],M.rojoO,{n:14});
barrido(...sinW,[[37,5.2],[37,6.2],[37.35,6.2],[37.35,4.4]],M.ladrillo,{n:14});
barrido(...todo,[[25.6,17.7],[28.3,17.7],[28.3,19.1],[28.75,19.1],[28.75,15.9],[28.2,15.6],[25.6,16],[25.6,17.7]],M.horm,{n:14});
for(const z of['SE','SW','NW','NE'])barrido(...Z[z],[[28.3,19.9],[28.3,19.8]],M.metal,{n:14});
{const t=lienzo(2048,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#e0ca9f');g.addColorStop(.6,'#d8c39b');g.addColorStop(1,'#b8a582');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<16;i++){x.fillStyle=`rgba(${rnd()<.5?'255,240,205':'110,88,60'},${rnd()*.13})`;x.fillRect(i*128,0,128,h)}
  for(let i=0;i<620;i++){const a=rnd()*w,l=18+rnd()**2*190,y=rnd()<.62?0:h*.62;const k=x.createLinearGradient(0,y,0,y+l);k.addColorStop(0,`rgba(38,32,26,${.05+rnd()*.24})`);k.addColorStop(1,'rgba(38,32,26,0)');x.fillStyle=k;x.fillRect(a,y,2+rnd()*9,l)}
  x.fillStyle='rgba(42,34,26,.6)';for(let i=0;i<16;i++)x.fillRect(i*128,0,3,h);x.fillRect(0,h*.6,w,4)});t.wrapS=T.RepeatWrapping;
 tAni=t;const m=mAni=new T.MeshLambertMaterial({map:t,side:T.DoubleSide});for(const k in Z){const L=(Z[k][1]-Z[k][0])*radio((Z[k][0]+Z[k][1])/2,28.8);const e=barrido(...Z[k],[[28.79,19.12],[28.79,15.88]],m,{n:14}),u=e.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*Math.max(1,Math.round(L/38)),1-u.getY(i));e.castShadow=false;toca(e,['a'])}}
for(const z of['E','S','W','N'])barrido(...Z[z],[[22.4,5.2],[22.4,15.5]],M.osc,{n:8});
{const pl=new T.Shape([[21.6,5.2],[24.4,5.2],[28.4,15.7],[19.4,15.7],[21,11]].map(p=>new T.Vector2(...p))),g=new T.ExtrudeGeometry(pl,{depth:.9,bevelEnabled:false});g.translate(0,0,-.45);g.rotateY(-q);/* eje d -> +z */
 const l=[],caj=[];for(const[z,n]of[['E',14],['S',9],['W',14],['N',9],['SE',5],['SW',5],['NW',5],['NE',5]]){const[a,b]=Z[z];for(let i=0;i<n;i++){const th=a+(b-a)*(i+.5)/n,p=P(th,0);l.push([p[0],0,p[1],q-th]);if(z.length<2&&i<n-1){const t2=a+(b-a)*(i+1)/n,pp=P(t2,22.4);caj.push([pp[0],10.4,pp[1],q-t2])}}}
 inst(g,M.horm,l);inst(new T.BoxGeometry(5,3.1,3.6),M.caj,caj);
 inst(new T.BoxGeometry(.6,.6,.1).rotateZ(Math.PI/4),M.osc,caj.flatMap(c=>[-1.25,0,1.25].map(k=>[c[0]+Math.sin(c[3])*1.82+Math.cos(c[3])*k,c[1]+.45,c[2]+Math.cos(c[3])*1.82-Math.sin(c[3])*k,c[3]])),S,false)}
/* pasarela intermedia en esquinas */
for(const z of['SE','SW','NW','NE']){toca(barrido(...Z[z],[[15,10.4],[19,10.4],[19,11.6]],M.horm,{n:14}),['z',z]);toca(barrido(...Z[z],[[25.6,17.72],[28.3,17.72]],M.horm,{n:14}),['z',z]);barrido(...Z[z],[[15,11.4],[15,9.9],[19,9.9]],M.horm,{n:14});barrido(...Z[z],[[8.6,5.25],[8.6,6.3],[8.8,6.3],[8.8,5.25]],M.rojo,{n:14});barrido(...Z[z],[[8.7,5.24],[12.1,5.24]],M.albero,{n:14});barrido(...Z[z],[[8.7,5.24],[8.7,3.6]],M.rojoO,{n:14})}
/* grada baja fija de las esquinas: dos bloques rojos con el túnel en medio */
const FIJ={},mLona=mat(0xd32a22);for(const z of['SE','SW','NW','NE']){const en=FIJ[z]=gr(),[a,b]=Z[z],m=(a+b)/2,t={d:2.6,y:1.2,f:8,p:.76,h:.34};for(const[c,e]of[[a+.01,m-.2],[m+.2,b-.01]]){Z.tmp=[c,e];toca(barrido(c,e,escal(t),M.horm,{en,n:6}),['g',z,0]);barrido(c,e,[[2.6,0],[2.6,1.75]],M.rojo,{en,n:6});butacas('tmp',t,en,{bl:1,par:[z,0]})}
 for(const e of[-.2,.2]){const v=[[2.5,0],[8.7,0],[8.7,4.6],[2.5,1.9]].map(p=>Q(m+e,...p)),g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute([0,1,2,0,2,3].flatMap(i=>v[i]),3));g.computeVertexNormals();const k=new T.Mesh(g,new T.MeshLambertMaterial({color:0xe9e4da,side:T.DoubleSide}));k.receiveShadow=true;en.add(k);barras([[Q(m+e,2.5,2.7),Q(m+e,8.7,5.4)],[Q(m+e,2.5,1.9),Q(m+e,2.5,2.7)]],[.07,.07],M.rojo,en,false)}
 barrido(m-.21,m+.21,[[8.6,0],[8.6,3.3]],M.osc,{en,n:3});barrido(m-.21,m+.21,[[8.5,3.3],[8.5,5.3]],M.rojo,{en,n:3})}

/* gradas supletorias de las esquinas (hoy) */
for(const z of['SE','SW','NW','NE']){const en=SU[z],[a,b]=Z[z],m=(a+b)/2;for(const[d,y0,y1]of[[12,5.3,8.7],[18,10.4,13.9]])barrido(a+.015,b-.015,[[d,y0],[d,y1]],mLona,{en,n:12});
for(const t of[{d:12.2,y:8,f:6,p:.8,h:.5},{d:18.2,y:13.2,f:9,p:.86,h:.55}])for(const g of[-1,0,1]){const me=(b-a)*.137,c=m+g*(b-a)*.325;Z.tmp=[c-me,c+me];toca(barrido(c-me,c+me,escal(t),M.supl,{en,n:6}),['g',z,t.d<15?1:2]);butacas('tmp',t,en,{bl:2,esc:M.andamio,par:[z,t.d<15?1:2]});
  barrido(c-me,c+me,[[t.d-.1,t.y+.5],[t.d-.1,t.y+.9]],M.andamio,{en,n:6});const an=[],ba=[];for(let i=0;i<=3;i++){const th=c-me+2*me*i/3;for(const dd of[.4,2.6,t.f*t.p-.2]){const p=P(th,t.d+dd),h=t.y+dd*.6-5.2;an.push([p[0],5.2+h/2,p[1],q-th,[1,h,1]])}if(i%3===0)ba.push([Q(th,t.d,t.y+1),Q(th,fin(t),alto(t)+1)])}ba.push([Q(c-me,fin(t),alto(t)+1),Q(c+me,fin(t),alto(t)+1)]);inst(new T.BoxGeometry(.09,1,.09),M.andamio,an,en,false);barras(ba,[.07,.07],M.andamio,en,false)}}
delete Z.tmp;
/* quioscos, taquillas y marquesinas de acceso: posición tomada de la ortofoto (4 px por metro) */
const Lo=(px,py)=>{const x=px-619,y=py-524;return[(x*.989-y*.147)/4,(x*.147+y*.989)/4]};
for(const[x,y,a]of[[366,173,.8],[284,285,.1],[775,116,-.5],[960,765,.1],[369,856,.5],[484,931,-.1]]){const p=Lo(x,y);caja(7,3,7,M.caj,p[0],6.6,p[1],S,a);caja(8,.4,8,M.hormO,p[0],8.3,p[1],S,a)}
for(const[x,y]of[[541,98],[675,952]]){const p=Lo(x,y);p[1]-=Math.sign(p[1])*3.4;const y0=AL(...p);caja(12.5,.35,5.6,M.rojo,p[0],3.4+y0,p[1]);for(const k of[-1,1])for(const m of[-1,1])caja(.25,3.3,.25,M.metal,p[0]+k*5.8,1.65+y0,p[1]+m*2.4)}
/* ---------- ampliación ---------- */
for(const z of Object.keys(Z)){const[a,b]=Z[z],esq=z.length>1,bl=esq?5:conf[z][0],t4=z==='W'?T4W:T4;
 if(esq){const en=CE[z];grada(z,T1,en,true);butacas(z,T1,en,{bl});grada(z,T2,en);butacas(z,T2,en,{bl});grada(z,T3,en);butacas(z,T3,en,{bl,vom:[-7,7]});vomitorios(z,T3,en,bl,[-7,7]);barrido(a,b,[[17.4,11.2],[17.4,13]],M.cristal,{en});barrido(a,b,[[22.4,5.2],[22.4,15.5]],M.osc,{en})}
 const en=T4g[z];grada(z,t4,en);butacas(z,t4,en,{bl,vom:z==='W'?[]:esq?[0]:conf[z][1]});
 if(z!=='W'){vomitorios(z,t4,en,bl,esq?[0]:conf[z][1]);barrido(a,b,[[24.9,18.9],[24.9,21.5]],M.cristal,{en})}
 const top=z==='W'?23.6:29.4,dt=z==='W'?33.4:32.6;barrido(a,b,[[fin(t4),alto(t4)],[dt,alto(t4)],[dt,top]],M.horm,{en});
 const l=[],n=esq?5:z==='E'||z==='W'?14:9,h=z==='W'?15.5:21.5;for(let i=0;i<n;i++){const th=a+(b-a)*(i+.5)/n,p=P(th,30.6);l.push([p[0],5.2+h/2,p[1],q-th])}inst(new T.BoxGeometry(.9,h,1),M.horm,l,en)}

/* cabinas de prensa sobre Preferencia (hoy) */
barrido(-B*.74,B*.74,[[25.7,17.8],[25.7,20.7],[28.3,20.7],[28.3,17.8]],M.blanco,{en:VJ.E,tapas:true});
barrido(-B*.735,B*.735,[[25.65,19.2],[25.65,20.3]],M.osc,{en:VJ.E});

{const b=[];for(let i=0;i<=22;i++){const t=-B*.74+B*1.48*i/22;b.push([Q(t,28.9,16.4),Q(t,28.9,21)],[Q(t,28.9,21),Q(t,27.4,21)])}barras(b,[.16,.16],M.grana,VJ.E);for(const y of[18.9,20,21])barrido(-B*.74,B*.74,[[28.9,y],[28.9,y+.16]],M.grana,{en:VJ.E,n:12});barrido(-B*.74,B*.2,[[28.8,19.2],[28.8,20]],M.rojo,{en:VJ.E,n:8})}

/* cabina acristalada central de Tribuna; la cubierta se monta por tramos */
{const w=B*.36;barrido(2*q-w,2*q+w,[[25.6,17.8],[25.6,21.9],[27.6,21.9],[27.6,17.7]],M.blanco,{en:VJ.W,tapas:true,n:8});barrido(2*q-w*.98,2*q+w*.98,[[25.54,19.4],[25.54,21.5]],M.cristal,{en:VJ.W,n:8})}
/* cuerpo de la entrada principal */
const xW=-60;
function pintaPor(n){const c=tPor.image,x=c.getContext('2d'),w=c.width,h=c.height;x.fillStyle='#cfc8bb';x.fillRect(0,0,w,h);x.fillStyle='#5a1420';x.font='700 58px "Barlow Condensed",Arial Narrow,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(n,w/2,h/2,w-250);tPor.needsUpdate=true}
{const t=tPor=lienzo(1024,128,()=>{});
 /* cubierta volada, laterales curvos, ventanas corridas, fila de rombos y vestíbulo acristalado, según Street View */
 {const f=new T.Shape([[-64,24.3],[-83,24.2],[-83.3,23.5],[-80.5,22.2],[-75,20.8],[-64,20.8]].map(p=>new T.Vector2(...p))),m=new T.Mesh(new T.ExtrudeGeometry(f,{depth:31,bevelEnabled:false}),mCan);m.position.z=-15.5;m.castShadow=m.receiveShadow=true;S.add(m)}
 const gc=mat(0xc6c2b8);for(const k of[-1,1]){const c=new T.Mesh(new T.CylinderGeometry(3.5,3.5,22,28),gc);c.position.set(-75.6,10.4,k*12);c.castShadow=c.receiveShadow=true;S.add(c);caja(9,22,7,gc,-71,10.4,k*12)}
 caja(4,12.4,18,M.caj,-72.4,14.6,0);for(const y of[18.2,14.9])caja(.3,1.7,17,M.cristal,-74.45,y,0);for(const y of[17.2,13.9])caja(.7,.25,17.4,M.blanco,-74.6,y,0);
 for(let i=0;i<9;i++){const b=caja(.12,.62,.62,M.osc,-74.44,12.4,-7.2+i*1.8);b.rotation.x=Math.PI/4}
 caja(6,3.4,18,M.cristal,-74.5,6.6,0);caja(6.6,.35,18.4,M.blanco,-74.6,8.45,0);caja(6.6,.5,18.4,M.blanco,-74.6,4.75,0);for(let i=0;i<=8;i++)caja(.14,3.4,.14,M.blanco,-77.55,6.6,-9+i*2.25);
 caja(.3,4.4,18,M.cristal,-71.5,2.3,0);caja(4.5,.35,11,M.blanco,-79.6,3.5,0);for(const k of[-1,1])caja(.3,3.4,.3,M.metal,-81.4,1.7,k*5);
 const r=new T.Mesh(new T.PlaneGeometry(17,2.1),new T.MeshLambertMaterial({map:t}));r.position.set(-74.47,10.1,0);r.rotation.y=-q;S.add(r)}

/* ---------- césped, banquillos y porterías ---------- */
/* paneles led: una sola textura para vallas y cintas, otra para los marcadores */
const tLed=lienzo(1024,64,()=>{}),mLed=new T.MeshBasicMaterial({map:tLed,side:T.DoubleSide}),tMar=lienzo(512,190,()=>{});tLed.wrapS=T.RepeatWrapping;
function trama(x,w,h){x.fillStyle='rgba(0,0,0,.26)';for(let i=0;i<w;i+=4)x.fillRect(i,0,1,h);for(let i=0;i<h;i+=4)x.fillRect(0,i,w,1)}
const ICO=['','🍺','☕','🍕','🥖','🍽️','🛒','👕','💇','🔧','🏗️','🏠','🚗','💻','🎵','⚽'];let nLed=2;
function anchoLed(n){const w=n*512,c=tLed.image;nLed=n;tLed.repeat.x=1/n;tLed.offset.x=0;if(c.width!==w){c.width=w;tLed.dispose()}}
function pintaLed(c){const N=(c.anu||[]).length;if(N){anchoLed(N);const x=tLed.image.getContext('2d'),h=64;x.setTransform(1,0,0,1,0,0);x.textBaseline='middle';c.anu.forEach(([s,f,l,ic],i)=>{const o=i*512;x.fillStyle=css(f);x.fillRect(o,0,512,h);x.fillStyle=css(l);x.font='700 50px "Barlow Condensed",Arial Narrow,sans-serif';const e=ICO[ic]||'',an=Math.min(e?410:480,x.measureText(s).width),t=an+(e?62:0);x.textAlign='left';x.fillText(s,o+256-t/2+(e?62:0),h/2+3,an);if(e){x.font='42px sans-serif';x.fillText(e,o+256-t/2,h/2+3)}});trama(x,N*512,h);tLed.needsUpdate=true;return}
 anchoLed(2);const x=tLed.image.getContext('2d'),w=1024,h=64;x.setTransform(1,0,0,1,0,0);x.fillStyle=css(c.lF);x.fillRect(0,0,w,h);x.fillStyle=css(c.lC);x.font='700 54px "Barlow Condensed",Arial Narrow,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(c.led,w/2,h/2+3,w-70);if(c.led){x.beginPath();x.arc(4,h/2,7,0,7);x.arc(w-4,h/2,7,0,7);x.fill()}trama(x,w,h);tLed.needsUpdate=true}
function pintaMar(c){const x=tMar.image.getContext('2d'),W=512,H=190;x.setTransform(1,0,0,1,0,0);x.fillStyle='#0c0c0e';x.fillRect(0,0,W,H);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.font='700 74px "Barlow Condensed",Arial Narrow,sans-serif';if(c.mar.startsWith('HOY '))x.font='700 128px "Barlow Condensed",Arial Narrow,sans-serif';x.fillText(c.mar,W/2,c.mar.startsWith('HOY ')?H/2+6:55,W-40);if(c.mar.startsWith('HOY ')){trama(x,W,H);tMar.needsUpdate=true;return}x.fillStyle='#ff5a62';x.font='700 96px "Barlow Condensed",Arial Narrow,sans-serif';x.fillText(c.gl+' - '+c.gv,W/2,136);trama(x,W,H);tMar.needsUpdate=true}
const gCin={};function hazCintas(){for(const z in Z){const g=gCin[z]=gr(false),m=barrido(...Z[z],[[T2.d-.2,T2.y-.55],[T2.d-.2,T2.y+.72]],mLed,{n:14,en:g}),u=m.geometry.attributes.uv,n=Math.max(1,Math.round((Z[z][1]-Z[z][0])*radio((Z[z][0]+Z[z][1])/2,T2.d)/10));for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*n);m.castShadow=false;toca(m,['l'])}}hazCintas();
const tCam=lienzo(1120,1638,()=>{});
/* porterías: postes redondos de 12 cm y red colgada, con malla hexagonal de 12 cm */
const REDES=[],mPal=new T.MeshPhongMaterial({color:0xfdfdfb,shininess:70,specular:0x666666}),tRed=lienzo(96,166,(x,w,h)=>{x.strokeStyle='#fff';x.lineWidth=3.4;x.lineCap='round';const a=w/3,b=h/2;x.beginPath();for(const[p,r]of[[[a*.5,0],[0,b]],[[a*.5,h],[0,b]],[[a*.5,0],[a*1.5,0]],[[a*.5,h],[a*1.5,h]],[[a*1.5,0],[a*2,b]],[[a*1.5,h],[a*2,b]],[[a*2,b],[a*3,b]]]){x.moveTo(...p);x.lineTo(...r)}x.stroke()});
tRed.wrapS=tRed.wrapT=T.RepeatWrapping;tRed.anisotropy=16;const mRed=new T.MeshBasicMaterial({map:tRed,transparent:true,side:T.DoubleSide,depthWrite:false,color:0xf4f6f4});
function porteria(g,s){const cil=(a,b,r=.06,m=mPal)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),o=new T.Mesh(new T.CylinderGeometry(r,r,A.distanceTo(B),16),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());o.castShadow=true;g.add(o)};
 for(const x of[-3.72,3.72]){cil([x,0,0],[x,2.5,0]);const e=new T.Mesh(new T.SphereGeometry(.06,14,10),mPal);e.position.set(x,2.5,0);g.add(e);
  /* mástil trasero, tensor y base */const X=Math.sign(x)*4.05;cil([X,0,s*2.75],[X,2.75,s*2.75],.035,M.metal);cil([X,2.72,s*2.75],[Math.sign(x)*3.62,2.36,s*1.95],.009,mPal);cil([x*.99,.04,0],[Math.sign(x)*3.66,.04,s*2.1],.025)}
 cil([-3.72,2.5,0],[3.72,2.5,0]);cil([-3.66,.04,s*2.1],[3.66,.04,s*2.1],.025);
 const NX=36,NV=22,pf=[[0,2.46],[.5,2.4],[1.1,2.34],[1.95,2.36],[2.04,1.9],[2.12,1.2],[2.14,.5],[2.1,.03]],lg=[0];for(let i=1;i<pf.length;i++)lg.push(lg[i-1]+Math.hypot(pf[i][0]-pf[i-1][0],pf[i][1]-pf[i-1][1]));
 const p=[],uv=[],ix=[],K=.36,K2=K*1.73;for(let j=0;j<=NV;j++){const l=lg[lg.length-1]*j/NV;let k=0;while(k<pf.length-2&&l>lg[k+1])k++;const f=(l-lg[k])/(lg[k+1]-lg[k]),d=pf[k][0]+(pf[k+1][0]-pf[k][0])*f,y=pf[k][1]+(pf[k+1][1]-pf[k][1])*f;
  for(let i=0;i<=NX;i++){const x=(i/NX-.5)*7.32,c=1-(x/3.66)**2,te=l<1.95?1:0;p.push(x,y-te*.1*c*Math.sin(l/1.95*Math.PI),s*(d+(te?0:.1*c*Math.sin(Math.min(1,(l-1.95)/2.3)*Math.PI))));uv.push(x/K,l/K2);if(i<NX&&j<NV){const a=j*(NX+1)+i;ix.push(a,a+1,a+NX+1,a+1,a+NX+2,a+NX+1)}}}
 const ge=new T.BufferGeometry;ge.setAttribute('position',new T.Float32BufferAttribute(p,3));ge.setAttribute('uv',new T.Float32BufferAttribute(uv,2));ge.setIndex(ix);const m=new T.Mesh(ge,mRed);m.renderOrder=3;m.frustumCulled=false;g.add(m);REDES.push({ge,b:Float32Array.from(p),s,f:0});
 for(const e of[-1,1]){const sp=new T.Shape([[0,0],[2.1,0],[2.14,.5],[2.12,1.2],[2.04,1.9],[1.95,2.36],[1.1,2.34],[.5,2.4],[0,2.46]].map(k=>new T.Vector2(...k))),G=new T.ShapeGeometry(sp),u=G.attributes.uv,q3=G.attributes.position;for(let i=0;i<u.count;i++){u.setXY(i,q3.getX(i)/K,q3.getY(i)/K2);q3.setXYZ(i,e*3.66,q3.getY(i),s*q3.getX(i))}const l=new T.Mesh(G,mRed);l.renderOrder=3;g.add(l)}}
/* el balón empuja la red */
function empuja(r,x=0,y=0,f=0){if(!f&&!r.f)return;r.f=f;const a=r.ge.attributes.position,b=r.b;for(let i=0;i<a.count;i++){const X=b[i*3],Y=b[i*3+1],Z=b[i*3+2],d=(X-x)**2+(Y-y)**2;a.setZ(i,Z+(Math.abs(Z)>1.9&&Y>.1?r.s*f*Math.exp(-d*.9):0));a.setY(i,Y+(Math.abs(Z)<=1.9&&Math.abs(Z)>.1?f*.25*Math.exp(-((X-x)**2)*.4):0))}a.needsUpdate=true}
/* banderines de córner */
for(const a of[-34,34])for(const b of[-52.78,52.78]){const p=new T.Mesh(new T.CylinderGeometry(.02,.025,1.55,8),M.blanco);p.position.set(a,.84,b);S.add(p);const f=new T.Mesh(new T.PlaneGeometry(.42,.3),new T.MeshLambertMaterial({color:0xc0142e,side:T.DoubleSide}));f.position.set(a+.21,1.46,b);S.add(f)}
function pintaCampo(p,to){const x=tCam.image.getContext('2d'),w=1120,h=1638,k=14,[a,b]=TONO[to],u=8.12*k;x.setTransform(1,0,0,1,0,0);x.fillStyle=a;x.fillRect(0,0,w,h);x.fillStyle=b;x.save();x.translate(w/2,h/2);
 if(p===0)for(let i=-6;i<7;i+=2)x.fillRect(-w/2,(i-.5)*u,w,u);
 if(p===1)for(let i=-6;i<7;i++)for(let j=-5;j<6;j++)if((i+j)&1)x.fillRect((j-.5)*u*.98,(i-.5)*u,u*.98,u);
 if(p===2)for(let i=12;i>0;i--){x.fillStyle=i&1?b:a;x.beginPath();x.arc(0,0,i*u*.72,0,7);x.fill()}
 if(p===3){x.rotate(.7);for(let i=-12;i<13;i+=2)x.fillRect(-w*1.5,(i-.5)*u,w*3,u)}
 if(p===4){x.rotate(Math.PI/4);for(let i=-13;i<14;i++)for(let j=-13;j<14;j++)if((i+j)&1)x.fillRect((j-.5)*u*.8,(i-.5)*u*.8,u*.8,u*.8)}
 x.restore();const im=x.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){const n=(Math.random()-.5)*16;d[i]+=n;d[i+1]+=n;d[i+2]+=n}x.putImageData(im,0,0);
 x.save();x.translate(w/2,h/2);x.scale(k,k);x.strokeStyle=x.fillStyle='#f4f7ee';x.lineWidth=.13;const X=34,Y=52.78;x.strokeRect(-X,-Y,68,Y*2);x.beginPath();x.moveTo(-X,0);x.lineTo(X,0);x.stroke();x.beginPath();x.arc(0,0,9.15,0,7);x.stroke();x.beginPath();x.arc(0,0,.2,0,7);x.fill();
 for(const s of[-1,1]){x.strokeRect(-20.16,s>0?Y-16.5:-Y,40.32,16.5);x.strokeRect(-9.16,s>0?Y-5.5:-Y,18.32,5.5);x.beginPath();x.arc(0,s*(Y-11),.2,0,7);x.fill();const e=Math.acos(5.5/9.15);x.beginPath();x.arc(0,s*(Y-11),9.15,-s*q-e,-s*q+e);x.stroke()}x.restore();tCam.needsUpdate=true}
{const t=tCam;
 const base=new T.Mesh(new T.PlaneGeometry(100,140),M.turf);base.rotation.x=-q;base.position.y=.03;base.receiveShadow=true;S.add(base);
 const c=new T.Mesh(new T.PlaneGeometry(74,111.5),new T.MeshLambertMaterial({map:t}));const u=c.geometry.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,.5+(u.getX(i)-.5)*74/80,.5+(u.getY(i)-.5)*111.5/117);c.rotation.x=-q;c.position.y=.07;c.receiveShadow=true;S.add(c);toca(c,['f']);
 for(const s of[-1,1]){const g=new T.Group();g.position.set(0,.07,s*52.78);S.add(g);porteria(g,s);
  }
 /* vallas: una sola cinta alrededor del campo, abierta solo ante los banquillos y el túnel */
 {const X=36.5,Z0=55.8,r=4,ab=21.5,pt=[[-X,-ab]],esq=(cx,cz,a)=>{for(let i=0;i<=10;i++){const t=a+i/10*q;pt.push([cx+Math.cos(t)*r,cz+Math.sin(t)*r])}};
  esq(-X+r,-Z0+r,Math.PI);esq(X-r,-Z0+r,-q);esq(X-r,Z0-r,0);esq(-X+r,Z0-r,q);pt.push([-X,ab]);
  const nor=pt.map((_,i)=>{const a=pt[Math.max(0,i-1)],b=pt[Math.min(pt.length-1,i+1)],x=b[1]-a[1],z=a[0]-b[0],l=Math.hypot(x,z);return[x/l,z/l]}),lar=[0];for(let i=1;i<pt.length;i++)lar.push(lar[i-1]+Math.hypot(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]));
  const L=lar[pt.length-1],n=Math.round(L/7.6),cinta=(perf,mat,uv)=>{const v=[],u=[],ix=[],m=perf.length;pt.forEach(([x,z],i)=>perf.forEach(([o,y],j)=>{v.push(x+nor[i][0]*o,y,z+nor[i][1]*o);u.push(lar[i]/L*n,j);if(i&&j){const k=i*m+j;ix.push(k-m-1,k-1,k,k-m-1,k,k-m)}}));const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();const o=new T.Mesh(g,mat);S.add(o);return o};
  toca(cinta([[0,.095],[0,1.045]],mLed,true),['l']);const mV=M.negro.clone();mV.side=T.DoubleSide;const d=cinta([[.02,.03],[.02,1.075],[.2,1.075],[.2,.03]],mV);d.castShadow=true;
  for(const s of[-1,1])caja(.2,1.045,.06,M.negro,-X-.1,.553,s*ab)}
 for(const s of[-1,1]){caja(2,.25,12,M.rojoO,-37.6,2.5,s*13);caja(.15,2.2,12,M.cristal,-38.6,1.3,s*13);const l=[];for(let i=0;i<14;i++)l.push([-37.9,.1,s*13-5.6+i*.86,-q,1.25,0,0x222222]);inst(gAsiento,mAs,l,S,false)}
 caja(3,2.6,5,M.negro,-44,1.35,0);caja(4.5,.3,6,M.rojo,-43.4,2.8,0);for(const s of[-1,1]){caja(4.5,2.7,.3,M.rojo,-43.4,1.4,s*2.9);caja(3.4,.04,15,M.rojo,-36.7,.08,s*13)}caja(7,.04,5.6,M.rojo,-38.6,.08,0)}

/* ---------- torres de luz ---------- */
const mMas=mat(0xf3f1ec),luces=[],mHalo=new T.SpriteMaterial({map:lienzo(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(235,242,255,.5)');g.addColorStop(1,'rgba(200,215,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}),blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0,fog:false});
{for(const[x,z]of[[61,-82.5],[61,82.5],[-61,82.5],[-61,-82.5]]){const g=new T.Group();g.position.set(x,0,z);g.rotation.order='YXZ';g.rotation.y=Math.atan2(-x,-z);g.rotation.x=.095;S.add(g);TOR.push(g);
  const f=new T.Mesh(new T.CylinderGeometry(.78,1.45,47,18),mMas);f.position.y=23.5;f.castShadow=true;g.add(f);toca(f,['t']);caja(5,1.2,5,M.horm,x,5.6,z);
  /* celosía hexagonal de los focos, curvada en planta */
  const X=7.2,al=u=>Math.abs(u)<1.2?2.7:2.7-(Math.abs(u)-1.2)/(X-1.2)*1.75,fz=u=>2.5*Math.sqrt(Math.max(0,1-(u/(X+.15))**2)),br=[],fi=[],fo=[],n=12;
  for(const s of[-1,1])for(let i=0;i<n;i++){const u=-X+2*X*i/n,w=u+2*X/n,A=(k,y)=>[k,40.6+y,s*fz(k)];for(const y of[-1,1])br.push([A(u,y*al(u)),A(w,y*al(w))]);fi.push([A(u,0),A(w,0)],[A(u,-al(u)),A(u,al(u))],[A(u,i%2?al(u):-al(u)),A(w,i%2?-al(w):al(w))]);if(i===n-1)fi.push([A(w,-al(w)),A(w,al(w))]);if(s>0&&!(i%2))for(const y of[-1,1])fi.push([[u,40.6+y*al(u),-fz(u)],[u,40.6+y*al(u),fz(u)]])}
  barras(br,[.17,.17],M.metal,g);barras(fi,[.08,.08],M.metal,g,false);
  for(const y of[-1.75,-.6,.6,1.75])for(let i=0;i<13;i++){const u=(i-6)*1.05;if(Math.abs(u)<.9||Math.abs(y)>al(u)-.35)continue;fo.push([u,40.6+y,fz(u)+.15,0])}inst(new T.CylinderGeometry(.38,.3,.35,12).rotateX(q),M.foco,fo,g,false);
  const h=new T.Sprite(mHalo);h.scale.set(34,20,1);h.position.set(0,40.6,3.4);g.add(h);
  const s=new T.SpotLight(0xf2f6ff,0,0,.95,.6,0);s.position.set(x*.95,42,z*.95);s.target.position.set(-x*.12,0,-z*.12);S.add(s,s.target);luces.push(s)}}
/* marcadores */
function marcador(x,y,z,w,h,ry,en){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;en.add(g);caja(w+.5,h+.5,.8,M.negro,0,0,-.5,g);const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tMar}));p.position.z=.02;g.add(p);toca(p,['l']);for(let i=0;i<4;i++){const x=w*(i/3-.5);caja(.22,h+4.2,.22,M.grana,x,-1.7,-1.1,g);caja(.22,h+4.2,.22,M.grana,x,-1.7,-2.9,g);caja(.18,.18,1.8,M.grana,x,h/2,-2,g)}for(const y of[-h/2,0,h/2])caja(w+.4,.18,.2,M.grana,0,y,-2.9,g);for(const y of[-h/2,.1])caja(w,.1,1.7,M.metal,0,y,-2,g)}
/* ---------- Puerta de la Afición ---------- */
const zP=EZ+51,KP=.74,yS=4.7;for(const g of gA){g.scale.setScalar(KP);g.userData.y=yS;g.position.set(-2,yS,zP*(1-KP))}
const gN=new T.Group;gN.scale.setScalar(KP);gN.rotation.y=Math.PI;gN.position.set(-3.8,0,-zP*(1-KP));S.add(gN);
function panel(txt,w,h,x,en,m='#c00d1e'){const t=lienzo(256,Math.round(256*h/w),(c,W,H)=>{c.fillStyle=m;c.fillRect(0,0,W,H);c.fillStyle='#fff';c.font=`700 ${txt.length<2?150:44}px "Barlow Condensed",Arial Narrow,sans-serif`;c.textBaseline='top';txt.split('|').forEach((l,i)=>c.fillText(l,24,24+i*50,W-40))});
 const b=caja(w,h,.7,M.rojo,x,h/2+.1,zP,en),p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:t}));p.position.set(x,h/2+.1,zP+.37);en.add(p)}
function reja(x,w,en,m=M.negro){for(let i=0;i<=8;i++)caja(.08,3.2,.08,m,x-w/2+w*i/8,1.6,zP,en);caja(w,.3,.2,m,x,3.2,zP,en);caja(w,.12,.12,m,x,.2,zP,en);for(const s of[-1,1]){const b=caja(w*.62,.14,.14,m,x+s*w*.25,3.95,zP,en);b.rotation.z=-s*.72}}
{const nums=['6','6','6','7','7'];for(const[en,arco]of[[gA[0],false],[gA[1],true]]){
  panel('PUERTA DE|LA AFICIÓN',5.4,4,-15.4,en);panel('7|ACCESO GRADA|ANIMACIÓN',5.4,4,15.4,en);
  for(let i=0;i<6;i++){const x=-11.1+i*4.44;if(arco&&i>0&&i<5)continue;reja(x,2.6,en)}
  nums.forEach((n,i)=>{const x=-8.88+i*4.44;if(!arco||i===-1)panel(n,1.7,4,x,en)});
  if(arco){/* arco de tres curvas */
   const forma=(k,hueco)=>{const s=new T.Shape();s.moveTo(-9+k,0);s.lineTo(-9+k,5-k);s.lineTo(-5.6,5-k);s.quadraticCurveTo(-4,5.2-k,-3.9,6.6);s.absarc(0,6.6,3.9-k,Math.PI,0,true);s.quadraticCurveTo(4,5.2-k,5.6,5-k);s.lineTo(9-k,5-k);s.lineTo(9-k,0);s.lineTo(-9+k,0);
    for(const[x,r,y]of hueco){const h=new T.Path();h.moveTo(x-r,0);h.lineTo(x-r,y);h.absarc(x,y,r,Math.PI,0,true);h.lineTo(x+r,0);h.lineTo(x-r,0);s.holes.push(h)}return s};
   const ex=(s,d,m,z)=>{const g=new T.Mesh(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:28}),m);g.position.set(0,.05,zP+z);g.castShadow=true;en.add(g)};
   const hu=[[0,2.7,6.4],[-5.9,1.35,2.4],[5.9,1.35,2.4]];ex(forma(0,hu.map(h=>[h[0],h[1],h[2]])),1.2,M.rojo,-.6);
   ex(forma(.25,hu.map(h=>[h[0],h[1]+.28,h[2]])),1.36,M.blanco,-.68);
   const t=lienzo(1024,1024,(c,w)=>{c.clearRect(0,0,w,w);c.fillStyle='#b3142c';c.font='700 92px "Barlow Condensed",Arial Narrow,sans-serif';c.textAlign='center';c.textBaseline='middle';const s='ESTADIO DE LOS CÁRMENES';[...s].forEach((l,i)=>{const a=(i/(s.length-1)-.5)*2.5;c.save();c.translate(512+Math.sin(a)*425,512-Math.cos(a)*425);c.rotate(a);c.fillText(l,0,0);c.restore()})});
   const p=new T.Mesh(new T.PlaneGeometry(7.75,7.75),new T.MeshLambertMaterial({map:t,transparent:true}));p.position.set(0,6.55,zP+.71);en.add(p);
   for(const x of[-10,10])caja(2,4,.7,M.rojo,x,2.1,zP,en)}}
 /* puertas 2 y 3, en el Fondo Norte: hojas rojas y paños granates */
 panel('FONDO|NORTE',5.4,4,-15.4,gN,'#7a1a2c');for(let i=0;i<6;i++)reja(-11.1+i*4.44,2.6,gN,M.grana);['2','2','2','3','3'].forEach((n,i)=>panel(n,1.7,4,-8.88+i*4.44,gN,'#7a1a2c'));caja(3.6,3.6,.6,M.caj,14.6,1.8,zP,gN);
 {const b=[],x0=-20.4,x1=-27,z=-zP;for(let i=0;i<=4;i++){const x=x0+(x1-x0)*i/4;b.push([[x,0,z],[x,2.7,z]]);if(i)b.push([[x-(x1-x0)/4,.1,z],[x,2.6,z]],[[x-(x1-x0)/4,2.6,z],[x,.1,z]])}b.push([[x0,2.7,z],[x1,2.7,z]],[[x0,.1,z],[x1,.1,z]]);barras(b,[.12,.12],M.grana)}
 /* cerramiento: muros claros con remate y rombos en las esquinas; valla en el sur */
 const romb=[],tz=mat(0xa86a55);for(const[a,b]of[[3*q+.032,4*q-.72],[.5,q-.21],[2*q+.98,3*q-.084]]){muro(a,b,51,2.5,M.caj,tz);const n=Math.round((b-a)*radio((a+b)/2,51)/7);for(let i=0;i<n;i++){const t=a+(b-a)*(i+.5)/n,p=P(t,51.42);romb.push([p[0],AL(...p)+1.35,p[1],q-t])}}
 inst(new T.BoxGeometry(.85,.85,.1).rotateZ(Math.PI/4),mat(0x74331f),romb,S,false);
 const mVal=new T.MeshLambertMaterial({color:0x9aa39a,transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false});
 const valla=pts=>{const b=[],v=[],ix=[];pts.forEach(([x,z],i)=>{const y=AL(x,z);b.push([[x,y,z],[x,y+2.1,z]]);v.push(x,y+.1,z,x,y+2,z);if(i){const[a,c]=pts[i-1];b.push([[a,AL(a,c)+2,c],[x,y+2,z]]);const k=i*2;ix.push(k-2,k-1,k,k,k-1,k+1)}});barras(b,[.07,.07],M.metal,S,false);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();S.add(new T.Mesh(g,mVal))};
 const arco2=(a,b,d,n)=>Array.from({length:n+1},(_,i)=>{const p=P(a+(b-a)*i/n,d);return[p[0],p[1]]});
 valla(arco2(q-.21,q-.036,51,8));valla(arco2(q+.05,2.1,51,16));valla(arco2(-.3,.42,46,20));valla(Array.from({length:20},(_,i)=>[-97,-17+i*3.4]));
 /* taquillas al suroeste y tienda al noroeste: frentes rojos curvos */
 for(const[a,b,m]of[[2.13,2.62,M.rojo],[3.66,4.02,M.grana]]){muro(a,b,50,3.5,m,M.blanco);muro(a+.03,b-.03,50.9,1.1,M.blanco);const v=[];for(let i=0;i<5;i++){const t=a+(b-a)*(i+.5)/5,p=P(t,50.42);v.push([p[0],AL(...p)+1.9,p[1],q-t])}inst(new T.BoxGeometry(2.6,1.3,.12),M.osc,v,S,false)}
 /* murales rojos de la entrada al aparcamiento */
 for(const[z,w]of[[-38,9],[-25,8]]){caja(.5,3.1,w,M.rojo,-97,1.5+AL(-97,z),z);caja(.7,.2,w+.2,M.horm,-97,3.15+AL(-97,z),z)}
 /* escalinata noreste y sus puertas */
 for(let i=0;i<14;i++){const z=-112+i;caja(33,.5,1.05,M.horm,89,AL(89,z+.5)-.1,z+.5)}for(const x of[71.8,106.2])barras([[[x,.9,-113],[x,5.6,-97.5]]],[.5,1.3],M.ladrillo);
 for(let i=0;i<=6;i++)caja(1.6,2.7,.8,M.caj,73+i*5.4,6,-95.5);for(let i=0;i<6;i++){const x=75.7+i*5.4,b=[];for(let k=0;k<=5;k++)b.push([[x-1.8+k*.72,4.7,-95.5],[x-1.8+k*.72,7,-95.5]]);b.push([[x-1.8,7,-95.5],[x+1.8,7,-95.5]],[[x-1.8,4.8,-95.5],[x+1.8,4.8,-95.5]]);barras(b,[.08,.08],M.grana)}
 /* marquesina ondulada y quiosco del acceso sureste */
 {const v=[],ix=[];for(let i=0;i<=16;i++){const x=85+i*1.15,y=9.1+Math.sin(i/16*4.6)*.55;for(const z of[67,80])v.push(x,y,z);if(i)ix.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,M.blanco);m.castShadow=true;S.add(m);
  for(const x of[87,94.5,102])for(const z of[68.5,78.5])caja(.35,4.6,.35,M.hormO,x,6.9,z);for(let i=0;i<=4;i++)caja(1.3,2.5,.7,M.caj,86+i*4,5.9,73.5);const b=[];for(let i=0;i<4;i++)for(let k=0;k<=5;k++)b.push([[86.9+i*4+k*.45,4.7,73.5],[86.9+i*4+k*.45,6.9,73.5]]);barras(b,[.08,.08],M.grana);caja(5,3.1,4,M.rojo,80,6.2,76);caja(2.4,1.1,.1,M.osc,79.6,6.4,78.05)}
 /* farolas de cuatro focos */
 {const p=[],c=[];for(const[x,z]of[[-24,130],[20,127],[-99,-14],[-99,34],[-46,-117],[30,-116],[84,-62],[84,-20],[84,24]]){const y=AL(x,z);p.push([x,y+5.5,z,0]);for(const a of[-.8,.8])for(const b of[-.35,.35])c.push([x+a,y+11,z+b,0])}inst(new T.CylinderGeometry(.08,.13,11,7),M.metal,p);inst(new T.BoxGeometry(.6,.22,.45),M.foco,c,S,false)}}

/* ---------- barrio: coordenadas tomadas del plano de OpenStreetMap ---------- */
const L=L0;
{const m=mat(0xada48c);malla(-4200,4200,-4200,4200,105,m,-.6,(x,z)=>Math.abs(x)<440&&Math.abs(z)<440);malla(-546,546,-546,546,10.5,m,-.25,(x,z)=>Math.abs(x)<150&&Math.abs(z)<165);malla(-165,165,-180,180,3,m,-.1,dentro)}
const vias=[];
function via(pts,w,m,y,ext=700){let p=pts.map(a=>L(...a));const un=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/l,(b[1]-a[1])/l]};
 if(ext){const u=un(p[1],p[0]),n=p.length,v=un(p[n-2],p[n-1]);p=[[p[0][0]+u[0]*ext,p[0][1]+u[1]*ext],...p,[p[n-1][0]+v[0]*ext,p[n-1][1]+v[1]*ext]]}
 const f=[];p.forEach((a,i)=>{if(i){const b=p[i-1],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/5);for(let k=1;k<n;k++)f.push([b[0]+(a[0]-b[0])*k/n,b[1]+(a[1]-b[1])*k/n])}f.push(a)});
 const v=[],ix=[],yy=(a,b)=>AL(a,b)+y+.1;f.forEach((a,i)=>{const u=un(f[Math.max(0,i-1)],f[Math.min(f.length-1,i+1)]);const x0=a[0]-u[1]*w/2,z0=a[1]+u[0]*w/2,x1=a[0]+u[1]*w/2,z1=a[1]-u[0]*w/2;v.push(x0,yy(x0,z0),z0,x1,yy(x1,z1),z1);if(i)ix.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();const me=new T.Mesh(g,m);me.receiveShadow=true;S.add(me);if(w>5)vias.push([p,w]);return p}
const nor=[[340,278],[430,290],[560,280],[700,245],[860,178]],oes=[[340,285],[318,390],[300,470],[285,640],[272,800],[255,940]],s1=[[370,990],[540,880],[760,740],[1040,580]],s2=[[470,1012],[640,905],[860,765],[1040,652]],car=[[800,60],[870,170],[940,290],[1010,380]];
via(nor,16,M.asf,.02);via(oes,12,M.asf,.03);via(s1,10,M.asf,.04);via(s2,10,M.asf,.04);via(car,20,M.asf,.05);
via([[425,1000],[590,892],[810,752],[1040,616]],7.5,M.cesped,.06);for(const o of[-9,-5,5,9])via([[425+o*.5,1000+o],[590+o*.5,892+o],[810+o*.5,752+o],[1040+o*.5,616+o]],.35,M.metal,.09);
/* aparcamiento de Tribuna y plaza sur */
{malla(-97,-64,-50,52,3,mat(0xb9b0a0),.02);
 malla(-85,60,106,178,4,mat(0xc3b9a6),.03);
 const co=[];for(let i=0;i<34;i++){const f=i%2,x=f?-106.5+rnd():-91+rnd(),z=-39+((i/2)|0)*4.8;if(!f&&Math.abs(z)<9)continue;co.push([x,.68+AL(x,z),z,rnd()<.5?0:Math.PI,1,0,[0xdedede,0x2b2b30,0x8b1a26,0x5b6d80,0xa9a9a9][(rnd()*5)|0]])}
 const m1=new T.MeshLambertMaterial(),perf=(pts,w,b=0)=>{const g=new T.ExtrudeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p))),{depth:w,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1});g.translate(0,0,-w/2);return g};
 /* coche: carrocería, lunas y ruedas; el origen queda a 0,65 m del suelo */
 const gc=perf([[-2.05,-.35],[2.05,-.35],[2.08,.02],[1.95,.2],[1.05,.3],[-1.75,.36],[-2.08,.22]],1.55,.08),gl=perf([[1,.3],[.35,.78],[-1.15,.8],[-1.75,.34]],1.36),gt=perf([[.3,.79],[-1.1,.81],[-1.05,.86],[.2,.85]],1.4);
 const gr2=(()=>{const p=[],n=[];for(const x of[-1.3,1.3])for(const z of[-.72,.72]){const k=new T.CylinderGeometry(.32,.32,.24,10).rotateX(q).translate(x,-.33,z).toNonIndexed();p.push(...k.attributes.position.array);n.push(...k.attributes.normal.array)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g})();
 const mLu=mat(0x2a343c),coches=l=>{inst(gc,m1,l);inst(gt,m1,l,S,false);const o=l.map(c=>[c[0],c[1],c[2],c[3]]);inst(gl,mLu,o,S,false);inst(gr2,M.negro,o,S,false)};coches(co);
 const tr=[];for(const[p,w]of vias.slice(0,4))for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);for(let s=0;s<l;s+=17+rnd()*22){const f=s/l,u=[(p[i][0]-p[i-1][0])/l,(p[i][1]-p[i-1][1])/l],k=(rnd()<.5?-1:1)*w*.27,x=p[i-1][0]+u[0]*s-u[1]*k,z=p[i-1][1]+u[1]*s+u[0]*k;if(Math.hypot(x,z)<650)tr.push([x,.75+AL(x,z),z,Math.atan2(-u[1],u[0]),1,0,[0xdedede,0x2b2b30,0x8b1a26,0x5b6d80][(rnd()*4)|0]])}}{/* batería de aparcamiento de Salvador Allende */const p=vias[0][0];for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]),u=[(p[i][0]-p[i-1][0])/l,(p[i][1]-p[i-1][1])/l];for(let s=0;s<l;s+=2.8){const x=p[i-1][0]+u[0]*s-u[1]*5.4,z=p[i-1][1]+u[1]*s+u[0]*5.4;if(x>-78&&x<62&&rnd()<.86)tr.push([x,.75+AL(x,z),z,Math.atan2(-u[0],-u[1])+.25,1,0,[0xdedede,0x2b2b30,0x8b1a26,0x5b6d80,0xa9a9a9,0xf2f2f0][(rnd()*6)|0]])}}}
 coches(tr)}
/* Palacio Municipal de Deportes y oficina */
{const n0=S.children.length;const[x,z]=L(838,428);caja(90,15,106,M.pal,x,7.5,z);const te=(w,h,y,k,m)=>{const g=new T.CylinderGeometry(k,1,h,4,1);g.rotateY(Math.PI/4);const me=new T.Mesh(g,m);me.scale.set(w[0]*.7072,1,w[1]*.7072);me.position.set(x,y,z);me.castShadow=me.receiveShadow=true;S.add(me)};
 te([90,106],4.5,17.2,.62,M.tejaPal);te([56,66],1.5,20.2,.96,M.pal);te([54,64],6,23.6,.3,M.tejaPal);
 const v=[];for(const s of[-1,1])for(let i=0;i<18;i++)v.push([x+s*45.05,11,z-50+i*5.9,q]);inst(new T.BoxGeometry(2,1.6,.15),M.osc,v,S,false);caja(14,6,68,M.pal,100.8,3,-35.6);{const l=[];for(let i=0;i<22;i++)l.push([100.8,6.15,-35.6-31+i*2.95,0]);inst(new T.BoxGeometry(9.5,.12,2.2),mat(0x2a3a55),l,S,false)}const o=L(764,590);caja(13,5.5,66,M.ladrillo,o[0],2.7,o[1]);for(let i=n0;i<S.children.length;i++)S.children[i].position.y+=4.7}
/* edificios */
const mFa=[['#bd9680','#a98470'],['#d9c3a0','#c9b18c'],['#b98a76','#d8cab8']].map(([a,b])=>{const pinta=noche=>lienzo(256,256,(x)=>{x.fillStyle=noche?'#000':a;x.fillRect(0,0,256,256);if(!noche){x.fillStyle=b;for(let i=0;i<4;i++)x.fillRect(0,i*64+54,256,10)}
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const l=((i*7+j*5+a.charCodeAt(2))%5)<2;x.fillStyle=noche?(l?'#ffce85':'#000'):'#4a4d52';x.fillRect(j*64+14,i*64+12,30,34);if(!noche){x.fillStyle='#efe9de';x.fillRect(j*64+27,i*64+12,3,34)}}});
 const m=new T.MeshLambertMaterial({map:pinta(0),emissiveMap:pinta(1),emissive:0xffffff,emissiveIntensity:0});for(const t of[m.map,m.emissiveMap])t.wrapS=t.wrapT=T.RepeatWrapping;return m});
const mTe=mat(0xa87862),mTe2=mat(0xbcb2a2),geos=[[],[],[],[],[]];
function edif(x,z,w,d,pl,ry=0,tj=false){const y0=AL(x,z),h=pl*3.1+y0,b0=y0-4,k=(rnd()*3)|0,c=Math.cos(ry),s=Math.sin(ry),e=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([a,b])=>[x+a*c+b*s,z-a*s+b*c]);
 for(let i=0;i<4;i++){const a=e[i],b=e[(i+1)%4],l=i%2?d:w;geos[k].push([[b[0],b0,b[1]],[a[0],b0,a[1]],[a[0],h,a[1]],[b[0],h,b[1]],Math.max(1,Math.round(l/13)),pl/4+.3])}
 geos[tj?3:4].push([[e[3][0],h,e[3][1]],[e[2][0],h,e[2][1]],[e[1][0],h,e[1][1]],[e[0][0],h,e[0][1]],1,1])}
const pxE=(a,b,w,h,pl,tj)=>{const[x,z]=L(a+w/2,b+h/2);edif(x,z,w/2.1,h/2.1,pl,5*D,tj)};
/* bloques junto al estadio, según el plano */
pxE(362,190,120,48,8);pxE(362,95,44,90,8);pxE(500,200,80,46,9);pxE(590,192,120,46,8);pxE(725,150,85,46,9);pxE(700,86,46,60,8);pxE(500,30,170,36,8);
for(const[y,h]of[[528,30],[598,34],[676,34],[755,36],[822,40],[900,40],[960,30]]){pxE(168,y,92,h,6,true);pxE(20,y,60,h,5,true)}
pxE(80,600,56,70,5,true);
/* tramas alrededor */
const lejos=(x,z,m)=>vias.every(([p,w])=>{for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=(b[0]-a[0])**2+(b[1]-a[1])**2,t=Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/l));if(Math.hypot(x-a[0]-t*(b[0]-a[0]),z-a[1]-t*(b[1]-a[1]))<w/2+m)return false}return true});
{const c=L(700,860);const ang=Math.atan2(L(1040,580)[1]-L(540,880)[1],L(1040,580)[0]-L(540,880)[0]);
 for(let i=-34;i<=34;i++)for(let j=-38;j<=38;j++){const u=i*46,v=j*40,ca=Math.cos(ang),sa=Math.sin(ang),x=c[0]+u*ca-v*sa,z=c[1]+u*sa+v*ca,r=Math.hypot(x,z);if(r>1500||r<150)continue;
  const sur=v>22;if(sur){if(lejos(x,z,17))edif(x,z,34+rnd()*6,18+rnd()*6,2+(rnd()*2|0),-ang,true);continue}
  if(x>75&&x<235&&z>-125&&z<70)continue;if(x<-40&&x>-300&&Math.abs(z)<220)continue;if(z>-260&&z<0&&x>-110&&x<170)continue;if(z>=0&&x>-130&&x<150&&v>-260&&r<260)continue;
  if(lejos(x,z,24)&&rnd()<.82)edif(x,z,30+rnd()*10,14+rnd()*10,4+(rnd()*5|0),-ang+(rnd()<.3?q:0),rnd()<.6)}}
[...mFa,mTe,mTe2].forEach((m,i)=>{const p=[],uv=[],ix=[];for(const f of geos[i]){const b=p.length/3;for(let k=0;k<4;k++)p.push(...f[k]);uv.push(0,0,f[4],0,f[4],f[5],0,f[5]);ix.push(b,b+1,b+2,b,b+2,b+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();m.side=T.DoubleSide;const me=new T.Mesh(g,m);me.castShadow=me.receiveShadow=true;S.add(me)});
/* arbolado */
{const a=[],pon=(x,z,e=1,y=AL(x,z))=>a.push([x,y,z,rnd()*6,(.8+rnd()*.5)*e]);
 for(let i=0;i<11;i++){const x=-34+i*6.6+rnd()*2;pon(x,EZ+34.6+rnd()*1.6-x*x*.0022,.92,5.1)}
 for(const[x,y]of[[430,178],[462,170],[492,160],[522,156],[552,154],[588,150],[622,148],[660,136],[694,138],[722,136],[370,104],[400,98],[432,92],[620,96],[652,90],[686,86],[720,82],[742,76]]){const p=Lo(x,y);pon(p[0],p[1],.9,p[1]>-97?5.1:1.2)}
 for(let i=0;i<70;i++){const th=i/70*2*Math.PI;if(Math.abs(th-Math.PI)<1.1||Math.abs(th-q)<.055||Math.abs(th-3*q)<.1||th<.45||th>5.6)continue;const p=P(th,48+rnd()*1.2);pon(p[0],p[1],.75)}
 for(const[p,w]of vias.slice(0,5))for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);for(let s=0;s<l;s+=13){const u=[(p[i][0]-p[i-1][0])/l,(p[i][1]-p[i-1][1])/l];for(const k of[-1,1]){const x=p[i-1][0]+u[0]*s-u[1]*k*(w/2+3),z=p[i-1][1]+u[1]*s+u[0]*k*(w/2+3);if(Math.hypot(x,z)<620&&rnd()<.75&&lejos(x,z,1.5))pon(x,z)}}}
 for(let i=0;i<130;i++){const p=L(945+rnd()*70,430+rnd()*130);if(lejos(p[0],p[1],4))pon(p[0],p[1],1.3)}for(let i=0;i<40;i++){const p=L(730+rnd()*110,240+rnd()*55);if(lejos(p[0],p[1],4))pon(p[0],p[1],1.1)}
 const pp=[],nn=[],cc=[];for(const[x,y,z,e]of(movil?[[0,5,0,2.3],[1.2,4.2,.7,1.6]]:[[0,5.6,0,1.9],[1.35,4.6,.5,1.6],[-1.2,4.5,.8,1.55],[.1,4.3,-1.35,1.6]])){const h=new T.IcosahedronGeometry(e,1),v=h.attributes.position;for(let i=0;i<v.count;i++){const X=v.getX(i),Y=v.getY(i),W=v.getZ(i),k=1+Math.sin(X*4.1+W*3.3+y)*.08+Math.sin(Y*7+X*5)*.07;pp.push(X*k+x,Y*k+y,W*k+z);const l=Math.hypot(X*.8+x*.5,Y+.4*(y-4.4),W*.8+z*.5)||1;nn.push((X*.8+x*.5)/l,(Y+.4*(y-4.4))/l,(W*.8+z*.5)/l);const s=.62+.42*Math.min(1,Math.max(0,(Y*k+y-2.8)/4.2))+Math.sin(X*9+Y*11+W*7)*.07;cc.push(s,s,s)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pp,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('color',new T.Float32BufferAttribute(cc,3));
 /* adelfas y arbustos junto al cerramiento */const ad=[];for(let i=0;i<210;i++){const th=i/210*2*Math.PI;if(Math.abs(th-Math.PI)<.45||Math.abs(th-q)<.05||Math.abs(th-3*q)<.05)continue;const p=P(th,(AL(...P(th,52))>4?45.6:39.5)+rnd()*(AL(...P(th,52))>4?2:3));ad.push([p[0],(AL(...P(th,52))>4?3.4:1.2)-.6,p[1],rnd()*6,.62+rnd()*.25,0,[0x66754c,0x59693f,0x727a50][(rnd()*3)|0]])}inst(g,new T.MeshLambertMaterial({color:0xffffff,vertexColors:true}),ad);
 const im=inst(g,new T.MeshLambertMaterial({color:0xffffff,vertexColors:true}),a.map(t=>[...t,0,[0x5c6b48,0x52633f,0x75784d,0x4a5a40][(rnd()*4)|0]]));inst(new T.CylinderGeometry(.14,.2,3.4,5),M.tronco,a.map(t=>[t[0],t[1]+1.6*t[4],t[2],0,t[4]]),S,false);
 for(const[x,z,w,d]of[[...L(800,262),62,24],[...L(985,470),30,70],[...L(850,585),66,24]])malla(x-w/2,x+w/2,z-d/2,z+d/2,4,M.cesped,.02);
 /* cedros junto al Palacio y cipreses */
 {const c=[],pp=[];for(const[y,r,h]of[[2.6,2.9,4],[4.9,2.3,3.8],[7.1,1.6,3.4],[9.2,.95,3]]){const k=new T.ConeGeometry(r,h,9).toNonIndexed(),v=k.attributes.position;for(let i=0;i<v.count;i++){const n=1+Math.sin(v.getX(i)*5+v.getZ(i)*7+y)*.12;pp.push(v.getX(i)*n,v.getY(i)+y,v.getZ(i)*n)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pp,3));g.computeVertexNormals();
  for(let i=0;i<34;i++){const x=109+rnd()*82,z=-119+rnd()*26-(x-109)*.12;if(lejos(x,z,3))c.push([x,AL(x,z)-.3,z,rnd()*6,.75+rnd()*.6,0,[0x3f5a40,0x4a6446,0x35503a][(rnd()*3)|0]])}for(let i=0;i<8;i++){const x=62+rnd()*7,z=-118+rnd()*8;c.push([x,AL(x,z)-.3,z,0,.7+rnd()*.4,0,0x3f5a40])}for(const[x,z]of[[-72,-112],[-68,-114],[-88,-98]])c.push([x,AL(x,z)-.3,z,0,[.42,1.05,.42],0,0x33502f]);inst(g,mat(0xffffff),c)}}
/* Sierra Nevada al sureste y lomas alrededor */
const mSierra=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,fog:false}),mSie2=new T.MeshLambertMaterial({vertexColors:true,fog:false});
/* cumbres reales vistas desde el estadio: [km al este, km al sur, altitud]. Mulhacén, Veleta, Alcazaba, Machos, Vacares, Picón de Jérez y Caballo, por coordenadas; lomas intermedias, aproximadas */
{const CR=[[[6.5,25,1100],[9.5,21,1900],[12,18.2,2600],[14.3,15.9,3011],[15.6,14.7,2920],[16.9,13.7,3152],[17.8,12.7,3060],[18.7,12,3237],[19.5,11.4,3150],[20.4,10.8,3396],[20.9,11,3230],[21.3,11,3327],[22.6,11.6,3080],[24,11.8,3120],[25.3,11.1,3479],[26,10.7,3200],[26.7,10.2,3371],[28.4,9.8,3090],[30.7,9.2,3143],[32.6,7.8,2980],[34.4,5.8,3090],[36.4,2.5,2650],[38,-2,2050],[39,-7,1500]],
  [[20.4,10.8,3396],[18.9,9.7,2900],[17.3,8.9,2560],[15.2,7.6,2300],[12.8,6.4,1950],[10,4.9,1500],[7,3.6,1050]],[[16.9,13.7,3152],[14.6,11.4,2600],[12.4,9.3,2150],[10.6,7.7,1950],[9.75,7.1,2079],[8.9,6.8,1700],[7.6,6.3,1790],[5.9,5.6,1200]],[[14.3,15.9,3011],[11.9,14,2450],[9.6,12,1950],[7.2,10.2,1350]],[[26.7,10.2,3371],[25,7.6,2750],[22.4,5.6,2250],[18.6,3.4,1700],[14,1.6,1300],[9,.4,1000]],[[30.7,9.2,3143],[29,5.6,2350],[25.4,2,1700],[21,-1,1300]]];
 const H2=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)},NO=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return(H2(i,j)*(1-u)+H2(i+1,j)*u)*(1-v)+(H2(i,j+1)*(1-u)+H2(i+1,j+1)*u)*v},cres=(x,y)=>{let f=0,w=.55,k=1;for(let i=0;i<5;i++){f+=w*(1-Math.abs(NO(x*k,y*k)*2-1));k*=2.07;w*=.5}return f};
 const alt=(e,s2)=>{let m=0;for(const l of CR)for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((e-a[0])*dx+(s2-a[1])*dy)/(dx*dx+dy*dy))),d=Math.hypot(e-a[0]-dx*t,s2-a[1]-dy*t),h=a[2]+(b[2]-a[2])*t-700,y=h*(.62*Math.exp(-d/1.15)+.38*Math.exp(-d*d/14));if(y>m)m=y}
  const n=cres(e*.5+3,s2*.5)-.55,n2=cres(e*1.7,s2*1.7+9)-.55;return 700+Math.max(0,m+(n*430+n2*105)*Math.min(1,m/900))};
 const A0=-.62,A1=1.75,na=movil?380:560,nr=movil?64:92,p=[],c=[],ix=[],ex=1.3,E=new Float32Array((na+1)*(nr+1));const nie=new T.Color(0xf7f9fd),som=new T.Color(0xd5e0ef),roc=new T.Color(0x6f6a69),pin=new T.Color(0x5b6350),mon=new T.Color(0x8a8463),bru=new T.Color(0xb9cbdd);
 for(let i=0;i<=na;i++){const a=A0+(A1-A0)*i/na,X=Math.cos(a),Zz=Math.sin(a),e1=X*.989+Zz*.147,s1=-X*.147+Zz*.989,bo=T.MathUtils.smoothstep(i/na,0,.07)*(1-T.MathUtils.smoothstep(i/na,.93,1));
  for(let j=0;j<=nr;j++){const k=j/nr,d=5+30*Math.pow(k,1.25),R0=3330+3700*k,m=alt(e1*d,s1*d)*bo+700*(1-bo);E[i*(nr+1)+j]=m;p.push(X*R0,j?(m-690)/1000*ex*R0/d:-8,Zz*R0);if(i&&j){const v=i*(nr+1)+j;ix.push(v,v-nr-2,v-1,v,v-nr-1,v-nr-2)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const no=g.attributes.normal;
 for(let i=0;i<=na;i++)for(let j=0;j<=nr;j++){const k0=j/nr,v=i*(nr+1)+j,m=E[v],ny=Math.abs(no.getY(v)),x=p[v*3],z=p[v*3+2],r1=NO(x*.021,z*.021),r2=NO(x*.006+7,z*.006),n=(r1-.5)*300+(r2-.5)*420;
  col.copy(mon).lerp(pin,T.MathUtils.smoothstep(m+n,900,1300)).lerp(roc,T.MathUtils.smoothstep(m+n,1500,1950));const s=T.MathUtils.smoothstep(m+n*.8,1650,2250)*(.62+.38*T.MathUtils.smoothstep(ny+r1*.45,.38,.72));col.lerp(nie,s);if(s>.5)col.lerp(som,.5*(1-r1));col.lerp(bru,.16+.24*j/nr*(1-s*.45));if(k0<.16)col.lerp(bru,.5*(1-k0/.16)**1.5);c.push(col.r,col.g,col.b)}
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));const o=new T.Mesh(g,mSie2);o.frustumCulled=false;S.add(o)}
{const n=300,f=16,p=[],c=[],ix=[],ru=(a,k)=>Math.sin(a*k)*.5+Math.sin(a*k*2.3+1.7)*.3+Math.sin(a*k*5.1+.6)*.16+Math.sin(a*k*11+2)*.09,nieve=new T.Color(0xf3f6fa),roca=new T.Color(0x76808c),verde=new T.Color(0x7d8768);
 for(let i=0;i<=n;i++){const t=i/n*2*Math.PI-Math.PI+.48;/* este verdadero = +x aprox; sureste = +x +z */let dl=Math.atan2(Math.sin(t-.48),Math.cos(t-.48));const pico=0,bo=1-T.MathUtils.smoothstep(Math.abs(dl),2.4,3.1),H=(110+60*ru(t,5)*bo)*(1-.8*Math.exp(-((dl/.8)**4)));
  for(let j=0;j<=f;j++){const k=j/f,r=3300+k*1500,y=H*Math.pow(k,1.05)*(1+ru(t*1.7+k*2.2,14)*.13*bo*(j&&j<f?1:.3));p.push(Math.cos(t)*r,j?y:-5,Math.sin(t)*r);const s=T.MathUtils.smoothstep(y+ru(t+k,23)*70,470,640);col.copy(verde).lerp(roca,T.MathUtils.smoothstep(y,90,300)).lerp(nieve,s);c.push(col.r,col.g,col.b);if(i&&j){const v=i*(f+1)+j;ix.push(v,v-1,v-f-2,v,v-f-2,v-f-1)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();S.add(new T.Mesh(g,mSierra))}
/* cielo */
const uc={a:{value:new T.Color},b:{value:new T.Color},n:{value:1},nc:{value:new T.Color(1,1,1)}};
{const m=new T.Mesh(new T.SphereGeometry(8000,32,16),new T.ShaderMaterial({uniforms:uc,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b,nc;uniform float n;varying vec3 p;float H(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}float N(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}void main(){vec3 d=normalize(p);float h=clamp(d.y,0.,1.);vec3 c=mix(b,a,pow(h,.55));vec2 v=d.xz/(d.y+.12)*vec2(1.1,2.3);float f=0.,w=.5;for(int i=0;i<5;i++){f+=w*N(v);v=v*2.1+3.7;w*=.5;}float k=smoothstep(.5,.85,f)*smoothstep(.02,.2,d.y)*.62*n;gl_FragColor=vec4(mix(c,nc,k),1.);\n#include <colorspace_fragment>\n}'}));m.renderOrder=-1;S.add(m)}
/* ---------- luz ---------- */
const sol=new T.DirectionalLight(0xffffff,3),hemi=new T.HemisphereLight(0xffffff,0x9a8f7c,1);S.add(sol,sol.target,hemi);sol.castShadow=true;sol.shadow.mapSize.set(movil?2048:4096,movil?2048:4096);Object.assign(sol.shadow.camera,{left:-150,right:150,top:150,bottom:-150,near:50,far:700});sol.shadow.bias=-.0006;sol.shadow.normalBias=.25;
const LUZ={dia:{s:0xfff3df,i:3.1,p:[-150,230,120],h:[0xdcebff,0xa8977d,1.5],c:[0x3f7fbd,0xcfe2ee],f:0xc9d9e4,e:0,sp:0,fo:0xdfe5e8,x:1,m:0xffffff},
 tarde:{s:0xffa566,i:2.7,p:[-300,95,70],h:[0xc3b5d6,0x8a6a58,1.05],c:[0x4a5f9c,0xf6b98c],f:0xdcae94,e:.35,sp:.35,fo:0xfff4d8,x:1.02,m:0xffcfb4},
 noche:{s:0x8aa0d8,i:.7,p:[-180,230,120],h:[0x7f8fc0,0x6a5648,1.05],c:[0x070b1c,0x2c2f4d],f:0x23263c,e:1,sp:1.5,fo:0xffffff,x:1.1,m:0x56608a}};
let luzK='dia';function luz(k){luzK=k;const l=LUZ[k];sol.color.set(l.s);sol.intensity=l.i;sol.position.set(...l.p);hemi.color.set(l.h[0]);hemi.groundColor.set(l.h[1]);hemi.intensity=l.h[2];uc.a.value.set(l.c[0]);uc.b.value.set(l.c[1]);S.fog.color.set(l.f);mFa.forEach(m=>m.emissiveIntensity=l.e*.8);M.cristal.emissiveIntensity=l.e*.8;luces.forEach(s=>s.intensity=l.sp);mHalo.opacity=l.e*.85;uc.n.value=k==='noche'?.12:k==='tarde'?.75:1;uc.nc.value.set(k==='tarde'?0xffc9a8:k==='noche'?0x3a4266:0xffffff);M.foco.color.set(l.fo).multiplyScalar(k==='noche'?2.2:1);mSierra.color.set(l.m);mSie2.color.set(l.m);R.toneMappingExposure=l.x;R.shadowMap.needsUpdate=true;
 document.querySelectorAll('[data-luz]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.luz===k))}

/* ---------- estados ---------- */
const N=n=>n.toLocaleString('es-ES',{useGrouping:'always'});
/* ================= PIEZAS: el estadio como configuración ================= */
const ZO=['E','SE','S','SW','W','NW','N','NE'],NZ={E:'Preferencia',SE:'Esquina sureste',S:'Fondo Sur',SW:'Esquina suroeste',W:'Tribuna',NW:'Esquina noroeste',N:'Fondo Norte',NE:'Esquina noreste'};
const esEsq=z=>z.length>1,copia=o=>JSON.parse(JSON.stringify(o));
const NP=['Liso','Franjas','Bandas','Cuadros','Ondas','Confeti','Degradado'],NF=['Hormigón','Triángulos','Lamas','Celosía','Franjas'],NC=['Franjas','Cuadros','Círculos','Diagonal','Rombos','Liso'],NT=['Natural','Vivo','Oscuro','Azul','Rojo','Morado'];
const TONO=[['#567a38','#648845'],['#3f8a2a','#56a636'],['#2c5426','#37652f'],['#28609f','#3473b6'],['#94212f','#ad3140'],['#55388a','#65459f']];
function base(amp){const c={s:{},t4:{},esq:{},cub:{},cubC:2,cubT:0,tx:{E:'GRANADA CF',S:'1931',W:'',N:''},txC:2,nom:'ESTADIO MUNICIPAL NUEVO LOS CÁRMENES',piel:amp?1:0,pA:0,pB:2,ani:0,mas:1,masC:2,cam:0,ces:0,ex:amp?1:0,luz:0,gente:0,led:'GRANADA CF',lF:3,lC:2,lE:0,anu:[],cin:0,mar:'GRANADA',gl:0,gv:0};
 for(const z of ZO){c.s[z]=[0,1,2,3].map(t=>[esEsq(z)&&!amp&&(t===1||t===2)?5:0,2,0]);c.t4[z]=amp?1:0;c.cub[z]=z==='W'?1:0;if(esEsq(z))c.esq[z]=amp?2:1}return c}
const norma=c=>{for(const z of ZO)if(esEsq(z)&&c.t4[z])c.esq[z]=2;return c};

/* --- colores de butacas, dibujos y letras --- */
function pintaAs(z,t,c){const[a,b,p]=c.s[z][t],tx=t===0&&!esEsq(z)?c.tx[z]:'',A=new T.Color(PALE[a][1]),Bc=new T.Color(PALE[b][1]),X=new T.Color(PALE[c.txC][1]),o=new T.Color,n=[...tx],cw=n.length?Math.min(1/n.length,LB[z][1]/((Z[z][1]-Z[z][0])*radio((Z[z][0]+Z[z][1])/2,7))):0,u0=.5-n.length*cw/2,nb=esEsq(z)?9:z==='E'||z==='W'?21:13;
 for(const r of AS){if(r.z!==z||r.t!==t)continue;const F=r.F,ba=r.im.instanceColor.array;for(let i=0;i<r.u.length;i++){const u=r.u[i],f=r.f[i],j=r.j[i];let k=0;
   if(p===1)k=(f/(F>6?2:1)|0)&1;else if(p===2)k=(u*nb|0)&1;else if(p===3)k=((u*nb|0)+(f/3|0))&1;else if(p===4)k=f/F<.5+.36*Math.sin(u*nb*.9)?1:0;else if(p===5)k=j<.34?1:0;else if(p===6)k=j<(f+.3)/F?1:0;
   o.copy(k?Bc:A).multiplyScalar(.9+.16*((j*7)%1));
   if(cw&&f>0&&f<11){const x=(u-u0)/cw,q2=Math.floor(x);if(q2>=0&&q2<n.length&&n[q2]!==' '){const v=x-q2;if(v>.1&&v<.9&&glifo(n[q2])((v-.1)/.8,1-(f-.5)/10))o.copy(X)}}
   ba[i*3]=o.r;ba[i*3+1]=o.g;ba[i*3+2]=o.b}r.im.instanceColor.needsUpdate=true;}}

/* --- cubierta por tramos --- */
const limpia=g=>{g.traverse(o=>{if(o.geometry)o.geometry.dispose()});g.clear()};
const alza=(z,c)=>z==='W'?(c.cub.SW&&c.t4.SW)||(c.cub.NW&&c.t4.NW)?9.4:0:c.t4[z]?9.4:0;
const chapa=lienzo(512,64,(x,w,h)=>{x.fillStyle='#6d645d';x.fillRect(0,0,w,h);for(let i=0;i<32;i++){x.fillStyle=i%2?'#5a524c':'#776e66';x.fillRect(i*16,0,10,h)}x.fillStyle='#4a2224';x.fillRect(0,0,22,h)});chapa.wrapS=T.RepeatWrapping;
const mChapa={};
function hazCub(z,g,c){limpia(g);if(!c.cub[z])return;const h=alza(z,c),sola=z==='W'&&!c.cub.SW&&!c.cub.NW,a=Z[z][0]-0,b=Z[z][1]+0,en=g,Lr=(b-a)*radio((a+b)/2,22),
  sup=[[7.2,29.8],[8.6,29.7],[14,28.2],[20,26.7],[28,25.1],[34,24.4],[37.4,24.4]].map(p=>[7.4+(p[0]-7.2)*.915,p[1]+h]),inf=[[37.4,24],[33,23.4],[27,23.4],[21,24.6],[15,26.3],[10.5,27.8],[7.6,28.6],[7.2,28.8]].map(p=>[7.4+(p[0]-7.2)*.915,p[1]+h]);
 const m=c.cubT?mat(PALE[c.cubC][1],{transparent:true,opacity:.36,depthWrite:false}):mat(PALE[c.cubC][1]);
 const t=barrido(a,b,[...sup,...inf,sup[0]],m,{tapas:!c.cubT,n:18,en});toca(t,['c',z]);if(c.cubT)t.castShadow=false;
 else{const k=Math.max(2,Math.round(Lr/7));mChapa[k]??=(()=>{const x=chapa.clone();x.repeat.x=k;x.needsUpdate=true;return new T.MeshLambertMaterial({map:x,side:T.DoubleSide,emissive:0x1c1614})})();toca(barrido(a,b,inf.map(p=>[p[0],p[1]-.03]),mChapa[k],{n:18,en}),['c',z])}
 const v=[],n=Math.max(4,Math.round(Lr/4.2)),alta=z!=='W'&&c.t4[z],b0=alta?[32.4,29.3]:[26.4,17.7],d1=alta?28:23.2;
 for(let i=0;i<n;i++){const th=a+(b-a)*(i+.5)/n,e=(b-a)/n*.42;v.push([Q(th,...b0),Q(th-e,d1,(alta?23.4:23.9)+h)],[Q(th,...b0),Q(th+e,d1,(alta?23.4:23.9)+h)],[Q(th,...b0),Q(th,alta?33:30,23.4+h)]);if(i%2)v.push([Q(th,21,24.2+h),Q(th,11,27.3+h)])}barras(v,[.2,.2],M.grana,en);
 const k=Math.max(6,Math.round((b-a)*radio((a+b)/2,11)/1.8)),ar=[],l=[];for(let i=0;i<k;i++){const t0=a+(b-a)*i/k,t1=a+(b-a)*(i+1)/k;ar.push([Q(t0,11.4,26.2+h),Q(t1,11.4,26.2+h)],[Q(t0,11.4,27+h),Q(t1,11.4,27+h)],[Q(t0,11.4,(i%2?26.2:27)+h),Q(t1,11.4,(i%2?27:26.2)+h)]);if(i%2)l.push([...Q(t0,11,25.9+h),q-t0])}
 barras(ar,[.1,.1],M.grana,en,false);inst(new T.BoxGeometry(.75,.5,.4),M.foco,l,en,false)}

/* --- fachada --- */
const PF_A=[[31.6,12.6],[34.2,16.8],[34.9,21.2],[34.2,25.4],[32.6,29.4]],PF_W=[[31.6,12.6],[34.2,16.2],[34.6,20],[33.4,23.6]],PF_B=[[29.6,13.2],[31.1,15.4],[31.5,17.8],[30.6,20.4]];
const mPi=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true});
function hazPiel(z,g,c){limpia(g);if(!c.piel)return;const pf=c.t4[z]?z==='W'?PF_W:PF_A:PF_B,[a,b]=Z[z],L=(b-a)*radio((a+b)/2,30),at=t=>{const x=Math.min(.9999,Math.max(0,t))*(pf.length-1),i=x|0,f=x-i;return[pf[i][0]+(pf[i+1][0]-pf[i][0])*f,pf[i][1]+(pf[i+1][1]-pf[i][1])*f]},cA=PALE[c.pA][1],cB=PALE[c.pB][1],K=m=>toca(m,['p']);
 K(barrido(a,b,[[27.9,pf[0][1]+.7],pf[0]],M.hormO,{en:g}));
 if(c.piel===1){const s0=sem;sem=4001+ZO.indexOf(z)*977;const n=Math.max(4,Math.round(L/6.5)),v=[],co=[],p=[];
  for(let i=0;i<=n;i++)p.push(pf.map((e,j)=>{const jx=i&&i<n?(rnd()-.5)*.8:0,jy=j&&j<pf.length-1?(rnd()-.5)*1.5:0,k=P(a+(b-a)*(i+jx)/n,e[0]);return[k[0],e[1]+jy,k[1]]}));
  const tri=(...q3)=>{for(const x of q3)v.push(...x);col.set(rnd()<.48?cA:cB).multiplyScalar(.9+rnd()*.12);for(let i=0;i<3;i++)co.push(col.r,col.g,col.b)};
  for(let i=0;i<n;i++)for(let j=0;j<pf.length-1;j++){const A=p[i][j],Bb=p[i+1][j],C=p[i+1][j+1],E=p[i][j+1];if(rnd()<.5){tri(A,Bb,C);tri(A,C,E)}else{tri(A,Bb,E);tri(Bb,C,E)}}sem=s0;
  const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(v,3));ge.setAttribute('color',new T.Float32BufferAttribute(co,3));ge.computeVertexNormals();const m=new T.Mesh(ge,mPi);m.castShadow=m.receiveShadow=true;g.add(m);K(m)}
 else if(c.piel===4){for(let i=0;i<6;i++)K(barrido(a,b,[at(i/6),at((i+1)/6)],mat(i%2?cB:cA),{en:g}))}
 else{const N=5;if(c.piel===2){const n=Math.round(L/1.5),u=[[],[]];for(let i=0;i<n;i++){const th=a+(b-a)*(i+.5)/n;for(let j=0;j<N;j++){const p=at(j/N),r=at((j+1)/N);u[(i/3|0)&1].push([Q(th,...p),Q(th,...r)])}}barras(u[0],[.28,1.1],mat(cA),g);barras(u[1],[.28,1.1],mat(cB),g)}
  else{const n=Math.max(3,Math.round(L/2.7)),u=[];for(let i=0;i<n;i++)for(let j=0;j<6;j++){const t0=a+(b-a)*i/n,t1=a+(b-a)*(i+1)/n,tm=(t0+t1)/2,p=at(j/6),r=at((j+1)/6);j%2?u.push([Q(t0,...p),Q(tm,...r)],[Q(t1,...p),Q(tm,...r)]):u.push([Q(tm,...p),Q(t0,...r)],[Q(tm,...p),Q(t1,...r)])}barras(u,[.26,.42],mat(cA),g)}
  const f=[];for(let j=0;j<=N;j++){const p=at(j/N);f.push([p[0]-.8,p[1]])}K(barrido(a,b,f,mat(c.piel===2?0x4a4644:cB),{en:g}));for(const t of[0,1]){const p=at(t);barrido(a,b,[[p[0]-.7,p[1]],[p[0]+.3,p[1]],[p[0]+.3,p[1]+.45],[p[0]-.7,p[1]+.45]],mat(cA),{en:g})}}}

/* --- rótulos --- */
const gRot=new T.Group;S.add(gRot);
function rotulos(c){limpia(gRot);const s=c.nom||' ';pintaPor(s);const y=c.piel?c.t4.S?[35.8,19.4,22.8]:[32.1,15.8,18]:[28.92,16.6,18.8],hw=Math.min(.115,s.length*.00235*(y[2]-y[1])/2.1);
 const t=lienzo(2048,110,(x,w,h)=>{x.fillStyle='#fbfaf7';x.strokeStyle=c.piel?'#1b1214':'#5d564c';x.lineWidth=c.piel?12:5;x.lineJoin='round';x.font='700 92px "Barlow Condensed",Arial Narrow,sans-serif';x.textAlign='center';x.textBaseline='middle';const k=(w-40)/x.measureText(s).width;x.translate(w/2,h/2+4);x.scale(k,1);x.strokeText(s,0,0);x.fillText(s,0,0)});
 t.wrapS=T.RepeatWrapping;t.repeat.x=-1;const m=barrido(q-hw,q+hw,[[y[0],y[1]],[y[0],y[2]]],new T.MeshLambertMaterial({map:t,transparent:true,side:T.DoubleSide}),{n:10,en:gRot});m.castShadow=false}

/* --- extras --- */
const nuevoG=()=>{const g=new T.Group;S.add(g);return g},gBan=nuevoG(),gGra=nuevoG(),gFue=nuevoG(),gM=[nuevoG(),nuevoG(),nuevoG(),nuevoG()];
marcador(-8,23,-(EZ+27),13,4.8,0,gM[0],'GRANADA');marcador(-8,33.6,-(EZ+31.8),15,5.6,0,gM[1],'GRANADA');marcador(8,23,EZ+27,13,4.8,Math.PI,gM[2],'GRANADA');marcador(8,33.6,EZ+31.8,15,5.6,Math.PI,gM[3],'GRANADA');
const mBan=[mat(0xffffff),mat(0xffffff)];
{const pa=[],f=[[],[]];for(const z of ZO){const n=esEsq(z)?5:z==='E'||z==='W'?14:9;for(let i=0;i<n;i++){const th=Z[z][0]+(Z[z][1]-Z[z][0])*(i+.5)/n;if(z==='W'&&Math.abs(th-Math.PI)<.05)continue;const p=P(th,z==='W'?30.4:36.8);pa.push([p[0],10.2,p[1],0]);f[i&1].push([p[0],14.9,p[1],q-th+.5])}}inst(new T.CylinderGeometry(.07,.1,11,6),M.metal,pa,gBan,false);
 const g=new T.PlaneGeometry(1.5,3.4,6,1);g.translate(.8,-.9,0);const v=g.attributes.position;for(let i=0;i<v.count;i++)v.setZ(i,Math.sin(v.getX(i)*2.6)*.24);g.computeVertexNormals();for(const k of[0,1])inst(g,mBan[k],f[k],gBan,false)}
/* una granada gigante en la plaza */
{const x=-21,z=122,m=mat(0xa3182c),b=new T.Mesh(new T.SphereGeometry(4.4,28,20),m);b.scale.set(1,.94,1);b.position.set(x,6.1,z);b.castShadow=true;gGra.add(b);for(let i=0;i<6;i++){const a=i/6*2*Math.PI,c=new T.Mesh(new T.ConeGeometry(.75,2.5,4),m);c.position.set(x+Math.cos(a)*1.05,11,z+Math.sin(a)*1.05);c.rotation.set(Math.sin(a)*.42,0,-Math.cos(a)*.42);c.castShadow=true;gGra.add(c)}
 const c=new T.Mesh(new T.CylinderGeometry(.95,1.5,1.3,14),m);c.position.set(x,10.2,z);gGra.add(c);const gr=[];for(let i=0;i<46;i++){const u=(i*.618)%1,w=i/46,a=1.05+(u-.5)*1.1,e=(w-.5)*1.25,r=4.32;gr.push([x+Math.cos(e)*Math.sin(a-.6)*r,6.1+Math.sin(e)*r*.94,z+Math.cos(e)*Math.cos(a-.6)*r,0,.8+u*.3])}inst(new T.IcosahedronGeometry(.42,1),mat(0xe23a55,{emissive:0x4a0612}),gr,gGra,false);caja(7,1.6,7,M.horm,x,.8,z,gGra);gGra.userData.y=gGra.position.y=4.7}
/* fuegos artificiales */
const FU={n:6,k:110,t:[],c:[]};{const N=FU.n*FU.k,g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(N*3),3));FU.d=[];for(let i=0;i<N;i++){const a=rnd()*6.28,h=rnd()*2-1,r=Math.sqrt(1-h*h);FU.d.push([Math.cos(a)*r,h,Math.sin(a)*r])}FU.g=g;const p=new T.Points(g,new T.PointsMaterial({size:1.7,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));p.frustumCulled=false;gFue.add(p);for(let i=0;i<FU.n;i++){FU.t[i]=-i*.55;FU.c[i]=[0,60,0,0]}}
function fuegos(dt){if(!gFue.visible)return;const p=FU.g.attributes.position.array,c=FU.g.attributes.color.array;for(let i=0;i<FU.n;i++){FU.t[i]+=quieto?0:dt;let t=quieto?1:FU.t[i];if(t>2.6||FU.c[i][3]===0&&t>=0){if(!quieto)FU.t[i]=t=0;const a=Math.random()*6.28;FU.c[i]=[Math.cos(a)*70,72+Math.random()*34,Math.sin(a)*85,PALE[[act.pA,act.pB,10,act.s.E[0][0]][(Math.random()*4)|0]][1]||0xffffff]}
  const[x,y,z,k]=FU.c[i],r=t<0?0:30*(1-Math.exp(-t*1.9)),br=t<0?0:Math.max(0,1-t/2.5)**1.3*1.6;col.set(k);const l=Math.max(col.r,col.g,col.b,.15);for(let j=0;j<FU.k;j++){const n=(i*FU.k+j)*3,d=FU.d[i*FU.k+j];p[n]=x+d[0]*r;p[n+1]=y+d[1]*r-t*t*2.6;p[n+2]=z+d[2]*r;c[n]=(col.r/l*.8+.2)*br;c[n+1]=(col.g/l*.8+.2)*br;c[n+2]=(col.b/l*.8+.2)*br}}FU.g.attributes.position.needsUpdate=FU.g.attributes.color.needsUpdate=true}

/* --- aplicar una configuración, solo lo que cambia --- */
const gCub={},gPie={};for(const z of ZO){gCub[z]=nuevoG();gPie[z]=nuevoG()}
let act=null;const kv={},cae=[];
const cambia=(k,v)=>{v=JSON.stringify(v);if(kv[k]===v)return false;kv[k]=v;return true};
function caer(g){if(quieto)return;const i=cae.findIndex(x=>x.g===g);if(i>=0)cae.splice(i,1);cae.push({g,t:0});g.position.y=34+(g.userData.y||0)}
function ver(g,on,an){on=!!on;if(g.visible===on)return;g.visible=on;if(on&&an)caer(g);R.shadowMap.needsUpdate=true}
function aplica(c,an=false){act=c=norma(copia(c));
 for(const z of ZO){ver(T4g[z],c.t4[z],an);if(esEsq(z)){ver(CE[z],c.esq[z]===2,an);ver(SU[z],c.esq[z]===1,an);ver(FIJ[z],c.esq[z]!==2)}
  const ha=gCub[z].children.length>0;if(cambia('c'+z,[c.cub[z],alza(z,c),c.cubC,c.cubT,c.t4[z],z==='W'&&[c.cub.SW,c.cub.NW]])){hazCub(z,gCub[z],c);R.shadowMap.needsUpdate=true;if(an&&c.cub[z]&&!ha)caer(gCub[z])}
  if(cambia('p'+z,[c.piel,c.pA,c.pB,c.t4[z]])){hazPiel(z,gPie[z],c);R.shadowMap.needsUpdate=true}
  for(let t=0;t<4;t++)if(cambia('s'+z+t,[c.s[z][t],t?0:[c.tx[z],c.txC]]))pintaAs(z,t,c)}
 mCan.color.set(PALE[c.cubC][1]);ver(VJ.E,!c.t4.E);ver(VJ.W,!c.t4.W);
 if(cambia('r',[c.nom,c.piel,c.t4.S]))rotulos(c);
 if(cambia('an',c.ani)){mAni.map=c.ani?null:tAni;mAni.color.set(c.ani?PALE[c.ani-1][1]:0xffffff);mAni.needsUpdate=true}
 if(cambia('le',[c.led,c.lF,c.lC,c.anu]))pintaLed(c);if(cambia('ma',[c.mar,c.gl,c.gv]))pintaMar(c);for(const z of ZO)ver(gCin[z],c.cin&&(!esEsq(z)||c.esq[z]===2),an);
 for(const g of TOR)ver(g,c.mas,an);mMas.color.set(PALE[c.masC][1]);
 if(cambia('f',[c.cam,c.ces]))pintaCampo(c.cam,c.ces);
 ver(gA[1],c.ex&1,an);ver(gA[0],!(c.ex&1));ver(gM[0],!c.t4.N);ver(gM[1],c.t4.N);ver(gM[2],c.ex&2&&!c.t4.S,an);ver(gM[3],c.ex&2&&c.t4.S,an);ver(gBan,c.ex&4,an);ver(gGra,c.ex&8,an);ver(gFue,c.ex&16);
 mBan[0].color.set(PALE[c.pA][1]);mBan[1].color.set(PALE[c.pB][1])}
const visto=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
/* butacas con las cifras publicadas: 19.336 fijas (club), 2.328 en las esquinas supletorias y las plazas de cada fase de la ampliación */
const cuenta=()=>{const c=act;let n=19336;for(const z of ZO){const e=z.includes('E');if(esEsq(z)){n+=c.esq[z]===1?582:c.esq[z]===2?(e?936:796):0;if(c.t4[z])n+=e?601:417}else if(c.t4[z])n+=z==='E'?1468:z==='W'?1478:1300}return n};

/* --- enlace: todo el diseño en unas pocas letras --- */
const AB=" ABCDEFGHIJKLMNÑOPQRSTUVWXYZÁÉÍÓÚÜÇ0123456789!?.-+'&♥@/:,()#€%",B32='abcdefghijklmnopqrstuvwxyz234567';
const limpiaTx=(s,n,todo)=>[...s.toUpperCase().replace(/[ÀÂÄ]/g,'A').replace(/[ÈÊË]/g,'E')].filter(c=>AB.includes(c)&&(todo||AB.indexOf(c)<AB.indexOf('@'))).slice(0,n).join('');
function codifica(c){const b=[],w=(v,n)=>{for(let i=n-1;i>=0;i--)b.push(v>>i&1)},tx=(s,n)=>{const l=[...s];w(l.length,n);l.forEach(x=>w(AB.indexOf(x),6))};
 w(3,3);let pr='';for(const z of ZO)for(let t=0;t<4;t++){const s=c.s[z][t],k=s.join();if(k===pr)w(0,1);else{w(1,1);w(s[0],4);w(s[1],4);w(s[2],3);pr=k}}
 for(const z of ZO){w(c.t4[z]?1:0,1);w(c.cub[z]?1:0,1);if(esEsq(z))w(c.esq[z],2)}
 w(c.cubC,4);w(c.cubT,1);for(const z of['E','S','W','N'])tx(c.tx[z],4);w(c.txC,4);tx(c.nom,6);w(c.piel,3);w(c.pA,4);w(c.pB,4);w(c.ani,5);w(c.mas,1);w(c.masC,4);w(c.cam,3);w(c.ces,3);w(c.ex,5);w(c.luz,2);w(c.gente,1);tx(c.led,5);w(c.lF,4);w(c.lC,4);w(c.lE,2);w(c.cin,1);tx(c.mar,4);w(c.gl,4);w(c.gv,4);w(c.anu.length,4);for(const[s,f,l,i]of c.anu){tx(s,5);w(f,4);w(l,4);w(i,4)}
 let h=7;for(const x of b)h=(h*33+x+1)%1021;w(h,10);while(b.length%5)b.push(0);let s='';for(let i=0;i<b.length;i+=5)s+=B32[b[i]*16+b[i+1]*8+b[i+2]*4+b[i+3]*2+b[i+4]];return'e-'+s}
function decodifica(s){try{if(!/^e-[a-z2-7]{20,}$/.test(s))return null;const b=[];for(const x of s.slice(2)){const v=B32.indexOf(x);for(let i=4;i>=0;i--)b.push(v>>i&1)}let p=0;const r=n=>{let v=0;for(let i=0;i<n;i++){if(p>=b.length)throw 0;v=v*2+b[p++]}return v},tx=n=>{let l=r(n),o='';while(l--)o+=AB[r(6)]||'';return o};
 const ver=r(3);if(ver<1||ver>3)return null;const c=base(false);let pr=null;for(const z of ZO)for(let t=0;t<4;t++){if(r(1))pr=[r(4),r(4),r(3)%7];c.s[z][t]=[...pr]}
 for(const z of ZO){c.t4[z]=r(1);c.cub[z]=r(1);if(esEsq(z))c.esq[z]=r(2)%3}
 c.cubC=r(4);c.cubT=r(1);for(const z of['E','S','W','N'])c.tx[z]=tx(4);c.txC=r(4);c.nom=tx(6).slice(0,40);c.piel=r(3)%5;c.pA=r(4);c.pB=r(4);c.ani=r(5)%17;c.mas=r(1);c.masC=r(4);c.cam=r(3)%6;c.ces=r(3)%6;c.ex=r(5);c.luz=r(2)%3;c.gente=r(1);if(ver>1){c.led=tx(5);c.lF=r(4);c.lC=r(4);c.lE=r(2);c.cin=r(1);c.mar=tx(4);c.gl=r(4);c.gv=r(4)}if(ver>2){let n=r(4);while(n--)c.anu.push([tx(5),r(4),r(4),r(4)]);c.anu=c.anu.slice(0,8)}
 let h=7;for(let i=0;i<p;i++)h=(h*33+b[i]+1)%1021;if(r(10)!==h)return null;return norma(c)}catch(e){return null}}

/* ================= ESTADO Y EDITOR ================= */
let est='hoy',mio=null,tab='gradas',sel={z:'E',t:0},hist=[],otra=false;
try{mio=decodifica(localStorage.getItem('lc-mio')||'')}catch(e){}
const guarda=()=>{try{localStorage.setItem('lc-mio',codifica(mio));localStorage.setItem('lc-mt',Date.now())}catch(e){}sueltaEnlace();sube()};
function ponEst(e){if(e==='mio'&&!mio){mio=base(est==='amp');}est=e;for(const[i,k]of[['hoy','hoy'],['amp','amp'],['mioB','mio']])$(i).setAttribute('aria-pressed',est===k);aplica(e==='mio'?mio:estadioDe(e));if(e==='mio'){luz(['dia','tarde','noche'][mio.luz]);publico(mio.gente)}ficha(true)}
function publico(v){v=!!v;$('publico').setAttribute('aria-pressed',v);gentes.forEach(g=>g.visible=v)}
/* cada cambio pasa por aquí */
function edita(f,an=true,junta=false){const a=codifica(mio);f(mio);norma(mio);if(codifica(mio)===a)return;if(!junta||!otra){hist.push(a);reha.length=0}otra=junta;tocado=true;if(hist.length>60)hist.shift();aplica(mio,an);guarda();pintaEd()}
/* al cambiar un diseño recibido, la dirección deja de apuntar al original */
let deEnlace=false;function sueltaEnlace(){if(!deEnlace)return;deEnlace=false;try{history.replaceState(history.state,'',location.pathname.replace(/\/e\/[^/]*$/,'/'))}catch(e){}}

/* ajustes de la web propia (los escribe el servidor); sin ellos no hay cuentas */
const CFG=(()=>{try{return JSON.parse($('cfg')?.textContent||'{}')}catch(e){return{}}})(),HAY=!!(CFG.url&&CFG.clave&&CFG.google);
/* ---------- mis diseños: guardados a mano (g:1) e historial automático (g:0), en este navegador ---------- */
let tocado=!!mio,nomD='',disM=null;const reha=[],MAXH=12,MAXG=40;
function disen(){if(disM)return disM;try{const l=JSON.parse(localStorage.getItem('lc-dis')||'[]');return Array.isArray(l)?l.filter(x=>x&&typeof x.c==='string'&&decodifica(x.c)):[]}catch(e){return[]}}
function ponDis(l){let h=0;l=l.sort((a,b)=>b.t-a.t).filter(x=>x.g||h++<MAXH);
 for(let i=0;i<2;i++){try{localStorage.setItem('lc-dis',JSON.stringify(l));disM=null;sube();return true}catch(e){l=l.map(x=>x.g?x:{...x,f:''})}}
 disM=l;return false}
const mini=()=>{if(est!=='mio')ponEst('mio');return haceFoto(true)};
/* pasa el diseño actual al historial antes de sustituirlo */
function archiva(){if(!mio||!tocado)return false;const c=codifica(mio);tocado=false;if([false,true].some(a=>codifica(base(a))===c))return false;const l=disen(),y=l.find(x=>x.c===c);if(y){if(!y.g){y.t=Date.now();ponDis(l)}return true}l.push({c,n:nomD,t:Date.now(),f:mini(),g:0});ponDis(l);return true}
function sustituye(f){const h=archiva();edita(f);tocado=false;nomD='';luz(['dia','tarde','noche'][mio.luz]);publico(mio.gente);pintaEd();return h}
function guardaDis(n){const l=disen(),c=codifica(mio),y=l.find(x=>x.g&&x.n===n);
 if(!y&&l.filter(x=>x.g).length>=MAXG){avisa('Tienes '+MAXG+' diseños guardados. Borra alguno para guardar otro.');return}
 if(y&&y.c!==c)y.g=0;const f=mini();ponDis([...l.filter(x=>x.c!==c||x.g&&x.n!==n),{c,n,t:Date.now(),f,g:1}])?avisa(y?'Cambios guardados en «'+n+'».':'Guardado como «'+n+'».'):avisa('Tu navegador no deja guardar. El diseño se perderá al cerrar: copia el enlace desde Compartir.');nomD=n;tocado=false;pintaEd()}
let tAv=0;function avisa(t){$('av').textContent=t;$('av').hidden=false;clearTimeout(tAv);tAv=setTimeout(()=>$('av').hidden=true,4500)}
const fecha=t=>new Date(t).toLocaleString('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const libre=()=>{const l=disen().map(x=>x.n);let i=1;while(l.includes('Diseño '+i))i++;return'Diseño '+i};
const listaD=l=>`<ul class="dis">${l.map(x=>`<li><button class="ab" data-ab="${x.t}">${/^data:image\/jpeg;base64,[\w+/=]+$/.test(x.f)?`<img src="${x.f}" alt="">`:CFG.web?`<img src="/og/${x.c}" loading="lazy" alt="">`:'<i></i>'}<span><b>${esc(x.n||'Sin nombre')}</b><small>${fecha(x.t)}</small></span></button><button class="bo" data-bo="${x.t}" aria-label="Borrar ${esc(x.n||'diseño sin nombre')}">Borrar</button></li>`).join('')}</ul>`;
/* ---------- cuenta: Google + Supabase, opcional. Una fila por persona con sus diseños ---------- */
let sb=null,yo=null,tSube=0,ocupado=false,callado=false,queda=false;
const leeL=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||d)}catch(e){return JSON.parse(d)}},borrados=t=>{try{localStorage.setItem('lc-bor',JSON.stringify([...leeL('lc-bor','[]'),t].slice(-200)))}catch(e){}};
function sube(){if(!yo||callado)return;if(ocupado){queda=true;return}clearTimeout(tSube);tSube=setTimeout(sincro,1500)}
async function cliente(){return sb||(sb=(await import('/vendor/supabase.js')).createClient(CFG.url,CFG.clave))}
/* junta lo de aquí con lo de la nube: no se pierde nada, y lo borrado en un sitio se borra en todos */
function junta2(n){const bor=[...new Set([...leeL('lc-bor','[]'),...(n.bor||[])])].slice(-200),aq=disen(),l=[...aq];for(const x of n.dis||[])if(x&&typeof x.c==='string'&&decodifica(x.c)&&!l.some(y=>y.t===x.t))l.push({c:x.c,n:String(x.n||'').slice(0,30),t:+x.t||0,g:x.g?1:0,f:''});
 const v=l.filter(x=>!bor.includes(x.t)).sort((a,b)=>b.t-a.t),o=[];for(const x of v){if(o.some(y=>y.c===x.c&&(!x.g||y.g&&y.n===x.n)))continue;if(x.g&&o.some(y=>y.g&&y.n===x.n))x.g=0;o.push(x)}
 try{localStorage.setItem('lc-bor',JSON.stringify(bor))}catch(e){}callado=true;ponDis(o);callado=false}
async function sincro(){if(!yo||ocupado)return;ocupado=true;$('entE').textContent='Guardando…';try{const c=await cliente(),{data,error}=await c.from('estadios').select('datos').eq('user_id',yo.id).maybeSingle();if(error)throw error;const n=data?.datos||{};junta2(n);
  const mt=+(localStorage.getItem('lc-mt')||0);let act2=mio?codifica(mio):null;
  if(n.mio&&(n.mt||0)>mt&&!deEnlace&&n.mio!==act2){const d=decodifica(n.mio);if(d){callado=true;archiva();callado=false;if(mio)hist.push(codifica(mio));mio=d;tocado=false;act2=n.mio;try{localStorage.setItem('lc-mio',n.mio);localStorage.setItem('lc-mt',n.mt)}catch(e){}if(est==='mio')ponEst('mio')}}
  const mt2=+(localStorage.getItem('lc-mt')||0),fila={mio:deEnlace?n.mio||null:act2,mt:deEnlace?n.mt||0:mt2,dis:disen().map(({c,n,t,g})=>({c,n,t,g})),bor:leeL('lc-bor','[]')};
  const u=await c.from('estadios').upsert({user_id:yo.id,datos:fila,actualizado:new Date().toISOString()});if(u.error)throw u.error;$('entE').textContent='Tus diseños están guardados en tu cuenta.'}catch(e){$('entE').textContent='No se ha podido guardar en la nube. Aquí siguen a salvo; se reintentará con el próximo cambio.'}ocupado=false;if(queda){queda=false;sube()}if(modo==='editar'&&tab==='modelos'&&document.activeElement?.id!=='dN')pintaEd()}
function pintaCuenta(){for(const b of document.querySelectorAll('.ent')){b.hidden=!HAY;b.textContent=yo?'Mi cuenta':'Entrar con Google'}$('entNo').hidden=!!yo;$('entSi').hidden=!yo;if(yo)$('entN').textContent=yo.user_metadata?.name||yo.email||''}
function entra(u){yo=u||null;try{yo?localStorage.setItem('lc-ses','1'):localStorage.removeItem('lc-ses')}catch(e){}pintaCuenta();if(yo)sincro()}
/* los navegadores de dentro de otras aplicaciones no dejan entrar con Google */
const enApp=/FBAN|FBAV|Instagram|Twitter|TikTok|musical_ly|Line\/|; wv\)/i.test(navigator.userAgent);
async function abreCuenta(){$('dEnt').showModal();pintaCuenta();if(yo)return;$('entA').textContent='';$('gBtn').textContent='';
 if(enApp){$('entA').textContent='Estás en el navegador de otra aplicación y Google no permite entrar desde aquí. Abre el menú de los tres puntos y elige abrir en el navegador.';return}
 $('entA').textContent='Cargando…';try{const c=await cliente();if(!window.google?.accounts?.id)await new Promise((si,no)=>{const e=document.createElement('script');e.src='https://accounts.google.com/gsi/client';e.onload=si;e.onerror=no;document.head.append(e)});
  const nonce=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))),h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(nonce)))].map(x=>x.toString(16).padStart(2,'0')).join('');
  google.accounts.id.initialize({client_id:CFG.google,nonce:h,use_fedcm_for_prompt:true,itp_support:true,callback:async q=>{$('entA').textContent='Entrando…';const{data,error}=await c.auth.signInWithIdToken({provider:'google',token:q.credential,nonce});if(error){$('entA').textContent='No se ha podido entrar. Prueba otra vez.';return}$('entA').textContent='';entra(data.user);avisa('Has entrado. Tus diseños se guardan en tu cuenta.')}});
  $('entA').textContent='';google.accounts.id.renderButton($('gBtn'),{theme:'outline',size:'large',text:'continue_with',shape:'rectangular',locale:'es',width:Math.min(300,$('gBtn').clientWidth||300)})}catch(e){$('entA').textContent='No se ha podido cargar el acceso con Google. Revisa la conexión o el bloqueador de anuncios.'}}
if(HAY){document.addEventListener('click',e=>{if(e.target.closest?.('.ent'))abreCuenta()});$('entX').onclick=()=>$('dEnt').close();$('dEnt').onclick=e=>{if(e.target===$('dEnt'))$('dEnt').close()};
 $('entS').onclick=async()=>{clearTimeout(tSube);queda=false;await sincro();await(await cliente()).auth.signOut({scope:'local'});entra(null);$('dEnt').close();avisa('Has salido. Tus diseños siguen también en este navegador.')};
 $('entB').onclick=async()=>{const b=$('entB');if(!b.classList.contains('si')){b.classList.add('si');b.textContent='¿Seguro? Borra tu cuenta y la copia en la nube';setTimeout(()=>{b.classList.remove('si');b.textContent='Borrar mi cuenta'},5000);return}
  clearTimeout(tSube);const c=await cliente(),{error}=await c.rpc('borra_mi_cuenta');if(error){$('entE').textContent='No se ha podido borrar. Prueba otra vez.';return}await c.auth.signOut({scope:'local'});entra(null);$('dEnt').close();avisa('Cuenta borrada. Los diseños de este navegador no se han tocado.')};
 setTimeout(async()=>{pintaCuenta();let s2='';try{s2=localStorage.getItem('lc-ses')}catch(e){}if(s2)try{const{data}=await(await cliente()).auth.getSession();entra(data.session?.user)}catch(e){}},900);
 addEventListener('visibilitychange',()=>{if(!document.hidden&&yo)sube()})}
function abreDis(b){const t=+(b.dataset.ab||b.dataset.bo),l=disen(),x=l.find(x=>x.t===t);if(!x)return pintaEd();
 if(b.dataset.bo){if(!b.classList.contains('si')){b.classList.add('si');b.textContent='¿Seguro?';setTimeout(()=>{b.classList.remove('si');b.textContent='Borrar'},3500);return}borrados(x.t);ponDis(l.filter(y=>y!==x));avisa('Diseño borrado.');pintaEd();return}
 const o=decodifica(x.c);sustituye(c=>{for(const k in o)c[k]=o[k]});nomD=x.g?x.n:'';pintaEd();avisa('Has abierto «'+(x.n||'Sin nombre')+'».')}
const muestra=(act,k,cero)=>`<div class="pal" role="group">${cero?`<button data-k="${k}" data-v="0" aria-pressed="${act===0}" class="cero">${cero}</button>`:''}${PALE.map((p,i)=>{const v=cero?i+1:i;return`<button data-k="${k}" data-v="${v}" aria-pressed="${act===v}" aria-label="${p[0]}" title="${p[0]}" style="--c:${css(i)}"></button>`}).join('')}</div>`;
const chips=(l,act,k)=>`<div class="chips" role="group">${l.map((n,i)=>`<button data-k="${k}" data-v="${i}" aria-pressed="${act===i}">${n}</button>`).join('')}</div>`;
const conm=(n,on,k,d='')=>`<button class="conm" data-k="${k}" aria-pressed="${!!on}"><span>${n}${d?`<small>${d}</small>`:''}</span><b>${on?'Quitar':'Añadir'}</b></button>`;
const MODELOS=[['Hoy','El estadio actual',()=>base(false)],['Proyecto del club','Cuarto anillo y triángulos',()=>base(true)],
 ['La caldera','Todo cerrado y cubierto',()=>{const c=base(true);for(const z of ZO){c.cub[z]=1;c.s[z]=[[0,3,0],[0,3,1],[1,3,0],[3,0,6]]}c.cubC=1;c.piel=2;c.pA=0;c.pB=3;c.masC=3;c.mas=0;c.luz=2;c.gente=1;c.tx.S='GRANÁ';c.cin=1;c.lF=0;c.lE=1;c.led='VAMOS GRANADA';return c}],
 ['Nazarí','Celosía de color tierra',()=>{const c=base(true);for(const z of ZO){c.s[z]=[[14,8,3],[15,14,0],[14,2,3],[1,14,0]];c.cub[z]=1}c.cubC=14;c.piel=3;c.pA=14;c.pB=1;c.masC=14;c.tx.E='ALHAMBRA';c.txC=2;c.ex=1|8|4;c.luz=1;return c}],
 ['Rojiblanco','Franjas por todo el graderío',()=>{const c=base(true);for(const z of ZO)c.s[z]=c.s[z].map(()=>[0,2,1]);c.tx.E=c.tx.S='';c.piel=4;c.pA=0;c.pB=2;c.ex=1|2|4;c.gente=0;return c}],
 ['Los noventa','Abierto por las esquinas',()=>{const c=base(false);for(const z of ZO){c.s[z]=c.s[z].map((x,i)=>[i===1?12:0,2,0]);if(esEsq(z))c.esq[z]=0}c.tx.E=c.tx.S='';c.luz=1;return c}]];
const TEMAS=[[0,2,3],[5,2,10],[8,2,3],[10,3,2],[11,7,2],[13,10,2],[15,2,7],[1,14,2],[12,3,2],[9,10,2],[6,2,7],[7,11,2],[3,0,2],[0,10,5]];
function azar(c){const r=n=>Math.floor(Math.random()*n),t=TEMAS[r(TEMAS.length)],[a,b,d]=t,an=[0,1,2,3].map(()=>[[a,b,d][r(3)],[a,b,d][r(3)],r(7)]).map(x=>x[0]===x[1]?[x[0],b===x[0]?a:b,x[2]]:x),full=r(3),alto=r(2);
 for(const z of ZO){c.s[z]=copia(an);c.t4[z]=alto;if(esEsq(z))c.esq[z]=alto?2:r(3);c.cub[z]=full===0?1:z==='W'?1:0}const l0=an[0][0];c.txC=l0===2?3:2;if(an[0][2])c.s.E[0]=[a,b,0],c.txC=a===2?3:2;c.cubC=[2,d,a][r(3)];c.cubT=r(4)===0?1:0;c.piel=r(5);c.pA=a;c.pB=b;c.ani=r(2)?0:1+[a,b,d][r(3)];c.masC=[2,a,d][r(3)];c.mas=r(5)?1:0;c.lF=[3,a,b][r(3)];c.lC=c.lF===2?3:2;c.lE=r(2);c.cin=r(2);c.cam=r(6);c.ces=r(4)?r(3):r(6);c.ex=r(32)&~16}

const TABS=[['gradas','Gradas'],['letras','Letras'],['leds','Leds'],['fachada','Fachada'],['campo','Campo'],['extras','Extras'],['modelos','Diseños']];
function pintaEd(){if(modo!=='editar')return;const c=mio,z=sel.z,t=sel.t,e=esEsq(z);
 $('eTabs').innerHTML=TABS.map(([k,n])=>`<button role="tab" data-tab="${k}" aria-selected="${tab===k}">${n}</button>`).join('');
 $('eAf').textContent=N(cuenta())+' butacas';$('des').disabled=!hist.length;$('reh').disabled=!reha.length;
 const F=document.activeElement,fid=F&&F.id&&$('eC').contains(F)?F.id:null;if(fid&&/^t/.test(fid)){marca();return}
 let h='';
 if(tab==='gradas'){const abre=e&&c.esq[z]!==2;
  h=`<div class="plano" role="group" aria-label="Elige una grada">${['NW','N','NE','W','','E','SW','S','SE'].map(k=>k?`<button data-z="${k}" aria-pressed="${k===z}" class="${esEsq(k)?'q':''}" aria-label="${NZ[k]}" style="--c:${esEsq(k)&&!c.esq[k]?'#cfc6bb':css(c.s[k][0][0])}">${esEsq(k)?'':NZ[k].replace('Fondo ','F. ')}</button>`:'<i></i>').join('')}</div><p class="nor">Norte arriba. Tribuna da a Pintor Maldonado y Preferencia, al Palacio de Deportes.</p><h3>${NZ[z]}</h3>`;
  if(e)h+=chips(['Abierta','Supletoria','Cerrada'],c.esq[z],'esq');
  const cr=(on,n,cl,k,s,q2)=>`<div class="fila"><button class="lad${s?' sel':''}${on?'':' no'}" ${k} style="--c:${cl}">${n}</button>${q2||''}</div>`,bq=(k,on,n)=>`<button class="pm" data-k="${k}" aria-label="${on?'Quitar':'Añadir'} ${n}">${on?'Quitar':'Añadir'}</button>`;
  h+=`<div class="torre">${cr(c.cub[z],'Cubierta',css(c.cubC),`data-t="cub"`,t==='cub',bq('cub',c.cub[z],'cubierta'))}${cr(c.t4[z],'Anillo 4',css(c.s[z][3][0]),'data-t="3"',t===3,bq('t4',c.t4[z],'anillo 4'))}${e&&!c.esq[z]?'':[2,1,0].map(i=>cr(1,'Anillo '+(i+1),css(c.s[z][i][0]),`data-t="${i}"`,t===i)).join('')}</div>`;
  if(t==='cub')h+=`<h4>Color de la cubierta</h4>${muestra(c.cubC,'cubC')}${chips(['Opaca','Translúcida'],c.cubT,'cubT')}<div class="chips"><button data-k="cubAll" data-v="1">Cubrir todo</button><button data-k="cubAll" data-v="0">Quitar toda</button></div>`;
  else if(e&&!c.esq[z])h+='<p>Esta esquina está abierta. Elige Supletoria o Cerrada para poner butacas.</p>';
  else if(t===3&&!c.t4[z])h+='<p>Añade el anillo 4 para pintarlo.</p>';
  else{const s=c.s[z][t];h+=`<h4>Dibujo</h4>${chips(NP,s[2],'pat')}<h4>Color</h4>${muestra(s[0],'cA')}${s[2]?`<h4>Segundo color</h4>${muestra(s[1],'cB')}`:''}<h4>Copiar esta pintura a</h4><div class="chips"><button data-k="cop" data-v="g">Toda la grada</button><button data-k="cop" data-v="a">Todo el anillo</button><button data-k="cop" data-v="t">Todo el estadio</button></div>`}
  h+=`<div class="chips"><button data-k="t4All" data-v="1">Anillo 4 en todas</button><button data-k="t4All" data-v="0">Quitar anillo 4</button></div>`}
 if(tab==='letras'){h=[['E','Preferencia'],['W','Tribuna'],['N','Fondo Norte'],['S','Fondo Sur']].map(([k,n])=>`<label class="cam">${n}<input id="t${k}" data-tx="${k}" maxlength="14" autocomplete="off" spellcheck="false" placeholder="Sin letras" value="${esc(c.tx[k])}"></label>`).join('')+`<h4>Color de las letras</h4>${muestra(c.txC,'txC')}<label class="cam">Nombre en la fachada<input id="tN" data-tx="nom" maxlength="38" autocomplete="off" spellcheck="false" value="${esc(c.nom)}"></label><p>Se escriben con butacas del anillo 1. Hasta 10 letras se leen mejor.</p>`}
 if(tab==='leds'){selA=Math.min(selA,c.anu.length-1);const A=c.anu[selA];h=`<h4 style="margin-top:0">Anuncios de negocios</h4>`+(c.anu.length?`<div class="anu">${c.anu.map((x,i)=>`<button data-an="${i}" aria-pressed="${i===selA}" style="--c:${css(x[1])};--t:${css(x[2])}">${ICO[x[3]]} <span>${esc(x[0])||'Sin texto'}</span></button>`).join('')}</div>`:'<p style="margin-top:0">Pon tu negocio, tu peña o a quien quieras. Hasta 8, repartidos por las vallas.</p>')
  +(c.anu.length<8?'<div class="chips"><button data-an="mas">Añadir anuncio</button></div>':'')
  +(A?`<label class="cam">Texto del anuncio<input id="tA" data-tx="anu" maxlength="22" autocomplete="off" spellcheck="false" value="${esc(A[0])}"></label><h4>Icono</h4><div class="chips ico" role="group">${ICO.map((e,i)=>`<button data-k="aI" data-v="${i}" aria-pressed="${A[3]===i}" aria-label="${NIC[i]}" title="${NIC[i]}">${e||'No'}</button>`).join('')}</div><h4>Color del texto</h4>${muestra(A[2],'aT')}<h4>Color del fondo</h4>${muestra(A[1],'aF')}<div class="chips"><button data-k="aQ">Quitar este anuncio</button></div>`:`<label class="cam">Texto de las vallas<input id="tL" data-tx="led" maxlength="28" autocomplete="off" spellcheck="false" placeholder="Sin texto" value="${esc(c.led)}"></label><h4>Color del texto</h4>${muestra(c.lC,'lC')}<h4>Color del fondo</h4>${muestra(c.lF,'lF')}`)
  +`<h4>Efecto</h4>${chips(c.anu.length?['Fijo','Se desliza','Parpadea','Van rotando']:['Fijo','Se desliza','Parpadea'],c.lE,'lE')}<div style="height:14px"></div>${conm('Cinta led',c.cin,'cin','Rodea el anillo 2')}<label class="cam" style="margin-top:16px">Texto del marcador<input id="tM" data-tx="mar" maxlength="14" autocomplete="off" spellcheck="false" value="${esc(c.mar)}"></label><h4>Resultado</h4><div class="res">${['gl','gv'].map((k,i)=>`<button data-k="${k}" data-v="-1" aria-label="Quitar gol ${i?'visitante':'local'}">−</button><b>${c[k]}</b><button data-k="${k}" data-v="1" aria-label="Añadir gol ${i?'visitante':'local'}">+</button>`).join('<span>-</span>')}</div>`}
 if(tab==='fachada')h=`<h4>Piel exterior</h4>${chips(NF,c.piel,'piel')}${c.piel?`<h4>Color</h4>${muestra(c.pA,'pA')}<h4>Segundo color</h4>${muestra(c.pB,'pB')}`:`<h4>Pintura del anillo</h4>${muestra(c.ani,'ani','Original')}`}`;
 if(tab==='campo')h=`<h4>Corte del césped</h4>${chips(NC,c.cam,'camp')}<h4>Tono</h4>${chips(NT,c.ces,'ces')}`;
 if(tab==='extras')h=conm('Torres de luz',c.mas,'mas')+(c.mas?`<h4>Color de las torres</h4>${muestra(c.masC,'masC')}`:'')+[[1,'Arco histórico','En la Puerta de la Afición'],[2,'Segundo marcador','En el Fondo Sur'],[4,'Banderas','Con los colores de la fachada'],[8,'Granada gigante','En la plaza sur'],[16,'Fuegos artificiales','Lucen más de noche']].map(([b,n,d])=>conm(n,c.ex&b,'ex'+b,d)).join('');
 if(tab==='modelos'){const l=disen(),g=l.filter(x=>x.g),a=l.filter(x=>!x.g);
  h=`<div class="gua"><label class="cam">Nombre del diseño<input id="dN" maxlength="30" autocomplete="off" value="${esc(nomD||libre())}"></label><button data-gua="1">Guardar</button></div>${yo?'<p>Se guarda en tu cuenta y lo verás en todos tus dispositivos.</p>':HAY?'<p>De momento se queda solo en este navegador.</p><button class="ent ancho">Entrar con Google</button><p style="margin-top:6px">Entra para tenerlo en el móvil y en el ordenador.</p>':'<p>Se guarda en este navegador. Con el mismo nombre se sustituye.</p>'}${g.length?`<h3>Mis diseños</h3>${listaD(g)}`:''}<h3>Empezar desde</h3><div class="mods">${MODELOS.map((m,i)=>`<button data-k="mod" data-v="${i}"><b>${m[0]}</b><small>${m[1]}</small></button>`).join('')}</div>${a.length?`<h3 style="margin-top:22px">Historial</h3><p>Los ${MAXH} últimos que cambiaste por otro o compartiste.</p>${listaD(a)}`:''}`}
 const y=$('eC').scrollTop,k0=$('eC').dataset.k;$('eC').innerHTML=h;$('eC').dataset.k=tab;$('eC').scrollTop=k0===tab?y:0;if(foco){const b=$('eC').querySelector(foco);foco='';if(b)b.focus({preventScroll:true})}marca()}
const esc=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');let foco='',selA=0;const NIC=['Sin icono','Cerveza','Café','Pizza','Pan','Restaurante','Tienda','Ropa','Peluquería','Taller','Obras','Casa','Coches','Informática','Música','Fútbol'];
/* contorno de la pieza elegida */
const gSel=nuevoG(),mSel=new T.MeshBasicMaterial({color:0xffd23f,side:T.DoubleSide,fog:false});
function marca(){limpia(gSel);if(modo!=='editar'||tab!=='gradas')return;const z=sel.z,[a,b]=Z[z],t=sel.t;let d,y,d2,y2;
 if(t==='cub'){if(!mio.cub[z])return;const h=alza(z,mio);d=7.2;y=30+h;d2=35.2;y2=24.8+h}else{if(t===3&&!mio.t4[z]||esEsq(z)&&!mio.esq[z])return;const k=[T1,T2,T3,z==='W'?T4W:T4][t];d=k.d-.2;y=k.y+.95;d2=fin(k)+.15;y2=alto(k)+.95}
 for(const[p,r]of[[d,y],[d2,y2]])barrido(a,b,[[p-.12,r],[p+.12,r],[p+.12,r+.3],[p-.12,r+.3],[p-.12,r]],mSel,{en:gSel}).castShadow=false;const l=[];for(const th of[a,b])l.push([Q(th,d,y+.15),Q(th,d2,y2+.15)]);barras(l,[.24,.3],mSel,gSel,false)}

$('eC').onclick=e=>{const b=e.target.closest('button');if(!b||b.classList.contains('ent'))return;if(b.dataset.ab||b.dataset.bo)return abreDis(b);if(b.dataset.gua)return guardaDis($('dN').value.replace(/\s+/g,' ').trim()||libre());if(b.dataset.an){const a=b.dataset.an;if(a==='mas'){selA=mio.anu.length;edita(c=>{const i=c.anu.length%4;c.anu.push(['TU NEGOCIO',[0,7,10,2][i],[2,2,3,0][i],0])});const t=$('tA');t.focus();t.select()}else{selA=+a;pintaEd()}return}const{k,v,z,t}=b.dataset,n=+v;
 foco=k?`[data-k="${k}"]${v!==undefined?`[data-v="${v}"]`:''}`:z?`[data-z="${z}"]`:t?`[data-t="${t}"]`:'';
 if(z){sel.z=z;if(sel.t==='cub'&&!mio.cub[z]||sel.t===3&&!mio.t4[z])sel.t=0;mira();pintaEd();return}
 if(t!==undefined){sel.t=t==='cub'?t:+t;pintaEd();return}
 const c=mio,Zs=sel.z,Ts=sel.t;
 if(k==='cub')sel.t=c.cub[Zs]?0:'cub';if(k==='t4')sel.t=c.t4[Zs]?0:3;
 if(k==='mod'){const o=MODELOS[n][2]();sustituye(c=>{for(const x in o)if(x!=='anu')c[x]=o[x]});return}
 edita(c=>{if(k==='esq'){c.esq[Zs]=n;if(n!==2)c.t4[Zs]=0;if(!n||n!==2&&sel.t===3)sel.t=0}
  else if(k==='cub')c.cub[Zs]=c.cub[Zs]?0:1;else if(k==='t4')c.t4[Zs]=c.t4[Zs]?0:1;
  else if(k==='cubAll')for(const z of ZO)c.cub[z]=n;else if(k==='t4All')for(const z of ZO)c.t4[z]=n;
  else if(k==='pat'){c.s[Zs][Ts][2]=n;if(n&&c.s[Zs][Ts][1]===c.s[Zs][Ts][0])c.s[Zs][Ts][1]=c.s[Zs][Ts][0]===2?0:2}else if(k==='cA')c.s[Zs][Ts][0]=n;else if(k==='cB')c.s[Zs][Ts][1]=n;
  else if(k==='cop'){const s=c.s[Zs][Ts];for(const z of ZO)for(let i=0;i<4;i++)if(v==='t'||v==='g'&&z===Zs||v==='a'&&i===Ts)c.s[z][i]=[...s]}
  else if(k==='aI')c.anu[selA][3]=n;else if(k==='aT')c.anu[selA][2]=n;else if(k==='aF')c.anu[selA][1]=n;else if(k==='aQ'){c.anu.splice(selA,1);if(!c.anu.length&&c.lE===3)c.lE=0}
  else if(k==='mas')c.mas=c.mas?0:1;else if(k==='cin')c.cin=c.cin?0:1;else if(k==='gl'||k==='gv')c[k]=Math.max(0,Math.min(15,c[k]+n));else if(k.startsWith('ex'))c.ex^=+k.slice(2);else if(k==='camp')c.cam=n;else c[k]=n});};
$('eC').onkeydown=e=>{if(e.key==='Enter'&&e.target.id==='dN')$('eC').querySelector('[data-gua]').click()};
$('eC').oninput=e=>{const i=e.target,k=i.dataset.tx;if(!k)return;const lar={nom:38,led:28,mar:14,anu:22}[k],s=limpiaTx(i.value,lar||14,k==='led'||k==='mar'||k==='anu');if(i.value!==s){const p=i.selectionStart;i.value=s;i.setSelectionRange(p,p)}edita(c=>{if(k==='anu')c.anu[selA][0]=s;else lar?c[k]=s:c.tx[k]=s},false,true);if(k==='anu')$('eC').querySelector(`[data-an="${selA}"] span`).textContent=s||'Sin texto';if(!lar&&camZ!==k){camZ=k;mira(k)}};
$('eC').addEventListener('focusout',()=>otra=false);let camZ='';
$('eTabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;tab=b.dataset.tab;camZ='';mira();pintaEd();$('eTabs').querySelector('[aria-selected=true]').focus({preventScroll:true})};
function salta(de,a){const x=de.pop();if(!x)return;a.push(codifica(mio));mio=decodifica(x);otra=false;tocado=true;aplica(mio,true);luz(['dia','tarde','noche'][mio.luz]);publico(mio.gente);guarda();pintaEd()}
$('des').onclick=()=>salta(hist,reha);$('reh').onclick=()=>salta(reha,hist);
$('azar').onclick=()=>sustituye(azar);
$('rest').onclick=()=>{const o=base(false);if(codifica(o)===codifica(mio)){avisa('Ya tienes el estadio de hoy, sin cambios.');return}avisa(sustituye(c=>{for(const x in o)c[x]=o[x]})?'Vuelves al estadio de hoy. El anterior está en Diseños, en el historial.':'Vuelves al estadio de hoy.')};
$('listo').onclick=()=>{entrar('tour');tramo=0;tt=0;marcha=!quieto;corte=1;boton();ficha(true)};
$('crear').onclick=$('crear0').onclick=()=>{ponEst('mio');entrar('editar')};

/* cámara en órbita: ángulo, altura, distancia */
const orb={a:2.4,e:.62,d:215,x:0,y:6,z:0},orT={...orb},CZ={E:0,SE:.8,S:q,SW:2.35,W:Math.PI,NW:-2.35,N:-q,NE:-.8};
function mira(z){const ver=innerWidth<641?1.32:1;z=z||(tab==='gradas'?sel.z:null);let a,e,d;if(z){a=CZ[z]+Math.PI;e=.6;d=165;if(sel.t==='cub'){e=.75;d=205}}else if(tab==='fachada'){a=1.95;e=.16;d=185}else if(tab==='leds'){a=2.55;e=.27;d=54/ver}else if(tab==='campo'){a=Math.PI+.5;e=1;d=175}else if(tab==='extras'){a=1.85;e=.3;d=205}else if(tab==='letras'){a=Math.PI;e=.6;d=165}else{a=2.3;e=.55;d=235}
 orT.x=!z&&tab==='leds'?14:0;orT.z=!z&&tab==='leds'?-8:0;orT.y=!z&&tab==='leds'?4:6;inerX=inerZ=0;orT.e=e;orT.d=d*ver;const dl=Math.atan2(Math.sin(a-orT.a),Math.cos(a-orT.a));orT.a+=dl}
let inerX=0,inerZ=0;
function orbita(dt){if(inerX||inerZ){const f=Math.exp(-dt*4.5);orT.x+=inerX*dt;orT.z+=inerZ*dt;orb.x+=inerX*dt;orb.z+=inerZ*dt;inerX*=f;inerZ*=f;if(Math.hypot(inerX,inerZ)<.3)inerX=inerZ=0}
 const R0=Math.hypot(orT.x,orT.z);if(R0>560){orT.x*=560/R0;orT.z*=560/R0}
 const k=quieto?1:1-Math.exp(-dt*9);for(const i in orb)orb[i]+=(orT[i]-orb[i])*k;ponCam()}
/* coloca la cámara; si queda bajo tierra, la sube */
function ponCam(){const c=Math.cos(orb.e)*orb.d,x=orb.x+Math.cos(orb.a)*c,z=orb.z+Math.sin(orb.a)*c;cam.position.set(x,Math.max(orb.y+Math.sin(orb.e)*orb.d,(dentro(x,z)?0:AL(x,z))+1.5),z);cam.up.set(0,1,0);cam.lookAt(orb.x,orb.y,orb.z);cam.updateMatrixWorld();$('norte').firstElementChild.style.transform=`rotate(${-(orb.a-1.718)}rad)`;const t=orT.e>1.2?'3D':'2D';if($('v3').textContent!==t)$('v3').textContent=t}
/* punto de la escena que hay bajo una posición de la pantalla */
const rM=new T.Raycaster,nd=new T.Vector2;
function rayo(x,y){nd.set(x/innerWidth*2-1,1-y/innerHeight*2);rM.setFromCamera(nd,cam);return rM.ray}
function apunta(x,y){const o=rayo(x,y);let g=null;if(o.direction.y<-.004){let h=0,t=0;for(let i=0;i<6;i++){t=(h-o.origin.y)/o.direction.y;h=AL(o.origin.x+o.direction.x*t,o.origin.z+o.direction.z*t)}if(t>0&&t<1400)g=o.at(t,new T.Vector3);if(g&&dentro(g.x,g.z,30))g=null}
 const p=rM.intersectObjects(PIC.filter(m=>m.parent&&visto(m)),false)[0];if(p&&(!g||p.distance<g.distanceTo(o.origin)))return p.point.clone();return g||o.at(Math.min(400,Math.max(40,orb.d)),new T.Vector3)}
/* zoom hacia el cursor: el punto señalado no se mueve de su sitio */
let pZ=null,zX=0,zY=0,zT=0;
function zumA(x,y,f){const n=performance.now();if(!pZ||n-zT>350||Math.hypot(x-zX,y-zY)>6)pZ=apunta(x,y);zT=n;zX=x;zY=y;inerX=inerZ=0;
 if(f>1&&orT.d*f>620)f=Math.max(1,620/orT.d);
 if(f<1&&orT.d*f<9){const d=pZ.clone().sub(cam.position),l=d.length();if(l<3)return;d.multiplyScalar(Math.min(l-2.5,Math.max(1.5,l*(1-f)))/l);orT.x+=d.x;orT.y+=d.y;orT.z+=d.z}
 else{orT.x=pZ.x+(orT.x-pZ.x)*f;orT.y=pZ.y+(orT.y-pZ.y)*f;orT.z=pZ.z+(orT.z-pZ.z)*f;orT.d*=f}
 orT.y=Math.max(0,Math.min(45,orT.y))}
const gira=(a,e)=>{orT.a+=a;orT.e=Math.max(.02,Math.min(1.55,orT.e+e));if(!quieto){orb.a=orT.a;orb.e=orT.e}};
const plano=new T.Plane(new T.Vector3(0,1,0),0),pI=new T.Vector3;
/* arrastre: lo que coges con el cursor te sigue */
function arrastra(g,x,y){const o=rayo(x,y);plano.constant=-g.y;if(!o.intersectPlane(plano,pI))return[0,0];let a=g.x-pI.x,b=g.z-pI.z;const l=Math.hypot(a,b),m=orb.d*.5+12;if(l>m){a*=m/l;b*=m/l}orT.x+=a;orT.z+=b;orb.x+=a;orb.z+=b;ponCam();return[a,b]}
/* pasar de cualquier vista al modo mapa sin saltos */
function aMapa(){const p=cam.position,d=new T.Vector3;cam.getWorldDirection(d);let t=apunta(innerWidth/2,innerHeight/2),l=t.distanceTo(p);if(d.y>-.03||l>420){l=Math.min(l,60);t=p.clone().addScaledVector(d,l)}t.y=Math.max(0,Math.min(45,t.y));const w=p.clone().sub(t);l=Math.max(4,w.length());orT.x=t.x;orT.y=t.y;orT.z=t.z;orT.d=l;orT.e=Math.max(.02,Math.min(1.55,Math.asin(Math.max(-1,Math.min(1,w.y/l)))));orT.a=Math.atan2(w.z,w.x);Object.assign(orb,orT);inerX=inerZ=0;pZ=null}
/* tocar una pieza */
const ray=new T.Raycaster,pt=new T.Vector2;
function pincha(x,y){pt.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(pt,cam);const h=ray.intersectObjects(PIC.filter(m=>m.parent&&visto(m)),false)[0];if(!h)return;const[k,z,t]=h.object.userData.p;
 if(k==='g'){tab='gradas';sel={z,t}}else if(k==='z'){tab='gradas';sel={z,t:0}}else if(k==='c'){tab='gradas';sel={z,t:'cub'}}else if(k==='p'||k==='a')tab='fachada';else if(k==='f')tab='campo';else if(k==='l')tab='leds';else if(k==='t')tab='extras';pintaEd()}

/* --- compartir --- */
/* el diseño viaja en la dirección: /e/<codigo> */
const enlace=()=>location.origin+'/e/'+codifica(mio);
let foto='';
function haceFoto(peq){const p=cam.position.clone(),r=cam.quaternion.clone(),pr=R.getPixelRatio(),v0=gSel.visible;gSel.visible=false;for(const x of cae)x.g.position.y=x.g.userData.y||0;cae.length=0;R.shadowMap.needsUpdate=true;R.setPixelRatio(1);R.setSize(1200,675,false);cam.clearViewOffset();cam.aspect=16/9;cam.fov=40;cam.updateProjectionMatrix();cam.position.set(-138,112,150);cam.lookAt(0,3,4);R.render(S,cam);
 const c=document.createElement('canvas'),x=c.getContext('2d'),deja=()=>{gSel.visible=v0;R.setPixelRatio(pr);cam.position.copy(p);cam.quaternion.copy(r);talla()};
 if(peq){c.width=256;c.height=144;x.imageSmoothingQuality='high';x.drawImage(R.domElement,0,0,256,144);deja();return c.toDataURL('image/jpeg',.72)}
 c.width=1200;c.height=675;x.drawImage(R.domElement,0,0,1200,675);x.fillStyle='#c4122f';x.fillRect(0,603,1200,72);x.fillStyle='#fff';x.textBaseline='middle';x.font='700 38px "Barlow Condensed",Arial Narrow,sans-serif';x.fillText(mio.nom.trim()||'MI ESTADIO',28,641,760);x.textAlign='right';x.font='600 24px Barlow,Arial,sans-serif';x.fillText('Los Cármenes a vista de dron',1172,641);
 deja();return c.toDataURL('image/jpeg',.88)}
$('comp').onclick=()=>{archiva();mio.luz={dia:0,tarde:1,noche:2}[luzK];mio.gente=$('publico').getAttribute('aria-pressed')==='true'?1:0;guarda();foto=haceFoto();$('cF').src=foto;delete $('bDuelo').dataset.ir;$('bDuelo').textContent='Presentarlo al duelo';const u=enlace(),m='He montado mi propio Los Cármenes. Míralo:';$('cU').value=u;$('cW').href='https://wa.me/?text='+encodeURIComponent(m+' '+u);$('cX').href='https://twitter.com/intent/tweet?text='+encodeURIComponent(m)+'&url='+encodeURIComponent(u);$('cC').textContent='Copiar enlace';$('dCom').showModal()};
$('cC').onclick=async()=>{try{await navigator.clipboard.writeText($('cU').value);$('cC').textContent='Copiado'}catch(e){$('cU').focus();$('cU').select();$('cC').textContent='Selecciónalo y copia'}};
$('gFoto').onclick=()=>{const a=document.createElement('a');a.href=foto;a.download='mi-estadio.jpg';a.click()};
/* menú de compartir del móvil, con la foto si el teléfono lo admite */
if(navigator.share){$('gMas').hidden=false;$('gMas').onclick=async()=>{const d={title:'Mi Los Cármenes',text:'He montado mi propio Los Cármenes. Míralo:',url:$('cU').value};try{const b=atob(foto.split(',')[1]),f=new File([Uint8Array.from(b,c=>c.charCodeAt(0))],'mi-estadio.jpg',{type:'image/jpeg'});if(navigator.canShare?.({files:[f]}))d.files=[f]}catch(e){}try{await navigator.share(d)}catch(e){}}}
$('cCer').onclick=()=>$('dCom').close();$('dCom').onclick=e=>{if(e.target===$('dCom'))$('dCom').close()};
/* llegar con un diseño en el enlace */
function llega(){let c=decodifica(location.pathname.startsWith('/e/')?location.pathname.slice(3):location.hash.slice(1));if(!c)return false;if(new URLSearchParams(location.search).has('duelo'))c=sinTextos(c);if(mio&&codifica(mio)!==codifica(c)){archiva();hist.push(codifica(mio));reha.length=0}mio=c;tocado=false;nomD='';deEnlace=true;ponEst('mio');return true}
addEventListener('hashchange',()=>{if(llega()&&modo==='editar')pintaEd()});
$('hoy').onclick=()=>ponEst('hoy');$('amp').onclick=()=>ponEst('amp');$('mioB').onclick=()=>{const n=!mio;ponEst('mio');if(n)entrar('editar')};
document.querySelectorAll('[data-luz]').forEach(b=>b.onclick=()=>luz(b.dataset.luz));
/* apoyo: pon aquí tu dirección de Buy Me a Coffee y aparecerán los botones */
const CAFE=CFG.cafe||'https://buymeacoffee.com/carlosgiil97';if(CAFE)document.querySelectorAll('.cafe').forEach(e=>{e.hidden=false;if(e.tagName==='A')e.href=CAFE});
$('cafe').onclick=()=>$('dCafe').showModal();$('cafX').onclick=$('cafN').onclick=()=>$('dCafe').close();$('dCafe').onclick=e=>{if(e.target===$('dCafe')||e.target.closest('a'))$('dCafe').close()};
/* --- duelo de estadios: la página de votar es /duelo; aquí solo se presenta el diseño, sin nada escrito por nadie --- */
const sinTextos=c=>{c=JSON.parse(JSON.stringify(c));c.tx={E:'',S:'',W:'',N:''};c.nom=c.led=c.mar='';c.anu=[];return c};
if(CFG.duelo){document.querySelectorAll('.duelo').forEach(a=>a.hidden=false);$('alDuelo').hidden=false;
 $('bDuelo').onclick=async()=>{const b=$('bDuelo'),t=$('tDuelo'),c=codifica(sinTextos(mio));if(b.dataset.ir){location.href='/duelo';return}b.disabled=true;b.textContent='Enviando…';
  let r=null;try{r=await(await fetch(CFG.duelo.url+'/rest/v1/rpc/carmenes_presentar',{method:'POST',headers:{apikey:CFG.duelo.clave,'content-type':'application/json'},body:JSON.stringify({p_codigo:c})})).json()}catch(e){}
  b.disabled=false;if(r?.ok){try{const l=JSON.parse(localStorage.getItem('lc-duelo')||'[]').filter(x=>x!==c);l.unshift(c);localStorage.setItem('lc-duelo',JSON.stringify(l.slice(0,40)))}catch(e){}b.dataset.ir=1;b.textContent='Ir a votar';t.textContent=r.nuevo?'Ya está dentro. En el duelo verás cómo le va.':'Ese estadio ya estaba en el duelo.'}
  else{b.textContent='Presentarlo al duelo';t.textContent=r?.error==='limite'?'Has presentado muchos hoy. Prueba mañana.':r?.error==='cerrado'?'El duelo está parado ahora mismo.':'No se ha podido enviar. Mira tu conexión y prueba otra vez.'}}}
const abreMenu=v=>{$('menu').hidden=!v;$('mMenu').setAttribute('aria-expanded',v)};$('mMenu').onclick=()=>abreMenu($('menu').hidden);
$('publico').onclick=()=>publico($('publico').getAttribute('aria-pressed')!=='true');
$('info').onclick=()=>$('dlg').showModal();$('cerrar').onclick=()=>$('dlg').close();$('dlg').onclick=e=>{if(e.target===$('dlg'))$('dlg').close()};

/* ---------- recorrido ---------- */
const PAR=[
 {t:'El Zaidín desde el aire',p:[-205,74,-112],m:[12,14,12],s:0,h:'Se inauguró el 16 de mayo de 1995. Tiene 19.336 localidades fijas. A su lado está el Palacio de Deportes y, al fondo, Sierra Nevada.'},
 {t:'Entrada principal',p:[-99,9,31],m:[-73,11.5,0],v:[[-185,42,-24]],s:7,h:'El frente de Tribuna da a Pintor Manuel Maldonado. Debajo del paseo elevado hay un soportal que da al aparcamiento.',a:'La piel de triángulos rodea la entrada principal. La cubierta de Tribuna se mantiene.'},
 {t:'Puerta de la Afición',p:[-1,7.6,131],m:[-2,12,100],v:[[-140,34,120],[-50,18,168]],s:10,h:'Son los accesos 6 y 7, detrás del Fondo Sur, donde entra la grada de animación. Ya está repintada de rojo y negro.',a:'El proyecto recupera el arco del antiguo Los Cármenes, con tres curvas.'},
 {t:'Sobre el césped',p:[-27,4,4],m:[40,7,0],v:[[4,44,118],[0,40,84],[-14,14,42]],s:10,h:'El campo mide 105 × 68 metros. El nombre del club se lee en las butacas de Preferencia.'},
 {t:'Preferencia',p:[10,11,-14],m:[60,13,4],s:6,h:'Como el resto de gradas, tiene tres anillos de 12, 6 y 9 filas. Encima están las cabinas añadidas en Primera.',a:'Gana un cuarto anillo de 1.468 asientos, apoyado en una estructura nueva por fuera.'},
 {t:'Tribuna y su cubierta',p:[4,13,24],m:[-52,17,-2],v:[[14,16,6]],s:7,h:'Es la única grada cubierta. El techo tiene perfil de ala de avión y se apoya detrás en puntales granates.',a:'El proyecto añade asientos en Tribuna y conserva la cubierta actual.'},
 {t:'Una esquina',p:[14,14,26],m:[46,12,68],s:6,h:'Las esquinas nacieron abiertas. Hoy las llenan gradas supletorias, unas 2.300 butacas que se desmontarán al acabar la temporada.',a:'Las esquinas quedan cerradas y unen las cuatro gradas en un solo graderío.'},
 {t:'La vista desde tu asiento',p:[65.2,19.9,16],m:[-30,3,-8],v:[[30,24,30]],s:7,h:'Última zona del tercer anillo de Preferencia, con Tribuna enfrente.'},
 {t:'Torre de luz',p:[22,41,44],m:[61,41,80],v:[[34,34,12]],s:7,h:'Cuatro mástiles inclinados hacia el campo, con una jaula ovalada de focos. Son la silueta más reconocible del estadio.'},
 {t:'Despedida',p:[-95,112,190],m:[0,4,0],v:[[30,78,110]],s:9,h:'Pulsa Explorar para moverte tú, o cambia entre Hoy y Ampliado para comparar.'}];
const pts=[],mir=[],idx=[];PAR.forEach((p,i)=>{for(const v of p.v||[]){pts.push(new T.Vector3(...v));mir.push(null)}idx.push(pts.length);pts.push(new T.Vector3(...p.p));mir.push(new T.Vector3(...p.m))});
for(let i=0;i<mir.length;i++)if(!mir[i]){let a=i,b=i;while(!mir[a])a--;while(!mir[b])b++;mir[i]=mir[a].clone().lerp(mir[b],(i-a)/(b-a));mir[i].usado=1}
const cP=new T.CatmullRomCurve3(pts,false,'catmullrom',.5),cM=new T.CatmullRomCurve3(mir,false,'catmullrom',.3),U=k=>k/(pts.length-1);
/* ================= GOLES =================
   Recreaciones a partir de crónicas. Coordenadas de ataque: X hacia la derecha del que ataca, Y metros hasta la línea de gol.
   b: balón [t,X,Y,alto,comba]  j: protagonistas [nombre,equipo(0 Granada,1 rival,2 portero rival),[[t,X,Y]…],{g golpeo,s salto,d estirada}]
   o: los demás [equipo,X,Y,X final,Y final] */
const GOLES=[
 {q:'Brahimi',r:'Barcelona',m:'0-0',f:'12 de abril de 2014, minuto 16',k:[1,0],c:['#1f3f8f','#8e1638','#1f3f8f'],p:'#d7d24a',
  h:'Song pierde el balón en la medular. Pasa por Piti y Fran Rico, que filtra un pase raso. Brahimi aguanta a Montoya y bate a Pinto por el palo corto.',u:['ESPN / EFE','https://espndeportes.espn.com/futbol/reporte/_/juegoId/372889','Bleacher Report','https://bleacherreport.com/articles/2025868-granada-vs-barcelona-score-grades-and-post-match-reaction'],
  b:[[0,5,49],[.9,3,47],[2,-1,42],[2.9,-1.5,40],[4.6,-9,21],[6.3,-7.2,10.5],[6.75,-3.3,0,.35],[6.9,-3,-1.6,.5],[7.5,-2.8,-1.2,.12]],T:6.75,
  j:[['Song',1,[[0,5,50],[1,4,49],[3,1,46],[6,0,36]]],['Piti',0,[[0,2,44],[.9,2.6,46.5],[3,6,40],[6.5,9,20]],{g:1}],['Fran Rico',0,[[0,-3,46],[2,-1.4,42.6],[2.9,-1.6,40.7],[6,-2,28]],{g:2.9}],['Brahimi',0,[[0,-15,44],[2.6,-12,35],[4.6,-9.2,21.6],[6.2,-7.4,11.2],[7,-6.4,8]],{g:6.3}],['Montoya',1,[[0,-14,38],[2.6,-11,32],[4.6,-7.4,20.6],[6.3,-5.7,10],[7,-5,7]]],['Pinto',2,[[0,0,3],[4.6,-1.6,4.5],[6.2,-3.2,4.6]],{d:[6.45,1]}]],
  o:[[0,14,46,13,20],[0,5,38,3,18],[0,-20,55,-17,38],[0,18,58,18,46],[0,2,62,1,54],[1,7,33,2,17],[1,1,33,-2,18],[1,18,37,14,21],[1,10,48,7,32],[1,-6,51,-5,34],[1,16,62,12,50]]},
 {q:'Azeez',r:'Barcelona',m:'0-0',f:'21 de septiembre de 2019, minuto 2',k:[1,0],c:['#f0d94a','#f0d94a','#23407f'],p:'#6fc46a',
  h:'Soldado le roba el balón a Junior y se lo da a Puertas. Su centro, desviado, cruza el área y Azeez cabecea casi en la línea, en el segundo palo.',u:['Sky Sports','https://www.skysports.com/football/granada-vs-barcelona/report/415676','FC Barcelona','https://www.fcbarcelona.com/en/football/first-team/news/1353544/granada-2-0-fc-barcelona-beaten-in-andalusia'],
  b:[[0,22,31],[1.1,20,28],[2.3,23,16],[3.5,20,8],[3.75,15.5,6.8,1.1],[4.95,-3,1.7,2.15,2.2],[5.15,-3.1,0,1.95],[5.25,-3,-1.6,1.7],[5.9,-2.8,-1.2,.12]],T:5.15,
  j:[['Junior',1,[[0,22,30],[1.2,20.5,27],[3.5,19,14]]],['Soldado',0,[[0,16,30],[1.1,19.6,28.4],[3,13,17],[5,5,8]],{g:1.1,n:9}],['Puertas',0,[[0,26,27],[2.3,23.2,16.8],[3.5,20.3,8.8],[5,19,8]],{g:3.5,n:10}],['Azeez',0,[[0,1,34],[2.5,-2,19],[4.7,-3.2,2.6],[5.6,-3.8,1.6]],{s:4.72,n:12}],['Ter Stegen',2,[[0,0,4],[3.4,2.6,2],[4.8,-.8,1.4]],{d:[4.95,-1]}]],
  o:[[0,-16,32,-10,10],[0,8,38,6,22],[0,-4,44,-3,26],[0,18,48,14,30],[0,-20,52,-18,38],[1,15,23,13.5,7],[1,6,22,3.2,4.4],[1,-2,23,-.6,5],[1,-14,24,-7,5.6],[1,4,34,3,14],[1,-7,36,-4,16],[1,12,40,9,20]]},
 {q:'Vadillo, de penalti',r:'Barcelona',m:'1-0',f:'21 de septiembre de 2019, minuto 66',k:[2,0],c:['#f0d94a','#f0d94a','#23407f'],p:'#6fc46a',
  h:'El VAR señala mano de Arturo Vidal. Vadillo golpea con la derecha, raso y a la izquierda.',u:['LaLiga','https://www.laliga.com/en-GB/match/temporada-2019-2020-laliga-santander-granada-cf-fc-barcelona-5','FC Barcelona','https://www.fcbarcelona.es/es/futbol/primer-equipo/noticias/1353544/granada-fc-barcelona-derrota-inesperada-2-0'],
  b:[[0,0,11],[3.2,0,11],[3.7,-3.1,0,.2],[3.82,-3.1,-1.7,.35],[4.5,-2.9,-1.3,.12]],T:3.7,
  j:[['Vadillo',0,[[0,2.4,16.5],[1.8,2.4,16.5],[3.15,.35,11.5],[4,-.6,9]],{g:3.2,n:7}],['Ter Stegen',2,[[0,0,.4],[3.1,0,.5]],{d:[3.25,1]}]],
  o:[[0,-7,18.5,-4,9],[0,7,18.5,4,10],[0,-13,19,-9,12],[0,3,21,2,14],[0,14,24,12,18],[0,-4,34,-3,26],[0,10,42,8,34],[1,-9,18.6,-5,8],[1,9.4,18.6,6,8],[1,-2,20.4,-1,12],[1,12,20,9,12],[1,-15,22,-12,16],[1,5,28,4,20],[1,0,40,0,34]]},
 {q:'Carlos Fernández',r:'Athletic',m:'0-0',f:'5 de marzo de 2020, minuto 48',k:[1,0],c:['#23232b','#23232b','#23232b'],p:'#e58a2b',
  h:'Semifinal de Copa. Machís centra al área y Carlos Fernández cabecea desde el centro, abajo y a la derecha.',ap:'La banda del centro es la habitual de Machís, la izquierda.',u:['LaLiga','https://www.laliga.com/partido/temporada-2019-2020-copa-del-rey-granada-cf-athletic-club-7','VAVEL','https://www.vavel.com/es/futbol/2020/03/05/granada-cf/1016474-el-athletic-despierta-al-granada-cf-de-su-sueno.html'],
  b:[[0,-27,34],[1.6,-26,22],[3,-23,14.5],[4.55,.6,9.6,2.25,3],[5.15,3.2,0,.35],[5.25,3.15,-1.6,.5],[5.9,3,-1.2,.12]],T:5.15,
  j:[['Machís',0,[[0,-27.5,35],[1.6,-26.4,22.7],[3,-23.4,15.2],[4.5,-21,13]],{g:3,n:23}],['Carlos Fernández',0,[[0,3,34],[2.4,3.5,20],[4.4,.7,10.3],[5.4,1,7.6]],{s:4.28,n:24}],['Unai Simón',2,[[0,-1,3],[3,-1.8,2],[4.6,-.2,2]],{d:[4.75,-1]}]],
  o:[[0,14,33,8,9],[0,-10,40,-8,22],[0,6,46,5,27],[0,22,46,17,20],[0,-20,52,-18,34],[1,-24,24,-20.5,12.5],[1,-7,26,-4,8],[1,2,25,1.6,8.4],[1,8,26,6,7],[1,16,28,10.5,8],[1,-8,36,-7,16],[1,5,37,3,17],[1,12,46,10,30]]},
 {q:'Germán',r:'Athletic',m:'1-0',f:'5 de marzo de 2020, minuto 76',k:[2,0],c:['#23232b','#23232b','#23232b'],p:'#e58a2b',
  h:'Machís saca un córner. Germán salta por encima de Unai Núñez y marca desde muy cerca, abajo, junto al palo izquierdo.',ap:'Las crónicas no dicen desde qué esquina se sacó.',u:['LaLiga','https://www.laliga.com/partido/temporada-2019-2020-copa-del-rey-granada-cf-athletic-club-7','Deia','https://www.deia.eus/athletic/2020/03/05/athletic-estara-final-copa-sevilla/1022615.html'],
  b:[[0,-33.6,.4],[2,-33.6,.4],[3.75,-.9,4.6,2.45,3.4],[4.2,-3.2,0,.3],[4.3,-3.15,-1.5,.45],[4.9,-3,-1.2,.12]],T:4.2,
  j:[['Machís',0,[[0,-37,3.2],[.9,-37,3.2],[1.95,-34,.8],[3.4,-31,3]],{g:2,n:23}],['Germán',0,[[0,5,15],[2,4.4,13.6],[3.6,-.7,5.4],[4.5,-1.1,3.8]],{s:3.42,n:6}],['Unai Núñez',1,[[0,4,13.2],[2,3.6,12.4],[3.6,.5,4.7],[4.5,0,3.6]],{s:3.55}],['Unai Simón',2,[[0,-.6,1.2],[2.4,-.6,1.4],[3.6,.6,2.2]],{d:[3.8,1]}]],
  o:[[0,8,13,4,5.4],[0,1,14.5,2,7],[0,-3,12,-4.5,4],[0,-6,20,-5,16],[0,10,22,8,18],[0,2,40,2,38],[1,-3.3,1,-3.2,1.2],[1,7,11.8,3.4,4.4],[1,0,12.6,1,6],[1,-4.6,7,-5,4.8],[1,-7,16,-6,13],[1,3,9,2.6,3.4],[1,9,17,7,15],[1,0,34,0,30]]},
 {q:'Yangel Herrera',r:'Nápoles',m:'0-0',f:'18 de febrero de 2021, minuto 19',k:[1,0],c:['#e9edf0','#e9edf0','#e9edf0'],p:'#3aa0c9',
  h:'Ida de dieciseisavos de la Europa League. Kenedy centra desde la derecha y Herrera, solo en el segundo palo, marca de cabeza.',u:['UEFA','https://es.uefa.com/uefaeuropaleague/news/0266-119bf29d2cf5-9af4fef4cf36-1000/','Trivela','https://trivela.com.br/europa/liga-europa/o-granada-teve-bem-mais-fome-de-bola-e-largou-com-uma-otima-vantagem-no-duelo-contra-o-napoli/'],
  b:[[0,27,32],[1.6,25,23],[2.8,21,17.5],[4.5,-4.2,5.2,2.2,3.6],[4.95,-2.5,0,1.1],[5.06,-2.4,-1.7,1.1],[5.75,-2.3,-1.2,.12]],T:4.95,
  j:[['Kenedy',0,[[0,27.6,33],[1.6,25.4,23.8],[2.8,21.4,18.3],[4.4,19,17]],{g:2.8,n:24}],['Yangel Herrera',0,[[0,-6,36],[2.4,-7,20],[4.3,-4.4,6],[5.4,-3.8,3.6]],{s:4.24,n:21}],['Meret',2,[[0,1,3.4],[2.8,1.6,2],[4.5,-1.2,1.6]],{d:[4.6,1]}]],
  o:[[0,3,27,2,8],[0,-20,34,-14,15],[0,10,42,9,25],[0,24,46,24,30],[0,-14,52,-12,36],[1,24,25,18.5,14.6],[1,8,24,5,6.5],[1,1,24,1.5,6],[1,-9,25,-1.4,6.6],[1,6,35,6,15],[1,-3,36,-5,14],[1,15,38,13,20],[1,0,52,0,36]]},
 {q:'Kenedy',r:'Nápoles',m:'1-0',f:'18 de febrero de 2021, minuto 21',k:[2,0],c:['#e9edf0','#e9edf0','#e9edf0'],p:'#3aa0c9',
  h:'Dos minutos después, a la contra. Machís conduce por todo el campo de ataque, abre a la izquierda y Kenedy define.',ap:'El lado de la portería al que va el disparo es una suposición.',u:['UEFA','https://es.uefa.com/uefaeuropaleague/news/0266-119bf29d2cf5-9af4fef4cf36-1000/','Trivela','https://trivela.com.br/europa/liga-europa/o-granada-teve-bem-mais-fome-de-bola-e-largou-com-uma-otima-vantagem-no-duelo-contra-o-napoli/'],
  b:[[0,4,56],[5.4,1,19],[6.4,-9.5,12.5],[7,-9,10.6],[7.5,3,0,1.1,.3],[7.6,2.9,-1.6,1.1],[8.3,2.7,-1.2,.12]],T:7.5,
  j:[['Machís',0,[[0,4.2,57],[2.7,3.2,37.6],[5.4,1.2,19.8],[7,2,15]],{g:5.4,n:11}],['Kenedy',0,[[0,-17,55],[2.7,-15,36],[5,-12,18],[6.9,-9.2,11.4],[7.8,-7.6,9]],{g:7,n:24}],['Meret',2,[[0,0,6],[5.4,-.6,4.4],[6.9,-3,3.8]],{d:[7.15,-1]}]],
  o:[[0,16,54,11,16],[0,0,64,0,38],[0,-10,66,-8,44],[0,12,70,10,48],[1,9,42,4.4,15.6],[1,-4,41,-3.4,12.6],[1,-15,46,-7.2,13],[1,12,60,8,26],[1,1,66,-1,28],[1,-8,64,-8,27],[1,20,58,14,24]]}];

const gGol=new T.Group;gGol.visible=false;S.add(gGol);
const GO={i:0,t:0,v:1,cam:'tv',on:false,fin:0,golpe:false,gente:0,L:new T.Vector3(),jug:[],et:[]};
const aM=(X,Y,h=0)=>[-X,h,52.78-Y];
{/* cada jugador son huesos animados; las mallas se dibujan por equipos de una vez, para que vaya fino en el móvil */
 const PIEL=0xb88a69,q4=new T.Vector3,tela=(x,a,b,ho)=>{for(let i=0;i<8;i++)for(const k of[0,1]){x.fillStyle=(i&1)===k?a:b;ho?x.fillRect(0,i*16,256,16):x.fillRect(i*32,0,32,128)}x.lineWidth=5;for(let i=0;i<16;i++){x.strokeStyle=i&1?'rgba(0,0,0,.07)':'rgba(255,255,255,.08)';x.beginPath();x.moveTo(i*17,128);x.quadraticCurveTo(i*17+14,80,i*17+(i%3-1)*22,20);x.stroke()}x.fillStyle='rgba(0,0,0,.14)';x.fillRect(0,0,256,5);x.fillRect(0,122,256,6)};
 GO.viste=(e,a,b,ho,pa,me)=>{const t=GO.tx[e],x=t.image.getContext('2d');tela(x,a,b,ho);[['#ffffff',0],[pa,1],[me,2],['#1d1d20',3]].forEach(([c,i])=>{x.fillStyle=c;x.fillRect(i*64,128,64,128)});t.needsUpdate=true};
 GO.tx=[0,1,2].map(()=>lienzo(256,256,()=>{}));const mE=GO.tx.map(t=>new T.MeshLambertMaterial({map:t,vertexColors:true}));
 const fus=l=>{const P=[],N1=[],U=[],C=[];for(let[g,co,pt,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0]of l){g.scale(sx,sy,sz);if(rx)g.rotateX(rx);g.translate(x,y,z);g=g.index?g.toNonIndexed():g;const a=g.attributes;col.set(co);for(let i=0;i<a.position.count;i++){P.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));N1.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));Array.isArray(pt)?U.push(a.uv.getX(i),.5+.5*Math.max(.01,Math.min(.99,(a.position.getY(i)-pt[0])/(pt[1]-pt[0])))):U.push((pt+.5)/4,.25);C.push(col.r,col.g,col.b)}}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N1,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g};
 const tor=(l,n=14)=>new T.LatheGeometry(l.map(p=>new T.Vector2(...p)),n),bola=(r,a=12,b=9)=>new T.SphereGeometry(r,a,b),B=0xffffff;
 const huesos=lar=>[fus([
   [tor([[.15,.885],[.153,.92],[.148,1.02],[.156,1.16],[.172,1.28],[.172,1.36],[.150,1.43],[.098,1.475],[.062,1.49]],18),B,[.885,1.5],0,0,0,1.18,1,.74],
   [tor([[.01,.76],[.1,.785],[.145,.84],[.143,.9],[.12,.985]],16),B,1,0,0,0,1.16,1,.82],
   [tor([[.066,1.46],[.054,1.5],[.052,1.57]],10),PIEL,0],[bola(.1,16,12),PIEL,0,0,1.675,.004,.88,1.16,1.02],[bola(.07,12,8),PIEL,0,0,1.603,.03,.92,.8,.95],
   [bola(.016,6,5),PIEL,0,0,1.66,.106,.8,1.5,1],[bola(.022,6,5),PIEL,0,-.09,1.67,0,.4,1.2,.8],[bola(.022,6,5),PIEL,0,.09,1.67,0,.4,1.2,.8],
   [bola(.012,6,5),0x15110f,0,-.034,1.688,.091],[bola(.012,6,5),0x15110f,0,.034,1.688,.091],[new T.BoxGeometry(.034,.007,.01),0x2a1d15,0,-.035,1.711,.092],[new T.BoxGeometry(.034,.007,.01),0x2a1d15,0,.035,1.711,.092],[new T.BoxGeometry(.036,.006,.01),0x8a5546,0,0,1.617,.094]]),
  fus([[tor([[.05,-.44],[.056,-.38],[.07,-.26],[.083,-.12],[.086,.02]],12),PIEL,0],[tor([[.118,-.25],[.112,-.14],[.1,-.02],[.082,.05]],14),B,1,0,0,0,1,1,1.04]]),
  fus([[bola(.053,10,8),PIEL,0,0,-.005,.006],[tor([[.036,-.4],[.038,-.33],[.052,-.22],[.06,-.13],[.054,-.05],[.05,-.03]],12),B,2,0,0,-.006],[bola(.05,12,8),B,3,0,-.415,.055,.86,.72,2.35],[new T.CylinderGeometry(.042,.045,.07,10),B,3,0,-.385,0]]),
  fus([[bola(.068,12,8),B,[-.5,.1],0,-.005,0,1,1,.95],[tor([[.066,-.175],[.064,-.1],[.067,.0]],12),B,[-.5,.1]],[tor([[.034,-.3],[.04,-.2],[.043,-.1]],10),lar?B:PIEL,lar?[-.5,.1]:0]]),
  fus([[bola(.035,8,6),lar?B:PIEL,lar?[-.5,.1]:0],[tor([[.024,-.245],[.031,-.14],[.037,-.05],[.035,0]],10),lar?B:PIEL,lar?[-.5,.1]:0],[bola(.034,10,7),lar?0xf0f0f0:PIEL,0,0,-.285,.004,lar?1.2:.75,lar?1.6:1.45,lar?.9:.6]])];
 const G1=huesos(false),G2=huesos(true);GO.im=[0,1,2].map(e=>(e===2?G2:G1).map((g,k)=>{const m=new T.InstancedMesh(g,mE[e],k?28:14);m.frustumCulled=false;gGol.add(m);return m}));
 {const g=new T.SphereGeometry(.105,18,12,0,Math.PI*2,0,2.02);g.scale(.94,1.17,1.05);const v=g.attributes.position;for(let i=0;i<v.count;i++){const y=v.getY(i),z=v.getZ(i),f=T.MathUtils.smoothstep(z,-.02,.085);v.setY(i,Math.max(y,-.075+f*.135)+(y>.05?.006+.006*Math.sin(v.getX(i)*90)*Math.cos(z*70):0));if(y<-.075+f*.135)v.setZ(i,z*(1-.12*f))}g.computeVertexNormals();g.translate(0,1.682,-.008);GO.pelo=new T.InstancedMesh(g,new T.MeshLambertMaterial({color:0xffffff}),28);GO.pelo.frustumCulled=false;gGol.add(GO.pelo)}
 const G={s:new T.CircleGeometry(.42,18)},mS=new T.MeshBasicMaterial({map:lienzo(64,64,x=>{const g=x.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}),transparent:true,depthWrite:false});GO.som=new T.InstancedMesh(new T.PlaneGeometry(1.15,1.15).rotateX(-q),mS,28);GO.som.frustumCulled=false;gGol.add(GO.som);
 GO.figura=()=>{const O=(p,x,y,z)=>{const o=new T.Object3D;o.position.set(x,y,z);p.add(o);return o},g=new T.Group,c=O(g,0,0,0),s=O(g,0,.02,0),pn=[],bz=[];for(const l of[-1,1]){const h=O(c,l*.088,.87,0);pn.push([h,O(h,0,-.43,0)])}for(const l of[-1,1]){const h=O(c,l*.205,1.415,0);bz.push([h,O(h,0,-.285,0)])}return{g,c,pn,bz,s}};
 /* copia los huesos a las mallas de cada equipo */
 GO.dibuja=()=>{const n=[0,0,0];let t=0;for(const j of GO.jug){const f=j.f,m=GO.im[j.eq],k=n[j.eq]++;f.g.updateMatrixWorld(true);m[0].setMatrixAt(k,f.c.matrixWorld);for(const i of[0,1]){m[1].setMatrixAt(k*2+i,f.pn[i][0].matrixWorld);m[2].setMatrixAt(k*2+i,f.pn[i][1].matrixWorld);m[3].setMatrixAt(k*2+i,f.bz[i][0].matrixWorld);m[4].setMatrixAt(k*2+i,f.bz[i][1].matrixWorld)}GO.pelo.setMatrixAt(t,f.c.matrixWorld);GO.som.setMatrixAt(t++,f.s.matrixWorld)}
  GO.im.forEach((m,e)=>m.forEach((x,k)=>{x.count=n[e]*(k?2:1);x.instanceMatrix.needsUpdate=true}));GO.pelo.count=GO.som.count=t;GO.pelo.instanceMatrix.needsUpdate=GO.som.instanceMatrix.needsUpdate=true};
 GO.dorsal=(f,n,e)=>{const m=new T.Mesh(new T.PlaneGeometry(.25,.25),new T.MeshLambertMaterial({transparent:true,map:lienzo(96,96,x=>{x.font='700 88px "Barlow Condensed",Arial Narrow,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=12;x.lineJoin='round';x.strokeStyle='#fff';x.strokeText(n,48,52);x.fillStyle='#14213f';x.fillText(n,48,52)})}));m.position.set(0,1.25,-.139);m.rotation.y=Math.PI;m.rotation.x=.06;f.c.add(m);return m};
 const tb=lienzo(128,64,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#26262b';for(const[a,b]of[[16,14],[48,14],[80,14],[112,14],[0,34],[32,34],[64,34],[96,34],[127,34],[16,54],[48,54],[80,54],[112,54]]){x.beginPath();x.arc(a,b,5,0,7);x.fill()}});
 GO.bola=new T.Mesh(new T.SphereGeometry(.125,20,14),new T.MeshLambertMaterial({map:tb,emissive:0x333333}));GO.sB=new T.Mesh(G.s,mS);GO.sB.rotation.x=-q;GO.sB.scale.setScalar(.5);gGol.add(GO.bola,GO.sB);
 const e=new T.BufferGeometry;e.setAttribute('position',new T.BufferAttribute(new Float32Array(180*3),3));e.setAttribute('color',new T.BufferAttribute(new Float32Array(180*4),4));GO.est=new T.Line(e,new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}));GO.est.frustumCulled=false;gGol.add(GO.est)}

const enT=(k,t,f)=>{let i=0;while(i<k.length-2&&t>=k[i+1][0])i++;const a=k[i],b=k[i+1]||a,u=b===a?0:Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));return f(a,b,u,i,k)};
const enBola=(g,t)=>enT(g.b,t,(a,b,u)=>[a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u,Math.max(.15,(a[3]||.15)+((b[3]||.15)-(a[3]||.15))*u+(b[4]||0)*4*u*(1-u))]);
/* trayectoria suave que pasa por todos los puntos */
const enRuta=(k,t)=>k.length<2||t<=k[0][0]?[k[0][1],k[0][2]]:enT(k,Math.min(t,k[k.length-1][0]),(a,b,u,i)=>{const p=k[i-1]||a,n=k[i+2]||b,d=b[0]-a[0]||1,h=j=>{const m0=p===a?(b[j]-a[j])/d:(b[j]-p[j])/(b[0]-p[0]),m1=n===b?(b[j]-a[j])/d:(n[j]-a[j])/(n[0]-a[0]),u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*a[j]+(u3-2*u2+u)*m0*d+(3*u2-2*u3)*b[j]+(u3-u2)*m1*d};return[h(1),h(2)]});
const llano=x=>x*x*(3-2*x);
function dondeJ(j,g,t){const F=g.T+.7,q2=GO.goleador;
 if(t<=F||j.eq===2)return j.k?enRuta(j.k,Math.min(t,F)):(()=>{const u=llano(Math.min(1,Math.max(0,t/g.T)));return[j.o[1]+(j.o[3]-j.o[1])*u+Math.sin(t*.9+j.n)*.4,j.o[2]+(j.o[4]-j.o[2])*u+Math.cos(t*.8+j.n)*.3]})();
 /* celebración: el goleador se va a la esquina y los suyos van detrás */
 const p=dondeJ(j,g,F),s=GO.lado,D=j===q2?[s*27,5.5]:j.eq===0?[s*(26+Math.cos(j.n*2.4)*2.2),7+Math.sin(j.n*2.4)*2.2]:p;const d=Math.hypot(D[0]-p[0],D[1]-p[1]),w=(j===q2?0:.35+(j.n%4)*.12),u=d<.1?1:Math.min(1,Math.max(0,(t-F-w)*(j===q2?6.6:6.9)/d));return[p[0]+(D[0]-p[0])*u,p[1]+(D[1]-p[1])*u]}
function posaJ(j,g,t){const a=dondeJ(j,g,t),b=dondeJ(j,g,t+.05),c=dondeJ(j,g,t-.05),v=Math.hypot(b[0]-c[0],b[1]-c[1])/.1,w=aM(...a),f=j.f,x=j.x||{};
 f.g.position.set(w[0],.075,w[2]);const B=enBola(g,Math.min(t,g.T)),bw=aM(B[0],B[1]);
 let ob=v>1&&j.eq!==2?Math.atan2(-(b[0]-c[0]),-(b[1]-c[1])):Math.atan2(bw[0]-w[0],bw[2]-w[2]);
 if(j.eq===0&&t>g.T+.7&&v<.5)ob=Math.atan2(-GO.lado*30-w[0],6-w[2]);
 f.g.rotation.y=j.ya===undefined?ob:j.ya+Math.atan2(Math.sin(ob-j.ya),Math.cos(ob-j.ya))*Math.min(1,GO.dt*9);j.ya=f.g.rotation.y;
 const ds=Math.max(0,Math.min(.1,t-(j.pt===undefined?t:j.pt)));j.pt=t;j.fa=(j.fa===undefined?j.n*1.7:j.fa)+ds*(v<.4?0:5.5+v*1.35);
 const am=Math.min(1,v/6.2),fa=j.fa,ce=j.eq===0&&t>g.T+.25?Math.min(1,(t-g.T-.25)*3):0,res=Math.sin(t*2.1+j.n)*.02,ale=j.eq!==2&&t<g.T?.25*(1-am):0;
 for(const i of[0,1]){const s=i?1:-1,o=Math.sin(fa)*s,o2=Math.cos(fa)*s;f.pn[i][0].rotation.set(-(o*.78+.16)*am-ale*.55,0,s*.05*(1-am));f.pn[i][1].rotation.x=am*(.22+1.35*Math.max(0,o2)**1.3)+ale*1.05;
  f.bz[i][0].rotation.set((o*.72+.05)*am*(1-ce)-ce*2.7-ale*.3,0,s*(.13+.1*am+(j.eq===2?.38:0)+ce*.28));f.bz[i][1].rotation.x=-(.22+1.15*am+ale*1.5)*(1-ce*.8)-(j.eq===2?.5:0)}
 f.c.rotation.set(am*.17+ale*.22+res,Math.sin(fa)*.13*am,0);f.c.position.set(0,-.035*am-ale*.09+0,0);
 const suelo=()=>{let m=9;for(const i of[0,1]){const h=f.pn[i][0].rotation.x,k=f.pn[i][1].rotation.x;m=Math.min(m,.87-.43*Math.cos(h)-.44*Math.cos(h+k)-.13*Math.max(0,Math.sin(h+k)))}return-m};
 if(x.g!==undefined){const d=t-x.g;if(d>-.3&&d<.4){const e=d<0?(d+.3)/.3*.9:.9-2.3*Math.min(1,d/.14)+Math.max(0,(d-.14)/.26)*1.4;const w=Math.min(1,(d+.3)/.08)*Math.min(1,(.4-d)/.12);f.pn[1][0].rotation.x+=(e-f.pn[1][0].rotation.x)*w;f.pn[1][1].rotation.x+=((d<0?1.35*Math.min(1,-d/.12):.08)-f.pn[1][1].rotation.x)*w;f.c.rotation.x+=((d<0?-.06:.2)-f.c.rotation.x)*w;f.c.rotation.y+=((d<0?-.3:.25)-f.c.rotation.y)*w;f.bz[0][0].rotation.x+=((d<0?.7:-.9)-f.bz[0][0].rotation.x)*w;f.bz[0][0].rotation.z=-.75*w-.13}}
 f.c.position.y=suelo()+Math.abs(Math.cos(fa))*.03*am;
 if(x.s!==undefined){const u=(t-x.s)/.55;if(u>0&&u<1){f.c.position.y=.62*4*u*(1-u);f.c.rotation.x=u<.5?-.25*u*2:.45*Math.sin(u*Math.PI);for(const i of[0,1]){f.pn[i][0].rotation.x=i?.25:-.1;f.pn[i][1].rotation.x=i?1.1:.6;f.bz[i][0].rotation.set(-.55,0,(i?1:-1)*.7);f.bz[i][1].rotation.x=-1.2}}}
 if(x.d){const u=Math.max(0,Math.min(1,(t-x.d[0])/.42)),e=llano(u),s=x.d[1];if(u>0){f.g.rotation.y=j.ya=Math.PI;f.c.rotation.set(0,0,-s*1.35*e);f.c.position.set(s*1.1*e,Math.sin(u*Math.PI)*.45+.1*e,0);for(const i of[0,1]){f.bz[i][0].rotation.set(-.2,0,(i?1:-1)*(.5+2.35*e));f.bz[i][1].rotation.x=-.5*(1-e);f.pn[i][0].rotation.x=-.35*Math.sin(u*Math.PI)*(i?1:.2);f.pn[i][1].rotation.x=.7*Math.sin(u*Math.PI)*(i?1:.4)+.15}}}
 f.s.position.x=f.c.position.x}
function ponGol(i,t=0){const g=GOLES[GO.i=i];GO.t=t;GO.fin=0;GO.golpe=false;for(const j of GO.jug)gGol.remove(j.f.g);GO.jug=[];$('gNom').textContent='';
 GO.viste(0,'#f4f2ee','#c0142e',true,'#1f4596','#c0142e');GO.viste(1,g.c[0],g.c[1],false,g.c[2],g.c[2]);GO.viste(2,g.p,g.p,false,'#1d1d20',g.p);
 let n=0;const mete=(eq,o)=>{const f=GO.figura();f.g.scale.setScalar(1.02+((n*37)%9-4)*.008);gGol.add(f.g);GO.pelo.setColorAt(n,col.set([0x17120f,0x241a13,0x3a2817,0x120f0e,0x2c1f16,0x57401f][(n*5)%6]));GO.pelo.instanceColor.needsUpdate=true;if(o.x&&o.x.n)GO.dorsal(f,o.x.n);const j={eq,f,n:n++,...o};GO.jug.push(j);return j};
 for(const[nm,eq,k,x]of g.j){const j=mete(eq,{k,x});const e=document.createElement('span');e.textContent=nm;e.className=eq?'':'gr';$('gNom').append(e);j.e=e}
 for(const o of g.o)mete(o[0],{o});mete(0,{o:[0,0,98,0,96]});
 GO.goleador=GO.jug.filter(j=>j.eq===0&&j.x&&(j.x.g!==undefined||j.x.s!==undefined)).sort((a,b)=>(b.x.g||b.x.s)-(a.x.g||a.x.s))[0];GO.lado=enBola(g,g.T)[0]<0?-1:1;
 GO.tray=[];for(let k=0;k<180;k++)GO.tray.push(aM(...enBola(g,g.T*k/179)));
 marcaGol(false);GO.corte=1;pintaGol()}
function marcaGol(si){const g=GOLES[GO.i],[a,b]=si?g.k:g.m.split('-');pintaMar({mar:'GRANADA - '+g.r.toUpperCase(),gl:a,gv:b});if(!si)pintaLed(act)}
function pintaGol(){const g=GOLES[GO.i];$('gT').textContent=g.q+', '+g.k.join('-')+' al '+g.r;$('gF').textContent=g.f;$('gH').textContent=g.h;$('gU').innerHTML=(g.ap?esc(g.ap)+' ':'')+`Fuentes: <a href="${g.u[1]}" target="_blank" rel="noopener">${g.u[0]}</a> y <a href="${g.u[3]}" target="_blank" rel="noopener">${g.u[2]}</a>.`;
 $('gL').innerHTML=GOLES.map((x,i)=>`<option value="${i}"${i===GO.i?' selected':''}>${x.f.match(/\d{4}/)[0]} · ${esc(x.q)}, ${x.k.join('-')} al ${x.r}</option>`).join('');
 for(const b of $('gC').children)b.setAttribute('aria-pressed',b.dataset.cam===GO.cam);$('gR').textContent=GO.t>GOLES[GO.i].T+4?'Repetir':GO.on?'Pausa':'Seguir';$('gS').setAttribute('aria-pressed',GO.v<1)}
function abreGoles(i=GO.i){GO.gente=$('publico').getAttribute('aria-pressed')==='true';entrar('gol');gGol.visible=true;publico(true);if(GO.cam==='libre')GO.cam='tv';GO.v=1;GO.on=true;ponGol(i);R.shadowMap.needsUpdate=true}
function cierraGoles(){uAf.f.value=0;gGol.visible=false;$('gNom').textContent='';publico(GO.gente);pintaMar(act);pintaLed(act);for(const r of REDES)empuja(r)}
const vG=new T.Vector3;
function pasoGol(dt){const g=GOLES[GO.i];GO.dt=dt;const lento=GO.v<1&&GO.t<g.T+.8?GO.v:1;if(GO.on)GO.t+=dt*lento;const t=GO.t,B=enBola(g,t),w=aM(...B);
 GO.bola.position.set(w[0],w[1]+.075,w[2]);const pr=aM(...enBola(g,t-.02));GO.bola.rotation.x+=(w[2]-pr[2])*3;GO.bola.rotation.z-=(w[0]-pr[0])*3;GO.sB.position.set(w[0],.095,w[2]);
 for(const j of GO.jug)posaJ(j,g,t);GO.dibuja();
 const n=Math.min(180,Math.round(Math.min(1,t/g.T)*179)+1),P0=GO.est.geometry.attributes.position,C0=GO.est.geometry.attributes.color,fijo=t>g.T;for(let i=0;i<n;i++){const k=GO.tray[i];P0.setXYZ(i,k[0],k[1]+.08,k[2]);C0.setXYZW(i,1,.82,.25,fijo?.75:Math.max(0,1-(n-i)/45)*.8)}GO.est.geometry.setDrawRange(0,n);P0.needsUpdate=C0.needsUpdate=true;
 if(t>=g.T&&!GO.golpe){GO.golpe=true;marcaGol(true);pintaLed({led:'¡GOL! '+g.q.split(',')[0].toUpperCase(),lF:act.lF===act.lC?3:act.lF,lC:act.lC,anu:[]})}
 const d=t-g.T,R0=enBola(g,g.T+.12);empuja(REDES[1],-R0[0],R0[2],d>.05&&d<3?.55*Math.min(1,(d-.05)/.09)*Math.exp(-(d-.05)*1.5)*(1+.35*Math.sin(d*17)*Math.exp(-d*2)):0);
 if(t>g.T+7.5&&GO.on){GO.on=false;pintaGol()}
 if(d>4&&GO.on&&!GO.fin){GO.fin=1;pintaGol()}
 /* la grada estalla con el gol y se va calmando */uAf.f.value=d<0?.1:Math.min(1,d*5)*(d<5?1:Math.max(.35,1-(d-5)*.3));
 /* cámaras */
 if(GO.cam!=='libre'){const fest=d>1.1,e=GO.goleador.f.g.position,ob=vG.set(fest?e.x:w[0],fest?1.2:Math.min(3,w[1]),fest?e.z:w[2]);if(d>0&&!fest)ob.set(-GO.lado*1.5,1.2,52);
  if(GO.corte)GO.L.copy(ob);else GO.L.lerp(ob,1-Math.exp(-Math.max(dt,.001)*(fest?3:6)));
  const L=GO.L,est2=innerWidth<innerHeight;let p,f;
  if(GO.cam==='tv'){p=[-43,17.5,Math.max(-10,Math.min(38,L.z*.62))];f=est2?34:24}
  else if(GO.cam==='red'){p=[-GO.lado*-2.2,4.6,62.5];f=est2?62:44}
  else{const k=Math.max(0,Math.min(1,1-(52.78-L.z)/50));p=[L.x*.55,8.5-3*k,L.z-19+4*k];f=est2?62:46}
  if(GO.corte)cam.position.set(...p);else cam.position.lerp(vG.set(...p),1-Math.exp(-Math.max(dt,.001)*2.6));cam.up.set(0,1,0);cam.lookAt(L);if(Math.abs(cam.fov-f)>.01){cam.fov=f;cam.updateProjectionMatrix()}GO.corte=0}
}
/* nombres sobre los protagonistas */
function nombres(){const W=innerWidth,H=innerHeight,t=GO.t-GOLES[GO.i].T,cj=[];for(const j of GO.jug)if(j.e){j.f.g.getWorldPosition(vG);const d=vG.distanceTo(cam.position);vG.y+=2.15;vG.project(cam);let x=(vG.x*.5+.5)*W,y=(-vG.y*.5+.5)*H;const on=vG.z<1&&x>20&&x<W-20&&y>70&&y<H-20&&d<120&&!(t>1.2&&j!==GO.goleador);j.e.hidden=!on;if(on){for(const c of cj)if(Math.abs(c[0]-x)<78&&Math.abs(c[1]-y)<20)y=c[1]-21;cj.push([x,y]);j.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`}}}
/* ================= SONIDO =================
   Todo se genera aquí: no hay grabaciones. Muchas voces sintéticas sumadas hacen el murmullo y el rugido; el viento es ruido filtrado. */
function sintetiza(seg,juntas,rugido){const sr=22050,N=sr*seg|0,I=new Float32Array(N),D=new Float32Array(N),z=Math.random;let hay=0;
 const VOC=[[730,1090],[530,1840],[570,840],[440,1020],[660,1720]];
 while(hay<juntas*N){const dur=rugido?1.1+z()*2:.09+z()*.24,L=dur*sr|0,i0=z()*N|0,f0=(rugido?170+z()*250:95+z()*170),v=VOC[z()*(rugido?3:5)|0],pan=z(),am=.35+z()*.65,des=(z()-.4)*.5,res=[];hay+=L;
  for(const[f,g]of[[v[0],1],[v[1],.55],[2600,rugido?.34:.16]]){const R=Math.exp(-Math.PI*(f*.09+45)/sr),w=2*Math.PI*f*(.92+z()*.16)/sr;res.push([2*R*Math.cos(w),-R*R,(1-R)*g*6,0,0])}
  let ph=z(),an=0;for(let i=0;i<L;i++){const u=i/L;ph+=f0*(1+des*(rugido?Math.sin(u*2.4)*.7:u)+.012*Math.sin(i*.0016+i0))/sr;if(ph>=1)ph-=1;const p=ph<.45?Math.sin(ph/.45*Math.PI)**2:0,e=p-an+(z()-.5)*(rugido?.13:.05);an=p;let y=0;for(const q2 of res){const o=q2[0]*q2[3]+q2[1]*q2[4]+e*q2[2];q2[4]=q2[3];q2[3]=o;y+=o}
   y*=am*Math.min(1,u*7,(1-u)*(rugido?2.5:4));const k=(i0+i)%N;I[k]+=y*(1-pan*.75);D[k]+=y*(.25+pan*.75)}}
 if(rugido)for(let j=0;j<5;j++){const L=(.35+z()*.6)*sr|0,i0=z()*N|0,f=1900+z()*900;let ph=0;for(let i=0;i<L;i++){const u=i/L;ph+=(f+500*Math.sin(u*3.1))/sr;const y=Math.sin(ph*6.2832)*Math.sin(u*Math.PI)*.05*Math.sqrt(juntas)*.1,k=(i0+i)%N;I[k]+=y;D[k]+=y*.8}}
 let e=0;for(let i=0;i<N;i++)e+=I[i]*I[i]+D[i]*D[i];e=.12/Math.sqrt(e/N/2);for(let i=0;i<N;i++){I[i]*=e;D[i]*=e}return[I,D]}
/* se calcula en un proceso aparte para no parar la imagen; si el navegador no deja, aquí mismo */
const voces=(ctx,...a)=>new Promise(si=>{const aqui=()=>setTimeout(()=>si(sintetiza(...a)),30);try{const u=URL.createObjectURL(new Blob(['onmessage=e=>postMessage(('+sintetiza+')(...e.data))'],{type:'text/javascript'})),w=new Worker(u);w.onmessage=e=>{si(e.data);w.terminate();URL.revokeObjectURL(u)};w.onerror=()=>{w.terminate();aqui()};w.postMessage(a)}catch(e){aqui()}}).then(([I,D])=>{const b=ctx.createBuffer(2,I.length,22050);b.copyToChannel(I,0);b.copyToChannel(D,1);return b});
function hazSonido(ctx){const m=ctx.createGain(),c=ctx.createDynamicsCompressor(),n={ctx,m};c.threshold.value=-14;c.ratio.value=5;m.gain.value=0;m.connect(c);c.connect(ctx.destination);
 const pista=(buf,vel,fil)=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf;s.loop=true;s.playbackRate.value=vel;g.gain.value=0;let u=s;for(const[t,f,q3]of fil){const b=ctx.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q3;u.connect(b);u=b}u.connect(g);g.connect(m);s.start();return g};
 n.mu=[];n.ru=[];const sr=22050,vb=ctx.createBuffer(2,sr*5,sr);for(let k=0;k<2;k++){const d=vb.getChannelData(k);let a=0;for(let i=0;i<d.length;i++){a=a*.985+(Math.random()-.5)*.12;d[i]=a}const F=sr/2|0;for(let i=0;i<F;i++){const w=i/F;d[d.length-F+i]=d[d.length-F+i]*(1-w)+d[i]*w}}
 {const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain(),l=ctx.createOscillator(),lg=ctx.createGain();s.buffer=vb;s.loop=true;s.loopStart=.5;s.loopEnd=5;b.type='bandpass';b.frequency.value=420;b.Q.value=.6;l.frequency.value=.13;lg.gain.value=170;l.connect(lg);lg.connect(b.frequency);g.gain.value=0;s.connect(b);b.connect(g);g.connect(m);s.start();l.start();n.vi=g}
 n.pon=(k,v,t=.4)=>{for(const g of[].concat(n[k]))g.gain.setTargetAtTime(v,ctx.currentTime,t)};
 /* dos lecturas a distinta velocidad para que no se note la repetición; empieza el murmullo y luego llega el rugido */
 n.listo=(async()=>{const mu=await voces(ctx,6,20,false);n.mu=[pista(mu,1,[['lowpass',2600,.4]]),pista(mu,.83,[['lowpass',1500,.4]])];const ru=await voces(ctx,5,24,true);n.ru=[pista(ru,1,[['lowpass',4800,.4]]),pista(ru,1.13,[['highpass',250,.4]])]})();return n}
let sonD=null,sonOn=false,sonT=0,sonG=0;
/* cuánto se oye cada cosa según dónde está la cámara y qué pasa en el campo */
function nivelSon(){const p=cam.position,r=Math.hypot(p.x/1.0,p.z/1.25),den=Math.max(0,Math.min(1,(105-r)/45))*Math.max(.25,Math.min(1,(95-p.y)/55)),lej=Math.max(.07,Math.min(1,150/Math.max(150,Math.hypot(p.x,p.y,p.z)))*.3),gente=$('publico').getAttribute('aria-pressed')==='true'?1:.4;
 let mu=(lej+(1-lej)*den)*gente*.45,ru=0,vi=Math.min(.55,.06+(1-den)*.26+vs/500);
 if(modo==='gol'){const g=GOLES[GO.i],d=GO.t-g.T,e=uAf.f.value;ru=d<0?Math.max(0,1+d/2.6)**2*.32:e*1.15;if(!GO.on)ru*=.25;mu=.42;vi=.05}else if(modo==='inicio')mu*=.8;if(dia?.visible){const c=Math.max(0,1-p.distanceTo(dia.bus.position)/90);ru=Math.max(ru,c*c*.62);mu=Math.max(mu,c*.4)}
 return{mu,ru,vi}}
function ajustaSon(){const a=performance.now();if(a-sonT<90)return;sonT=a;const n=nivelSon();sonD.pon('mu',n.mu);sonD.pon('ru',n.ru,n.ru>sonG?.09:.7);sonD.pon('vi',n.vi,.6);sonG=n.ru}
let sonP=0;function golpeSon(){const c=sonD&&sonD.ctx;if(!c||c.state!=='running'||c.currentTime-sonP<.07)return;const t=sonP=c.currentTime,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(46,t+.13);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.6,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.24);o.connect(g);g.connect(sonD.m);o.start(t);o.stop(t+.26)}
function ponSon(si,guarda){sonOn=si;$('son').setAttribute('aria-pressed',si);if(guarda)try{localStorage.setItem('lc-son',si?'1':'0')}catch(e){}
 if(si){if(!sonD){const C=window.AudioContext||window.webkitAudioContext;if(!C){$('son').hidden=true;return}try{sonD=hazSonido(new C)}catch(e){$('son').hidden=true;return}}clearTimeout(ponSon.t);sonD.ctx.resume();sonD.m.gain.setTargetAtTime(.75,sonD.ctx.currentTime,.35)}
 else if(sonD){sonD.m.gain.setTargetAtTime(0,sonD.ctx.currentTime,.08);clearTimeout(ponSon.t);ponSon.t=setTimeout(()=>sonOn||sonD.ctx.suspend(),500)}}
$('son').onclick=()=>ponSon(!sonOn,true);
/* si la última vez lo dejó puesto, vuelve con el primer toque: los navegadores no permiten antes */
{let q4='';try{q4=localStorage.getItem('lc-son')}catch(e){}if(q4==='1'){const f=e=>{removeEventListener('click',f,true);if(!e.target.closest?.('#son')&&!sonOn)ponSon(true)};addEventListener('click',f,true)}}
document.addEventListener('visibilitychange',()=>{if(sonD&&sonOn)document.hidden?sonD.ctx.suspend():sonD.ctx.resume()});

/* ================= AFICIONADOS =================
   Personas en 3D hechas de piezas. Todo sale de unas pocas opciones y acaba en una sola malla con color por vértice. */
const PIEL=['#f6cfb0','#e8b48c','#cf9468','#a86f47','#7a4a2e','#4f2f1f'];const TINTE=['#1d1614','#4a2d1c','#8a5a2b','#d9a84e','#b5482a','#b9b6b2','#d2324b','#3d6fd1'];
const ROPA=['rojiblanca','roja','blanca','abrigo','sudadera','verde'];const PELOS=['corto','rizado','largo','coleta','tupe','calvo','mono','trenzas'];
const hazMuneco=(c,o={})=>{const P=[],N=[],C=[],col=new T.Color(),M=new T.Matrix4(),det=o.det||1,sg=n=>Math.max(5,Math.round(n*det));
 const mete=(g,color,m)=>{if(o.lig&&color!=='#1b1210'){g.computeBoundingSphere();if(g.boundingSphere.radius*(m?m.getMaxScaleOnAxis():1)<.046)return}g=g.index?g.toNonIndexed():g;if(m)g.applyMatrix4(m);const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i+=3){const cx=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,cy=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,cz=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;col.set(typeof color==='function'?color(cx,cy,cz,i/3):color);for(let k=i;k<i+3;k++){P.push(p.getX(k),p.getY(k),p.getZ(k));N.push(n.getX(k),n.getY(k),n.getZ(k));C.push(col.r,col.g,col.b)}}};
 const tr=(x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
 const bola=(x,y,z,r,color,sx=1,sy=1,sz=1,n=18,rx=0,ry=0,rz=0)=>mete(new T.SphereGeometry(r,sg(n),sg(n*.75)),color,tr(x,y,z,sx,sy,sz,rx,ry,rz));
 const V=(x,y,z)=>new T.Vector3(x,y,z),hueso=(a,b,r1,r2,color,n=12)=>{const d=b.clone().sub(a),L=d.length(),g=new T.CylinderGeometry(r2,r1,L,sg(n),typeof color==='function'?4:1,true),m=new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1));mete(g,color,m);bola(a.x,a.y,a.z,r1,color,1,1,1,n);bola(b.x,b.y,b.z,r2,color,1,1,1,n)};
 const mez=(a,b,k)=>a.clone().lerp(b,k),piel=PIEL[c.piel],som=new T.Color(piel).multiplyScalar(.82).getStyle(),pel=TINTE[c.tinte],ROJO='#c8102e',BL='#f7f3ee';
 /* ropa: la rojiblanca va a franjas horizontales */
 const raya=y=>Math.floor((y-.03)/.082)&1?BL:ROJO,R=ROPA[c.ropa],tela={rojiblanca:(x,y)=>raya(y),roja:ROJO,blanca:BL,abrigo:'#22304f',sudadera:'#8d939e',verde:'#2f6b4a'}[R],manga=R==='rojiblanca'?ROJO:typeof tela==='string'?tela:'#22304f',larga=R==='abrigo'||R==='sudadera'||R==='verde';
  const muj=c.cuerpo===1;const br=o.brazos??(c.extra===1?1:0),sal=o.salto||0;
 /* piernas sentadas */
 if(o.pie)for(const s of[-1,1]){const a=V(s*.078,.405,0),b=V(s*.092,.06,.012),c2=V(s*.095,-.35,-.01);hueso(a,b,.084,.066,'#2b3a5e');hueso(b,c2,.066,.055,'#2b3a5e');bola(c2.x,-.385,.05,.062,'#f1efec',1,.72,1.75,14);bola(c2.x,-.41,.05,.064,'#c9c4bf',1,.35,1.75,14)}else for(const s of[-1,1]){const cad=V(s*.085,.46,.02),rod=V(s*.105,.475,.36),pie=V(s*.105,.1,.38);hueso(cad,rod,.088,.07,'#2b3a5e');hueso(rod,pie,.07,.055,'#2b3a5e');bola(pie.x,.055,.43,.062,'#f1efec',1,.72,1.75,14);bola(pie.x,.03,.43,.064,'#c9c4bf',1,.35,1.75,14)}
 /* tronco */
 const ho=.9+sal*.02;{const pf=(muj?[[0,.36],[.135,.37],[.168,.43],[.152,.53],[.139,.62],[.153,.72],[.16,.79],[.147,.865],[.104,.92],[.06,.95],[0,.955]]:[[0,.36],[.13,.37],[.165,.43],[.168,.55],[.178,.7],[.186,.8],[.17,.875],[.12,.925],[.068,.95],[0,.955]]).map(p=>new T.Vector2(...p)),fin=new T.SplineCurve(pf).getPoints(400),cur=[fin[0]];{let y=fin[0].y,paso=.082/Math.max(1,Math.round(3*det)),sig=.03+Math.ceil((y-.03)/paso+1e-4)*paso;for(const q of fin)if(q.y>=sig){cur.push(new T.Vector2(q.x,sig));sig+=paso}cur.push(fin[400])}mete(new T.LatheGeometry(cur,sg(28)),tela,tr(0,0,0,1,1,.74))}
 if(R==='sudadera')mete(new T.TorusGeometry(.1,.045,sg(10),sg(22)),'#7c828d',tr(0,.925,-.02,1,.95,.8,Math.PI/2-.25));
 if(R==='abrigo')mete(new T.CapsuleGeometry(.0065,.4,4,8),'#cfd4dd',tr(0,.66,muj?.114:.131,1,1,1,-.02));if(R==='abrigo')mete(new T.TorusGeometry(.082,.034,sg(10),sg(22)),'#1a2540',tr(0,.945,0,1,.95,1.2,Math.PI/2));
 hueso(V(0,.92,0),V(0,1,0),muj?.05:.058,muj?.048:.056,piel);
 /* brazos: de apoyados en las piernas a bufanda en alto */
 const manos=[];for(const s of[-1,1]){const h=V(s*(muj?.15:.178),.84,0),ga=muj?.84:1,k=Math.max(0,Math.min(1,br)),cod=mez(V(s*(muj?.222:.25),.62,.05),V(s*.37,1.08,.06),k),man=mez(V(s*.12,.55,.3),V(s*.36,1.47,.04),k);
  hueso(h,cod,.066*ga,.056*ga,R==='rojiblanca'?(x,y,z)=>{const u=V(x,y,z).sub(h).dot(cod.clone().sub(h).normalize())/h.distanceTo(cod);return Math.floor(u*4)===1||Math.floor(u*4)===3?BL:ROJO}:manga);if(larga){hueso(cod,mez(cod,man,.86),.056*ga,.046*ga,manga)}else{const t=mez(cod,man,.12);hueso(cod,t,.056*ga,.055*ga,manga);hueso(t,man,.045*ga,.036*ga,piel)}bola(man.x,man.y,man.z,muj?.044:.05,piel,1,1,1,14);manos.push(man)}
 /* bufanda */
 const fr=(u)=>Math.floor(u)&1?BL:ROJO;if(c.extra===1){const k=Math.max(0,Math.min(1,br));if(k>.55){const a=manos[0],b=manos[1],n=12*sg(5),g=new T.PlaneGeometry(1,1,n,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v=p.getY(i);const w=-.13+u*1.26;p.setXYZ(i,a.x+(b.x-a.x)*w,a.y+(b.y-a.y)*w-Math.sin(Math.max(0,Math.min(1,u))*Math.PI)*.035+v*.15-.03,a.z+.05+Math.sin(u*9)*.008)}g.computeVertexNormals();const q=g.clone();q.index&&(()=>{const ix=q.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+2];ix[i+2]=t}})();const nn=q.attributes.normal;for(let i=0;i<nn.count;i++)nn.setXYZ(i,-nn.getX(i),-nn.getY(i),-nn.getZ(i));const ct=(x,y,z,t)=>fr((Math.floor(t/2)%n)/(n/12));mete(g,ct);mete(q,ct)}
  else{const nt=12*sg(4);mete(new T.TorusGeometry(.098,.043,sg(12),nt),(x,y,z,t)=>fr((Math.floor(t/2)%nt)/(nt/12)),tr(0,.955,.005,1,.92,1.15,Math.PI/2+.1));mete(new T.BoxGeometry(.085,.3,.035,1,5,1),(x,y)=>fr((y-.65)/.06),tr(.062,.8,.152,1,1,1,-.06,0,.07));mete(new T.BoxGeometry(.085,.24,.035,1,4,1),(x,y)=>fr((y-.71)/.06),tr(-.03,.83,.16,1,1,1,-.08,0,-.1))}}
 /* cabeza */
 const H=1.155+sal*.03,ce=(g,color,m)=>mete(g,color,new T.Matrix4().compose(V(0,H,.012),new T.Quaternion().setFromEuler(new T.Euler(o.cab?.[0]||0,o.cab?.[1]||0,o.cab?.[2]||0)),V(1,1,1)).multiply(m)),cb=(x,y,z,r,color,sx=1,sy=1,sz=1,n=18,rx=0,ry=0,rz=0)=>ce(new T.SphereGeometry(r,sg(n),sg(n*.75)),color,tr(x,y,z,sx,sy,sz,rx,ry,rz));
 cb(0,0,0,.175,piel,1,1.06,.97,30);for(const s of[-1,1]){cb(s*.174,-.012,-.002,.036,piel,.6,1,.85,12);cb(s*.18,-.012,.008,.02,som,.5,1,.7,10)}
 cb(0,-.022,.176,.024,som,1,.9,1,12);
 const par=o.parp||0;for(const s of[-1,1]){cb(s*.064,.018,.1565,.0235,'#1b1210',.95,Math.max(.1,1.22*(1-par)),.55,14,0,s*.3);if(par<.5)cb(s*.064+.008,.03,.171,.0065,'#ffffff',1,1,.6,8);ce(new T.CapsuleGeometry(.0078,.04,4,8),c.pelo===5?'#3a2a22':pel,tr(s*.066,.068+(o.ceja||0),.158,1,1,1,0,s*.3,Math.PI/2+s*-.13));if(muj){for(const[q,e]of[[.0,-.35],[.011,.1]])ce(new T.CapsuleGeometry(.0042,.017,3,6),'#1b1210',tr(s*(.0865+q*.3),.038-q,.1535-q*.2,1,1,1,0,0,-s*(1.05+e*.5)));if(c.pend!==0)cb(s*.186,-.058,.004,.0135,'#f0c24a',1,1,1,10)}cb(s*.1,-.045,.134,.026,new T.Color(piel).lerp(new T.Color('#e0503f'),.28).getStyle(),1,.7,.35,12,0,s*.55)}
 /* boca: sonrisa, o abierta al cantar */
 const bo=o.boca||0;if(bo<.15)ce(new T.TorusGeometry(.043,muj?.0092:.0062,8,sg(20),Math.PI*.78),muj?'#c23a44':'#7a2b26',tr(0,-.052,.157,1,.85,1,.18,0,Math.PI+Math.PI*.11));else{ce(new T.SphereGeometry(.042,sg(18),sg(12)),'#5b1512',tr(0,-.078,.147,1,.35+bo*.75,.5,.15));ce(new T.SphereGeometry(.03,12,8),'#fff',tr(0,-.064+bo*.008,.16,1,.24,.5,.15));cb(0,-.096-bo*.008,.156,.022,'#d5524d',1,.5,.5,10)}
 /* barba y bigote */
 if(c.barba){const nx=sg(44),ny=sg(14),g=new T.PlaneGeometry(1,1,nx,ny),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)*2,v=.5-p.getY(i),f=u*1.72,a=Math.abs(u),top=-.098+.045*Math.min(1,(a/.28)**2)+.085*Math.max(0,(a-.3)/.7)**1.5,t0=Math.acos(Math.max(-1,top/.19)),t=t0+(2.95-t0)*v,rr=.183+.012*Math.sin(Math.min(1,v*3)*1.57)*(1-Math.max(0,a-.75)*3);p.setXYZ(i,Math.sin(t)*Math.sin(f)*rr,Math.cos(t)*rr*1.06,Math.sin(t)*Math.cos(f)*rr*.99)}g.computeVertexNormals();ce(g,pel,tr(0,0,0));for(const s of[-1,1])ce(new T.CapsuleGeometry(.0115,.038,5,10),pel,tr(s*.026,-.046,.172,1,1,.8,0,0,Math.PI/2+s*.28))}
 /* pelo */
 const pn=PELOS[c.pelo],gorro=c.gorro;const casq=(t=1.72,k=1.07,y=.012)=>{const g=new T.SphereGeometry(.175,sg(34),sg(20),0,Math.PI*2,0,t);ce(g,pel,tr(0,y,-.018,k,k*1.06,k*.99,-.36))};
 if(pn!=='calvo'){if(pn==='rizado'&&!gorro){const n=o.lig?22:46,gz=o.lig?1.4:1;for(let i=0;i<n;i++){const y=1-i/(n-1)*1.18,r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.39996;let x=Math.cos(a)*r,z=Math.sin(a)*r;if(y<.42&&z>.25)continue;if(y<.0&&z>-.1)continue;cb(x*.168,y*.18+.022,z*.165-.012,(.05+(i%3)*.006)*gz,pel,1,1,1,10)}}
  else{casq(gorro?1.66:1.7);if(!gorro&&pn==='corto')ce(new T.SphereGeometry(.09,sg(18),sg(12)),pel,tr(.03,.135,.1,1.35,.42,.75,.55,0,-.16));
   if(!gorro&&pn==='tupe'){for(const[x,z,r]of[[-.06,.1,.05],[0,.115,.062],[.06,.1,.052],[-.03,.05,.07],[.035,.05,.07]])cb(x,.17,z,r,pel,1,1.05,1,14,-.3)}}
  if(pn==='largo'){for(const s of[-1,1])ce(new T.CapsuleGeometry(.052,.24,8,sg(14)),pel,tr(s*.148,-.1,-.03,.85,1,1.15,0,0,s*.1));ce(new T.SphereGeometry(.165,sg(22),sg(16)),pel,tr(0,-.09,-.085,1,1.35,.62));if(!gorro)ce(new T.SphereGeometry(.09,sg(18),sg(12)),pel,tr(-.05,.13,.1,1.3,.42,.7,.6,0,.3))}
  if(pn==='coleta'){cb(0,.1,-.2,.045,ROJO,1,1,.6,12);ce(new T.CapsuleGeometry(.05,.2,8,sg(14)),pel,tr(0,-.02,-.245,1,1,1,.25));if(!gorro)ce(new T.SphereGeometry(.09,sg(18),sg(12)),pel,tr(.045,.13,.1,1.3,.4,.7,.6,0,-.3))}
  if(pn==='trenzas'){for(const s of[-1,1]){for(let i=0;i<6;i++)cb(s*(.158+i*.004),-.055-i*.05,.01+i*.006,.043-i*.0028,pel,1,.86,1,14);cb(s*.182,-.345,.04,.022,ROJO,1,.8,1,10);cb(s*.184,-.385,.042,.026,pel,1,1.25,1,12)}if(!gorro)for(const s of[-1,1])ce(new T.SphereGeometry(.09,sg(18),sg(12)),pel,tr(s*.06,.13,.095,1,.42,.75,.55,0,-s*.42))}
  if(pn==='mono'&&!gorro){cb(0,.215,-.04,.07,pel,1,.9,1,16);cb(0,.165,-.035,.05,ROJO,1,.4,1,14)}}
 /* gorra o gorro de lana */
 if(gorro===1){ce(new T.SphereGeometry(.19,sg(34),sg(18),0,Math.PI*2,0,1.52),ROJO,tr(0,.035,-.012,1.02,1.03,1.02,-.1));ce(new T.CylinderGeometry(.125,.125,.016,sg(30),1,false,-Math.PI/2,Math.PI),'#a30c24',tr(0,.065,.14,1.18,1,1.15,.16));cb(0,.235,-.03,.016,BL,1,.6,1,10)}
 if(gorro===2){{const pf=[];for(let k=0;k<=5;k++)for(let q=0;q<3;q++){if(k===5&&q)break;const y=(k+q/3)/5;pf.push(new T.Vector2(Math.sqrt(Math.max(0,1-y*y))*.193,y*.21))}ce(new T.LatheGeometry(pf,sg(34)),(x,y,z,t)=>BL,tr(0,.055,-.012,1.0,1,1.0,-.08));P.length-=0;const nf=pf.length-1,tot=C.length/9,por=nf*2,cu=tot-sg(34)*por;for(let t=0;t<sg(34)*por;t++){const fila=Math.floor((Math.floor(t/2)%nf)/3);col.set(fila&1?ROJO:BL);for(let q=0;q<3;q++){const o2=(cu+t)*9+q*3;C[o2]=col.r;C[o2+1]=col.g;C[o2+2]=col.b}}};ce(new T.TorusGeometry(.187,.027,sg(10),sg(34)),ROJO,tr(0,.055,-.01,1,1,1.15,Math.PI/2-.08));for(let i=0;i<14;i++){const a=i*2.4,y=1-i/6.5;cb(Math.cos(a)*.036*Math.sqrt(Math.max(0,1-y*y)),.275+y*.036,-.03+Math.sin(a)*.036*Math.sqrt(Math.max(0,1-y*y)),.022,BL,1,1,1,8)}}
 /* gafas */
 if(c.gafas){const k=c.gafas===2?'#111':'#2a2a30';for(const s of[-1,1]){ce(new T.TorusGeometry(.04,.0062,8,sg(26)),k,tr(s*.066,.018,.172,1,.92,1,0,s*.22));if(c.gafas===2)ce(new T.CircleGeometry(.038,sg(24)),'#15161b',tr(s*.066,.018,.174,1,.92,1,0,s*.22));{const a=V(s*.105,.024,.158),b=V(s*.181,.012,.0),d=b.clone().sub(a);ce(new T.CylinderGeometry(.005,.005,d.length(),6),k,new T.Matrix4().compose(a.add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1)))}}ce(new T.CapsuleGeometry(.0052,.03,4,6),k,tr(0,.025,.181,1,1,1,0,0,Math.PI/2))}
 if(o.pie)for(let i=1;i<P.length;i+=3)P[i]+=.43;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g};
const azarMuneco=r=>({piel:[0,1,1,2,3,4,0,1][r()*8|0],tinte:r()<.12?5+(r()*3|0):[0,0,1,1,2,3,4][r()*7|0],...(r()<.5?{cuerpo:1,pelo:[2,3,6,7,1,2,3,0][r()*8|0],barba:0}:{cuerpo:0,pelo:[0,0,1,4,5,0,1,2][r()*8|0],barba:r()<.5?1:0}),ropa:r()<.45?0:r()*6|0,gafas:r()<.14?1:r()<.08?2:0,gorro:r()<.15?1:r()<.17?2:0,extra:r()<.55?1:0});

/* ================= DÍA DE PARTIDO =================
   Recibimiento en Pintor Maldonado y avioneta. Solo existe entre "desde" y "hasta"; después la web queda como siempre. */
const PARTIDO={titulo:'Granada - Almería',hora:'21:00',leds:'GRANADA - ALMERÍA',pancarta:'¡VAMOS, GRANADA!',desde:Date.parse('2027-01-02T00:00:00+01:00'),hasta:Date.parse('2027-01-02T23:00:00+01:00')};
const hayPartido=()=>Date.now()>=PARTIDO.desde&&Date.now()<PARTIDO.hasta;let dia=null;
function hazDia(){const G=new T.Group(),brillos=[];S.add(G);let se=99;const az=()=>(se=se*16807%2147483647)/2147483647,L=(c,o={})=>new T.MeshLambertMaterial({color:c,...o}),ROJO=0xc8102e,BL=0xf7f3ee,LET='"Barlow Condensed",sans-serif',lona=lienzo;
 /* recorrido del autobús: sube por Pintor Maldonado hacia el norte, gira entre los dos murales rojos y entra por el portón de Tribuna */
 const cal=vias[1][0].filter(p=>p[1]>-260&&p[1]<330).reverse(),xCal=z=>{for(let i=1;i<cal.length;i++){const a=cal[i-1],b=cal[i];if(z<=a[1]&&z>=b[1])return a[0]+(b[0]-a[0])*(a[1]-z)/(a[1]-b[1])}return z>0?cal[0][0]:cal[cal.length-1][0]};
 const ZG=-29.5,thG=Math.PI+Math.asin(29.5/376.6),pGi=[],rt=[];for(let z=165;z>-20;z-=1.5)rt.push([xCal(z),z]);{const a=[xCal(-20),-20],b=[xCal(-31.6)-.6,-31.6],c=[-98.4,-31.25];for(let i=0;i<=16;i++){const k=i/16,m=1-k;rt.push([m*m*a[0]+2*m*k*b[0]+k*k*c[0],m*m*a[1]+2*m*k*b[1]+k*k*c[1]])}for(let x=-97;x<-44;x+=1.5)rt.push([x,x<-90?-31.25+(x+97)*.03:Math.min(ZG,-31.04+(x+90)*.1)])}
 const acu=[0];for(let i=1;i<rt.length;i++)acu.push(acu[i-1]+Math.hypot(rt[i][0]-rt[i-1][0],rt[i][1]-rt[i-1][1]));
 const ruta=u=>{let a=0,b=acu.length-1;u=Math.max(0,Math.min(acu[b],u));while(b-a>1){const m=a+b>>1;acu[m]<=u?a=m:b=m}const p=rt[a],r=rt[b],l=acu[b]-acu[a],k=(u-acu[a])/l;return[p[0]+(r[0]-p[0])*k,p[1]+(r[1]-p[1])*k,(r[0]-p[0])/l,(r[1]-p[1])/l]},uZ=z=>{let m=0;while(rt[m][1]>z)m++;return acu[m]},uX=x=>{let m=rt.length-1;while(rt[m][0]>x)m--;return acu[m]};
 const en=(u,k)=>{const[x,z,ux,uz]=ruta(u),X=x-uz*k,Z=z+ux*k;return[X,AL(X,Z)+.14,Z,Math.atan2(ux,uz)]};/* k>0: a la derecha del autobús, el lado del estadio */
 const uGiro=uZ(-20),uMuro=uX(-97),uPor=uX(-67),uFin=uX(-59.5),lejosR=(x,z)=>{let m=1e9;for(const p of rt)m=Math.min(m,(p[0]-x)**2+(p[1]-z)**2);return Math.sqrt(m)};
 function autobus(){const g=new T.Group(),caja=(w,h,d,m,x,y,z,r=0)=>{let k;if(r){const s=new T.Shape(),a=w/2,b=h/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);k=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.06,bevelThickness:.12,bevelSegments:3});k.translate(0,0,-d/2)}else k=new T.BoxGeometry(w,h,d);const o=new T.Mesh(k,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
  /* morro hacia +z */
  caja(2.44,3.0,11.9,L(ROJO),0,1.98,0,.28);
  const lado=lona(2048,512,(x,w,h)=>{x.fillStyle='#c8102e';x.fillRect(0,0,w,h);x.fillStyle='#f7f3ee';for(const y of[.60,.76,.92])x.fillRect(0,h*y,w,h*.08);x.fillStyle='#10151c';x.beginPath();x.roundRect(30,46,w-60,h*.42,34);x.fill();const k=x.createLinearGradient(0,46,0,46+h*.42);k.addColorStop(0,'#ffdf9a');k.addColorStop(1,'#a8763a');x.fillStyle=k;for(let i=0;i<7;i++){x.beginPath();x.roundRect(52+i*278,64,256,h*.35,20);x.fill()}x.fillStyle='#2a1a14';for(let i=0;i<7;i++)for(const d of[62,160]){if((i*3+d)%5===0)continue;x.beginPath();x.arc(52+i*278+d,172,26,0,7);x.fill();x.fillRect(52+i*278+d-34,196,68,50)}x.fillStyle='#c8102e';x.fillRect(w*.27,h*.575,w*.46,h*.4);x.fillStyle='#fff';x.font='700 176px '+LET;x.textAlign='center';x.textBaseline='middle';x.fillText('¡VAMOS, GRANADA!',w/2,h*.785,w*.43)});
  for(const s of[-1,1]){const o=new T.Mesh(new T.PlaneGeometry(11.4,2.62),new T.MeshLambertMaterial({map:lado,emissive:0xffffff,emissiveMap:lado,emissiveIntensity:.32}));o.position.set(s*1.3,1.98,0);o.rotation.y=s*Math.PI/2;g.add(o)}
  const fr=lona(512,640,(x,w,h)=>{x.fillStyle='#c8102e';x.fillRect(0,0,w,h);x.fillStyle='#1a222c';x.beginPath();x.roundRect(20,110,w-40,330,40);x.fill();const k=x.createLinearGradient(0,110,0,440);k.addColorStop(0,'#5d7288');k.addColorStop(1,'#1f2833');x.fillStyle=k;x.beginPath();x.roundRect(34,124,w-68,300,34);x.fill();x.fillStyle='#0c0c0e';x.beginPath();x.roundRect(60,24,w-120,72,12);x.fill();x.fillStyle='#ffc933';x.font='700 62px '+LET;x.textAlign='center';x.textBaseline='middle';x.fillText('LOS CÁRMENES',w/2,62);x.fillStyle='#f7f3ee';x.fillRect(0,470,w,34);x.fillRect(0,540,w,34);x.fillStyle='#fffbe6';for(const s of[70,w-70]){x.beginPath();x.ellipse(s,520,48,30,0,0,7);x.fill()}});
  const f=new T.Mesh(new T.PlaneGeometry(2.36,2.9),new T.MeshLambertMaterial({map:fr,emissive:0xffffff,emissiveMap:fr,emissiveIntensity:.45}));f.position.set(0,1.98,6.1);g.add(f);
  for(const s of[-1,1]){caja(.12,.5,.24,L(0x17171a),s*1.48,2.75,6.15);for(const z of[3.7,-3.1,-4.3]){const k=new T.Mesh(new T.CylinderGeometry(.5,.5,.34,24).rotateZ(Math.PI/2),L(0x151517));k.position.set(s*1.16,.5,z);g.add(k);const a=new T.Mesh(new T.CylinderGeometry(.24,.24,.36,18).rotateZ(Math.PI/2),L(0xb9bcc2));a.position.copy(k.position);g.add(a)}}
  caja(1.7,.22,4,L(BL),0,3.68,-1.5);return g}
 const nube=lona(128,128,(x)=>{const g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.45,'rgba(255,255,255,.33)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
 /* humo rojo: sube, se abre y se apaga */
 function humo(focos){const sp=[],n=movil?13:30;for(const f of focos){const c=new T.Sprite(new T.SpriteMaterial({map:nube,color:0xffc9a8,blending:T.AdditiveBlending,depthWrite:false}));c.position.set(f[0],f[1]+1.95,f[2]);c.scale.setScalar(1.7);G.add(c);
   const s=new T.Mesh(new T.PlaneGeometry(17,17).rotateX(-q),new T.MeshBasicMaterial({map:nube,color:0xff2a18,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.5}));s.position.set(f[0],f[1]+.2,f[2]);G.add(s);brillos.push([s,c]);
   for(let i=0;i<n;i++){const s=new T.Sprite(new T.SpriteMaterial({map:nube,depthWrite:false,transparent:true}));G.add(s);sp.push({s,f,k:i/n,a:az()*6.3,v:.6+az()*.8})}}
  return t=>sp.forEach(({s,f,k,a,v})=>{const u=(k+t*.09)%1;s.position.set(f[0]+Math.cos(a)*u*3*v+u*2.2,f[1]+2+u*8.5*v,f[2]+Math.sin(a)*u*3*v);s.scale.setScalar(1.6+u*(movil?11:9));s.material.color.setHSL(.985,.78,(luzK==='noche'?.5:.56)-.16*u);s.material.opacity=(movil?.8:.92)*Math.min(1,u*9)*(1-u)**1.25;s.material.rotation=a+t*.15})}
 function bandera(x,y,z,r){const t=lona(256,160,(c,w,h)=>{for(let i=0;i<5;i++){c.fillStyle=i&1?'#f7f3ee':'#c8102e';c.fillRect(0,i*h/5,w,h/5)}}),g=new T.PlaneGeometry(2.5,1.55,10,3).translate(1.25,0,0),b=g.attributes.position.array.slice(),m=new T.Mesh(g,new T.MeshLambertMaterial({map:t,side:T.DoubleSide,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.1})),gr=new T.Group(),p=new T.Mesh(new T.CylinderGeometry(.03,.03,3.5,8),L(0xd8d2c6));p.position.y=1.75;m.position.y=2.7;m.castShadow=true;gr.add(p,m);gr.position.set(x,y,z);G.add(gr);const f=az()*6;return t2=>{const p2=g.attributes.position;for(let i=0;i<p2.count;i++){const u=b[i*3]/2.5;p2.setZ(i,Math.sin(u*7-t2*6+f)*.3*u);p2.setY(i,b[i*3+1]-u*.16)}p2.needsUpdate=true;g.computeVertexNormals();gr.rotation.set(0,r+Math.sin(t2*1.6+f)*.5,Math.sin(t2*2+f)*.22)}}
 /* avioneta con pancarta: el morro va hacia +x y la pancarta cuelga detrás */
 function avioneta(texto){const g=new T.Group(),bl=L(BL,{emissive:0xffffff,emissiveIntensity:.1}),ro=L(ROJO,{emissive:ROJO,emissiveIntensity:.14}),os=L(0x1b2430),add=(geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;g.add(o);return o};
  const pf=[[0,-4.6],[.16,-4.5],[.3,-3],[.58,-.9],[.68,.5],[.64,1.9],[.5,2.6],[.3,2.85],[0,2.9]].map(p=>new T.Vector2(...p));add(new T.LatheGeometry(new T.SplineCurve(pf).getPoints(40),24),bl,0,0,0,0,0,-Math.PI/2);
  add(new T.BoxGeometry(1.5,.16,10.4),ro,.55,.86,0);for(const s of[-1,1]){add(new T.BoxGeometry(1.5,.17,1.5),bl,.55,.861,s*3.1);add(new T.CylinderGeometry(.05,.05,2.2,6),os,.5,.2,s*1.15,s*-.95)}
  add(new T.BoxGeometry(1.5,.62,.98),os,.55,.52,0);add(new T.BoxGeometry(.95,.1,3.5),ro,-4.05,.12,0);{const s=new T.Shape([[0,0],[1.15,0],[.35,1.5],[-.2,1.5]].map(p=>new T.Vector2(...p)));add(new T.ExtrudeGeometry(s,{depth:.1,bevelEnabled:false}),ro,-4.6,.1,-.05)}
  const di=add(new T.CircleGeometry(1.05,30),new T.MeshBasicMaterial({color:0xdfe6ee,transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false}),3,0,0,0,Math.PI/2);add(new T.ConeGeometry(.2,.5,14),ro,3.1,0,0,0,0,-Math.PI/2);
  for(const s of[-1,1]){add(new T.CylinderGeometry(.05,.05,1,6),os,1.2,-.85,s*.55,s*.35);add(new T.CylinderGeometry(.27,.27,.16,16),os,1.2,-1.25,s*.72,Math.PI/2)}
  const luz=(c,x,y,z)=>{const s=new T.Sprite(new T.SpriteMaterial({map:nube,color:c,blending:T.AdditiveBlending,depthWrite:false}));s.position.set(x,y,z);s.scale.setScalar(1.6);g.add(s);return s},ls=[luz(0xff2a2a,.55,.9,-5.2),luz(0x35ff6a,.55,.9,5.2),luz(0xffffff,-4.8,1.5,0)];
  const AN=Math.max(18,texto.length*1.42),t=lona(Math.round(256*AN/3.7),256,(x,w,h)=>{x.fillStyle='#f7f3ee';x.fillRect(0,0,w,h);x.fillStyle='#c8102e';x.fillRect(0,0,w,22);x.fillRect(0,h-22,w,22);x.font='700 214px '+LET;x.textAlign='center';x.textBaseline='middle';x.fillText(texto,w/2,h/2+12,w-70)}),pg=new T.PlaneGeometry(AN,3.7,60,4).translate(-AN/2,0,0),b=pg.attributes.position.array.slice(),pm=new T.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.5});
  /* dos caras para que se lea por los dos lados */
  const pa=new T.Mesh(pg,pm),t2=t.clone();t2.wrapS=T.RepeatWrapping;t2.repeat.x=-1;t2.needsUpdate=true;const pb=new T.Mesh(pg,new T.MeshLambertMaterial({map:t2,emissive:0xffffff,emissiveMap:t2,emissiveIntensity:.5,side:T.BackSide}));pa.position.x=pb.position.x=-9.5;g.add(pa,pb);
  const ca=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-4.6,.1,0,-9.5,1.85,0,-4.6,.1,0,-9.5,-1.85,0],3)),new T.LineBasicMaterial({color:0xdddddd}));g.add(ca);G.add(g);
  return{g,mueve(t){const p=pg.attributes.position;for(let i=0;i<p.count;i++){const u=-b[i*3]/AN;p.setZ(i,Math.sin(u*11-t*5)*.75*Math.min(1,u*3));p.setY(i,b[i*3+1]+Math.sin(u*6-t*3)*.28*u)}p.needsUpdate=true;pg.computeVertexNormals();ls.forEach((l,i)=>l.material.opacity=(t*1.6+i*.3)%1<.35?1:.25)}}}
 /* ---- la gente: las dos aceras, un fondo que corta la calle y dos filas hasta el portón ----
    De cerca son personas en 3D; de lejos, la misma persona fotografiada desde ocho lados, que cuesta dos triángulos. El cambio sigue a la cámara. */
 const uT={value:0},uN={value:1},fan=[],NK=movil?12:16,M3=movil?150:320;
 {const pon=(x,z,ry,mi)=>{if(x>-73.5||Math.abs(x+97)<1&&z<-20.3&&z>-43||x<-125.4||lejosR(x,z)<mi)return;fan.push([x,AL(x,z)+.14,z,ry+(az()-.5)*.7,.94+az()*.17,az()*NK|0])},FI=movil?9:10,dz=movil?.84:.74;
  for(const k of[-1,1])for(let f=0;f<FI;f++)for(let u=uZ(74);u<uPor-5;u+=dz){if(az()<.05+f*.035)continue;const gi=u>uGiro-8&&u<uMuro+2;if(u>uMuro&&f>FI*.72)continue;const v=u+az()*.45,p=en(v,k*((gi?3.5:2.55)+f*.78+az()*.3));pon(p[0],p[2],p[3]+k*q,gi?3.2:2.35)}
  for(let f=0;f<9;f++)for(let k=-8;k<8;k+=dz*.86){const z=-38.5-f*.85-az()*.3;if(az()>.1)pon(xCal(z)+k+az()*.3,z,.1,4)}
  const MX=movil?2000:2600;while(fan.length>MX)fan.splice(az()*fan.length|0,1)}
 const brillo=h=>{h.uniforms.uT=uT;h.uniforms.uN=uN;h.fragmentShader='uniform float uN;uniform float uT;\n'+h.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uN*(vec3(.46,.33,.29)+vec3(.2,.035,.02)*(.7+.3*sin(uT*9.)));')};
 const geP=[...Array(NK)].map((_,i)=>{const k=azarMuneco(az);if(i%3)k.extra=1;if(k.tinte>4)k.tinte=i%5;if(k.ropa===5&&i%4)k.ropa=0;const up=i%5!==4;return hazMuneco(k,{det:movil?.3:.42,lig:movil,pie:1,brazos:up?1:0,boca:up?.9:0})});
 /* fotos de cada persona */
 const fotos=new T.WebGLRenderTarget(8*(movil?96:128),NK*(movil?160:214),{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,colorSpace:T.SRGBColorSpace,anisotropy:4});
 {const e=new T.Scene,c=new T.OrthographicCamera(0,8*1.5,NK*2.5,0,-5,5),m=new T.MeshLambertMaterial({vertexColors:true});e.add(new T.HemisphereLight(0xffffff,0x9a9a9a,3.1));geP.forEach((g,i)=>{for(let a=0;a<8;a++){const o=new T.Mesh(g,m);o.position.set((a+.5)*1.5,i*2.5+.06,0);o.rotation.y=-a*Math.PI/4;e.add(o)}});const rt0=R.getRenderTarget(),cl=new T.Color,al=R.getClearAlpha();R.getClearColor(cl);R.setClearColor(0x3a2020,0);R.setRenderTarget(fotos);R.clear();R.render(e,c);R.setRenderTarget(rt0);R.setClearColor(cl,al);m.dispose()}
 const m3=new T.MeshLambertMaterial({vertexColors:true});m3.onBeforeCompile=h=>{brillo(h);h.vertexShader='uniform float uT;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat fa=fract(instanceMatrix[3].x*.731+instanceMatrix[3].z*1.37)*6.28;transformed.y+=abs(sin(uT*5.3+fa))*.17;transformed.x+=sin(uT*5.3+fa)*.045*transformed.y;')};
 const mF=new T.MeshLambertMaterial({map:fotos.texture,alphaTest:.45});mF.onBeforeCompile=h=>{brillo(h);h.vertexShader='uniform float uT;attribute vec3 aP;\n'+h.vertexShader.replace('#include <begin_vertex>',`vec3 transformed;{vec3 pc=instanceMatrix[3].xyz,dc=cameraPosition-pc;float fa=fract(pc.x*.731+pc.z*1.37)*6.28;
  vec3 ri=normalize(vec3(dc.z,0.,-dc.x)),fo=normalize(vec3(dc.x,max(dc.y,0.)*.6,dc.z)),up=cross(fo,ri);transformed=(ri*(position.x+sin(uT*5.3+fa)*.045*position.y)+up*position.y)*aP.y+vec3(0.,abs(sin(uT*5.3+fa))*.17,0.);
  float an=mod(floor((atan(dc.x,dc.z)-aP.x)/.7853982+.5),8.);vMapUv=vec2((an+uv.x)/8.,(aP.z+uv.y)/${NK}.);}`)};
 const gF=new T.PlaneGeometry(1.5,2.5).translate(0,1.19,0);for(let i=0,n=gF.attributes.normal;i<4;i++)n.setXYZ(i,0,.8,.6);const aP=new T.InstancedBufferAttribute(new Float32Array(fan.length*3),3);gF.setAttribute('aP',aP);
 const iF=new T.InstancedMesh(gF,mF,fan.length),CAP=Math.ceil(M3*1.7/NK),i3=geP.map(g=>{const im=new T.InstancedMesh(g,m3,CAP);im.count=0;return im});for(const im of[iF,...i3]){im.frustumCulled=false;G.add(im)}
 const ordena=(()=>{const D=new Float32Array(fan.length),ix=fan.map((_,i)=>i),o=new T.Matrix4,pq=new T.Quaternion,pe=new T.Euler,a=new T.Vector3,b=new T.Vector3,c0=new T.Vector3(1e9,0,0);return()=>{const c=cam.position;if(c.distanceToSquared(c0)<.5)return;c0.copy(c);fan.forEach((f,i)=>D[i]=(f[0]-c.x)**2+(f[1]-c.y)**2+(f[2]-c.z)**2);ix.sort((x,y)=>D[x]-D[y]);let n=0,t=0;i3.forEach(m=>m.count=0);
  for(const i of ix){const f=fan[i],m=i3[f[5]];if(t<M3&&D[i]<2500&&m.count<CAP){t++;m.setMatrixAt(m.count++,o.compose(a.set(f[0],f[1],f[2]),pq.setFromEuler(pe.set(0,f[3],0)),b.set(f[4],f[4],f[4])))}else{iF.setMatrixAt(n,o.makeTranslation(f[0],f[1],f[2]));aP.setXYZ(n,f[3],f[4],f[5]);n++}}
  iF.count=n;iF.instanceMatrix.needsUpdate=aP.needsUpdate=true;i3.forEach(m=>m.instanceMatrix.needsUpdate=true)}})();
 const fum=humo([en(uZ(14),4.6),en(uZ(0),-4.6),en(uZ(-9),5.2),en(uMuro+13,-5),en(uZ(34),-5),en(uZ(46),5)].slice(0,movil?4:6)),ban=[[uZ(-4),5.6],[uZ(-9),-5.6],[uZ(6),-6],[uZ(12),6],[uMuro+9,5.4],[uMuro+17,-5.6],[uZ(24),-5.6],[uZ(30),5.8],[uZ(44),-5.8],[uZ(52),5.6],[uZ(18),7],[uZ(38),7]].slice(0,movil?8:12).map(([u,k])=>{const p=en(u,k);return bandera(p[0],p[1],p[2],az()*6)});
 /* portón abierto bajo el soportal de Tribuna */
 {const g=new T.Group,p=P(thG,26.85),t=lona(256,256,(x,w,h)=>{x.fillStyle='#1a1413';x.fillRect(0,0,w,h);const k=x.createLinearGradient(0,0,0,h);k.addColorStop(0,'#c9964f');k.addColorStop(1,'#5d4630');x.fillStyle=k;x.fillRect(64,60,128,130);x.fillStyle='#2c211c';for(const[a,b]of[[0,64],[w,192]]){x.beginPath();x.moveTo(a,0);x.lineTo(b,60);x.lineTo(b,190);x.lineTo(a,h);x.fill()}x.fillStyle='#4a3a30';x.beginPath();x.moveTo(0,h);x.lineTo(64,190);x.lineTo(192,190);x.lineTo(w,h);x.fill();x.fillStyle='#fff1cf';for(const[y,a]of[[14,70],[34,50],[48,36]])x.fillRect(w/2-a/2,y,a,5)});
  g.position.set(p[0],0,p[1]);g.rotation.y=q-thG;const o=new T.Mesh(new T.PlaneGeometry(4.3,4.2),new T.MeshBasicMaterial({map:t}));o.position.set(0,2.15,.02);g.add(o);for(const[w,h,x,y]of[[.3,4.4,-2.3,2.2],[.3,4.4,2.3,2.2],[4.9,.35,0,4.35]]){const b=new T.Mesh(new T.BoxGeometry(w,h,.3),L(ROJO,{emissive:ROJO,emissiveIntensity:.25}));b.position.set(x,y,.05);g.add(b)}G.add(g)}
 const bus=autobus();G.add(bus);bus.traverse(o=>{o.castShadow=o.receiveShadow=false});const som=new T.Mesh(new T.PlaneGeometry(4.6,14.5).rotateX(-q),new T.MeshBasicMaterial({map:nube,color:0x000000,transparent:true,opacity:.75,depthWrite:false}));som.position.y=.03;bus.add(som);const far=new T.Mesh(new T.PlaneGeometry(7,13).rotateX(-q),new T.MeshBasicMaterial({map:nube,color:0xffe9b8,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.6}));far.position.set(0,.06,10.5);bus.add(far);
 const avi=avioneta(PARTIDO.pancarta);
 /* coches y árboles que estorban: se apartan mientras se ve el recibimiento y luego vuelven a su sitio */
 const quita=[];{const o=new T.Matrix4,p=new T.Vector3,u0=uZ(76),pu=rt.map((r,i)=>[r[0],r[1],acu[i]>u0&&acu[i]<uPor-2?10.2:5.6]);for(let z=-36;z>-50;z-=3)pu.push([xCal(z),z,9.5]);S.traverse(im=>{if(!im.isInstancedMesh||G===im.parent)return;for(let i=0;i<im.count;i++){im.getMatrixAt(i,o);p.setFromMatrixPosition(o);if(p.y>6||p.x>-74||Math.abs(p.x+112)>75||Math.abs(p.z)>175)continue;if(pu.some(u=>Math.hypot(u[0]-p.x,u[1]-p.z)<u[2]))quita.push([im,i,o.clone()])}})}
 const cero=new T.Matrix4().makeScale(0,0,0),aparta=v=>{const t=new Set;for(const[im,i,o]of quita){im.setMatrixAt(i,v?cero:o);t.add(im)}t.forEach(im=>im.instanceMatrix.needsUpdate=true);R.shadowMap.needsUpdate=true};
 /* horario: llega rápido, cruza el pasillo despacio, gira con cuidado y entra. tab[i] = metros recorridos a los i/10 segundos */
 const tab=[];{let u=uZ(118),v=11;while(u<uFin){tab.push(u);const w=u<uZ(62)?11:u<uZ(40)?6.5:u<uGiro-4?3.5:u<uMuro+2?2.7:3.9;v+=(w-v)*.08;u+=v*.1}}
 const tFin=tab.length/10,CI=tFin+6,tDe=u=>tab.findIndex(x=>x>=u)/10,tA=tDe(uZ(9)),tB=tDe(uGiro-1),d={G,CI,t:0,bus,visible:false,pita:0,tA,tB,tFin,fan,tQ:0};
 d.ve=v=>{if(v===d.visible)return;d.visible=G.visible=v;aparta(v)};
 d.paso=dt=>{d.ve(est!=='mio'&&modo!=='editar'&&modo!=='gol');if(!d.visible)return;const t=d.t+=dt,c=quieto?tA-2:t%CI;uT.value=quieto?0:t;uN.value+=((luzK==='noche'?1:luzK==='tarde'?.45:.12)-uN.value)*.1;
  const u=tab[Math.min(tab.length-1,c*10|0)]+(c<tFin-.2?(c*10%1)*(tab[Math.min(tab.length-1,(c*10|0)+1)]-tab[c*10|0]):0),a0=ruta(u-3.7),a1=ruta(u+3.7),x=(a0[0]+a1[0])/2,z=(a0[1]+a1[1])/2;bus.position.set(x,AL(x,z)+.08,z);bus.rotation.y=Math.atan2(a1[0]-a0[0],a1[1]-a0[1]);bus.visible=c<tFin;far.visible=luzK!=='dia'&&u<uPor-12;
  const a=t*.155+2.2,X=Math.cos(a)*112,Z=Math.sin(a)*138;avi.g.position.set(X,56+Math.sin(t*.4)*2.5,Z);avi.g.rotation.set(-.14,Math.atan2(-Math.cos(a)*138,-Math.sin(a)*112),0,'YXZ');avi.mueve(t);
  if((d.tQ-=dt)<=0){d.tQ=.2;ordena()}
  if(cam.position.distanceToSquared(bus.position)<9e4){fum(t);ban.forEach(f=>f(t));brillos.forEach(([b,c],i)=>{const k=.75+.25*Math.sin(t*23+i*2)*Math.sin(t*9+i);b.material.opacity=(luzK==='noche'?.5:.12)*k;c.material.opacity=k})}
  const np=(t/CI|0)*2+(c>tA-4)+(c>tB);if(np>d.pita){d.pita=np;if(c<tFin)bocina()}};
 /* cámara del recibimiento, en bucle: de frente, al paso, el giro hacia el portón y desde el aire */
 const A=new T.Vector3,B=new T.Vector3,mz=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);let pl=-1;
 d.camara=dt=>{const c=quieto?tA-2:d.t%CI,al=innerWidth<innerHeight,b=bus.position;let p,o,n,f=al?66:52;
  if(c<tA){n=0;const k=c/tA;p=al?[xCal(-20)-.2,2.35,-22+k*1.5]:[xCal(-29)+1.2,3.1-k*.3,-30+k*2.5];const g=Math.max(-6,Math.min(b.z,24));o=[xCal(g)+(al?.2:1),al?1.7:3.1,g];if(al)f=58}
  else if(c<tB){n=1;const k=(c-tA)/(tB-tA);p=[-123.6,al?6.6:5,-13-k*3];o=[b.x+2,al?4:3.2,b.z-1]}
  else if(c<tFin+.6){n=2;const k=suave((c-tB)/(tFin+.6-tB));p=mz([-120.5,7.5,-41],[-112,7,-36.5],k);o=mz([b.x+1,2,b.z],[-69,2.6,-30],Math.max(0,k*.9))}
  else{n=3;const k=suave(Math.min(1,(c-tFin-.6)/5.2));p=mz([-112,8,-40],al?[-98,52,-98]:[-104,38,-86],k);o=mz([-80,3,-26],al?[-98,2,-8]:[-90,4,4],k);f=al?66:58}
  A.set(...p);B.set(...o);if(n!==pl){pl=n;cam.position.copy(A);d.o=B.clone();corte=0;d.tQ=0}else{const k=1-Math.exp(-dt*3);cam.position.lerp(A,k);d.o.lerp(B,k)}cam.up.set(0,1,0);cam.lookAt(d.o);if(Math.abs(cam.fov-f)>.1){cam.fov=f;cam.updateProjectionMatrix()}};
 d.entra=()=>{pl=-1;d.t=0;d.pita=0;uN.value=1};
 d.fuera=()=>{d.ve(false);S.remove(G);fotos.dispose();G.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}})};
 return d}
/* bocina: dos notas a la vez, dos toques */
function bocina(){const c=sonD&&sonD.ctx;if(!c||c.state!=='running')return;const r=cam.position.distanceTo(dia.bus.position),v=Math.min(.16,7/Math.max(30,r));for(const[t,l]of[[0,.28],[.42,.7]])for(const f of[311,392]){const o=c.createOscillator(),g=c.createGain(),b=c.createBiquadFilter();o.type='sawtooth';o.frequency.value=f;b.type='lowpass';b.frequency.value=1500;const a=c.currentTime+t;g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(v,a+.03);g.gain.setValueAtTime(v,a+l);g.gain.exponentialRampToValueAtTime(.0001,a+l+.09);o.connect(b);b.connect(g);g.connect(sonD.m);o.start(a);o.stop(a+l+.12)}}
/* lo que cambia en la portada, el menú y el estadio de siempre */
const estadioDe=v=>{const c=base(v==='amp');if(dia){c.led=PARTIDO.leds;c.mar='HOY '+PARTIDO.hora}return c};
function ponDia(v){if(v===!!dia)return;if(v){dia=hazDia();dia.G.visible=false;dia.visible=false}else{dia.fuera();dia=null;if(modo==='recibe')entrar('libre')}
 $('bRec').hidden=$('mRec').hidden=!v;if(!deEnlace)$('iP').textContent=v?'Hoy, '+PARTIDO.titulo+' a las '+PARTIDO.hora+'. El autobús llega por Pintor Maldonado.':iP0;if(est!=='mio'){ponEst(est);luz(v?'noche':'dia');publico(v)}}
const iP0=$('iP').textContent,vaRecibe=()=>{if(!dia)return;if(est==='mio')ponEst('hoy');if(luzK!=='noche')luz('noche');entrar('recibe');dia.entra()};
$('bRec').onclick=$('mRec').onclick=vaRecibe;

const DW=4,RAP=.68;for(const p of PAR)p.s*=RAP;let modo='inicio',tramo=0,tt=0,marcha=false,ultima=-1,reloj=0;/* tramo i: viaje i-1→i y luego parada */
const suave=x=>x*x*x*(x*(x*6-15)+10);
$('paradas').innerHTML=PAR.map((p,i)=>`<button data-i="${i}" title="${p.t}" aria-label="${p.t}"></button>`).join('');
const bot=[...$('paradas').children];bot.forEach(b=>b.onclick=()=>{ir(+b.dataset.i)});
function ir(i){if(modo!=='tour')entrar('tour');tramo=i;tt=quieto?PAR[i].s:Math.max(0,PAR[i].s-(i===tramo?PAR[i].s:0));tt=PAR[i].s;marcha=!quieto;corte=1;boton();ficha(true)}
let corte=0;
function ficha(f){const i=tramo;if(i===ultima&&!f)return;ultima=i;const p=PAR[i];$('fT').textContent=p.t;$('fP').textContent=est==='mio'?i?'':mio.nom:p.a&&est==='amp'?p.a:p.h;$('fP').hidden=!$('fP').textContent}
const boton=()=>{$('play').textContent=marcha?'Pausa':tramo===PAR.length-1&&tt>=PAR[tramo].s+DW?'Repetir':'Seguir'};
$('play').onclick=()=>{if(modo!=='tour'){entrar('tour');marcha=true}else if(!marcha&&tramo===PAR.length-1&&tt>=PAR[tramo].s+DW){tramo=0;tt=0;marcha=true;corte=1}else marcha=!marcha;boton()};
const pos=new T.Vector3,obj=new T.Vector3,ant=new T.Vector3,vel=new T.Vector3;let dy=0,dp=0,rol=0,vs=0;
const e3=new T.Euler(0,0,0,'YXZ'),mx=new T.Matrix4,UP=new T.Vector3(0,1,0),qq=new T.Quaternion;
let tGi=0;const vert=matchMedia('(orientation:portrait) and (max-width:640px) and (pointer:coarse)'),quitaGiro=()=>{clearTimeout(tGi);$('giro').hidden=true};
function avisaGiro(){let ya=quitaGiro.ya;try{ya=ya||sessionStorage.getItem('lc-giro')}catch(e){}if(ya||!vert.matches)return;quitaGiro.ya=1;try{sessionStorage.setItem('lc-giro','1')}catch(e){}$('giro').hidden=false;tGi=setTimeout(quitaGiro,8000)}
vert.addEventListener('change',()=>vert.matches||quitaGiro());$('giro').querySelector('button').onclick=quitaGiro;
let tAy=0;function entrar(m){if(m==='tour'||m==='gol')avisaGiro();else quitaGiro();const go=m==='gol';const era=modo;if(modo==='gol'&&!go)cierraGoles();if(m==='libre'&&modo!=='libre')aMapa();modo=document.body.dataset.modo=m;$('hud').classList.toggle('ed',m==='editar');const l=m==='libre';$('inicio').classList.add('fuera');$('hud').classList.add('on');$('ficha').hidden=l;$('teclas').hidden=!l;clearTimeout(tAy);if(l)tAy=setTimeout(()=>$('teclas').hidden=true,7000);$('modo').textContent=l?'Recorrido':'Explorar';const re=m==='recibe';$('paradas').style.visibility=l||re?'hidden':'';$('play').hidden=l;if(re){talla();marcha=false;$('play').textContent='Despegar';$('fT').textContent='Recibimiento en Pintor Maldonado';$('fP').textContent='Ambiente recreado para el partido de hoy. No es una convocatoria.';$('fP').hidden=false}const ed=m==='editar';$('ed').hidden=!ed;$('gol').hidden=!go;$('abajo').hidden=ed||go;$('ficha').hidden=l||ed||go;$('nav').hidden=go;$('mEst').hidden=$('tele').hidden=$('crear').hidden=$('goles').hidden=$('info').hidden=ed||go;$('publico').hidden=go;abreMenu(false);if(ed){marcha=false;const p=cam.position;orb.d=Math.max(60,p.length());orb.a=orT.a=Math.atan2(p.z,p.x);orb.e=Math.max(.1,Math.asin(Math.min(.98,p.y/orb.d)));orb.x=orb.z=0;orb.y=6;mira();pintaEd();talla();return}limpia(gSel);talla();if(go){rol=0;marcha=false;return}
 if(l){rol=0;marcha=false;talla();$('v').focus()}else{dy=dp=0;if(m!=='recibe')boton();if(era==='recibe'&&m!==era){talla();ficha(true)}}}
$('goles').onclick=()=>abreGoles();$('gX').onclick=()=>{entrar('tour');corte=1;ficha(true)};
$('gL').onchange=e=>{GO.on=true;ponGol(+e.target.value)};
$('gR').onclick=()=>{if(GO.t>GOLES[GO.i].T+4){GO.on=true;ponGol(GO.i)}else{GO.on=!GO.on;pintaGol()}};
$('gS').onclick=()=>{GO.v=GO.v<1?1:.3;if(GO.t>GOLES[GO.i].T){GO.on=true;ponGol(GO.i)}else pintaGol()};
$('gN').onclick=()=>{GO.on=true;ponGol((GO.i+1)%GOLES.length)};
$('gC').onclick=e=>{const c=e.target.dataset.cam;if(!c)return;GO.cam=c;GO.corte=1;pintaGol()};
/* mover la vista a mano durante un gol pasa a cámara libre, sin parar la jugada */
function suelta(){if(modo!=='gol')return entrar('libre');if(GO.cam!=='libre'){aMapa();GO.cam='libre';pintaGol()}}
$('despegar').onclick=()=>{entrar('tour');marcha=!quieto;tramo=0;tt=0;boton();ficha(true)};
$('modo').onclick=()=>{if(modo==='libre'){entrar('tour');marcha=true;corte=1;boton();ficha(true)}else entrar('libre')};
/* mirar arrastrando */
const v=$('v');let ar=null,mov=0,dos=null;const dedos=new Map,mapa=()=>modo==='libre'||modo==='editar'||modo==='gol'&&GO.cam==='libre';
v.oncontextmenu=e=>e.preventDefault();
v.onpointerdown=e=>{abreMenu(false);if(modo==='inicio')return;dedos.set(e.pointerId,[e.clientX,e.clientY]);v.setPointerCapture(e.pointerId);inerX=inerZ=0;pZ=null;
 if(dedos.size===1){mov=0;Object.assign(orT,mapa()?orb:{});ar={id:e.pointerId,x:e.clientX,y:e.clientY,g:null,gira:e.button===2||e.button===1||e.ctrlKey||e.metaKey||e.shiftKey,h:[]};v.classList.add(ar.gira?'gira':'coge')}
 else if(dedos.size===2){mov=99;ar=null;if(!mapa())suelta();const[a,b]=[...dedos.values()];dos={a:[...a],b:[...b],d:Math.hypot(a[0]-b[0],a[1]-b[1]),t:Math.atan2(b[1]-a[1],b[0]-a[0]),m:[(a[0]+b[0])/2,(a[1]+b[1])/2],tipo:''}}};
v.onpointermove=e=>{if(!dedos.has(e.pointerId))return;dedos.set(e.pointerId,[e.clientX,e.clientY]);
 if(dos&&dedos.size===2){const[a,b]=[...dedos.values()],d=Math.max(10,Math.hypot(a[0]-b[0],a[1]-b[1])),t=Math.atan2(b[1]-a[1],b[0]-a[0]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  if(!dos.tipo){const u=a[1]-dos.a[1],w=b[1]-dos.b[1];const mn=Math.min(Math.abs(u),Math.abs(w)),mx=Math.max(Math.abs(u),Math.abs(w));if(Math.abs(d-dos.d)<14&&(mx<8||mn<4&&mx<24))return;dos.tipo=u*w>0&&mn>3&&Math.abs(d-dos.d)<14?'inclina':'zoom';dos.d=d;dos.t=t;dos.m=m;if(dos.tipo==='zoom')dos.g=apunta(...m);return}
  if(dos.tipo==='inclina')gira(0,(m[1]-dos.m[1])*.006);
  else{let dt2=t-dos.t;dt2=Math.atan2(Math.sin(dt2),Math.cos(dt2));gira(-dt2,0);const f=dos.d/d,g=dos.g;if(orT.d*f>5&&orT.d*f<620){for(const k of['x','y','z'])orT[k]=g[k]+(orT[k]-g[k])*f;orT.y=Math.max(0,Math.min(45,orT.y));orT.d*=f}Object.assign(orb,orT);ponCam();arrastra(g,...m)}
  dos.d=d;dos.t=t;dos.m=m;return}
 if(!ar||ar.id!==e.pointerId)return;const a=e.clientX-ar.x,b=e.clientY-ar.y;mov+=Math.abs(a)+Math.abs(b);if(mov<5)return;
 if(!mapa())suelta();if(ar.gira){gira(a*.005,b*.0045);ponCam()}else{if(!ar.g)ar.g=apunta(ar.x,ar.y);const[p,r2]=arrastra(ar.g,e.clientX,e.clientY),n=performance.now();ar.h.push([n,p,r2]);while(ar.h.length&&n-ar.h[0][0]>90)ar.h.shift()}
 ar.x=e.clientX;ar.y=e.clientY};
v.onpointerup=v.onpointercancel=e=>{dedos.delete(e.pointerId);v.classList.remove('coge','gira');if(dos){dos=null;ar=null;return}
 if(ar&&ar.id===e.pointerId){const h=ar.h,n=performance.now(),gi=ar.gira;ar=null;if(h.length>1&&!quieto&&n-h[h.length-1][0]<50){const t=Math.max(30,n-h[0][0])/1000,c=orb.d*2.2;inerX=Math.max(-c,Math.min(c,h.reduce((s,x)=>s+x[1],0)/t));inerZ=Math.max(-c,Math.min(c,h.reduce((s,x)=>s+x[2],0)/t))}
  if(modo==='editar'&&!gi&&mov<8&&e.type==='pointerup')pincha(e.clientX,e.clientY)}};
v.addEventListener('wheel',e=>{if(modo==='inicio')return;e.preventDefault();if(!mapa())suelta();const y=e.deltaMode===1?e.deltaY*32:e.deltaY;zumA(e.clientX,e.clientY,Math.exp(Math.max(-160,Math.min(160,y))*.0022))},{passive:false});
v.ondblclick=e=>{if(mapa())zumA(e.clientX,e.clientY,.5)};
{const c=()=>modo==='editar'?innerWidth<641?[innerWidth/2,innerHeight*.26]:[(innerWidth-384)/2,innerHeight/2]:[innerWidth/2,innerHeight/2],m=()=>{if(!mapa())suelta();inerX=inerZ=0};
 $('mas').onclick=()=>{m();pZ=null;zumA(...c(),.6)};$('menos').onclick=()=>{m();pZ=null;zumA(...c(),1.65)};
 $('norte').onclick=()=>{m();orT.a+=Math.atan2(Math.sin(1.718-orT.a),Math.cos(1.718-orT.a))};$('v3').onclick=()=>{m();orT.e=orT.e>1.2?.6:1.55;if(orT.d<60)orT.d=120}}
const tec={};const enCampo=e=>/INPUT|BUTTON|A/.test(e.target.tagName)&&(e.code==='Space'||e.code==='Enter');
addEventListener('keydown',e=>{if($('dlg').open||$('dCom').open||$('dEnt').open||modo==='editar'||e.target.tagName==='INPUT'||e.ctrlKey||e.metaKey||enCampo(e))return;tec[e.code]=1;if(modo==='tour'){if(e.code==='ArrowRight')ir(Math.min(PAR.length-1,tramo+1));if(e.code==='ArrowLeft')ir(Math.max(0,tramo-1));if(e.code==='Space'){e.preventDefault();$('play').click()}}else if(/^Arrow|Space/.test(e.code))e.preventDefault()});
addEventListener('keyup',e=>tec[e.code]=0);addEventListener('blur',()=>{for(const k in tec)tec[k]=0});
function talla(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=modo==='gol'?cam.fov:w<h?72:58;
 /* en portada, el estadio queda en la zona libre */
 if(modo==='inicio'){if(w>640)cam.setViewOffset(w,h,-220,0,w,h);else cam.setViewOffset(w,h,0,h*.2,w,h)}else if(modo==='gol')w>640?cam.setViewOffset(w,h,-150,0,w,h):cam.setViewOffset(w,h,0,h*.2,w,h);else if(modo==='editar')w>640?cam.setViewOffset(w,h,192,0,w,h):cam.setViewOffset(w,h,0,h*.24,w,h);else if(modo==='recibe'&&w<h)cam.setViewOffset(w,h,0,h*.11,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix()}
addEventListener('resize',()=>{talla();});
let t0=performance.now(),tTele=0,vo=0;
function cuadro(now){requestAnimationFrame(cuadro);mide(now-t0);const dt=Math.min(.05,(now-t0)/1000);t0=now;if(document.hidden)return;paso(dt)}
const rebote=t=>t<.55?1-(t/.55)**2:t<.8?.09*(1-((t-.675)/.125)**2):t<1?.02*(1-((t-.9)/.1)**2):0;
/* si el dispositivo va justo, baja la resolución */
let fN=0,fT=0,fB=0;function mide(ms){if(ms>400||modo==='inicio')return;fN++;fT+=ms;if(fN<90)return;const m=fT/fN;fN=fT=0;if(m>34&&fB<2&&R.getPixelRatio()>.75){fB++;R.setPixelRatio(Math.max(.75,R.getPixelRatio()*.72));talla()}}
function paso(dt){if(act&&!quieto){const tr=performance.now()/4000;if(act.lE===1)tLed.offset.x=(tLed.offset.x+dt*.14/nLed)%1;else tLed.offset.x=act.lE===3?((tr|0)%nLed+llano(Math.min(1,tr%1*7)))/nLed:0;mLed.color.setScalar((act.lE===2&&(performance.now()/700|0)&1?.18:1)*(luzK==='noche'?1.35:.95))}reloj+=quieto?0:dt;uAf.t.value=reloj;ant.copy(cam.position);fuegos(dt);
 for(let i=cae.length-1;i>=0;i--){const x=cae[i];x.t+=dt/.75;const y0=x.g.userData.y||0;x.g.position.y=y0+34*Math.max(0,rebote(x.t));if(!x.p&&x.t>=.55){x.p=1;golpeSon()}if(x.t>=1){x.g.position.y=y0;cae.splice(i,1);R.shadowMap.needsUpdate=true}}
 if(modo==='gol')pasoGol(dt);if(dia)dia.paso(dt);
 if(mapa()){if(modo==='libre'){const f=(tec.KeyW||tec.ArrowUp?1:0)-(tec.KeyS||tec.ArrowDown?1:0),l=(tec.KeyD||tec.ArrowRight?1:0)-(tec.KeyA||tec.ArrowLeft?1:0),k=Math.max(12,orb.d*.7)*(tec.ShiftLeft||tec.ShiftRight?2.5:1)*dt,g=(tec.KeyE?1:0)-(tec.KeyQ?1:0),h=(tec.KeyR?1:0)-(tec.KeyF?1:0),c=Math.cos(orT.a),n=Math.sin(orT.a);
   if(f||l){orT.x+=(-c*f+n*l)*k;orT.z+=(-n*f-c*l)*k}if(g)orT.a+=g*dt*1.2;if(h)orT.e=Math.max(.02,Math.min(1.55,orT.e+h*dt*.8))}orbita(dt)}
 else if(modo==='recibe')dia?.camara(dt);else if(modo!=='gol'){const p=PAR[tramo];if(marcha&&modo==='tour'){tt+=dt;if(tt>=p.s+DW){if(tramo<PAR.length-1){tramo++;tt=0;ficha()}else{marcha=false;tt=p.s+DW;boton()}}}
  const f=p.s?suave(Math.min(1,tt/p.s)):1,k0=tramo?idx[tramo-1]:0,k=k0+(idx[tramo]-k0)*f;cP.getPoint(U(k),pos);cM.getPoint(U(k),obj);
  /* deriva de dron en las paradas */const w=reloj;pos.x+=Math.sin(w*.31)*.5;pos.y+=Math.sin(w*.47)*.25;pos.z+=Math.cos(w*.27)*.5;
  if(!ar){dy*=Math.exp(-dt*(marcha?.6:0));dp*=Math.exp(-dt*(marcha?.6:0))}
  mx.lookAt(pos,obj,UP);qq.setFromRotationMatrix(mx);e3.setFromQuaternion(qq);let g=e3.y-(vo||e3.y);g=Math.atan2(Math.sin(g),Math.cos(g));vo=e3.y;rol+=((quieto||!dt?0:Math.max(-.13,Math.min(.13,g/Math.max(dt,.008)*.16)))-rol)*Math.min(1,dt*2);
  if(corte){rol=0;ant.copy(pos);corte=0}
  e3.set(Math.max(-1.5,Math.min(1.5,e3.x+dp)),e3.y+dy,rol);cam.quaternion.setFromEuler(e3);cam.position.copy(pos);
  if(modo==='tour')bot.forEach((b,i)=>b.style.setProperty('--p',(i<tramo?100:i>tramo?0:Math.min(100,tt/(p.s+DW)*100))+'%'))}
 if(dt){vs+=(cam.position.distanceTo(ant)/dt*3.6-vs)*Math.min(1,dt*4);if((tTele+=dt)>.15){tTele=0;$('tAlt').textContent=Math.round(cam.position.y)+' m';$('tVel').textContent=Math.round(vs)+' km/h'}}
 if(sonD)ajustaSon();R.render(S,cam);if(modo==='gol')nombres()}
luz('dia');if(llega()){$('iT').textContent='Te han pasado un estadio';$('iP').textContent=(mio.nom.trim()||'Un diseño propio')+'. Vuela por él o úsalo como punto de partida para el tuyo.'}else ponEst('hoy');talla();requestAnimationFrame(t=>{t0=t;paso(0);$('despegar').textContent='Despegar';$('despegar').disabled=$('crear0').disabled=false;requestAnimationFrame(cuadro);if(hayPartido()){ponDia(true);if(PARTIDO.hasta-Date.now()<2e9)setTimeout(()=>ponDia(false),PARTIDO.hasta-Date.now())}document.addEventListener('visibilitychange',()=>{if(dia&&!hayPartido())ponDia(false)});if(location.hash==='#recibimiento')vaRecibe();if(location.hash==='#monta')$('crear0').click()});
new MutationObserver(talla).observe($('inicio'),{attributes:true});
