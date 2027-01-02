// O ceu do jogo, porte do Ceu.shader: sol com raios, reticula, tres camadas de nuvem e o mar de nuvens que anda.
import { T } from './motor/vexa.js';
export const hora = { value: 0 };
const frag = `varying vec3 vD;uniform float uT;
#define COR(r,g,b) pow(vec3(r,g,b)/255.,vec3(2.2))
#define sat(x) clamp(x,0.,1.)
float h1(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
float arco(float x){x=fract(x)*2.-1.;return sqrt(sat(1.-x*x));}
float bolas(vec2 p,float s){float d=9.;d=min(d,length(p-vec2(-.78,.13))-(.17+.06*h1(s)));d=min(d,length(p-vec2(-.42,.25))-(.28+.07*h1(s+1.)));d=min(d,length(p-vec2(.02+.1*h1(s+2.),.36))-(.36+.10*h1(s+3.)));d=min(d,length(p-vec2(.46,.24))-(.27+.07*h1(s+4.)));return min(d,length(p-vec2(.82,.12))-(.15+.06*h1(s+5.)));}
void nuvens(inout vec3 c,float az,float el,float px,float passo,float baixo,float alto,float vel,float sem,vec3 clara,vec3 meia,vec3 sombra){
 float n=floor(360./passo+.5),x=az+uT*vel,id=floor(x/passo);
 for(int k=-1;k<=1;k++){float i=id+float(k),r=i-n*floor(i/n)+sem;if(h1(r)<.28)continue;float s=passo*(.30+.24*h1(r+11.)),by=mix(baixo,alto,h1(r+23.)),cx=(i+.3+.4*h1(r+31.))*passo;vec2 p=vec2((x-cx)*cos(by*.01745),el-by)/s;if(abs(p.x)>1.9||p.y<-.2||p.y>1.1)continue;float a=s/px;
  float fita=(.065*(1.-abs(p.x)/1.55))-abs(p.y+.005);c=mix(c,sombra,sat(.5+fita*a));float d=max(bolas(p,r),-p.y);vec3 q=mix(meia,clara,sat(.5-bolas(p+vec2(.07,-.10),r)*a));q=mix(q,clara,sat(.5+(p.y-.5)*a));c=mix(c,q,sat(.5-d*a));}}
void camada(inout vec3 c,float az,float el,float px,float k,float E,float A,float L,vec3 K){float u=az/L+uT*(.004+.0016*k)*(mod(k,2.)>.5?-1.:1.),topo=E+A*max(arco(u),.72*arco(u*1.5+.31));c=mix(c,mix(K*1.22,K,sat((topo-el)/(.22+.22*k))),sat(.5+(topo-el)/px));}
void main(){vec3 d=normalize(vec3(vD.xy,-vD.z));float px=max(.02,length(fwidth(d))*57.2958*.8),az=atan(d.x,d.z)*57.2958,el=asin(clamp(d.y,-1.,1.))*57.2958;
 vec3 c=mix(COR(255.,233.,143.),COR(255.,213.,46.),smoothstep(0.,26.,el));c=mix(c,COR(255.,196.,30.),smoothstep(40.,85.,el));
 vec3 sol=normalize(vec3(.20,.17,.965)),lado=normalize(cross(vec3(0.,1.,0.),sol)),cima=cross(sol,lado);vec2 v=vec2(dot(d,lado),dot(d,cima));float r=acos(clamp(dot(d,sol),-1.,1.))*57.2958,g=atan(v.y,v.x);
 float raio=smoothstep(-.05,.05,sin(g*11.+uT*.05))*smoothstep(75.,12.,r);c=mix(c,COR(255.,238.,160.),raio*.42);
 vec2 q=vec2(az*cos(el*.01745),el)/1.15;q=vec2(q.x+.5*floor(q.y),q.y);float t=sat(1.-el/24.)*.40;c=mix(c,COR(255.,244.,196.),sat(.5-(length(fract(q)-.5)-t)*1.15/px)*.55*step(0.,el));
 c=mix(c,COR(255.,240.,178.),sat(.5-(r-12.5)/px)*.75);c=mix(c,COR(255.,249.,222.),sat(.5-(r-9.5)/px));c=mix(c,vec3(1.),sat(.5-(r-7.)/px));
 vec3 B=vec3(1.),M=COR(238.,228.,252.),S=COR(201.,184.,240.);
 nuvens(c,az,el,px,20.,2.,8.,.05,3.,COR(255.,250.,232.),COR(252.,236.,200.),COR(226.,205.,226.));nuvens(c,az,el,px,45.,11.,26.,.11,47.,B,M,S);nuvens(c,az,el,px,72.,30.,50.,.20,91.,B,M,S);
 float fr=2.6*max(arco(az/9.+uT*.006),.8*arco(az/5.+.37-uT*.004))-.4;c=mix(c,B,sat(.5+(fr-el)/px));
 camada(c,az,el,px,0.,-.6,.5,7.2,COR(203.,189.,244.));camada(c,az,el,px,1.,-3.4,1.1,12.,COR(187.,171.,239.));camada(c,az,el,px,2.,-7.6,1.9,18.,COR(168.,150.,232.));camada(c,az,el,px,3.,-14.,3.,30.,COR(151.,131.,224.));camada(c,az,el,px,4.,-23.,4.2,45.,COR(137.,114.,216.));camada(c,az,el,px,5.,-36.,6.,60.,COR(125.,97.,205.));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
export function criaCeu() {
  const m = new T.Mesh(new T.SphereGeometry(700, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: { uT: hora }, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: frag }));
  m.renderOrder = -2000; m.frustumCulled = false;
  return m;
}
