// Porte do Vexa.shader para a web: serve ao estúdio, ao Salão 3D e às fotos de conferência.
// Mudou o shader da Unity? Mude aqui também.
import*as T from'three';
export const LUZ=new T.Vector3(-.45,.75,.55).normalize();
export const tempo={value:0},espessura={value:.0066},chao={value:0};
const rosto={uF:{value:null},uO:{value:0},uB:{value:0},uS:{value:1},uRp:{value:new T.Vector4()},uRc:{value:new T.Vector4()},uRx:{value:0},uHx:{value:new T.Vector3(1,0,0)},uHz:{value:new T.Vector3(0,0,1)},uHp:{value:new T.Vector3(0,1.6,0)},uBr:{value:null},uBc:{value:new T.Color('#F4EEFF')},uBl:{value:new T.Color('#fff')},uBon:{value:0}};
export const OLHOS=['firme','fechado','bravo','feliz','susto','dor','lado','surpreso','piscada'],BOCAS=['sorriso','foco','dentes','grito','oh','torta','neutra','fala'];
// risco da boca de lado: dois pontos, x do canto e a altura do canto em cada boca fechada (sorriso, foco, torta, neutra)
export const RISCO={lume:{p:[.6,121.8,8,121.9],x:14.5,c:[119.2,121.0,122.4,120.8]},tilt:{p:[.6,121.3,7,121.5],x:11.5,c:[120.2,121.6,122.6,123.0]}};
export const usaRisco=(F,q)=>{const r=RISCO[q];F.uS.value=q===true?1:0;F.uRx.value=r?r.x:0;if(r){F.uRp.value.set(...r.p);F.uRc.value.set(...r.c)}};
export const novoRosto=()=>({uF:{value:null},uO:{value:0},uB:{value:0},uS:{value:1},uRp:{value:new T.Vector4()},uRc:{value:new T.Vector4()},uRx:{value:0},uHx:{value:new T.Vector3(1,0,0)},uHz:{value:new T.Vector3(0,0,1)},uHp:{value:new T.Vector3(0,1.6,0)},uBr:{value:null},uBc:{value:new T.Color('#F4EEFF')},uBl:{value:new T.Color('#fff')},uBon:{value:0}});
// modo: 'corpo' | 'rosto' | 'taco' | 'cabelo'
export function pintura(map,modo,R=rosto){const m=new T.MeshBasicMaterial({map}),face=modo==='rosto',cab=modo==='cabelo',borda=modo==='taco'?.3:0;if(map)map.anisotropy=8;
 m.customProgramCacheKey=()=>'golfyn-'+modo;m.onBeforeCompile=n=>{Object.assign(n.uniforms,R,{uL:{value:LUZ},uTl:tempo});
  n.vertexShader=n.vertexShader.replace('#include <common>',`#include <common>
#ifndef USE_UV1
attribute vec2 uv1;
#endif
attribute vec2 uv2;${cab?'attribute vec4 tangent;varying vec3 vTg;':''}varying vec3 vNo;varying vec3 vPo;varying vec2 vA;varying vec2 vB;varying vec2 vU;varying float vV;uniform vec3 uHx;uniform vec3 uHz;uniform vec3 uHp;`).replace('#include <project_vertex>',`#include <project_vertex>
 {vec3 o_=isOrthographic?vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):cameraPosition-uHp;vec2 h_=vec2(dot(o_,uHx),dot(o_,uHz));vV=h_.x/max(length(h_),1e-4);}
 vNo=transformedNormal;vPo=-mvPosition.xyz;vA=vec2(uv1.x,1.-uv1.y);vB=vec2(uv2.x,1.-uv2.y);vU=uv;${cab?`vec4 tv_=vec4(tangent.xyz,0.);\n#ifdef USE_SKINNING\ntv_=bindMatrixInverse*(boneMatX*(bindMatrix*tv_)*skinWeight.x+boneMatY*(bindMatrix*tv_)*skinWeight.y+boneMatZ*(bindMatrix*tv_)*skinWeight.z+boneMatW*(bindMatrix*tv_)*skinWeight.w);\n#endif\nvTg=normalMatrix*tv_.xyz;`:''}`);
  n.fragmentShader=n.fragmentShader.replace('#include <common>',`#include <common>
${cab?'varying vec3 vTg;':''}varying vec3 vNo;varying vec3 vPo;varying vec2 vA;varying vec2 vB;varying vec2 vU;varying float vV;uniform vec3 uL;uniform float uTl;uniform sampler2D uF;uniform float uO;uniform float uB;uniform float uS;uniform vec4 uRp;uniform vec4 uRc;uniform float uRx;uniform sampler2D uBr;uniform vec3 uBc;uniform vec3 uBl;uniform float uBon;
float seg_(vec2 p,vec2 a,vec2 b,float r,float q){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*t)-mix(r,q,t);}
vec4 cel_(vec2 p,vec4 a,vec2 o,vec2 t){vec2 q=(p-a.xy)/a.zw;vec2 e=step(vec2(0.),q)*step(q,vec2(1.));vec2 c=o+clamp(q,.002,.998)*t;vec4 x=textureGrad(uF,vec2(c.x,1.-c.y),dFdx(p)/a.zw*t,dFdy(p)/a.zw*t);x.a*=e.x*e.y;return x;}`).replace('#include <map_fragment>',`#include <map_fragment>
  ${face?`{vec2 p_=vec2((vA.x-.5)*90.,(1.-vA.y)*90.+55.);float oo_=uO>7.5?(p_.x>0.?3.:0.):uO;vec4 o_=cel_(p_,vec4(-36.,81.5,72.,28.125),vec2(mod(oo_,2.)*.5,floor(oo_/2.)*.1953125),vec2(.5,.1953125));diffuseColor.rgb=mix(diffuseColor.rgb,o_.rgb,o_.a);
   if(uBon>.5){vec2 bq_=(p_-vec2(-36.,81.5))/vec2(72.,28.125),bt_=vec2(.5,.25),be_=step(vec2(0.),bq_)*step(bq_,vec2(1.)),bu_=vec2(mod(oo_,2.)*.5,floor(oo_/2.)*.25)+clamp(bq_,.004,.996)*bt_;vec4 b0_=textureGrad(uBr,vec2(bu_.x,1.-bu_.y),dFdx(p_)/vec2(72.,28.125)*bt_,dFdy(p_)/vec2(72.,28.125)*bt_);vec3 bc_=mix(mix(uBc,uBl,clamp(b0_.r*1.1,0.,1.)),vec3(.0086,.006,.0137),clamp(b0_.g*1.1,0.,1.));diffuseColor.rgb=mix(diffuseColor.rgb,bc_,b0_.a*be_.x*be_.y);} // sobrancelha: desenho na folha, cor do cabelo equipado
   float a_=abs(vV),s_=vV<0.?-1.:1.,t_=smoothstep(.25,.8,a_)*smoothstep(113.5,117.,p_.y);float z_=p_.x*s_;float kb_=mix(1.6,5.5,uS);vec2 m_=vec2(s_*(z_-kb_*t_)/(1.-mix(.04,.1,uS)*t_),p_.y+(z_-kb_)*mix(.07,.1,uS)*t_);if(uRx>0.&&uB>3.5&&uB<4.5)m_=vec2(p_.x/(1.+1.8*smoothstep(.88,1.,a_)),p_.y);vec4 b_=cel_(m_,vec4(-23.,112.5,46.,20.125),vec2(mod(uB,4.)*.25,.78125+floor(uB/4.)*.109375),vec2(.25,.109375));
   if(uS>.5&&uB<.5&&a_>.93){vec2 g_=vec2(z_,p_.y);float q_=min(seg_(g_,vec2(2.,121.6),vec2(13.,121.2),.75,.85),seg_(g_,vec2(13.,121.2),vec2(20.5,116.8),.85,.25));b_=vec4(.0086,.006,.0137,1.-smoothstep(0.,max(fwidth(q_),.001),q_));}
   float fe_=uB<.5?uRc.x:uB<1.5?uRc.y:uB>4.5&&uB<5.5?uRc.z:uB>5.5&&uB<6.5?uRc.w:0.;if(uRx>0.&&fe_>0.&&a_>.90){vec2 g_=vec2(z_,p_.y);float q_=min(seg_(g_,uRp.xy,uRp.zw,.62,.72),seg_(g_,uRp.zw,vec2(uRx,fe_),.72,.2));b_=vec4(.0086,.006,.0137,1.-smoothstep(0.,max(fwidth(q_),.001),q_));} // boca fechada de lado: risco proprio, canto por boca
   diffuseColor.rgb=mix(diffuseColor.rgb,b_.rgb,b_.a);}`:''}
  vec3 n_=normalize(vNo),v_=isOrthographic?vec3(0.,0.,1.):normalize(vPo),l_=normalize((viewMatrix*vec4(uL,0.)).xyz);${face?'':'vec3 g_=normalize(cross(dFdx(vPo),dFdy(vPo)));n_=normalize(mix(n_,g_*sign(dot(g_,v_)),clamp(vA.x,0.,1.)));'}
  float vi_=(vB.y-.5)*2.,d_=dot(n_,l_)+vi_;vec3 cru_=diffuseColor.rgb;float mx_=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),sa_=(mx_-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)))/max(mx_,.01);
  vec3 so_=diffuseColor.rgb*mix(vec3(.50,.38,.72),vec3(.62,.44,.46),smoothstep(.10,.5,sa_));
  ${cab?`
  // cabelo: dois degraus macios e brilho de cetim que corre atravessado nos fios
  float k_=.70*smoothstep(-.05,.05,d_)+.30*smoothstep(.15,.70,d_);vec3 cr_=diffuseColor.rgb;if(vA.y>.5)so_=cr_*mix(vec3(.60,.46,.56),vec3(.60,.42,.46),smoothstep(.10,.5,sa_));diffuseColor.rgb=mix(so_,cr_,k_);
  vec3 tg_=normalize(vTg-n_*dot(vTg,n_)+1e-5);
  float ok_=step(.5,vA.y),sh_=(mx_-.5)*.10;vec3 h_=normalize(l_+v_);float th_=dot(normalize(tg_+n_*sh_),h_),as_=sqrt(max(0.,1.-th_*th_));float fr_=smoothstep(-.1,.35,d_)*ok_;
  float tn_=smoothstep(.01,.10,mx_);vec3 hc_=mix(cr_/max(mx_,.02),vec3(1.,.97,.98),.38)*mix(vec3(1.,.86,.88),vec3(1.),smoothstep(.1,.5,mx_));diffuseColor.rgb+=(hc_*(.13*pow(as_,24.)+.17*pow(as_,110.))*mix(.16,1.,smoothstep(.04,.45,mx_))*(.35+.65*clamp(dot(n_,h_),0.,1.))+mix(cr_,vec3(1.),.12)*.10*pow(as_,9.))*fr_;`
  :`float k_=smoothstep(-.01,.01+fwidth(d_),d_);diffuseColor.rgb=mix(so_,diffuseColor.rgb,k_);`}
  float r_=smoothstep(.72,.76,1.-abs(dot(n_,v_)))*step(.32,d_);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.93,.62),r_*${borda.toFixed(2)});
  float lz_=clamp((1.-sampledDiffuseColor.a)/.75,0.,1.);if(lz_>.004){float pu_=1.+.10*sin(uTl*1.7+vPo.y*5.);vec3 cl_=sampledDiffuseColor.rgb*mix(vec3(1.,.80,.42),vec3(1.06,1.03,.98),smoothstep(.15,.75,abs(dot(n_,v_))));diffuseColor.rgb=mix(diffuseColor.rgb,cl_*pu_,lz_);}`)};return m}
export const contorno=new T.MeshBasicMaterial({color:'#17121F',side:T.BackSide});
contorno.onBeforeCompile=s=>{s.uniforms.uE=espessura;s.vertexShader='uniform float uE;attribute vec2 uv2;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normalize(normal)*uE*uv2.x;')};
// cabelo: dois tracos. Fora (contra pele e fundo) vale o peso inteiro; dentro (mecha sobre mecha) cai para FINO. Quem separa e o estencil que o cabelo grava ao ser pintado
const FINO=.42,tracoCab=(dentro)=>{const m=new T.MeshBasicMaterial({color:'#17121F',side:T.BackSide,stencilWrite:true,stencilRef:1,stencilFunc:dentro?T.EqualStencilFunc:T.NotEqualStencilFunc});m.customProgramCacheKey=()=>'golfyn-traco-cab'+dentro;
 m.onBeforeCompile=s=>{s.uniforms.uE=espessura;s.vertexShader='uniform float uE;attribute vec2 uv2;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n transformed+=normalize(normal)*uE*uv2.x*${dentro?FINO.toFixed(2):'1.'};`).replace('#include <project_vertex>',`#include <project_vertex>\n {vec3 rv_=isOrthographic?vec3(0.,0.,-1.):normalize(mvPosition.xyz);gl_Position=projectionMatrix*vec4(mvPosition.xyz+rv_*${dentro?'.0022':'.0055'},1.);}`)};return m};
export const tracoFora=tracoCab(false),tracoDentro=tracoCab(true);
/** Monta uma malha de cabelo: tinta, estencil e os dois contornos, nesta ordem de desenho. Devolve os contornos. */
export function vesteCabelo(o,mapa,F){const m=o.material=pintura(mapa,'corpo',F);Object.assign(m,{stencilWrite:true,stencilRef:1,stencilFunc:T.AlwaysStencilFunc,stencilZPass:T.ReplaceStencilOp});o.renderOrder=1;if(typeof window!=='undefined'&&window.TRACO_UNICO){const k=new T.SkinnedMesh(o.geometry,contorno);k.frustumCulled=false;k.bind(o.skeleton,o.bindMatrix);o.parent.add(k);return[k]} // so para conferir como fica no shader atual, de um traco
 return[tracoDentro,tracoFora].map(t=>{const k=new T.SkinnedMesh(o.geometry,t);k.frustumCulled=false;k.renderOrder=2;k.bind(o.skeleton,o.bindMatrix);o.parent.add(k);return k})}
export const sombra=new T.MeshBasicMaterial({color:'#5b1b52'});
sombra.onBeforeCompile=s=>{s.uniforms.uC=chao;s.uniforms.uL={value:LUZ};s.vertexShader='uniform float uC;uniform vec3 uL;attribute vec2 uv2;\n'+s.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=modelMatrix*vec4(transformed,1.);float k_=max(0.,mvPosition.y-uC)/uL.y;mvPosition.xz-=uL.xz*k_;mvPosition.y=uC+.028;mvPosition=viewMatrix*mvPosition;gl_Position=uv2.y<-.03?vec4(0.,0.,-10.,1.):projectionMatrix*mvPosition;')};
export const luzM=()=>{const m=new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor});m.onBeforeCompile=s=>{s.uniforms.uTl=tempo;
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 uv1;varying vec3 vNo;varying vec3 vPo;varying vec2 vA;varying vec2 vU;').replace('#include <project_vertex>','#include <project_vertex>\n vNo=normalize(normalMatrix*normal);vPo=-mvPosition.xyz;vA=vec2(uv1.x,1.-uv1.y);vU=uv;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vPo;varying vec2 vA;varying vec2 vU;varying vec3 vNo;uniform float uTl;').replace('#include <opaque_fragment>',`vec3 n_=normalize(vNo),v_=isOrthographic?vec3(0.,0.,1.):normalize(vPo);float q_=pow(clamp(dot(n_,v_),0.,1.),2.6);float f_=vA.x*mix(1.,gl_FrontFacing?q_:0.,vA.y);f_*=.92+.08*sin(uTl*1.7);f_=clamp(f_,0.,1.);gl_FragColor=vec4(mix(vec3(1.,.62,.16),vec3(1.,.88,.50),f_)*f_,f_*.95);`)};return m};
