// Golfyn.Core (protótipo): regra e física puras, sem desenho. y = cima, z = frente, x = direita. Metros e segundos.
export const R=.0214,G=9.81,RPM=Math.PI/30,DT=1/240;
export const TACOS={
 w1:{cod:'1W',nome:'Madeira 1',jeito:'Longa distância',v:72,ang:14,giro:2900,vert:.9,lado:.75,tipo:'madeira'},
 w3:{cod:'3W',nome:'Madeira 3',jeito:'Voo rasante',v:67.5,ang:10.5,giro:3000,vert:1,lado:.6,tipo:'madeira'},
 f5:{cod:'5F',nome:'Ferro 5',jeito:'Curva lateral',v:52,ang:17.5,giro:4300,vert:1,lado:1.75,tipo:'ferro'},
 f8:{cod:'8F',nome:'Ferro 8',jeito:'Altura e controle',v:44.5,ang:26,giro:6200,vert:1.1,lado:1,tipo:'ferro'},
 cn:{cod:'CN',nome:'Cunha',jeito:'Freio e recuo',v:35,ang:38,giro:10500,vert:1.35,lado:.7,tipo:'cunha'},
 pt:{cod:'PT',nome:'Putter',jeito:'Rolagem no green',tipo:'putter',alcance:30}};
export const ORDEM=['w1','w3','f5','f8','cn','pt'];
// e: quique, mu: atrito no quique, desl: deslizando, rola: rolando
export const PISO={
 tee:{nome:'Tee',e:.36,mu:.5,desl:.5,rola:.42},
 fairway:{nome:'Fairway',e:.36,mu:.5,desl:.5,rola:.42},
 rough:{nome:'Rough',e:.2,mu:.65,desl:.8,rola:1},
 green:{nome:'Green',e:.3,mu:.5,desl:.42,rola:.1},
 areia:{nome:'Areia',e:.05,mu:.9,desl:.95,rola:2},
 metal:{nome:'Tecla apagada',e:.55,mu:.35,desl:.35,rola:.3},
 tecla:{nome:'Tecla acesa',e:1.02,mu:.25,desl:.3,rola:.3},
 agua:{nome:'Água',fim:true}};
// quanto da força sobra e quanto da janela de precisão sobra, por piso e tipo de taco
export const SAIDA={
 tee:{madeira:[1,1],ferro:[1,1],cunha:[1,1],putter:[1,1]},
 fairway:{madeira:[.94,.85],ferro:[1,1],cunha:[1,1],putter:[.55,1]},
 green:{madeira:[.94,.85],ferro:[1,1],cunha:[1,1],putter:[1,1]},
 rough:{madeira:[.7,.65],ferro:[.86,.8],cunha:[.95,.9],putter:[.3,.8]},
 areia:{madeira:[.4,.5],ferro:[.66,.65],cunha:[.9,.8],putter:[.12,.7]},
 metal:{madeira:[.9,.8],ferro:[1,.9],cunha:[1,.9],putter:[.7,1]},
 tecla:{madeira:[.9,.8],ferro:[1,.9],cunha:[1,.9],putter:[.7,1]}};
// Tacadas magicas: mudam o voo por cima da mesma fisica. O ponto de contato continua valendo.
export const MAGIA={
 re:{nome:'Ré',cor:'#3CC8F0',txt:'Passa do buraco, patina e volta rolando. Tocar embaixo da bola faz voltar mais.'},
 meteoro:{nome:'Meteoro',cor:'#FF3B2F',txt:'Sobe, cai reta e crava onde bateu. Ignora o vento na queda.'},
 cometa:{nome:'Cometa',cor:'#FFD83D',txt:'Voa rasante por 1,5 s e sobe no final. Passa por baixo das coisas.'},
 coelho:{nome:'Coelho',cor:'#FF86BE',txt:'Três quiques longos depois de tocar o chão.'},
 serpente:{nome:'Serpente',cor:'#B06BFF',txt:'Abre para um lado, cruza para o outro e volta à linha. Toque de lado escolhe por onde começa.'}};
export const MAGIAS=Object.keys(MAGIA);
export const VOLTA=750; // ms, fixa
export function janela(taco,cx,cy,piso){const q=(SAIDA[piso]||SAIDA.fairway)[TACOS[taco].tipo][1],k=(1-.5*Math.min(1,cx*cx+cy*cy))*q;return[25*k,70*k]}
export function julga(ms,[a,b]){const m=Math.abs(ms),s=Math.sign(ms);
 if(m<=a)return{q:'talo',er:0};
 if(m<=b)return{q:'bom',er:s*(.05+.4*(m-a)/(b-a))};
 if(m<=b*1.9)return{q:'torto',er:s*(.5+.5*(m-b)/(b*.9))};
 return{q:'vergonha',er:s}}
// ---- campo
export function curva(pts,n=8){const o=[],L=pts.length;for(let i=0;i<L;i++){const[a,b,c,d]=[pts[(i+L-1)%L],pts[i],pts[(i+1)%L],pts[(i+2)%L]];
 for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))}}return o}
export function elipse(x,z,rx,rz,g=0,n=40){const c=Math.cos(g),s=Math.sin(g);return Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,u=rx*Math.cos(a),v=rz*Math.sin(a);return[x+u*c-v*s,z+u*s+v*c]})}
export const ret=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
export function eixo(pts,n=10){const o=[],L=pts.length;for(let i=0;i<L-1;i++){const q=k=>k<0?pts[0].map((v,j)=>2*v-pts[1][j]):k>=L?pts[L-1].map((v,j)=>2*v-pts[L-2][j]):pts[k],[a,b,c,d]=[q(i-1),pts[i],pts[i+1],q(i+2)];for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push(b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))}}o.push([...pts[L-1]]);return o}
// pontos [x,z,meiaLargura]; folga alarga tudo e onda quebra a borda
export function fita(pts,folga=0,onda=0){const E=eixo(pts,6),N=E.length,e=[],d=[],nor=i=>{const a=E[Math.max(0,i-1)],b=E[Math.min(N-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],h=Math.hypot(dx,dz)||1;return[dz/h,-dx/h]};
 for(let i=0;i<N;i++){const n=nor(i),w=E[i][2]+folga;const q=k=>w+onda*(Math.sin(i*1.3+k)+.6*Math.sin(i*2.9+k*2));e.push([E[i][0]-n[0]*q(1),E[i][1]-n[1]*q(1)]);d.push([E[i][0]+n[0]*q(4),E[i][1]+n[1]*q(4)])}
 const tampa=(i,s)=>{const n=nor(i),w=E[i][2]+folga,o=[];for(let k=1;k<6;k++){const a=k/6*Math.PI;o.push([E[i][0]+s*(-n[0]*Math.cos(a)*w)+s*(-n[1])*Math.sin(a)*w*.9,E[i][1]+s*(-n[1]*Math.cos(a)*w)+s*(n[0])*Math.sin(a)*w*.9])}return o};
 return[...e,...tampa(N-1,1),...d.reverse(),...tampa(0,-1)]}
const dentro=(P,x,z)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])r=!r}return r};
export function monta(d){
 const caixa=P=>{let a=1e9,b=1e9,c=-1e9,e=-1e9;for(const[x,z]of P){a=Math.min(a,x);b=Math.min(b,z);c=Math.max(c,x);e=Math.max(e,z)}return[a,b,c,e]};
 const zonas=d.zonas.map(z=>({...z,cx:caixa(z.pol)}));
 const lim=zonas.reduce((l,{cx:b})=>[Math.min(l[0],b[0]),Math.min(l[1],b[1]),Math.max(l[2],b[2]),Math.max(l[3],b[3])],[1e9,1e9,-1e9,-1e9]);
 const c={...d,zonas,lim};
 c.piso=(x,z)=>{for(let i=zonas.length-1;i>=0;i--){const q=zonas[i],b=q.cx;if(x>=b[0]&&x<=b[2]&&z>=b[1]&&z<=b[3]&&dentro(q.pol,x,z))return q.piso}return null};
 c.alt=(x,z)=>{let y=0;for(const m of d.relevo){const k=((x-m.x)/m.rx)**2+((z-m.z)/m.rz)**2;if(k<1)y+=m.h*(1-k)*(1-k)}
  for(const p of d.planos||[]){const k=((x-p.x)/p.r)**2+((z-p.z)/p.r)**2;if(k<1){const s=(1-k)*(1-k)*(1+2*k);y+=s*((x-p.x)*p.gx+(z-p.z)*p.gz)}}
  for(const p of d.funis||[]){const q=Math.hypot(x-p.x,z-p.z);if(q<p.r){const k=q/p.r;y-=p.g*p.r*.5*(1-k)*(1-k)*(1+2*k)*(1-(p.reto||0))+(p.reto||0)*p.g*(p.r-Math.max(q,.45))}}
  for(const p of d.altos||[]){const k=Math.hypot(x-p.x,z-p.z)/p.r;if(k<1){const u=Math.min(1,(1-k)/.22);y+=p.h*u*u*(3-2*u)}}return y};
 c.grad=(x,z)=>{const e=.05;return[(c.alt(x+e,z)-c.alt(x-e,z))/(2*e),(c.alt(x,z+e)-c.alt(x,z-e))/(2*e)]};
 return c}
// ---- tacada
export function lancar(taco,forca,cx,cy,er,rumo,piso,q,mag){
 const l=lanca0(taco,forca,cx,cy,er,rumo,piso,q);if(mag&&taco!=='pt'&&(q==='talo'||q==='bom')){l.mag={k:mag,f:q==='talo'?1:.8,cy:Math.min(0,cy),s:cx>.2?-1:1,d:[Math.sin(rumo),Math.cos(rumo)]};
  if(mag==='cometa'){const V=Math.hypot(...l.v),h=Math.hypot(l.v[0],l.v[2])||1;l.v=[l.v[0]/h*V*.97,V*.09,l.v[2]/h*V*.97];l.w=l.w.map(x=>x*.12)}
  if(mag==='coelho')l.v=l.v.map(x=>x*.80)}
 return l}
function lanca0(taco,forca,cx,cy,er,rumo,piso,q){
 const t=TACOS[taco],s=(SAIDA[piso]||SAIDA.fairway)[t.tipo][0],d=Math.min(1,Math.hypot(cx,cy)),e2=Math.abs(er);let v,w;
 if(q==='vergonha')return gira({v:[er*1.2,t.tipo==='putter'?0:1.4,t.tipo==='putter'?1.2:5],w:[0,0,0]},rumo);
 if(t.tipo==='putter'){const V=Math.sqrt(2*(.1*G)*t.alcance*Math.max(.004,forca)*s)*(1-.12*e2)*1.03,a=er*3*Math.PI/180;v=[V*Math.sin(a),0,V*Math.cos(a)];w=[v[2]/R,0,-v[0]/R]}
 else{const V=t.v*Math.pow(Math.max(.02,forca),.62)*Math.pow(s,.8)*(1-.09*d*d)*(1-.16*e2*e2),
   ang=t.ang*(1-cy*(cy<0?.42:.34))*Math.PI/180,dir=er*5*Math.PI/180,
   costas=t.giro*(1-cy*(cy<0?1.15:.95)*t.vert)*(piso==='rough'?.6:1),lado=-cx*2600*t.lado+er*1500;
  v=[V*Math.cos(ang)*Math.sin(dir),V*Math.sin(ang),V*Math.cos(ang)*Math.cos(dir)];w=[-costas*RPM,lado*RPM,0]}
 return gira({v,w},rumo)}
function gira(l,a){const c=Math.cos(a),s=Math.sin(a);for(const u of[l.v,l.w]){const x=u[0],z=u[2];u[0]=x*c+z*s;u[2]=z*c-x*s}return l}
const RB=.16,COPO=.34; // raio efetivo da bola contra obstáculo; boca do buraco (generosos de propósito)
function toca(o,p){ // devolve [nx,ny,nz,prof] se a bola encosta
 if(o.t==='caixa'){const c=Math.cos(o.g||0),s=Math.sin(o.g||0),dx=p[0]-o.x,dz=p[2]-o.z,u=dx*c+dz*s,v=-dx*s+dz*c,hy=(o.y1-o.y0)/2,y=p[1]-(o.y0+hy),
   a=o.w/2+RB-Math.abs(u),b=hy+RB-Math.abs(y),e=o.d/2+RB-Math.abs(v);if(a<=0||b<=0||e<=0)return null;
   if(b<a&&b<e)return[0,Math.sign(y),0,b];if(a<e){const g=Math.sign(u);return[g*c,0,g*s,a]}const g=Math.sign(v);return[-g*s,0,g*c,e]}
 if(o.t==='tubo'){if(p[1]<o.y0-RB||p[1]>o.y1+RB)return null;const dx=p[0]-o.x,dz=p[2]-o.z,d=Math.hypot(dx,dz),e=o.r+RB-d;if(e<=0)return null;const b=o.y1+RB-p[1];if(b<e)return[0,1,0,b];return[dx/(d||1),0,dz/(d||1),e]}
 const dx=p[0]-o.x,dy=p[1]-o.y,dz=p[2]-o.z,d=Math.hypot(dx,dy,dz),e=o.r+RB-d;return e<=0?null:[dx/(d||1),dy/(d||1),dz/(d||1),e]}
export function simular(c,ini,l,op={}){
 const mg=l.mag?{...l.mag,n:0,t0:0}:null;if(mg&&mg.k==='serpente')mg.T=Math.max(1.4,simular(c.obst.length?{...c,obst:[]}:c,ini,{v:l.v,w:l.w},{previa:true,vento:op.vento}).t*.97);
 const vt=op.vento||[0,0],max=op.max||40,pin=c.pino,hp=c.alt(pin[0],pin[1]);
 let p=[ini[0],c.alt(ini[0],ini[1])+R,ini[1]],v=[...l.v],w=[...l.w],t=0,rol=v[1]<=0,pouso=null,alto=0,fim='parou',seg=[...ini],ultObs=-1,tObs=-1,mastro=false,parado=0;
 const h0=p[1],tr=[[p[0],p[1],p[2],0]],ev=[],usadas=new Set();let chao=rol;
 const seguro=()=>{if([[0,0],[2.5,0],[-2.5,0],[0,2.5],[0,-2.5]].every(([a,b])=>{const q=c.piso(p[0]+a,p[2]+b);return q&&q!=='agua'}))seg=[p[0],p[2]]};
 const grava=()=>{if(tr[tr.length-1][3]!==t)tr.push([p[0],p[1],p[2],t])};
 for(let n=0;n<240*max;n++){t+=DT;
  if(mg&&mg.pat>0){mg.pat-=DT;if(mg.pat<=0){const V=(4.0+2.3*-mg.cy)*mg.f;v=[-mg.d[0]*V,0,-mg.d[1]*V];w=[v[2]/R,0,-v[0]/R];rol=true;chao=true;grava();ev.push({t,tipo:'arranca',p:[...p]})}else{if(n%3===0)grava();continue}}
  if(mg&&!rol&&!mg.n){
   if(mg.k==='meteoro'&&v[1]<=0&&t>.3){mg.n=1;grava();ev.push({t,tipo:'magia',k:mg.k,p:[...p]});v=[v[0]*.02,-6,v[2]*.02];w=[0,0,0]}
   if(mg.k==='cometa'){if(p[1]>h0+2.6&&v[1]>0)v[1]*=.86;const y=c.alt(p[0],p[2]),pi=c.piso(p[0],p[2]);if(p[1]<(pi?y:h0-.5)+1.5&&v[1]<0)v[1]=Math.min(3,-v[1]*.2+1.6);if(t>=1.5){mg.n=1;grava();ev.push({t,tipo:'magia',k:mg.k,p:[...p]});v=[v[0]*.52,20.5*mg.f,v[2]*.52];const H=Math.hypot(v[0],v[2])||1,q=5200*RPM;w=[-q*v[2]/H,0,q*v[0]/H]}}}
  if(mg&&mg.k==='serpente'&&!pouso&&t<mg.T&&ultObs<0){const o=x=>17*mg.f*mg.s*Math.sin(6.28318*x/mg.T)*Math.min(1,x/mg.T*4),d=o(t)-o(t-DT);p[0]-=mg.d[1]*d;p[2]+=mg.d[0]*d;if(!mg.n&&t>mg.T*.5){mg.n=1;ev.push({t,tipo:'magia',k:mg.k,p:[...p]})}}
  if(!rol){
   const met=mg&&mg.k==='meteoro'&&mg.n===1,vz=met||(mg&&mg.k==='cometa'&&!mg.n)?[0,0]:vt,a=[v[0]-vz[0],v[1],v[2]-vz[1]],s=Math.hypot(...a)||1e-6,W=Math.hypot(...w)||1e-6,S=R*W/s,cl=Math.min(.3,1.05*S),kd=.0187*(.235+.16*Math.min(S,.6)),kl=.0187*cl*s/W,
    m=[w[1]*a[2]-w[2]*a[1],w[2]*a[0]-w[0]*a[2],w[0]*a[1]-w[1]*a[0]],q=1-DT/22;
   for(let i=0;i<3;i++){v[i]+=((met?0:-kd*s*a[i]+kl*m[i])-(i===1?met?52:G:0))*DT;w[i]*=q}
   const ya=p[1]-c.alt(p[0],p[2]);for(let i=0;i<3;i++)p[i]+=v[i]*DT;
   alto=Math.max(alto,p[1]-h0);const y=c.alt(p[0],p[2]);
   if(p[1]-y<=R&&ya>-.6){const nome0=c.piso(p[0],p[2]);if(nome0){
     let nome=nome0;p[1]=y+R;if(!pouso)pouso=[p[0],p[2]];
     const g=c.grad(p[0],p[2]),L=Math.hypot(g[0],1,g[1]),N=[-g[0]/L,1/L,-g[1]/L],vn=v[0]*N[0]+v[1]*N[1]+v[2]*N[2];
     if(vn<0){const V=-vn;
      if(nome==='tecla'){const k=c.zonas.findIndex(z=>z.piso==='tecla');if(usadas.has(k))nome='metal';else usadas.add(k)}
      grava();ev.push({t,tipo:'quique',piso:nome,p:[...p],f:V,costas:-(w[0]*v[2]-w[2]*v[0])/(Math.hypot(v[0],v[2])||1)/RPM});
      if(nome==='agua'){fim='agua';break}
      if(mg&&mg.k==='meteoro'&&mg.n===1){ev.push({t,tipo:'crava',p:[...p],f:V});fim=Math.hypot(p[0]-pin[0],p[2]-pin[1])<2.1*mg.f&&nome==='green'?'buraco':'parou';seg=[p[0],p[2]];break}
      if(Math.hypot(p[0]-pin[0],p[2]-pin[1])<COPO&&V<26){fim='buraco';break}
      if(mg&&mg.k==='coelho'&&mg.n<3){const h=[13.2,11,8.6][mg.n]*mg.f,z=[11.5,9.5,7][mg.n]*mg.f,H=Math.hypot(v[0],v[2])||1;mg.n++;ev.push({t,tipo:'magia',k:'coelho',n:mg.n,p:[...p]});v=[v[0]/H*z,h,v[2]/H*z];w=[0,0,0];seguro();continue}
      if(mg&&mg.k==='re'&&(nome==='green'||nome==='fairway'||nome==='tee'||nome==='rough'||nome==='metal')){if(!mg.n){mg.n=1;v=[mg.d[0]*2.6,5.4,mg.d[1]*2.6];w=[0,0,0];seguro();continue}if(mg.n===1){mg.n=2;mg.pat=.5;v=[0,0,0];w=[0,0,0];ev.push({t,tipo:'patina',p:[...p]});seguro();continue}}
      const s0=PISO[nome],e=nome==='tecla'?s0.e:s0.e*(1-Math.min(.45,V/60)),rr=N.map(k=>-R*k);
      const u=[0,1,2].map(i=>{const j=(i+1)%3,k=(i+2)%3;return v[i]-vn*N[i]+w[j]*rr[k]-w[k]*rr[j]}),U=Math.hypot(...u)||1e-6,J=Math.min(s0.mu*(1+e)*V,U*2/7),F=u.map(k=>-J*k/U);
      for(let i=0;i<3;i++){const j=(i+1)%3,k=(i+2)%3;w[i]+=(rr[j]*F[k]-rr[k]*F[j])/(.4*R*R)*.8}
      const sai=nome==='tecla'?Math.max(V*e,15):V*e;for(let i=0;i<3;i++)v[i]+=F[i]+(V+sai)*N[i];
      if(nome==='areia'){v[0]*=.35;v[2]*=.35}
      if(nome!=='tecla'&&nome!=='metal')seguro();
      if(sai<.9){rol=true;chao=true}
     }}}
   if(p[1]<c.fundo){fim='vazio';break}
  }else{
   const nome=c.piso(p[0],p[2]);
   if(!nome){rol=false;v[1]=0;grava();ev.push({t,tipo:'borda',p:[...p]});continue}
   if(nome==='agua'){grava();ev.push({t,tipo:'quique',piso:'agua',p:[...p],f:4});fim='agua';break}
   const s0=PISO[nome],g=c.grad(p[0],p[2]);v[0]-=G*g[0]*DT;v[2]-=G*g[1]*DT;
   const u=[v[0]+w[2]*R,v[2]-w[0]*R],U=Math.hypot(...u);
   if(U>.12){const a=Math.min(s0.desl*G*DT,U*2/7),F=[-a*u[0]/U,-a*u[1]/U];v[0]+=F[0];v[2]+=F[1];w[0]+=-F[1]/(.4*R)*.8;w[2]+=F[0]/(.4*R)*.8;parado=0}
   else{const V=Math.hypot(v[0],v[2]),a=(s0.rola*G+.022*V*V)*DT;
    if(V<=a){v[0]=v[2]=0;w=[0,0,0];if(++parado>6){grava();ev.push({t,tipo:'para',p:[...p]});break}}
    else{parado=0;v[0]-=a*v[0]/V;v[2]-=a*v[2]/V;w[0]=v[2]/R;w[2]=-v[0]/R}}
   p[0]+=v[0]*DT;p[2]+=v[2]*DT;p[1]=c.alt(p[0],p[2])+R;
   if(n%24===0&&nome!=='tecla'&&nome!=='metal')seguro();
   const d=Math.hypot(p[0]-pin[0],p[2]-pin[1]),V=Math.hypot(v[0],v[2]);
   if(c.facil&&d<COPO+.14&&V<7.5){fim='buraco';break}
   if(d<COPO){if(mg&&mg.k==='re'&&mg.n===2&&V<6.5||(mastro)?V<1.6||(mg&&mg.k==='re'&&V<6.5):(V<3||(V<4.2&&d<COPO*.4))){fim='buraco';break}
    if(!mastro){mastro=true;grava();ev.push({t,tipo:'beira',p:[...p]});const nx=(p[0]-pin[0])/(d||1),nz=(p[2]-pin[1])/(d||1),k=v[0]*nx+v[2]*nz;if(k<0){v[0]-=k*.5*nx;v[2]-=k*.5*nz}v[0]*=.72;v[2]*=.72}}
  }
  // mastro da bandeira
  if(!rol&&!mastro&&p[1]<hp+2.4&&p[1]>hp+.1&&Math.hypot(p[0]-pin[0],p[2]-pin[1])<.3){mastro=true;grava();ev.push({t,tipo:'mastro',p:[...p],f:Math.hypot(...v)});v=[-v[0]*.08,Math.min(0,v[1])*.4,-v[2]*.08];w=w.map(x=>x*.15)}
  for(let i=0;i<c.obst.length;i++){const o=c.obst[i],k=toca(o,p);if(!k)continue;
   if(o.mole){const f=1-DT*o.mole;v=v.map(x=>x*f);w=w.map(x=>x*f);if(ultObs!==i){ultObs=i;tObs=t;grava();ev.push({t,tipo:'obst',id:i,p:[...p],f:Math.hypot(...v)})}continue}
   const vn=v[0]*k[0]+v[1]*k[1]+v[2]*k[2];for(let j=0;j<3;j++)p[j]+=k[j]*k[3];
   if(vn<0){if(ultObs!==i||t-tObs>.12){grava();ev.push({t,tipo:'obst',id:i,p:[...p],f:-vn,n:k.slice(0,3)})}ultObs=i;tObs=t;
    const e=o.e??.45;for(let j=0;j<3;j++)v[j]=(v[j]-vn*k[j])*.86-vn*e*k[j];w=w.map(x=>x*.5);
    if(rol&&k[1]>.5){rol=false}}
   break}
  if(op.previa&&ev.length&&(mg&&mg.k==='re'?ev.some(e=>e.tipo==='obst'||e.tipo==='mastro'):ev.some(e=>e.tipo!=='borda'&&e.tipo!=='magia')&&!(mg&&mg.k==='coelho'&&mg.n<4&&ev[ev.length-1].tipo!=='obst'&&!(mg.n===3&&ev.filter(e=>e.tipo==='quique').length>3)))){fim='previa';break}
  if(n%3===0)grava()}
 if(fim==='buraco'){const d=Math.hypot(p[0]-pin[0],p[2]-pin[1]);if(d>.5){grava();t+=.35}p=[pin[0],hp-.12,pin[1]];t+=.06;ev.push({t,tipo:'buraco',p:[...p]})}
 grava();
 return{tr,ev,pouso:pouso||[p[0],p[2]],final:[p[0],p[2]],alt:alto,t,fim,seguro:seg,voou:!chao||!!pouso}}
export const distancia=(c,b)=>Math.hypot(c.pino[0]-b[0],c.pino[1]-b[1]);
export const rumoPino=(c,b)=>Math.atan2(c.pino[0]-b[0],c.pino[1]-b[1]);
