// O mundo do site: um arquipelago comprido visto de lado. A bola quica uma vez por capitulo e cai no copo no ultimo.
import{T,V,C,monta3D,ceu}from'./motor/mundo.js';import{criaVexa}from'./motor/vexa.js';import{elipse}from'./motor/core.js';import{mapa,ilha,lojinha,tee,teeIlha,cristal,cab,Z}from'./motor/campos.js';
const lim=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,sua=(a,b,x)=>{x=lim((x-a)/(b-a),0,1);return x*x*(3-2*x)};
import { BATE } from './dados.js';
export const PASSO=62;
export function criaCena(cv,n,calmo){
 const PINO=PASSO*(n-1),zonas=[teeIlha(),tee()],obst=[],lojas=[];
 for(let k=1;k<n-1;k++){const z=k*PASSO,a=16+(k*7%3)*2;zonas.push(ilha(0,z,a,14+k%2*3));zonas.push(k%3===2?Z('metal',[[-8,z-8],[8,z-8],[8,z+8],[-8,z+8]]):Z('fairway',elipse(0,z,a*.62,9)));if(k%2)zonas.push(Z('areia',elipse(-7,z+7,3.4,2.4,.4)));obst.push(cristal(-a+3.5,z+(k%2?6:-6),9+k%3*3,1.3));if(k%2)obst.push(cristal(-a+5.5,z+(k%2?9:-9),5,.8));lojas.push(lojinha(-44-(k%3)*9,z-PASSO*.5,1+(k%2)*.35))}
 zonas.push(ilha(0,PINO,26,22),Z('fairway',elipse(0,PINO,19,16)),Z('green',elipse(0,PINO,12.5,11.5)));obst.push(cristal(-19,PINO+7,13),cristal(-17,PINO+11,7,1),cristal(-19,PINO-9,9,1.2),{...cab(-34,PINO+6,20,28,-3)});lojas.push(lojinha(-46,PINO-34,1.2));
 const c=mapa({nome:'site',par:3,pino:[0,PINO],funis:[],relevo:Array.from({length:n-2},(_,k)=>({x:0,z:(k+1)*PASSO,rx:22,rz:20,h:1.6})),zonas,obst},lojas),M=monta3D(c);
 const rd=new T.WebGLRenderer({canvas:cv,antialias:innerWidth>900,powerPreference:'high-performance'}),cena=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.1,900);cena.background=ceu();cena.add(M.G);
 // nada de moldura escura: a cena vai do teto a regua
 const cova=document.createElement('canvas');cova.width=256;cova.height=128;{const g=cova.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,128);g.fillStyle='#b9aee0';for(let i=0;i<16;i++)for(let j=0;j<8;j++){g.beginPath();g.arc(i*16+(j&1)*8+4,j*16+8,4,0,7);g.fill()}g.fillStyle=C.hype;g.fillRect(118,0,14,128)}
 const tx=new T.CanvasTexture(cova);tx.colorSpace=T.SRGBColorSpace;const bola=new T.Group();bola.add(new T.Mesh(new T.SphereGeometry(1,20,14),new T.MeshBasicMaterial({map:tx})),new T.Mesh(new T.SphereGeometry(1.2,16,12),new T.MeshBasicMaterial({color:C.tinta,side:T.BackSide})));const sombra=new T.Mesh(new T.CircleGeometry(1,20),new T.MeshBasicMaterial({color:C.tinta,transparent:true,opacity:.4,depthWrite:false}));sombra.rotation.x=-Math.PI/2;cena.add(bola,sombra);
 let vx=null,W=1,H=1,pe=true,lugar='',pr=1;
 // trajetoria: funcao pura da rolagem. u em capitulos
 const pos=u=>{u=lim(u,0,n-1);if(u<=BATE)return[0,c.alt(0,0)+.03,0];const k=Math.min(n-2,Math.floor(u)),t0=k===0?BATE:0;let t=(u-k-t0)/(1-t0);t=mix(t,t*t*(3-2*t),.45);const z=(k+t)*PASSO,h=(k===0?19:k===n-2?21:14+(k%3)*3),a=c.alt(0,k*PASSO),b=k===n-2?c.alt(0,PINO):c.alt(0,(k+1)*PASSO);return[0,mix(a,b,t)+.25+4*h*t*(1-t),z]};
 function mede(){W=innerWidth;H=innerHeight;pe=W<=900&&W/H<1.18;pr=Math.min(devicePixelRatio,W>1500?1.25:1.5);rd.setPixelRatio(pr);rd.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
 const A=new T.Vector3(),B=new T.Vector3(),A2=new T.Vector3(),B2=new T.Vector3(),q=new T.Vector3();let lento=0,ruim=0,cheg=false;
 function passo(u,dt,now){const p=pos(u),z=p[2];
  // capa: perto da Vexa, que bate quando a rolagem comeca. Depois a camera abre para o lado
  const y0=c.alt(0,0),w=calmo?(u>BATE?1:0):sua(BATE*.95,.62,u);
  if(pe){A.copy(V(6.5,y0+.95,0));B.copy(V(-.86,y0-.21,0))}else{A.copy(V(4.4,y0+1.15,-cam.aspect*.84));B.copy(V(-.86,y0+.96,-cam.aspect*.84))}
  const zz=u<=BATE?0:z;A2.copy(V(pe?48:38,y0+12+p[1]*.16,zz+(pe?0:3)));B2.copy(V(-6,y0+(pe?2:4.5)+p[1]*.42,zz+(pe?0:3)));
  const f=sua(n-1.35,n-1,u);if(f>0){const yb=c.alt(0,PINO);A2.lerp(V(pe?8.2:6.2,yb+1.75,PINO-(pe?.1:.95)),f);B2.lerp(V(-1,yb+(pe?2.7:1.0),PINO-(pe?.1:.95)),f)}
  A.lerp(A2,w);B.lerp(B2,w);cam.fov=mix(mix(38,pe?48:40,w),pe?50:42,f);cam.updateProjectionMatrix();cam.position.copy(A);cam.lookAt(B);
  const d=cam.position.distanceTo(V(...p)),r=u<=BATE?.04:Math.max(.085,d*.0125),fim=u>=n-1.0005;bola.visible=!fim;bola.position.copy(V(p[0],p[1]+r*.7,p[2]));bola.scale.setScalar(r);bola.rotation.x=-u*60;const ch=c.piso(0,z);sombra.visible=!!ch&&!fim;if(ch){sombra.position.copy(V(0,c.alt(0,z)+.06,z));sombra.scale.setScalar(r*1.5*(1+(p[1]-c.alt(0,z))*.03))}
  M.feixe.visible=u>n-2.6&&u<n-1.15;M.band.userData.haste.forEach(o=>o.visible=!fim);M.pano.rotation.y=Math.sin(now/340)*.3;
  if(vx){const l=u<1.6?'tee':u>n-1.9?'fim':'';if(l!==lugar){lugar=l;vx.G.visible=!!l;cheg=false;if(l==='tee'){vx.G.position.copy(V(-.86,y0,0));vx.G.rotation.y=Math.PI/2;vx.chao(y0);vx.taco('w1');vx.toca('Espera',{fade:0});vx.teleporta()}else if(l){const yb=c.alt(-.7,PINO+1.2);vx.G.position.copy(V(-.7,yb,PINO+(pe?.75:1.35)));vx.G.rotation.y=Math.PI/2+.1;vx.chao(yb);vx.taco('w1');vx.toca('Espera',{fade:0});vx.teleporta()}}
   if(l==='tee'){if(u<.004){if(vx.atual!=='Espera')vx.toca('Espera',{fade:.5});vx.rosto('normal')}else{const g=u<BATE?mix(0,1.2,Math.pow(u/BATE,.85)):Math.min(2.6,1.2+(u-BATE)*5);vx.em('Tacada_Madeira',g,.3);vx.rosto(u<BATE?'foco':'festa')}}
   if(l==='fim'){if(u>n-1.03&&!cheg){cheg=true;vx.toca('Guitarra',{uma:true,fade:.3,t:.6});vx.rosto('festa')}else if(cheg&&vx.fim){vx.toca('Espera',{fade:.6});vx.rosto('normal')}if(u<n-1.2)cheg=false}
   if(l)vx.passo(dt,cam.position.distanceTo(vx.G.position))}
  rd.render(cena,cam);
  // maquina fraca: baixa a resolucao em vez de engasgar
  if(dt>.03)lento++;else lento=Math.max(0,lento-1);if(lento>45&&ruim<2){ruim++;lento=0;pr=Math.max(.75,pr*.7);rd.setPixelRatio(pr);rd.setSize(W,H,false)}}
 const tela=p=>{q.copy(V(...p)).project(cam);return[(q.x+1)/2*W,(1-q.y)/2*H,q.z<1]};
 mede();
 return{passo,mede,pos,tela,get W(){return W},get H(){return H},async vexa(url,prog){const r=await fetch(url);if(!r.ok)throw Error('modelo '+r.status);vx=await criaVexa(await r.arrayBuffer());cena.add(vx.G);lugar=''}}}
