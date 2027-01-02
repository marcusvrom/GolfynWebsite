// Ilha Arcade. So dados: o mesmo formato serve para a Unity (JSON) e para o servidor.
// Regra do lugar: toda ilha jogavel e uma faixa com cerca viva na borda; cabos ligam as ilhas; fliperama fica em ilhota propria; cristal nasce na beira.
import{curva,elipse,ret,fita,monta}from'./core.js';
const Z=(piso,pol,extra)=>({piso,pol,...extra});
const cristal=(x,z,h=14,r=1.7,b=0)=>({t:'tubo',x,z,r,y0:b-2,y1:b+h,e:.5,cor:'cristal',nome:'Cristal'});
const cab=(x,z,w,h,b=0,nome='Fliperama',e)=>({t:'caixa',x,z,w,d:w*.62,y0:b,y1:b+h,cor:'gabinete',nome,e});
const ilha=(x,z,a,b=a,g=0,extra)=>Z('rough',curva(elipse(x,z,a,b,g,11).map(([p,q],i)=>[p+(i%3-1)*a*.05,q+((i*7)%5-2)*b*.03]),4),{ilha:1,...extra});
// ilhota com fliperama, fora da rota
const lojinha=(x,z,s=1,b=0)=>({zona:ilha(x,z,11*s,9*s,.2,{base:b,enfeite:1}),alto:{x,z,r:20*s,h:b},obst:[cab(x,z+1.5*s,10*s,17*s,b),cristal(x-7*s,z-4*s,6*s,.9*s,b)]});
const rota=(pts,folga=9)=>[Z('rough',fita(pts,folga,.9),{ilha:1}),Z('fairway',fita(pts),{eixo:pts})];
const tee=(x=0,z=0)=>Z('tee',ret(x,z,11,12));
const teeIlha=(b=0)=>Z('rough',curva([[-15,-12],[0,-16],[15,-12],[18,4],[10,16],[-10,16],[-18,4]]),{ilha:1,base:b});
const mapa=(d,L=[])=>monta({fundo:-32,tee:[0,0],relevo:[],planos:[],funis:[],...d,zonas:[...L.map(l=>l.zona),...d.zonas],obst:[...(d.obst||[]),...L.flatMap(l=>l.obst)],altos:[...(d.altos||[]),...L.filter(l=>l.alto.h).map(l=>l.alto)]});
const wasd=[[30,50,9],[47,92,12],[37,138,11],[45,184,11],[26,230,12],[6,276,15],[4,292,15]],avenida=[[0,22,8],[0,70,13],[0,120,14],[4,166,13],[0,204,11]],subida=[[10,262,9],[2,288,13],[-12,314,15],[-13,326,15]];
export const CAMPOS=[
mapa({nome:'Ficha na fenda',par:3,pino:[2,150],dica:'O fliperama fecha a linha reta. Passe por cima ou contorne.',
 relevo:[{x:0,z:152,rx:46,rz:40,h:2.2},{x:0,z:176,rx:34,rz:14,h:3}],planos:[{x:2,z:150,r:18,gx:.03,gz:-.03}],
 zonas:[teeIlha(),tee(),Z('metal',curva([[-14,72],[0,69],[14,72],[16,82],[9,91],[-9,91],[-16,82]]),{ilha:1}),...rota([[0,122,11],[-3,138,17],[2,154,18],[0,166,14]],10),Z('green',elipse(2,150,14,16,.2)),Z('areia',elipse(-15,140,5,8,.5)),Z('areia',elipse(17,160,5,7,.4))],
 obst:[{...cab(0,80,20,28,0,'Gabinete'),d:11},cristal(-23,161,15),cristal(-20,166,8,1.1),cristal(23,145,13),cristal(24,150,7,1)]},[lojinha(-44,58,1),lojinha(48,112,1.15)]),
mapa({nome:'WASD',par:4,pino:[4,288],dica:'A faixa dá a volta. As teclas cortam caminho, e a acesa lança a bola.',
 relevo:[{x:46,z:100,rx:40,rz:50,h:2},{x:4,z:290,rx:44,rz:40,h:3},{x:0,z:312,rx:34,rz:14,h:3}],planos:[{x:4,z:288,r:19,gx:-.028,gz:.035}],
 zonas:[teeIlha(),tee(),...rota(wasd),Z('metal',ret(-31,156,17,17),{ilha:1,letra:'A'}),Z('metal',ret(-12,156,17,17),{ilha:1,letra:'S'}),Z('tecla',ret(7,156,17,17),{ilha:1,letra:'D'}),Z('metal',ret(-12,176,17,17),{ilha:1,letra:'W'}),
  Z('green',elipse(4,288,15,15,0)),Z('areia',elipse(48,142,4,9,.1)),Z('areia',elipse(18,277,4.5,7,.4)),Z('areia',elipse(-13,281,4,7,-.2))],
 obst:[cristal(30,113,17,1.9),cristal(26,117,9,1.2),cristal(63,96,14),cristal(60,190,15),cristal(29,194,10,1.3),cristal(-17,300,15),cristal(26,300,17,1.9),cristal(28,295,8,1)]},[lojinha(-42,36,1.1),lojinha(88,136,1.5),lojinha(-58,226,1.1)]),
mapa({nome:'Por baixo do letreiro',par:4,pino:[-12,316],dica:'O letreiro barra a bola alta. Passe rasante, ou use o Cometa.',
 relevo:[{x:0,z:0,rx:60,rz:70,h:4},{x:-12,z:318,rx:52,rz:56,h:4},{x:10,z:170,rx:34,rz:34,h:2.6},{x:-14,z:342,rx:32,rz:12,h:3}],planos:[{x:-12,z:316,r:24,gx:.026,gz:.022}],
 zonas:[Z('rough',fita([[0,-2,14],[0,14,13],...avenida.slice(1).map(([x,z,w])=>[x,z,w+10])],0,.9),{ilha:1}),Z('fairway',fita(avenida),{eixo:avenida}),tee(),Z('agua',curva([[-20,182],[-6,177],[8,181],[10,191],[-2,198],[-18,195]])),Z('areia',elipse(18,140,5,10,.1)),Z('areia',elipse(-17,60,4,9,0)),Z('metal',ret(6,234,9,36),{ilha:1,ponte:1}),...rota(subida),Z('green',elipse(-12,316,15,14,.2)),Z('areia',elipse(5,306,4.5,8,-.4)),Z('areia',elipse(-24,300,5,5,.5))],
 obst:[{t:'caixa',x:0,z:96,w:56,d:4,y0:13,y1:40,cor:'letreiro',nome:'Letreiro'},{t:'tubo',x:-26,z:96,r:1.5,y0:-2,y1:14,cor:'poste',nome:'Poste'},{t:'tubo',x:26,z:96,r:1.5,y0:-2,y1:14,cor:'poste',nome:'Poste'},cristal(-22,150,14),cristal(-20,154,8,1.1),cristal(25,176,15),cristal(-33,322,16,1.9),cristal(-31,328,9,1.1),cristal(11,318,13)]},[lojinha(-52,88,1.2),lojinha(54,132,1.3),lojinha(40,292,1.1)]),
// ---- De primeira: par 3 feitos para embocar do tee
mapa({nome:'Funil',par:3,treino:1,nivel:'Fácil',mag:null,pino:[0,118],dica:'Tudo que cair no funil azul desce até o copo.',
 funis:[{x:0,z:118,r:13,g:.19,reto:1}],relevo:[{x:0,z:118,rx:40,rz:40,h:3.4}],
 zonas:[teeIlha(),tee(),ilha(0,118,30,29),Z('fairway',elipse(0,118,21,20)),Z('green',elipse(0,118,14.5,14.5))],obst:[cristal(-23,130,14),cristal(-20,134,8,1.1),cristal(23,130,14),cristal(20,134,8,1.1),{...cab(0,152,24,32,-3,'Fliperama gigante')}]},[lojinha(-40,60,1),lojinha(40,60,1)]),
mapa({nome:'Marcha a ré',par:3,treino:1,nivel:'Médio',mag:'re',pino:[0,132],dica:'Copo na beira da água. Passe uns 8 m e traga a bola de volta com a Ré.',
 relevo:[{x:0,z:150,rx:40,rz:44,h:3}],planos:[{x:0,z:142,r:26,gx:0,gz:.035}],funis:[{x:0,z:132,r:9,g:.10,reto:1}],
 zonas:[teeIlha(),tee(),...rota([[0,122,15],[0,142,16],[0,162,14]],9),Z('green',elipse(0,142,11.5,17)),Z('agua',curva([[-19,108],[0,104],[19,108],[20,118],[9,124],[-9,124],[-20,118]]))],obst:[cristal(-23,150,15),cristal(23,150,15),cristal(-21,155,8,1.1),cristal(21,155,8,1.1)]},[lojinha(-44,84,1.1),lojinha(44,84,1.1)]),
mapa({nome:'Entre as torres',par:3,treino:1,nivel:'Médio',mag:'serpente',pino:[0,158],dica:'Duas torres fecham a linha. Curve a bola, ou serpenteie entre elas.',
 funis:[{x:0,z:158,r:13,g:.18,reto:1}],relevo:[{x:0,z:160,rx:42,rz:36,h:2.8}],
 zonas:[teeIlha(),tee(),ilha(4,52,11,9),ilha(-4,112,11,9),...rota([[0,140,11],[0,158,18],[0,170,14]],9),Z('green',elipse(0,158,14,14)),Z('areia',elipse(-16,148,4,6,.4)),Z('areia',elipse(16,148,4,6,-.4))],obst:[cab(4,53,10,44,-1,'Torre 1'),cab(-4,113,10,44,-1,'Torre 2'),cristal(-23,168,14),cristal(23,168,14)]},[]),
mapa({nome:'Tabela',par:3,treino:1,nivel:'Fácil',mag:'cometa',pino:[0,140],dica:'Bata na tela do fliperama e deixe a bola cair no copo.',
 funis:[{x:0,z:140,r:9,g:.16,reto:1}],relevo:[{x:0,z:140,rx:38,rz:36,h:2.6}],
 zonas:[teeIlha(),tee(),...rota([[0,118,10],[0,136,17],[0,148,17]],9),Z('green',elipse(0,139,14,12)),Z('areia',elipse(-15,126,4,6,.4)),Z('areia',elipse(15,126,4,6,-.4))],obst:[{...cab(0,152,30,38,-1,'Tabela',.12),d:16},cristal(-23,144,14),cristal(23,144,14)]},[lojinha(-46,74,1.1),lojinha(46,74,1.1)]),
mapa({nome:'Queda livre',par:3,treino:1,nivel:'Difícil',mag:'meteoro',pino:[0,120],dica:'Tee no alto e ilha pequena. O Meteoro crava onde cair, e a cratera engole o copo.',
 altos:[{x:0,z:0,r:34,h:30}],funis:[{x:0,z:120,r:9,g:.05,reto:0}],
 zonas:[teeIlha(30),tee(),ilha(0,120,17,16),Z('green',elipse(0,120,11.5,11)),],obst:[cristal(-12,130,11,1.5),cristal(12,130,11,1.5)]},[lojinha(-36,84,1,4),lojinha(36,104,1,-4)])
];
// buraco da demo do site: funil mais fundo e copo que perdoa velocidade. O jogo completo nao usa.
export const DEMO=mapa({nome:'De primeira',par:3,treino:1,nivel:'Demo',mag:null,facil:1,pino:[0,118],dica:'',funis:[{x:0,z:118,r:16,g:.25,reto:1}],relevo:[{x:0,z:118,rx:42,rz:42,h:4.2}],
 zonas:[teeIlha(),tee(),ilha(0,118,31,30),Z('fairway',elipse(0,118,23,22)),Z('green',elipse(0,118,17,17))],obst:[cristal(-24,132,14),cristal(-21,136,8,1.1),cristal(24,132,14),cristal(21,136,8,1.1),cab(0,154,24,32,-3,'Fliperama gigante')]},[lojinha(-40,60,1),lojinha(40,60,1)]);
// Lobby pessoal: ilha pequena com podio, green de enfeite e fliperamas. Ninguem joga aqui.
export const LOBBY=mapa({nome:'Lobby',par:3,treino:1,nivel:'',mag:null,pino:[9.5,19],dica:'',relevo:[{x:8,z:28,rx:30,rz:20,h:1.4}],
 zonas:[ilha(0,13,31,30),Z('fairway',curva([[-20,-6],[0,-11],[19,-6],[23,12],[20,32],[4,37],[-15,33],[-23,14]])),tee(0,0),Z('green',elipse(8,19.5,7,5.5,.2)),Z('areia',elipse(-15,8,3.5,5.5,.3)),Z('areia',elipse(20,13,2.6,4.6,-.2))],
 obst:[cab(-1.5,30,5.6,9.2,0,'Fliperama'),cab(-11,27,5.2,8.4,0,'Fliperama'),cab(17.5,30,6.2,10.2,0,'Fliperama'),cristal(4.6,33,6.5,1),cristal(6.6,34,4,.7),cristal(24,26,8,1.2),cristal(-20,20,9,1.3),cristal(-22,16,5,.8)]},[lojinha(-30,74,1.1,3),lojinha(10,104,1.5,5),lojinha(40,78,1.3,-2),lojinha(66,110,1.4,8),lojinha(-70,50,1,-2)]);
export const RODADA=[0,1,2],TREINO=[3,4,5,6,7];
export{mapa,ilha,lojinha,rota,tee,teeIlha,cab,cristal,Z};
