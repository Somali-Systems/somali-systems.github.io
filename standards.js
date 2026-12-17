/* Somali Systems: street standards library, draft v0.1.
   Renders the Standards sheet, the corridor Design tab and axonometric street drawings. */
(function(){
'use strict';
var VER='v0.1',VDATE='8 Dec 2026',LANG='en',SS={back:null};window.SS=SS;

/* ---------- drawing ---------- */
var S=13,CO=0.866,SI=0.5;
function f(n){return Math.round(n*10)/10}
function P(x,y,z){return[(x-y)*CO*S,(x+y)*SI*S-z*S]}
function pts(a){return a.map(function(p){var q=P(p[0],p[1],p[2]);return f(q[0])+','+f(q[1])}).join(' ')}
function poly(a,fill,ex){return'<polygon points="'+pts(a)+'" fill="'+fill+'"'+(ex||'')+'/>'}
function quad(x0,x1,y0,y1,z,fill,ex){return poly([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],fill,ex)}
function line(a,b,st,w,ex){var p=P(a[0],a[1],a[2]),q=P(b[0],b[1],b[2]);return'<line x1="'+f(p[0])+'" y1="'+f(p[1])+'" x2="'+f(q[0])+'" y2="'+f(q[1])+'" stroke="'+st+'" stroke-width="'+(w||1)+'"'+(ex||'')+'/>'}
function shade(hex,k){if(hex.charAt(0)!='#')return hex;if(hex.length==4)hex='#'+hex[1]+hex[1]+hex[2]+hex[2]+hex[3]+hex[3];var n=parseInt(hex.slice(1),16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;function c(v){return Math.max(0,Math.min(255,Math.round(v*k)))}return'rgb('+c(r)+','+c(g)+','+c(b)+')'}
function rng(seed){return function(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646}}

var T={
fw:{n:'Footway',c:'#dcd8cf',h:.15,m:'P-01',j:1},
fwg:{n:'Footway over utility gallery',c:'#dcd8cf',h:.15,m:'P-01, U-01',j:1},
tree:{n:'Tree and furniture zone',c:'#cbc4b6',h:.15,m:'T-01',j:1},
green:{n:'Planted strip',c:'#86a95b',h:.1,m:'3.7'},
shared:{n:'Shared surface',c:'#d8c7a6',h:0,m:'P-02',j:1},
ped:{n:'Pedestrian surface',c:'#d8c7a6',h:0,m:'P-02',j:1},
lane:{n:'Traffic lane',c:'#45494e',h:0,m:'A-01'},
park:{n:'Kerbside bay',c:'#4c5259',h:0,m:'A-01'},
load:{n:'Loading bay',c:'#4c5259',h:0,m:'A-01'},
pick:{n:'Drop-off bay',c:'#4c5259',h:0,m:'A-01'},
cyc:{n:'Cycle track',c:'#a95a4c',h:.08,m:'P-03'},
buf:{n:'Buffer',c:'#bdb6aa',h:.15,m:'K-01'},
med:{n:'Median',c:'#cbc4b6',h:.15,m:'P-01, T-01',j:1},
track:{n:'Grass trackbed (two tracks)',c:'#7fb257',h:.05,m:'G-01'},
vend:{n:'Vending zone',c:'#e3cfa4',h:.15,m:'P-02',j:1},
arcade:{n:'Shaded arcade',c:'#e4ded1',h:.15,m:'P-01',j:1},
prom:{n:'Promenade',c:'#e2d6bd',h:.15,m:'P-05',j:1},
gut:{n:'Drainage channel',c:'#9b978f',h:-.03,m:'D-02'},
sea:{n:'Sea',c:'#8cc3e0',h:-1.6,m:'—',ext:1},
apron:{n:'Traversable apron',c:'#b0644e',h:.06,m:'P-02'},island:{n:'Central island',c:'#86a95b',h:.25,m:'G-02'},bed:{n:'Raised planting bed',c:'#7c9a55',h:.55,m:'G-02'},lawn:{n:'Drought-tolerant groundcover',c:'#94ad66',h:.1,m:'G-02'},
gravel:{n:'Stabilised gravel',c:'#d8ccb2',h:.15,m:'S-01'},play:{n:'Play surface',c:'#c9714f',h:.12,m:'R-01'},cstr:{n:'Cycle street surface',c:'#a95a4c',h:0,m:'P-03'},edge:{n:'Concrete edge strip',c:'#c9c3b8',h:0,m:'P-01'},cycx:{n:'Cycle crossing',c:'#a95a4c',h:0,m:'P-03'},ptrack:{n:'Paved trackbed (two tracks)',c:'#bdb8ae',h:.02,m:'P-06'},bus:{n:'Bus lane',c:'#7d2f2b',h:0,m:'A-03'},swale:{n:'Bioswale (sunken planting)',c:'#7d9b55',h:-.3,m:'G-02'},chan:{n:'Open flood channel',c:'#9a968e',h:-1.2,m:'D-03'},plat:{n:'Tram platform',c:'#d9d2c4',h:.3,m:'P-01'}};

function scene(bands,o){o=o||{};var x=0;bands.forEach(function(b){var d=T[b.t];b.x0=x;x+=b.w;b.x1=x;if(b.h==null)b.h=d.h;b.c=b.c||d.c;b.n=b.n||d.n;b.m=b.m||d.m;b.ext=d.ext});
var Wt=0;bands.forEach(function(b){if(!b.ext)Wt+=b.w});
return{b:bands,W:x,Wt:Wt,L:o.L||30,D:o.D||.7,objs:[],marks:[],pm:[],patches:[],under:[],calls:[],wires:[],bld:o.bld!==false,seed:o.seed||7}}
function X(s,i,fr){var b=s.b[i];return b.x0+(fr==null?.5:fr)*b.w}
function zAt(s,x,y){var z=0,i,b;if(s.plan){for(i=s.areas.length-1;i>=0;i--)if(ppip(x,y,s.areas[i].pts))return s.areas[i].h;return 0}for(i=0;i<s.b.length;i++){b=s.b[i];if(x>=b.x0-1e-6&&x<=b.x1+1e-6){z=b.h;break}}
s.patches.forEach(function(p){if(x>=p.x0-1e-6&&x<=p.x1+1e-6&&y>=p.y0&&y<=p.y1)z=Math.max(z,p.zt)});return z}

/* markings */
function mq(s,x0,x1,y0,y1,c,op){s.marks.push({x0:x0,x1:x1,y0:y0,y1:y1,c:c,op:op})}
function dash(s,x,y0,y1,c,len,gap){len=len||3;gap=gap||3;for(var y=y0;y<y1;y+=len+gap)mq(s,x-.07,x+.07,y,Math.min(y+len,y1),c||'#fff')}
function solid(s,x,y0,y1,c,w){w=w||.14;mq(s,x-w/2,x+w/2,y0,y1,c||'#fff')}
function zebra(s,xa,xb,y0,y1){for(var x=xa+.25;x+.5<=xb;x+=1)mq(s,x,x+.5,y0,y1,'#fff')}
function bay(s,xa,xb,y0,y1,c){var w=.12;mq(s,xa,xb,y0,y0+w,c);mq(s,xa,xb,y1-w,y1,c);mq(s,xa,xa+w,y0,y1,c);mq(s,xb-w,xb,y0,y1,c)}
function patch(s,x0,x1,y0,y1,dz,c,base){s.patches.push({x0:x0,x1:x1,y0:y0,y1:y1,zt:(base||0)+dz,base:base||0,c:c})}
function ob(s,k,x,y,o){o=o||{};o.k=k;o.x=x;o.y=y;s.objs.push(o);return o}
function call(s,code,x,y){s.calls.push({c:code,x:x,y:y})}

/* objects (light comes from the right: +x faces lit, +y faces in shade, shadows fall to the left) */
var CL=['#a8433a','#3a78a8','#6c4a8a','#2f7f6d','#c0692f','#3b4a5c','#c9a43a','#7a4a2a','#3f9c8a','#8a3a34','#2f6390','#9a5a2a','#d9d4c6','#f2efe8'],SK=['#6e4426','#5a361b','#8a5a36','#4b2c17'],PA=['#2c3440','#3b3f46','#4a4136','#2d3a4f','#5a4a3a','#e9e4d8'];
var SHD=[],SHC='#1e2a38';function shadow(h){SHD.push(h)}
function g3(n){return Math.round(n*1000)/1000}
function box(x,y,z,dx,dy,dz,c,ct){return poly([[x,y,z+dz],[x+dx,y,z+dz],[x+dx,y+dy,z+dz],[x,y+dy,z+dz]],ct||c)+poly([[x+dx,y,z],[x+dx,y+dy,z],[x+dx,y+dy,z+dz],[x+dx,y,z+dz]],shade(c,.9))+poly([[x,y+dy,z],[x+dx,y+dy,z],[x+dx,y+dy,z+dz],[x,y+dy,z+dz]],shade(c,.7))}
function frustum(b,t,zb,zt,cT,cX,cY){return poly([[t[0],t[2],zt],[t[1],t[2],zt],[t[1],t[3],zt],[t[0],t[3],zt]],cT)+poly([[b[1],b[2],zb],[b[1],b[3],zb],[t[1],t[3],zt],[t[1],t[2],zt]],cX)+poly([[b[0],b[3],zb],[b[1],b[3],zb],[t[1],t[3],zt],[t[0],t[3],zt]],cY)}
function faceX(x,y0,y1,z0,z1,c,ex){return poly([[x,y0,z0],[x,y1,z0],[x,y1,z1],[x,y0,z1]],c,ex)}
function faceY(y,x0,x1,z0,z1,c,ex){return poly([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],c,ex)}
function sh(x,y,z,dx,dy){shadow(quad(x-.55,x+dx-.25,y+.25,y+dy+.55,z+.01,SHC));return''}
function wheel(x,y,z,r){var p=P(x+.01,y,z+r);return'<ellipse cx="'+f(p[0])+'" cy="'+f(p[1])+'" rx="'+f(r*S*.62)+'" ry="'+f(r*S*.92)+'" fill="#1b1e21"/><ellipse cx="'+f(p[0])+'" cy="'+f(p[1])+'" rx="'+f(r*S*.28)+'" ry="'+f(r*S*.42)+'" fill="#80868d"/>'}
function glass(x,y0,y1,z0,z1){return faceX(x,y0,y1,z0,z1,'#2b3846')+faceX(x+.005,y0+(y1-y0)*.15,y0+(y1-y0)*.35,z0+(z1-z0)*.2,z1-(z1-z0)*.1,'#6d8397',' opacity=".45"')}
function person(o,R){var c=o.c||CL[Math.floor(R()*CL.length)],sk=SK[Math.floor(R()*SK.length)],lg=o.lg||PA[Math.floor(R()*PA.length)],k=(o.child?.62:(.92+R()*.14))*S,p=P(o.x,o.y,o.z),x=p[0],y=p[1],dr=o.dr!=null?o.dr:R()<.45,h='';
shadow('<ellipse cx="'+f(x-.38*k)+'" cy="'+f(y-.04*k)+'" rx="'+f(.46*k)+'" ry="'+f(.15*k)+'" fill="'+SHC+'"/>');
function pth(d,fill,ex){return'<path d="'+d+'" fill="'+fill+'"'+(ex||'')+'/>'}
function X_(v){return f(x+v*k)}function Y_(v){return f(y-v*k)}
if(dr){h+=pth('M'+X_(-.18)+' '+Y_(1.4)+'Q'+X_(0)+' '+Y_(1.46)+' '+X_(.18)+' '+Y_(1.4)+'L'+X_(.25)+' '+Y_(.03)+'Q'+X_(0)+' '+Y_(-.03)+' '+X_(-.25)+' '+Y_(.03)+'Z',c);
h+=pth('M'+X_(-.18)+' '+Y_(1.4)+'L'+X_(0)+' '+Y_(1.43)+'L'+X_(0)+' '+Y_(0)+'L'+X_(-.25)+' '+Y_(.03)+'Z','#000',' opacity=".16"');
h+=pth('M'+X_(-.2)+' '+Y_(1.5)+'Q'+X_(0)+' '+Y_(1.2)+' '+X_(.2)+' '+Y_(1.5)+'Z',shade(c,.82));
h+='<circle cx="'+X_(0)+'" cy="'+Y_(1.56)+'" r="'+f(.165*k)+'" fill="'+shade(c,.82)+'"/><ellipse cx="'+X_(.035)+'" cy="'+Y_(1.55)+'" rx="'+f(.085*k)+'" ry="'+f(.1*k)+'" fill="'+sk+'"/>'}
else{h+='<rect x="'+X_(-.15)+'" y="'+Y_(.86)+'" width="'+f(.13*k)+'" height="'+f(.84*k)+'" fill="'+shade(lg,.82)+'"/><rect x="'+X_(.02)+'" y="'+Y_(.86)+'" width="'+f(.13*k)+'" height="'+f(.84*k)+'" fill="'+lg+'"/>';
h+='<rect x="'+X_(-.17)+'" y="'+Y_(.05)+'" width="'+f(.16*k)+'" height="'+f(.06*k)+'" fill="#222"/><rect x="'+X_(.02)+'" y="'+Y_(.05)+'" width="'+f(.16*k)+'" height="'+f(.06*k)+'" fill="#222"/>';
h+='<rect x="'+X_(-.29)+'" y="'+Y_(1.36)+'" width="'+f(.085*k)+'" height="'+f(.52*k)+'" rx="'+f(.04*k)+'" fill="'+shade(c,.78)+'"/><rect x="'+X_(.205)+'" y="'+Y_(1.36)+'" width="'+f(.085*k)+'" height="'+f(.52*k)+'" rx="'+f(.04*k)+'" fill="'+c+'"/>';
h+='<circle cx="'+X_(-.245)+'" cy="'+Y_(.82)+'" r="'+f(.045*k)+'" fill="'+sk+'"/><circle cx="'+X_(.245)+'" cy="'+Y_(.82)+'" r="'+f(.045*k)+'" fill="'+sk+'"/>';
h+=pth('M'+X_(-.22)+' '+Y_(1.34)+'Q'+X_(-.22)+' '+Y_(1.42)+' '+X_(-.12)+' '+Y_(1.42)+'L'+X_(.12)+' '+Y_(1.42)+'Q'+X_(.22)+' '+Y_(1.42)+' '+X_(.22)+' '+Y_(1.34)+'L'+X_(.18)+' '+Y_(.82)+'L'+X_(-.18)+' '+Y_(.82)+'Z',c);
h+=pth('M'+X_(-.22)+' '+Y_(1.34)+'L'+X_(-.12)+' '+Y_(1.42)+'L'+X_(0)+' '+Y_(1.42)+'L'+X_(0)+' '+Y_(.82)+'L'+X_(-.18)+' '+Y_(.82)+'Z','#000',' opacity=".14"');
h+='<rect x="'+X_(-.04)+'" y="'+Y_(1.47)+'" width="'+f(.08*k)+'" height="'+f(.07*k)+'" fill="'+sk+'"/><circle cx="'+X_(0)+'" cy="'+Y_(1.57)+'" r="'+f(.12*k)+'" fill="'+sk+'"/>'+pth('M'+X_(-.125)+' '+Y_(1.57)+'A'+f(.125*k)+' '+f(.125*k)+' 0 0 1 '+X_(.125)+' '+Y_(1.57)+'Q'+X_(0)+' '+Y_(1.62)+' '+X_(-.125)+' '+Y_(1.57)+'Z','#1b1410')}
if(o.vest)h+='<rect x="'+X_(-.2)+'" y="'+Y_(1.38)+'" width="'+f(.4*k)+'" height="'+f(.3*k)+'" fill="#ff8c1a"/><rect x="'+X_(-.2)+'" y="'+Y_(1.2)+'" width="'+f(.4*k)+'" height="'+f(.04*k)+'" fill="#f4f4c8"/>';return h}
function tree(o,R){var h=o.h||(6+R()*2),r=o.r||(2.3+R()*.8),p=P(o.x,o.y,o.z),x=p[0],y=p[1],g=o.g||['#5b8a45','#638f49','#567f41'][Math.floor(R()*3)],t='',q=P(o.x-h*.28,o.y+h*.28,o.z);
shadow('<ellipse cx="'+f(q[0])+'" cy="'+f(q[1])+'" rx="'+f(r*S*1.05)+'" ry="'+f(r*S*.52)+'" fill="'+SHC+'"/>');
if(o.grille){t+=quad(o.x-.7,o.x+.7,o.y-.7,o.y+.7,o.z+.005,'#5d554c');var d='';for(var gi=-.5;gi<=.5;gi+=.25){var a=P(o.x+gi,o.y-.7,o.z+.008),b=P(o.x+gi,o.y+.7,o.z+.008);d+='M'+f(a[0])+' '+f(a[1])+'L'+f(b[0])+' '+f(b[1])}t+='<path d="'+d+'" stroke="#433d36" stroke-width=".6"/>'}
var th=h*.62*S;t+='<path d="M'+f(x-.17*S)+' '+f(y)+'L'+f(x+.17*S)+' '+f(y)+'L'+f(x+.07*S)+' '+f(y-th)+'L'+f(x-.07*S)+' '+f(y-th)+'Z" fill="#6b4f35"/><path d="M'+f(x-.17*S)+' '+f(y)+'L'+f(x)+' '+f(y)+'L'+f(x)+' '+f(y-th)+'L'+f(x-.07*S)+' '+f(y-th)+'Z" fill="#000" opacity=".2"/>';
t+='<path d="M'+f(x)+' '+f(y-h*.45*S)+'L'+f(x-.5*r*S)+' '+f(y-h*.7*S)+'M'+f(x)+' '+f(y-h*.5*S)+'L'+f(x+.45*r*S)+' '+f(y-h*.74*S)+'" stroke="#5e4630" stroke-width="'+f(.1*S)+'"/>';
var cy=y-h*.75*S,rr=r*S,B=[],i;t+='<ellipse cx="'+f(x)+'" cy="'+f(cy+.1*rr)+'" rx="'+f(rr*.86)+'" ry="'+f(rr*.74)+'" fill="'+shade(g,.68)+'"/>';
for(i=0;i<18;i++){var a2=R()*Math.PI*2,dd=Math.sqrt(R())*.6,bx=x+Math.cos(a2)*dd*rr,by=cy+Math.sin(a2)*dd*rr*.78,tn=-(bx-x)/rr*.5+(by-cy)/rr*.6;B.push([bx,by,rr*(.26+R()*.16),tn])}
B.sort(function(a,b){return b[3]-a[3]}).forEach(function(b){t+='<circle cx="'+f(b[0])+'" cy="'+f(b[1])+'" r="'+f(b[2])+'" fill="'+shade(g,1.04-b[3]*.42)+'"/>'});
for(i=0;i<6;i++){var hx=x+(.1+R()*.4)*rr,hy=cy-(.15+R()*.35)*rr;t+='<circle cx="'+f(hx)+'" cy="'+f(hy)+'" r="'+f(rr*(.07+R()*.08))+'" fill="'+shade(g,1.32)+'" opacity=".6"/>'}return t}
function palm(o){var p=P(o.x,o.y,o.z),h=o.h||8,x=p[0],y=p[1],tx=x+.6*S,ty=y-h*S,t='',q=P(o.x-2,o.y+2,o.z);
shadow('<ellipse cx="'+f(q[0])+'" cy="'+f(q[1])+'" rx="'+f(2.2*S)+'" ry="'+f(1*S)+'" fill="'+SHC+'"/>');
t+='<path d="M'+f(x)+' '+f(y)+'Q'+f(x-.4*S)+' '+f(y-h*.5*S)+' '+f(tx)+' '+f(ty)+'" stroke="#7a5c3c" stroke-width="'+f(.32*S)+'" fill="none"/><path d="M'+f(x)+' '+f(y)+'Q'+f(x-.4*S)+' '+f(y-h*.5*S)+' '+f(tx)+' '+f(ty)+'" stroke="#5a4129" stroke-width="'+f(.32*S)+'" stroke-dasharray="1.5 3" fill="none"/>';
for(var i=0;i<11;i++){var a=i/11*Math.PI*2,ex=tx+Math.cos(a)*2.7*S,ey=ty+Math.sin(a)*1.3*S+1.3*S;t+='<path d="M'+f(tx)+' '+f(ty)+'Q'+f((tx+ex)/2)+' '+f(Math.min(ty,ey)-1*S)+' '+f(ex)+' '+f(ey)+'" stroke="'+(Math.cos(a)>0?'#5f9548':'#3d6f30')+'" stroke-width="'+f(.34*S)+'" fill="none" stroke-linecap="round"/>'}return t}
function lamp(o){var ax=o.ax||1,z=o.z,h='';h+=line([o.x,o.y,z],[o.x,o.y,z+7],'#5a5f66',2.2);h+=line([o.x,o.y,z+7],[o.x+ax*1.3,o.y,z+7.1],'#5a5f66',1.8);var e=P(o.x+ax*1.3,o.y,z+7);h+='<ellipse cx="'+f(e[0])+'" cy="'+f(e[1])+'" rx="5" ry="2.2" fill="#3a3f45"/><ellipse cx="'+f(e[0])+'" cy="'+f(e[1]+1.2)+'" rx="3.5" ry="1.2" fill="#fff6c8"/>';h+=poly([[o.x-.45,o.y-.35,z+7.5],[o.x+.45,o.y-.35,z+7.5],[o.x+.45,o.y+.35,z+7.85],[o.x-.45,o.y+.35,z+7.85]],'#1f3a5f');shadow(line([o.x,o.y,z],[o.x-2.6,o.y+2.6,z],SHC,2));return h}
function car(o){if(o.ax)return carX(o);var W=1.8,L=4.5,x=o.x-.9,y=o.y-2.25,z=o.z,c=o.c||'#d8dde3',h=sh(x,y,z,W,L);
h+=box(x+.08,y+.15,z+.12,W-.16,L-.3,.25,'#24282c');h+=box(x,y,z+.32,W,L,.56,c,shade(c,1.05));
h+=faceX(x+W+.003,y+.2,y+L-.2,z+.62,z+.66,shade(c,.75));h+=wheel(x+W,y+.95,z,.33)+wheel(x+W,y+L-.95,z,.33);
h+=frustum([x+.08,x+W-.08,y+1.05,y+3.75],[x+.24,x+W-.24,y+1.6,y+3.2],z+.88,z+1.42,shade(c,1.03),'#2b3846','#3e5366');
h+=poly([[x+W-.1,y+1.3,z+.95],[x+W-.17,y+1.9,z+1.3],[x+W-.17,y+2.3,z+1.3],[x+W-.1,y+1.7,z+.95]],'#7c93a8',' opacity=".5"');
h+=line([x+W-.08,y+2.45,z+.88],[x+W-.24,y+2.45,z+1.42],shade(c,.9),1.3);
h+=faceY(y+L+.003,x+.12,x+.45,z+.6,z+.74,'#fff2b8')+faceY(y+L+.003,x+W-.45,x+W-.12,z+.6,z+.74,'#fff2b8')+faceY(y+L+.003,x+.6,x+W-.6,z+.42,z+.52,'#2a2e33');return h}
function bajaj(o){var x=o.x-.65,y=o.y-1.3,z=o.z,c=o.c||'#2f6fb3',h=sh(x,y,z,1.3,2.6);
h+=box(x+.08,y+.2,z+.12,1.14,2.2,.2,'#24282c');h+=box(x,y,z+.28,1.3,2.6,.7,c,shade(c,1.06));h+=wheel(x+1.3,y+.55,z,.24)+wheel(x+1.3,y+2.1,z,.24);
h+=faceX(x+1.3+.003,y+1.1,y+2.3,z+.98,z+1.55,'#1e2329');h+=frustum([x,x+1.3,y+1.9,y+2.6],[x+.05,x+1.25,y+2.2,y+2.55],z+.98,z+1.6,'#1e2329','#33414e','#5a7084');
h+=line([x+1.3,y+.05,z+.98],[x+1.3,y+.05,z+1.62],'#222',1.2);h+=box(x-.03,y-.05,z+1.6,1.36,2.7,.1,'#1b1b1b','#2c2c2c');h+=faceY(y+2.6+.003,x+.5,x+.8,z+.55,z+.7,'#fff2b8');return h}
function bus(o){var x=o.x-1.25,y=o.y-5.5,z=o.z,c=o.c||'#f2f2f2',h=sh(x,y,z,2.5,11);
h+=box(x,y,z+.3,2.5,11,2.9,c,shade(c,.98));h+=wheel(x+2.5,y+2,z,.48)+wheel(x+2.5,y+8.8,z,.48);
h+=glass(x+2.5+.003,y+.4,y+10.6,z+1.45,z+2.6);for(var k=y+2.2;k<y+10.4;k+=1.9)h+=line([x+2.51,k,z+1.45],[x+2.51,k,z+2.6],c,1.4);
h+=faceY(y+11+.003,x+.15,x+2.35,z+1.2,z+2.8,'#3e5366');h+=faceX(x+2.5+.004,y+.3,y+10.7,z+.65,z+1,o.s||'#1f6fb2');h+=faceX(x+2.5+.005,y+9.2,y+10.2,z+.4,z+2.6,'#d9dde1',' stroke="#9aa1a8" stroke-width=".6"');
h+=box(x+.6,y+3.5,z+3.2,1.3,2.5,.3,'#d6d9dc');h+=faceY(y+11+.004,x+.15,x+.5,z+.55,z+.75,'#fff2b8')+faceY(y+11+.004,x+2,x+2.35,z+.55,z+.75,'#fff2b8');return h}
function tram(o){var x=o.x-1.33,y=o.y,z=o.z,len=o.len||22,h=sh(x,y,z,2.65,len),k;
h+=box(x+.1,y+.4,z,2.45,len-.8,.4,'#3a3f45');h+=box(x,y,z+.38,2.65,len,3.0,'#f4f4f2','#e9ebe9');
h+=glass(x+2.65+.003,y+.5,y+len-.5,z+1.55,z+2.75);h+=faceX(x+2.65+.004,y+.3,y+len-.3,z+.72,z+1.08,'#1e8449');
for(k=7.3;k<len;k+=7.3)h+=faceX(x+2.65+.006,y+k-.15,y+k+.15,z+.4,z+3.38,'#cfd3d6');
for(k=2.2;k<len-1;k+=7.3){h+=faceX(x+2.65+.005,y+k,y+k+1.3,z+.45,z+2.85,'#c9d0d6',' stroke="#8a939b" stroke-width=".7"');h+=line([x+2.66,y+k+.65,z+.45],[x+2.66,y+k+.65,z+2.85],'#8a939b',.7)}
h+=faceY(y+len+.003,x+.2,x+2.45,z+1.45,z+2.95,'#3e5366');h+=faceY(y+len+.004,x+.1,x+2.55,z+.72,z+1.08,'#1e8449');h+=faceY(y+len+.004,x+.25,x+.6,z+.5,z+.65,'#fff2b8')+faceY(y+len+.004,x+2.05,x+2.4,z+.5,z+.65,'#fff2b8');
h+=box(x+.7,y+3,z+3.38,1.25,3,.35,'#d0d4d7');h+=box(x+.7,y+len-6,z+3.38,1.25,3,.35,'#d0d4d7');
h+=line([x+1.3,y+9,z+3.4],[x+1.3,y+10.2,z+4.6],'#333',1.2)+line([x+1.3,y+11.4,z+3.4],[x+1.3,y+10.2,z+4.6],'#333',1.2)+line([x+.9,y+10.2,z+4.6],[x+1.7,y+10.2,z+4.6],'#333',1.4);return h}
function truck(o){var x=o.x-.95,y=o.y-2.6,z=o.z,c=o.c||'#e7e9eb',h=sh(x,y,z,1.9,5.2);
h+=box(x+.1,y+.3,z+.12,1.7,4.6,.25,'#24282c');h+=box(x,y,z+.35,1.9,3.2,.55,c);h+=wheel(x+1.9,y+.9,z,.36)+wheel(x+1.9,y+4.2,z,.36);
h+=box(x+.2,y+.3,z+.9,.7,.9,.6,'#d4892a')+box(x+.95,y+1.3,z+.9,.8,1.1,.5,'#2f8f5b')+box(x+.25,y+1.4,z+.9,.6,.8,.4,'#c9b38a');
h+=box(x,y+3.2,z+.35,1.9,2,1.05,c);h+=frustum([x,x+1.9,y+3.2,y+5.2],[x+.05,x+1.85,y+3.3,y+4.8],z+1.4,z+1.95,shade(c,1.04),'#2b3846','#3e5366');h+=faceY(y+5.2+.003,x+.15,x+.45,z+.6,z+.74,'#fff2b8')+faceY(y+5.2+.003,x+1.45,x+1.75,z+.6,z+.74,'#fff2b8');return h}
function amb(o){var x=o.x-1,y=o.y-2.8,z=o.z,h=sh(x,y,z,2,5.6);h+=box(x+.1,y+.3,z+.12,1.8,5,.25,'#24282c');h+=box(x,y,z+.32,2,4,2.2,'#fafafa','#f1f1f1');h+=box(x,y+4,z+.32,2,1.6,1.2,'#fafafa');
h+=frustum([x,x+2,y+4,y+5.6],[x+.05,x+1.95,y+4,y+5.1],z+1.52,z+2.3,'#f1f1f1','#2b3846','#3e5366');h+=wheel(x+2,y+1,z,.38)+wheel(x+2,y+4.6,z,.38);
h+=faceX(x+2.003,y+.1,y+5.5,z+1.05,z+1.3,'#c0392b');
h+=box(x+.5,y+3.4,z+2.52,1,.5,.2,'#2e86c1','#e74c3c');h+=faceY(y+5.6+.003,x+.15,x+.45,z+.6,z+.75,'#fff2b8')+faceY(y+5.6+.003,x+1.55,x+1.85,z+.6,z+.75,'#fff2b8');return h}
function moto(o,R){var x=o.x,y=o.y,z=o.z,h=sh(x-.2,y-.8,z,.4,1.6);h+=wheel(x+.17,y-.6,z,.3)+wheel(x+.17,y+.6,z,.3);h+=box(x-.17,y-.75,z+.32,.35,1.5,.35,'#2b2f33');return h+person({x:x,y:y,z:z+.45,dr:false},R)}
function cyclist(o,R){var ax=o.ax,a=ax?P(o.x-.6,o.y,o.z+.35):P(o.x,o.y-.6,o.z+.35),b=ax?P(o.x+.6,o.y,o.z+.35):P(o.x,o.y+.6,o.z+.35),h='';sh(o.x-.2,o.y-.6,o.z,.4,1.2);h+='<ellipse cx="'+f(a[0])+'" cy="'+f(a[1])+'" rx="'+f(.22*S)+'" ry="'+f(.3*S)+'" fill="none" stroke="#222" stroke-width="1.3"/><ellipse cx="'+f(b[0])+'" cy="'+f(b[1])+'" rx="'+f(.22*S)+'" ry="'+f(.3*S)+'" fill="none" stroke="#222" stroke-width="1.3"/>'+(ax?line([o.x-.6,o.y,o.z+.35],[o.x+.6,o.y,o.z+.5],'#444',1.5):line([o.x,o.y-.6,o.z+.35],[o.x,o.y+.6,o.z+.5],'#444',1.5));return h+person({x:o.x,y:o.y,z:o.z+.45,dr:false},R)}
function stall(o,R){var x=o.x-.8,y=o.y-1.1,z=o.z,aw=o.c||['#d9762e','#2a9179','#b9443a','#e0b93a','#3a7fb5','#7d4f96'][Math.floor(R()*6)],h='';sh(x,y,z,1.6,2.2);
h+=line([x,y,z],[x,y,z+2.3],'#555',1.2)+line([x+1.6,y,z],[x+1.6,y,z+2.3],'#555',1.2);h+=box(x,y,z,1.6,2.2,.85,'#9a6e44','#a87a4e');
var gc=['#f39c12','#27ae60','#e74c3c','#f4d03f','#a04000','#7d3c98'];for(var i=0;i<4;i++)h+=box(x+.15+(i%2)*.7,y+.2+Math.floor(i/2)*1,z+.85,.55,.8,.22,gc[Math.floor(R()*gc.length)]);
h+=line([x+1.6,y+2.2,z],[x+1.6,y+2.2,z+2.3],'#555',1.2);
h+=poly([[x-.25,y-.25,z+2.4],[x+1.85,y-.25,z+2.3],[x+1.85,y+2.45,z+2.3],[x-.25,y+2.45,z+2.4]],aw);for(var st=0;st<3;st++){var a0=-.25+st*.7+.35;h+=poly([[a0,y-.25,z+2.38],[a0+.35,y-.25,z+2.37],[a0+.35,y+2.45,z+2.37],[a0,y+2.45,z+2.38]].map(function(q){return[x+q[0],q[1],q[2]]}),'#fdfefe',' opacity=".5"')}
h+=faceY(y+2.45,x-.25,x+1.85,z+2.05,z+2.35,shade(aw,.72));h+=faceX(x+1.85,y-.25,y+2.45,z+2.05,z+2.3,shade(aw,.88));return h}
function shadeS(o){var h='',z=o.z,c=o.c||'#f4efe6';[[o.x0,o.y0],[o.x1,o.y0],[o.x1,o.y1],[o.x0,o.y1]].forEach(function(a){h+=line([a[0],a[1],z],[a[0],a[1],z+o.h],'#6a6f75',1.6)});
shadow(quad(o.x0-o.h*.3,o.x1-o.h*.3,o.y0+o.h*.3,o.y1+o.h*.3,z+.01,SHC));h+=poly([[o.x0-.2,o.y0-.2,z+o.h+.25],[o.x1+.2,o.y0-.2,z+o.h],[o.x1+.2,o.y1+.2,z+o.h],[o.x0-.2,o.y1+.2,z+o.h+.25]],c,' opacity="'+(o.op||.94)+'"');h+=faceY(o.y1+.2,o.x0-.2,o.x1+.2,z+o.h-.12,z+o.h,shade(c,.75));return h}
function arcade(o){var h='',z=o.z,c=o.c||'#c8774f';for(var y=o.y0;y<=o.y1;y+=4)h+=box(o.x1-.12,y-.12,z,.24,.24,3.3,'#b9a993');
shadow(quad(o.x0,o.x1+.3,o.y0,o.y1,z+.01,SHC));h+=poly([[o.x0,o.y0,z+3.6],[o.x1+.3,o.y0,z+3.4],[o.x1+.3,o.y1,z+3.4],[o.x0,o.y1,z+3.6]],c,' opacity=".9"');h+=faceX(o.x1+.3,o.y0,o.y1,z+3.05,z+3.4,shade(c,.88));h+=faceY(o.y1,o.x0,o.x1+.3,z+3.05,z+3.6,shade(c,.68));return h}
function bench(o){sh(o.x-.25,o.y-.9,o.z,.5,1.8);return box(o.x-.2,o.y-.85,o.z,.4,.1,.42,'#555')+box(o.x-.2,o.y+.75,o.z,.4,.1,.42,'#555')+box(o.x-.25,o.y-.9,o.z+.42,.5,1.8,.06,'#8a6a4a','#9a7a58')+box(o.x-.25,o.y-.9,o.z+.48,.08,1.8,.42,'#7a5c3e')}
function bollard(o){sh(o.x-.1,o.y-.1,o.z,.2,.2);return box(o.x-.1,o.y-.1,o.z,.2,.2,.95,'#4a4e52','#6a6e72')+faceX(o.x+.1+.003,o.y-.1,o.y+.1,o.z+.75,o.z+.82,'#d8d8d8')}
function bin(o){sh(o.x-.25,o.y-.25,o.z,.5,.5);return box(o.x-.25,o.y-.25,o.z,.5,.5,1,'#56705a','#3d4f40')}
function sign(o){var c=o.c||'#f1c40f',h=line([o.x,o.y,o.z],[o.x,o.y,o.z+2.9],'#666',1.6);h+=poly([[o.x-.4,o.y,o.z+2.3],[o.x+.4,o.y,o.z+2.3],[o.x+.4,o.y,o.z+3.1],[o.x-.4,o.y,o.z+3.1]],c,' stroke="#333" stroke-width=".8"');return h}
function fence(o){var h='',z=o.z;for(var y=o.y0;y<=o.y1+1e-6;y+=1.5)h+=line([o.x,y,z],[o.x,y,z+1.05],'#7b8085',1.3);h+=line([o.x,o.y0,z+1.05],[o.x,o.y1,z+1.05],'#7b8085',1.8)+line([o.x,o.y0,z+.55],[o.x,o.y1,z+.55],'#7b8085',1.2);return h}
function kiosk(o){sh(o.x-1,o.y-1,o.z,2,2);return box(o.x-1,o.y-1,o.z,2,2,2.4,'#e8e2d6')+glass(o.x+1+.003,o.y-.6,o.y+.6,o.z+1,o.z+2)+box(o.x-1.2,o.y-1.2,o.z+2.4,2.4,2.4,.2,'#b5544a')}
function cafe(o){sh(o.x-.6,o.y-.35,o.z,1.2,.7);return box(o.x-.6,o.y-.2,o.z,.3,.4,.45,'#8a6a4a')+box(o.x-.35,o.y-.35,o.z,.7,.7,.75,'#f0ece4')+box(o.x+.4,o.y-.2,o.z,.3,.4,.45,'#8a6a4a')}
function pole(o){var h=line([o.x,o.y,o.z],[o.x,o.y,o.z+7.2],'#5a5f66',2.4);h+=line([o.x-3.9,o.y,o.z+6.8],[o.x+3.9,o.y,o.z+6.8],'#5a5f66',1.6);shadow(line([o.x,o.y,o.z],[o.x-2.6,o.y+2.6,o.z],SHC,2.2));return h}
function awn(o){var c=o.c;return poly([[0,o.y0,2.9],[0,o.y1,2.9],[1,o.y1,2.45],[1,o.y0,2.45]],c)+faceY(o.y1,0,1,2.25,2.45,shade(c,.7))+faceX(1,o.y0,o.y1,2.25,2.45,shade(c,.88))}
function tank(x,y,z,c){var p=P(x,y,z),rx=.55*S,ry=.3*S,hh=1.1*S;return'<rect x="'+f(p[0]-rx)+'" y="'+f(p[1]-hh)+'" width="'+f(2*rx)+'" height="'+f(hh)+'" fill="'+c+'"/><rect x="'+f(p[0]-rx)+'" y="'+f(p[1]-hh)+'" width="'+f(rx)+'" height="'+f(hh)+'" fill="#000" opacity=".2"/><ellipse cx="'+f(p[0])+'" cy="'+f(p[1])+'" rx="'+f(rx)+'" ry="'+f(ry)+'" fill="'+c+'"/><ellipse cx="'+f(p[0])+'" cy="'+f(p[1]-hh)+'" rx="'+f(rx)+'" ry="'+f(ry)+'" fill="'+shade(c,1.25)+'"/>'}
function bldgs(s,R){var h='',y=0,cs=['#ece5d6','#f2eee5','#e4d6bf','#dbe3e6','#eedcc6','#e5e9e8','#e9ddcb'],AW=['#b9443a','#2a7f6d','#c9853a','#3a6f9a','#7d5a3a'];
while(y<s.L-.5){var w=Math.min(s.L-y,5+R()*4),ht=[5.2,6.4,8.4][Math.floor(R()*3)],c=cs[Math.floor(R()*cs.length)],k;
h+=box(-7,y,0,7,w,ht,c,shade(c,.94));h+=faceX(.005,y,y+w,ht-.35,ht,shade(c,.82));h+=line([0,y,ht],[0,y+w,ht],shade(c,1.08),1);
shadow(quad(0,.5,y,y+w,0,SHC));
for(k=y+.6;k+1.5<y+w;k+=2.1){h+=faceX(.01,k,k+1.5,.12,2.5,'#76828c');var sd='';for(var zz=.45;zz<2.5;zz+=.35){var a=P(.012,k,zz),b=P(.012,k+1.5,zz);sd+='M'+f(a[0])+' '+f(a[1])+'L'+f(b[0])+' '+f(b[1])}h+='<path d="'+sd+'" stroke="#5f6a73" stroke-width=".5"/>';
if(R()<.35)s.objs.push({k:'awn',x:.5,y:k+.75,y0:k-.1,y1:k+1.6,c:AW[Math.floor(R()*AW.length)],z:0});
if(ht>6){h+=faceX(.01,k+.2,k+1.3,3.4,4.95,shade(c,1.06));h+=faceX(.012,k+.3,k+1.2,3.5,4.85,'#6d859b');h+=faceX(.014,k+.35,k+.6,3.6,4.75,'#a9bccb',' opacity=".55"');}
if(ht>8){h+=faceX(.01,k+.2,k+1.3,6.2,7.65,shade(c,1.06));h+=faceX(.012,k+.3,k+1.2,6.3,7.55,'#6d859b');h+=faceX(.014,k+.35,k+.6,6.4,7.45,'#a9bccb',' opacity=".55"')}}
var nt=Math.floor(R()*2.2);for(var ti=0;ti<nt;ti++)h+=tank(-5.5+R()*3.5,y+1+R()*Math.max(.1,w-2),ht,R()<.5?'#2a2d31':'#e6e6e3');
y+=w}return h}
var DRAW={person:person,tree:tree,palm:palm,lamp:lamp,car:car,bajaj:bajaj,bus:bus,tram:tram,truck:truck,amb:amb,moto:moto,cyc:cyclist,stall:stall,shade:shadeS,arcade:arcade,bench:bench,bollard:bollard,bin:bin,sign:sign,fence:fence,kiosk:kiosk,cafe:cafe,pole:pole,awn:awn};

var EX={car:[.9,2.25],bajaj:[.65,1.3],bus:[1.25,5.5],truck:[.95,2.6],amb:[1,2.8],stall:[1,1.3],kiosk:[1.2,1.2],bench:[.3,.9],moto:[.2,.85],cyc:[.2,.7]};
function ext(o){if(o.x0!=null&&o.x1!=null&&o.y0!=null&&o.y1!=null&&o.k!='arcade'){o.e=[o.x0,o.x1,o.y0,o.y1];return}if(o.k=='tram'){o.e=[o.x-1.33,o.x+1.33,o.y,o.y+(o.len||22)];return}if(o.k=='arcade'){o.e=[o.x0,o.x1+.3,o.y0,o.y1];return}if(o.k=='shade'){o.e=[o.x0,o.x1,o.y0,o.y1];return}if(o.k=='fence'){o.e=[o.x-.05,o.x+.05,o.y0,o.y1];return}if(o.k=='awn'){o.e=[0,1,o.y0,o.y1];return}var d=EX[o.k]||[.3,.3];if(o.ax)d=[d[1],d[0]];o.e=[o.x-d[0],o.x+d[0],o.y-d[1],o.y+d[1]]}
/* true if a must be drawn before b (a is behind b) */
function behind(a,b){var A=a.e,B=b.e;if(A[1]<=B[0]+1e-6)return true;if(B[1]<=A[0]+1e-6)return false;if(A[3]<=B[2]+1e-6)return true;if(B[3]<=A[2]+1e-6)return false;return(a.x+a.y)<(b.x+b.y)}

/* surface textures, drawn in world metres and mapped onto the ground plane */
function surf(id,b,R){var c=b.c,t=b.t,w,h,inr='',j=shade(c,.82),i,k;
function rc(x,y,ww,hh,fill){return'<rect x="'+g3(x)+'" y="'+g3(y)+'" width="'+g3(ww)+'" height="'+g3(hh)+'" fill="'+fill+'"/>'}
function jl(d,sw){return'<path d="'+d+'" stroke="'+j+'" stroke-width="'+(sw||.04)+'" fill="none"/>'}
if(t=='fw'||t=='fwg'||t=='med'||t=='arcade'||t=='prom'||t=='edge'||t=='ptrack'||t=='chan'||t=='plat'){var u=t=='prom'?.8:.6;w=h=u*2;[[0,0,1],[u,0,.97],[0,u,1.03],[u,u,.99]].forEach(function(q){inr+=rc(q[0],q[1],u,u,shade(c,q[2]))});inr+=jl('M0 0H'+w+'M0 '+u+'H'+w+'M0 0V'+h+'M'+u+' 0V'+h)}
else if(t=='shared'||t=='ped'||t=='vend'||t=='apron'){w=.8;h=.8;for(k=0;k<4;k++){var off=k%2?.2:0;for(i=-1;i<3;i++)inr+=rc(i*.4+off,k*.2,.4,.2,shade(c,[1,.96,1.03,.98][(i+k+4)%4]))}var d='';for(k=0;k<=4;k++)d+='M0 '+g3(k*.2)+'H.8';for(k=0;k<4;k++){var o2=k%2?.2:0;for(i=0;i<3;i++)d+='M'+g3(i*.4+o2)+' '+g3(k*.2)+'V'+g3(k*.2+.2)}inr+=jl(d,.03)}
else if(t=='tree'){w=h=.9;for(i=0;i<3;i++)for(k=0;k<3;k++)inr+=rc(i*.3,k*.3,.3,.3,shade(c,.94+R()*.12));var d2='';for(i=0;i<=3;i++)d2+='M0 '+g3(i*.3)+'H.9M'+g3(i*.3)+' 0V.9';inr+=jl(d2,.04)}
else if(t=='lane'||t=='park'||t=='load'||t=='pick'||t=='cyc'||t=='cstr'||t=='cycx'||t=='gravel'||t=='play'||t=='bus'){w=h=3;for(i=0;i<(t=='gravel'?160:70);i++)inr+='<circle cx="'+g3(R()*3)+'" cy="'+g3(R()*3)+'" r="'+g3(.02+R()*.04)+'" fill="'+(R()<.5?shade(c,1.25):shade(c,.8))+'" opacity=".45"/>'}
else if(t=='track'||t=='green'||t=='island'||t=='bed'||t=='lawn'||t=='swale'){w=h=1.5;for(i=0;i<150;i++){var gx=R()*1.5,gy=R()*1.5;inr+='<ellipse cx="'+g3(gx)+'" cy="'+g3(gy)+'" rx="'+g3(.03+R()*.06)+'" ry="'+g3(.03+R()*.06)+'" fill="'+shade(c,.68+R()*.55)+'"/>'}}
else if(t=='gut'){w=h=.5;inr+=jl('M0 .25H.5',.06)}
else return null;
return'<pattern id="'+id+'" patternUnits="userSpaceOnUse" width="'+w+'" height="'+h+'" patternTransform="matrix('+g3(CO*S)+' '+g3(SI*S)+' '+g3(-CO*S)+' '+g3(SI*S)+' 0 0)"><rect width="'+w+'" height="'+h+'" fill="'+c+'"/>'+inr+'</pattern>'}

function rel(a,b){var A=a.e,B=b.e;if(A[1]<=B[0]+1e-6)return 1;if(B[1]<=A[0]+1e-6)return-1;if(A[3]<=B[2]+1e-6)return 1;if(B[3]<=A[2]+1e-6)return-1;return 0}
function order(list){var n=list.length,inn=new Array(n).fill(0),out=list.map(function(){return[]}),i,j,r,res=[],done=new Array(n).fill(false);
for(i=0;i<n;i++)for(j=i+1;j<n;j++){r=rel(list[i],list[j]);if(r==0)r=(list[i].x+list[i].y)<=(list[j].x+list[j].y)?1:-1;if(r>0){out[i].push(j);inn[j]++}else{out[j].push(i);inn[i]++}}
function dp(k){return list[k].x+list[k].y}
while(res.length<n){var best=-1;for(i=0;i<n;i++)if(!done[i]&&inn[i]==0&&(best<0||dp(i)<dp(best)))best=i;if(best<0)for(i=0;i<n;i++)if(!done[i]&&(best<0||dp(i)<dp(best)))best=i;done[best]=true;res.push(list[best]);out[best].forEach(function(k){inn[k]--})}return res}
var NID=0;
function render(s,label){var R=rng(s.seed),W=s.W,L=s.L,D=s.D,o=[],defs=[],i,b,pf='ss'+(++NID)+'-';SHD=[];
var mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9;[s.bld?-7:0,W].forEach(function(x){[0,L].forEach(function(y){[-D-2.4,s.bld?9.8:8.5].forEach(function(z){var p=P(x,y,z);mnx=Math.min(mnx,p[0]);mxx=Math.max(mxx,p[0]);mny=Math.min(mny,p[1]);mxy=Math.max(mxy,p[1])})})});
mnx-=14;mxx+=14;mny-=10;mxy+=8;
defs.push('<filter id="'+pf+'blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.4"/></filter>');
defs.push('<linearGradient id="'+pf+'soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a88b63"/><stop offset="1" stop-color="#7a6145"/></linearGradient>');
defs.push('<linearGradient id="'+pf+'soilx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#99805d"/><stop offset="1" stop-color="#6c553c"/></linearGradient>');
defs.push('<clipPath id="'+pf+'clip"><polygon points="'+pts([[0,0,.15],[W,0,.15],[W,L,.15],[0,L,.15]])+'"/></clipPath>');
var front=[];if(s.bld)front.push(bldgs(s,R));
s.b.forEach(function(b,i){var pd=surf(pf+'b'+i,b,R),fill=b.c;if(pd){defs.push(pd);fill='url(#'+pf+'b'+i+')'}front.push(quad(b.x0,b.x1,0,L,b.h,fill))});
for(i=0;i<s.b.length-1;i++){var a=s.b[i],c=s.b[i+1];if(a.h-c.h>=.07){front.push(quad(a.x1-.16,a.x1,0,L,a.h+.002,'#c4bdb0'));front.push(line([a.x1,0,a.h],[a.x1,L,a.h],'#ebe7de',.9));shadow(quad(a.x1,a.x1+.35,0,L,c.h,SHC))}if(c.h-a.h>=.07){front.push(quad(c.x0,c.x0+.16,0,L,c.h+.002,'#c4bdb0'));front.push(line([c.x0+.16,0,c.h],[c.x0+.16,L,c.h],'#ebe7de',.7));shadow(quad(a.x1-.3,a.x1,0,L,a.h,SHC))}}
for(i=0;i<s.b.length;i++){b=s.b[i];var n=s.b[i+1];if(n&&b.h>n.h)front.push(faceX(b.x1,0,L,n.h,b.h,n.t=='sea'?'#b3ab9d':'#b4ad9f'))}
s.patches.forEach(function(p){front.push(quad(p.x0,p.x1,p.y0,p.y1,p.zt,p.c));front.push(faceY(p.y1,p.x0,p.x1,p.base,p.zt,shade(p.c,.7)));front.push(line([p.x0,p.y1,p.zt],[p.x1,p.y1,p.zt],shade(p.c,1.15),.8))});
s.marks.forEach(function(m){var z=zAt(s,(m.x0+m.x1)/2,(m.y0+m.y1)/2)+.004;front.push(quad(m.x0,m.x1,m.y0,m.y1,z,m.c,' opacity="'+(m.op||.92)+'"'))});
s.pm.forEach(function(m){var cx=0,cy=0;m.pts.forEach(function(p){cx+=p[0];cy+=p[1]});cx/=m.pts.length;cy/=m.pts.length;var z=zAt(s,cx,cy)+.004;front.push(poly(m.pts.map(function(p){return[p[0],p[1],z]}),m.c,' opacity="'+(m.op||.92)+'"'))});
/* objects first, so their shadows are collected */
s.objs.forEach(function(ob){if(ob.z==null)ob.z=zAt(s,ob.x,ob.y)});
s.objs.forEach(ext);var Q=order(s.objs),objs=[];Q.forEach(function(ob){objs.push(DRAW[ob.k](ob,R))});
o=o.concat(front);o.push('<g clip-path="url(#'+pf+'clip)"><g filter="url(#'+pf+'blur)" opacity=".26">'+SHD.join('')+'</g></g>');
/* front cut: paving, base course, soil */
s.b.forEach(function(b){if(b.t=='sea'){o.push(faceY(L,b.x0,b.x1,-D-1.2,b.h,'#5ea3c9'));o.push(faceY(L+.001,b.x0,b.x1,b.h-.5,b.h,'#7fbbdb'));return}var z0=Math.min(0,b.h);o.push(faceY(L,b.x0,b.x1,-D-1.2,z0-.45,'url(#'+pf+'soil)'));o.push(faceY(L,b.x0,b.x1,z0-.45,z0-.16,'#bba98b'));o.push(faceY(L,b.x0,b.x1,z0-.16,b.h,shade(b.c,.72)))});
o.push(line([0,L,0-.45],[W,L,0-.45],'#8f7a5c',.5));
var lb=s.b[s.b.length-1];o.push(faceX(W,0,L,-D-1.2,lb.h,lb.t=='sea'?'#6fb0d4':'url(#'+pf+'soilx)'));
s.under.forEach(function(u){if(u.t=='rect')o.push(faceY(L+.01,u.x0,u.x1,u.z0,u.z1,u.c,' stroke="'+(u.s||'none')+'" stroke-width="1"'));
else if(u.t=='pipe'){var p=P(u.x,L+.02,u.z);o.push('<circle cx="'+f(p[0])+'" cy="'+f(p[1])+'" r="'+f(u.r*S)+'" fill="'+u.c+'" stroke="#333" stroke-width=".6"/>')}
else if(u.t=='roots'){var r=rng(3),d='';for(var k=0;k<14;k++){var x0=u.x0+r()*(u.x1-u.x0),z0=u.z1-.1,x1=x0+(r()-.5)*1.4,z1=u.z0+.1+r()*.3,p0=P(x0,L+.02,z0),p1=P(x1,L+.02,z1),pm=P((x0+x1)/2+(r()-.5),L+.02,(z0+z1)/2);d+='M'+f(p0[0])+' '+f(p0[1])+'Q'+f(pm[0])+' '+f(pm[1])+' '+f(p1[0])+' '+f(p1[1])}o.push('<path d="'+d+'" stroke="#5a3d22" stroke-width="1.1" fill="none"/>')}});
/* dimensions */
var dz=-D-1.6,d='';s.b.forEach(function(b){if(b.ext)return;var p=P(b.x0,L,dz),q=P(b.x0,L,dz+.35);d+='M'+f(p[0])+' '+f(p[1]-3)+'L'+f(q[0])+' '+f(q[1]+5)});var e=P(s.Wt,L,dz);d+='M'+f(e[0])+' '+f(e[1]-3)+'L'+f(e[0])+' '+f(e[1]+3);var a0=P(0,L,dz);d+='M'+f(a0[0])+' '+f(a0[1])+'L'+f(e[0])+' '+f(e[1]);o.push('<path d="'+d+'" stroke="#555" stroke-width=".8"/>');
s.b.forEach(function(b){if(b.w<.9||b.ext)return;var q=P(b.x0+b.w/2,L,dz-.15);o.push('<text transform="matrix(.866 .5 0 1 '+f(q[0])+' '+f(q[1])+')" font-size="8" text-anchor="middle" fill="#333" dy="8">'+fmt(b.w)+'</text>')});
o=o.concat(objs);
s.wires.forEach(function(w){o.push(wireS(w,L))});
s.calls.forEach(function(c){var p=P(c.x,c.y,zAt(s,c.x,c.y)+.3),w=c.c.length*5.6+12;o.push('<g transform="translate('+f(p[0])+' '+f(p[1])+')"><rect x="'+f(-w/2)+'" y="-9" width="'+f(w)+'" height="18" rx="9" fill="#111"/><text y="3.5" font-size="9" font-weight="700" text-anchor="middle" fill="#fff">'+c.c+'</text></g>')});
return'<svg viewBox="'+f(mnx)+' '+f(mny)+' '+f(mxx-mnx)+' '+f(mxy-mny)+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(label||'')+'" font-family="Segoe UI,system-ui,sans-serif"><defs>'+defs.join('')+'</defs>'+o.join('')+'</svg>'}

function fmt(w){return(Math.round(w*100)/100).toFixed(w%1?(Math.round(w*100)%10?2:1):1)}

function sect2d(s){var k=Math.min(70,620/s.W),top=34,zmx=.4,zmn=-(s.D+1.1),o=[];function sx(x){return 12+x*k}function sz(z){return top+(zmx-z)*k}
o.push('<rect x="'+f(sx(0))+'" y="'+f(sz(0))+'" width="'+f(s.W*k)+'" height="'+f((0-zmn)*k)+'" fill="#a3865f"/>');
s.b.forEach(function(b,i){if(b.t=='sea')o.push('<rect x="'+f(sx(b.x0))+'" y="'+f(sz(b.h))+'" width="'+f(b.w*k)+'" height="'+f((b.h-zmn)*k)+'" fill="#6fb0d4"/>');else o.push('<rect x="'+f(sx(b.x0))+'" y="'+f(sz(b.h))+'" width="'+f(b.w*k)+'" height="'+f((b.h-Math.min(0,b.h)+.3)*k)+'" fill="'+b.c+'" stroke="#fff" stroke-width=".6"/>');
var cx=sx(b.x0+b.w/2),cy=b.w*k<16&&i%2?10:24;o.push('<circle cx="'+f(cx)+'" cy="'+cy+'" r="8" fill="#111"/><text x="'+f(cx)+'" y="'+(cy+3.5)+'" font-size="9.5" font-weight="700" text-anchor="middle" fill="#fff">'+(i+1)+'</text>')});
s.under.forEach(function(u){if(u.t=='rect')o.push('<rect x="'+f(sx(u.x0))+'" y="'+f(sz(u.z1))+'" width="'+f((u.x1-u.x0)*k)+'" height="'+f((u.z1-u.z0)*k)+'" fill="'+u.c+'"'+(u.s?' stroke="'+u.s+'"':'')+'/>');else if(u.t=='pipe')o.push('<circle cx="'+f(sx(u.x))+'" cy="'+f(sz(u.z))+'" r="'+f(Math.max(3,u.r*k))+'" fill="'+u.c+'" stroke="#333" stroke-width=".6"/>');else if(u.t=='roots'){var r=rng(5),d='';for(var j=0;j<16;j++){var x0=u.x0+r()*(u.x1-u.x0),x1=x0+(r()-.5)*1.2,z1=u.z0+.1+r()*.4,xm=(x0+x1)/2+(r()-.5)*.6;d+='M'+f(sx(x0))+' '+f(sz(u.z1-.05))+'Q'+f(sx(xm))+' '+f(sz((u.z1+z1)/2))+' '+f(sx(x1))+' '+f(sz(z1))}o.push('<path d="'+d+'" stroke="#4a3019" stroke-width="1.2" fill="none"/>')}});
s.under.forEach(function(u){var l=u.l2||u.l;if(!l)return;var x,z,a='start';if(u.t=='rect'){x=sx(u.x0)+4;z=sz(u.z1)+12}else{x=sx(u.x);z=sz(u.z)+Math.max(3,u.r*k)+11;a='middle'}o.push('<text x="'+f(x)+'" y="'+f(z)+'" font-size="10.5" font-weight="600" text-anchor="'+a+'" fill="#fff" stroke="#2b1d0f" stroke-width="2.4" paint-order="stroke">'+l+'</text>')});
var by=sz(zmn)+16,d='M'+f(sx(0))+' '+f(by)+'L'+f(sx(s.Wt))+' '+f(by);s.b.forEach(function(b){if(!b.ext)d+='M'+f(sx(b.x0))+' '+f(by-4)+'L'+f(sx(b.x0))+' '+f(by+4)});d+='M'+f(sx(s.Wt))+' '+f(by-4)+'L'+f(sx(s.Wt))+' '+f(by+4);o.push('<path d="'+d+'" stroke="currentColor" stroke-width=".8"/>');
s.b.forEach(function(b){if(!b.ext&&b.w*k>=24)o.push('<text x="'+f(sx(b.x0+b.w/2))+'" y="'+f(by+15)+'" font-size="10" text-anchor="middle" fill="currentColor">'+fmt(b.w)+'</text>')});
return'<svg viewBox="0 0 '+f(sx(s.W)+12)+' '+f(by+22)+'" class="strip" role="img" aria-label="Cross-section with underground services" font-family="Segoe UI,system-ui,sans-serif">'+o.join('')+'</svg>'}
function strip(s){if(s.under.length)return sect2d(s);var k=620/s.W,base=58,o=[],n=0;s.b.forEach(function(b,i){var top=base-Math.max(-.6,b.h)*40,x=12+b.x0*k,w=b.w*k;o.push('<rect x="'+f(x)+'" y="'+f(top)+'" width="'+f(w)+'" height="'+f(Math.max(8,base+18-top))+'" fill="'+b.c+'" stroke="#fff" stroke-width=".8"/>');
var cx=x+w/2,cy=w<16&&i%2?18:32;o.push('<circle cx="'+f(cx)+'" cy="'+cy+'" r="8" fill="#111"/><text x="'+f(cx)+'" y="'+(cy+3.5)+'" font-size="9.5" font-weight="700" text-anchor="middle" fill="#fff">'+(i+1)+'</text>');
if(w>=24)o.push('<text x="'+f(cx)+'" y="'+(base+34)+'" font-size="10" text-anchor="middle" fill="currentColor">'+fmt(b.w)+'</text>')});
return'<svg viewBox="0 0 644 '+(base+44)+'" class="strip" role="img" aria-label="Cross-section" font-family="Segoe UI,system-ui,sans-serif">'+o.join('')+'</svg>'}

/* ---------- scenes ---------- */
var SC={};
SC['1.1']=function(){var s=scene([{t:'shared',w:3.75},{t:'gut',w:.5,n:'Central drainage channel'},{t:'shared',w:3.75}],{L:24,seed:11});
mq(s,.35,.65,0,20.5,'#e8c12e',.8);mq(s,7.35,7.65,0,20.5,'#e8c12e',.8);patch(s,0,8,20.5,24,0,'#b9a27c');
ob(s,'tree',1.4,6,{grille:1,h:6.5,r:2});ob(s,'tree',6.6,14,{grille:1,h:6.5,r:2});ob(s,'bench',6.8,5);ob(s,'bench',1.2,15);
[1.2,2.6,4,5.4,6.8].forEach(function(x){ob(s,'bollard',x,22.6)});ob(s,'sign',.4,21.5,{c:'#2e86c1'});
ob(s,'person',3,4);ob(s,'person',3.6,4.6);ob(s,'person',5,10);ob(s,'person',2.2,12,{child:1});ob(s,'person',2.7,12.5,{child:1});ob(s,'person',5.8,19);ob(s,'person',1.6,18.5);ob(s,'bajaj',5.3,8.5,{c:'#e0a826'});
ob(s,'lamp',.3,3,{ax:1});ob(s,'lamp',7.7,17,{ax:-1});
call(s,'P-02',2,9);call(s,'D-02',4,17);call(s,'P-04',.5,1.5);call(s,'F-03',4.2,22.6);return s};
SC['1.2']=function(){var s=scene([{t:'ped',w:1.5,n:'Frontage zone'},{t:'ped',w:3.5,n:'Walking zone (3.5 m emergency route)'},{t:'tree',w:3,h:0,n:'Shade and seating zone'},{t:'ped',w:2.5,n:'Walking zone'},{t:'ped',w:1.5,n:'Frontage zone'}],{L:26,seed:12});
mq(s,1.5,1.6,0,26,'#bfae8b');mq(s,4.95,5.05,0,26,'#bfae8b');
[3,10,17,24].forEach(function(y){ob(s,'tree',6.5,y,{grille:1})});[6.5,13.5,20.5].forEach(function(y){ob(s,'bench',6.3,y)});ob(s,'kiosk',7,13.5,{d:1});
[4,7,16,19].forEach(function(y){ob(s,'cafe',.75,y)});
[[2.4,2],[3.2,5],[4,8.5],[2.6,12],[3.7,15],[2.9,20],[9.2,4],[9.6,9],[9,16],[9.8,22],[3.4,23],[4.2,18]].forEach(function(p){ob(s,'person',p[0],p[1])});ob(s,'person',.5,6);ob(s,'person',.9,17.5);
ob(s,'lamp',8,9.5,{ax:-1});ob(s,'lamp',8,23,{ax:-1});ob(s,'bin',8.3,6);
call(s,'P-02',3.2,11);call(s,'T-01',6.5,20);call(s,'F-01',6.3,13.5);call(s,'LT-01',8.2,1.2);return s};
SC['1.3']=function(){var s=scene([{t:'fw',w:2},{t:'tree',w:1},{t:'tree',w:2,n:'Tree and furniture zone (no parking)'},{t:'lane',w:3},{t:'lane',w:3},{t:'tree',w:1},{t:'fw',w:2}],{L:30,seed:13});
dash(s,X(s,3,1),8,30);
patch(s,X(s,3,0),X(s,5,0),2,6,.15,'#5a6068');zebra(s,X(s,3,0),X(s,5,0),2.4,5.6);mq(s,X(s,2,0),X(s,2,1),2.2,5.8,'#e8c12e');mq(s,X(s,5,0),X(s,5,1),2.2,5.8,'#e8c12e');
mq(s,X(s,4,1)-.6,X(s,4,1)-.1,15,15.8,'#2a2a2a');mq(s,X(s,4,1)-.6,X(s,4,1)-.1,27,27.8,'#2a2a2a');
[9,17,25].forEach(function(y){ob(s,'tree',X(s,1),y,{grille:1});ob(s,'tree',X(s,5),y-4,{grille:1})});
ob(s,'bench',X(s,2,.6),17);ob(s,'bench',X(s,2,.6),24);ob(s,'car',X(s,3),11,{c:'#d8dde3'});ob(s,'car',X(s,4),22,{c:'#2c3e50'});ob(s,'bajaj',X(s,4),7.5,{c:'#2f6fb3'});
ob(s,'person',X(s,0,.3),12);ob(s,'person',X(s,0,.7),21);ob(s,'person',X(s,6,.4),14);ob(s,'person',X(s,6,.6),25);ob(s,'person',X(s,3,.3),4,{child:1});ob(s,'person',X(s,3,.55),3.8);ob(s,'person',X(s,6,.3),3.5);
ob(s,'lamp',X(s,1),13,{ax:1});ob(s,'lamp',X(s,5),20,{ax:-1});
call(s,'P-01',X(s,0),27);call(s,'K-01',X(s,1,1),28.5);call(s,'A-01',X(s,4),26);call(s,'D-01',X(s,4,.9),15.4);call(s,'P-04',X(s,5),4);return s};
SC['1.4']=function(){var s=scene([{t:'fw',w:3},{t:'tree',w:1.5},{t:'cyc',w:2},{t:'buf',w:.5},{t:'lane',w:3.25},{t:'lane',w:3.25},{t:'med',w:3},{t:'lane',w:3.25},{t:'lane',w:3.25},{t:'buf',w:.5},{t:'cyc',w:2},{t:'tree',w:1.5},{t:'fw',w:3}],{L:32,seed:14});
dash(s,X(s,4,1),9,32);dash(s,X(s,7,1),9,32);solid(s,X(s,4,0)+.25,0,32);solid(s,X(s,5,1)-.2,0,32);solid(s,X(s,7,0)+.2,0,32);solid(s,X(s,8,1)-.25,0,32);
zebra(s,X(s,4,0),X(s,5,1),3,7);zebra(s,X(s,7,0),X(s,8,1),3,7);mq(s,X(s,2,0),X(s,2,1),3,7,'#d98a7e');mq(s,X(s,10,0),X(s,10,1),3,7,'#d98a7e');
[1,6].forEach(function(i){});mq(s,X(s,6,0),X(s,6,1),3,7,'#d6d0c3');mq(s,X(s,6,0),X(s,6,0)+.4,3,7,'#e8c12e');mq(s,X(s,6,1)-.4,X(s,6,1),3,7,'#e8c12e');
[11,18,25].forEach(function(y){ob(s,'tree',X(s,6),y,{h:7.5});ob(s,'tree',X(s,1),y-3,{grille:1});ob(s,'tree',X(s,11),y+1,{grille:1})});
ob(s,'bus',X(s,4),20,{c:'#f2f2f2'});ob(s,'car',X(s,5),12,{c:'#5d6d7e'});ob(s,'car',X(s,5),26,{c:'#f5f5f5'});ob(s,'car',X(s,7),16,{c:'#1f618d'});ob(s,'bajaj',X(s,8),23,{c:'#e0a826'});ob(s,'car',X(s,8),11);
ob(s,'cyc',X(s,2),14);ob(s,'cyc',X(s,10),20);
[[X(s,4,.3),4.6],[X(s,5,.5),5.4],[X(s,6,.5),5],[X(s,6,.3),4.2],[X(s,8,.6),5.6]].forEach(function(p){ob(s,'person',p[0],p[1])});ob(s,'person',X(s,0,.4),10);ob(s,'person',X(s,0,.6),22);ob(s,'person',X(s,12,.5),16);ob(s,'person',X(s,12,.3),28);
ob(s,'lamp',X(s,6)-.2,9,{ax:-1});ob(s,'lamp',X(s,6)+.2,29,{ax:1});
call(s,'P-03',X(s,2),27);call(s,'A-01',X(s,8),29);call(s,'K-01',X(s,3),30);call(s,'P-01',X(s,12),9);call(s,'P-04',X(s,6),5);return s};
SC['1.5']=function(){var s=scene([{t:'arcade',w:2},{t:'fw',w:2,n:'Walking zone'},{t:'vend',w:2.5},{t:'load',w:2.5},{t:'lane',w:3.5,n:'One-way lane (20 km/h)'},{t:'vend',w:2.5},{t:'fw',w:3,n:'Walking zone'}],{L:28,seed:15});
bay(s,X(s,3,0)+.1,X(s,3,1)-.1,4,12,'#f2c230');bay(s,X(s,3,0)+.1,X(s,3,1)-.1,16,24,'#f2c230');[22,11].forEach(function(y){mq(s,X(s,4)-.15,X(s,4)+.15,y-1.6,y,'#fff');s.marks.push({x0:X(s,4)-.45,x1:X(s,4)+.45,y0:y-2.6,y1:y-1.6,c:'#fff'})});
ob(s,'arcade',0,0,{x0:0,x1:2,y0:0,y1:28,d:-3});
for(var y=2;y<27;y+=3.4){ob(s,'stall',X(s,2),y);ob(s,'stall',X(s,5),y+1.6)}
ob(s,'truck',X(s,3),8,{c:'#e7e9eb'});ob(s,'bajaj',X(s,4),17,{c:'#2f6fb3'});ob(s,'moto',X(s,4),6);
for(var k=0;k<9;k++){ob(s,'person',X(s,1,.2+.6*((k*7)%10)/10),1.5+k*3)}for(k=0;k<8;k++)ob(s,'person',X(s,6,.15+.7*((k*3)%10)/10),2.5+k*3.2);ob(s,'person',.9,9);ob(s,'person',1.1,19);ob(s,'person',X(s,3,.8),20);
ob(s,'bin',X(s,6,.9),14);ob(s,'lamp',X(s,6,.85),6,{ax:-1});ob(s,'lamp',X(s,6,.85),22,{ax:-1});
call(s,'P-02',X(s,5),24.5);call(s,'P-01',X(s,6),27);call(s,'A-01',X(s,4),26);call(s,'F-02',X(s,6,.9),15.6);return s};
SC['1.6']=function(){var s=scene([{t:'fw',w:3,n:'Waiting footway at school gate'},{t:'lane',w:2.75,c:'#b48c3e',n:'Traffic lane (school zone)'},{t:'lane',w:2.75,c:'#b48c3e',n:'Traffic lane (school zone)'},{t:'pick',w:2,n:'Drop-off bay (away from gate)'},{t:'fw',w:1.5}],{L:30,seed:16});
dash(s,X(s,1,1),0,10);dash(s,X(s,1,1),18,30);patch(s,X(s,1,0),X(s,3,1),11,16,.15,'#d2a85a');zebra(s,X(s,1,0),X(s,3,1),11.5,15.5);mq(s,X(s,0,1)-.6,X(s,0,1),11.4,15.6,'#e8c12e');mq(s,X(s,4,0),X(s,4,0)+.6,11.4,15.6,'#e8c12e');
bay(s,X(s,3,0)+.1,X(s,3,1)-.1,19,29,'#fff');
ob(s,'fence',0,0,{x:X(s,0,1)-.2,y0:1,y1:10});ob(s,'fence',0,0,{x:X(s,0,1)-.2,y0:17,y1:29});[1,4,7].forEach(function(y){ob(s,'bollard',X(s,4,.5),y)});
ob(s,'tree',X(s,0,.35),6,{grille:1});ob(s,'tree',X(s,0,.35),22,{grille:1});ob(s,'sign',X(s,0,.9),2.5);ob(s,'sign',X(s,4,.6),27);
ob(s,'car',X(s,3),23.5,{c:'#f5f5f5'});ob(s,'car',X(s,2),4,{c:'#5d6d7e'});
[[X(s,0,.3),13],[X(s,0,.5),14],[X(s,0,.2),15.5],[X(s,1,.4),13.2],[X(s,2,.2),14],[X(s,2,.7),13.6],[X(s,0,.6),9],[X(s,0,.4),18]].forEach(function(p){ob(s,'person',p[0],p[1],{child:1})});
ob(s,'person',X(s,2,.5),12,{vest:1,dr:false,c:'#2c3e50'});ob(s,'person',X(s,0,.7),16.5);ob(s,'person',X(s,4,.5),22);ob(s,'person',X(s,4,.4),24.5,{child:1});
ob(s,'lamp',X(s,4,.6),13.5,{ax:-1});
call(s,'A-02',X(s,2),25);call(s,'P-04',X(s,0,.9),17.2);call(s,'F-04',X(s,0,.9),4);call(s,'F-03',X(s,4,.5),8.6);return s};
SC['1.7']=function(){var s=scene([{t:'fw',w:3.5},{t:'green',w:2},{t:'lane',w:3.25},{t:'lane',w:3.25},{t:'green',w:1.5},{t:'cyc',w:2.5},{t:'prom',w:8},{t:'sea',w:6}],{L:30,D:1.4,seed:17});
dash(s,X(s,2,1),0,30);
mq(s,X(s,7,0),X(s,7,1),0,30,'#a9d6ee',.6);for(var y=2;y<30;y+=4)mq(s,X(s,7,0)+.5,X(s,7,1)-.5,y,y+.12,'#fff',.6);
[4,12,20,28].forEach(function(y){ob(s,'palm',X(s,4),y)});[8,16,24].forEach(function(y){ob(s,'palm',X(s,6,.15),y,{h:9})});
ob(s,'fence',0,0,{x:X(s,6,1)-.25,y0:0,y1:30});[6,14,22].forEach(function(y){ob(s,'bench',X(s,6,.8),y)});
ob(s,'shade',0,0,{x0:X(s,6,.35),x1:X(s,6,.6),y0:9,y1:14,h:3,c:'#f4efe6'});ob(s,'shade',0,0,{x0:X(s,6,.35),x1:X(s,6,.6),y0:20,y1:25,h:3,c:'#f4efe6'});
ob(s,'palm',X(s,1),9);ob(s,'palm',X(s,1),21);ob(s,'car',X(s,2),20,{c:'#a93226'});ob(s,'car',X(s,3),6,{c:'#2c3e50'});ob(s,'bajaj',X(s,3),25,{c:'#e0a826'});
ob(s,'cyc',X(s,5),11);ob(s,'cyc',X(s,5),23);
[[X(s,6,.4),4],[X(s,6,.5),16],[X(s,6,.7),18],[X(s,6,.3),27],[X(s,6,.6),27.6],[X(s,0,.5),14],[X(s,0,.4),24]].forEach(function(p){ob(s,'person',p[0],p[1])});ob(s,'person',X(s,6,.45),11.5,{child:1});
ob(s,'lamp',X(s,4),8,{ax:-1});ob(s,'lamp',X(s,4),24,{ax:-1});
call(s,'P-05',X(s,6,.4),29);call(s,'P-03',X(s,5),28);call(s,'F-04',X(s,6,.95),2);call(s,'A-01',X(s,2),28);return s};
SC['4.1']=function(){var s=scene([{t:'fwg',w:3.5},{t:'tree',w:2},{t:'cyc',w:2},{t:'buf',w:.5},{t:'lane',w:3.25},{t:'track',w:7.5},{t:'lane',w:3.25},{t:'buf',w:.5},{t:'cyc',w:2},{t:'tree',w:2},{t:'fwg',w:3.5}],{L:32,D:2.2,seed:41});
var tc=X(s,5);[tc-1.9,tc+1.9].forEach(function(c){[c-.72,c+.72].forEach(function(r){mq(s,r-.13,r+.13,0,32,'#9fa79a',.9);mq(s,r-.05,r+.05,0,32,'#d5d9dc',1);mq(s,r+.05,r+.09,0,32,'#3c3f42',1)});s.wires.push({x:c,z:6.6})});mq(s,X(s,5,0),X(s,5,0)+.3,0,32,'#c9c3b8',1);mq(s,X(s,5,1)-.3,X(s,5,1),0,32,'#c9c3b8',1);
for(var y=1.5;y<32;y+=1.4){mq(s,X(s,0,.45),X(s,0,.95),y,y+1.2,'#c9c4b9')}for(y=1.5;y<32;y+=1.4){mq(s,X(s,10,.05),X(s,10,.55),y,y+1.2,'#c9c4b9')}
solid(s,X(s,4,0)+.25,0,32);solid(s,X(s,6,1)-.25,0,32);
[2,10,18,26].forEach(function(y){ob(s,'tree',X(s,1),y,{grille:1,h:7.5,r:2.8});ob(s,'tree',X(s,9),y+4,{grille:1,h:7.5,r:2.8})});
[4,21].forEach(function(y){ob(s,'pole',tc,y,{z:.05})});
ob(s,'tram',tc-1.9,1.5,{z:.05,len:15});ob(s,'car',X(s,4),24,{c:'#d8dde3'});ob(s,'bajaj',X(s,4),29.3,{c:'#2f6fb3'});ob(s,'car',X(s,6),9,{c:'#a93226'});ob(s,'bajaj',X(s,6),20,{c:'#e0a826'});
ob(s,'cyc',X(s,2),16);ob(s,'cyc',X(s,8),8);
[[X(s,0,.3),6],[X(s,0,.6),14],[X(s,0,.4),23],[X(s,10,.5),11],[X(s,10,.3),20],[X(s,10,.7),28]].forEach(function(p){ob(s,'person',p[0],p[1])});ob(s,'person',X(s,0,.5),29,{child:1});
ob(s,'lamp',X(s,1,.5),14,{ax:1});ob(s,'lamp',X(s,9,.5),6,{ax:-1});
s.under.push({t:'rect',x0:X(s,0,.25),x1:X(s,0,.95),z0:-1.5,z1:-.25,c:'#c9c6bf',s:'#555'});s.under.push({t:'pipe',x:X(s,0,.45),z:-1.05,r:.16,c:'#3b82c4'});s.under.push({t:'pipe',x:X(s,0,.62),z:-1.05,r:.12,c:'#d4892a'});s.under.push({t:'rect',x0:X(s,0,.73),x1:X(s,0,.88),z0:-1.2,z1:-.9,c:'#c0392b'});
s.under.push({t:'rect',x0:X(s,10,.05),x1:X(s,10,.75),z0:-1.5,z1:-.25,c:'#c9c6bf',s:'#555',l:'Utility gallery'});s.under.push({t:'pipe',x:X(s,10,.25),z:-1.05,r:.16,c:'#3b82c4'});s.under.push({t:'pipe',x:X(s,10,.42),z:-1.05,r:.12,c:'#d4892a'});s.under.push({t:'rect',x0:X(s,10,.52),x1:X(s,10,.67),z0:-1.2,z1:-.9,c:'#c0392b'});
s.under.push({t:'rect',x0:X(s,1,0),x1:X(s,1,1),z0:-1.3,z1:-.3,c:'#7a5a39'});s.under.push({t:'roots',x0:X(s,1,0),x1:X(s,1,1),z0:-1.3,z1:-.3});
s.under.push({t:'rect',x0:X(s,9,0),x1:X(s,9,1),z0:-1.3,z1:-.3,c:'#7a5a39',l:'Root trench'});s.under.push({t:'roots',x0:X(s,9,0),x1:X(s,9,1),z0:-1.3,z1:-.3});
s.under.push({t:'pipe',x:X(s,4,.15),z:-1.7,r:.3,c:'#7d8a96',l:'Drainage'});s.under.push({t:'pipe',x:X(s,6,.85),z:-1.7,r:.3,c:'#7d8a96'});
s.under.push({t:'rect',x0:X(s,5,.05),x1:X(s,5,.95),z0:-.75,z1:-.15,c:'#a7a49c',l:'Track slab'});
call(s,'G-01',tc,30);call(s,'U-01',X(s,0,.7),30.5);call(s,'T-01',X(s,1),30.5);call(s,'P-03',X(s,8),26);call(s,'A-01',X(s,6),30);call(s,'P-01',X(s,10,.8),2);return s};
SC['2.2']=function(){var s=scene([{t:'fw',w:1,n:'Frontage zone'},{t:'fwg',w:2.4,n:'Walking zone over gallery'},{t:'tree',w:1.5},{t:'lane',w:3.25}],{L:10,D:2,bld:false,seed:22});
for(var y=.6;y<10;y+=1.4)if(y<4.6||y>6)mq(s,X(s,1,.12),X(s,1,.88),y,y+1.2,'#c6c1b6');mq(s,X(s,1,.12),X(s,1,.88),4.8,6,'#2b2b2b');
ob(s,'person',X(s,1,.95),5.4,{vest:1,dr:false,c:'#1f618d'});ob(s,'person',X(s,1,.5),8.5);ob(s,'person',X(s,0,.5),2);ob(s,'tree',X(s,2),2.5,{grille:1});ob(s,'bollard',X(s,1,.15),4.4);ob(s,'bollard',X(s,1,.15),6.4);
s.under.push({t:'rect',x0:X(s,1,.1),x1:X(s,1,.9),z0:-1.6,z1:-.25,c:'#d2cfc8',s:'#444',l:'Gallery 1.9 × 1.35 m'});
s.under.push({t:'pipe',x:X(s,1,.25),z:-1.2,r:.18,c:'#3b82c4',l:'Water'});s.under.push({t:'pipe',x:X(s,1,.48),z:-1.25,r:.11,c:'#d4892a',l:'Fiber'});s.under.push({t:'pipe',x:X(s,1,.56),z:-1.25,r:.11,c:'#d4892a'});s.under.push({t:'rect',x0:X(s,1,.68),x1:X(s,1,.84),z0:-1.35,z1:-.95,c:'#c0392b'});
s.under.push({t:'rect',x0:X(s,2,0),x1:X(s,2,1),z0:-1.2,z1:-.3,c:'#7a5a39'});s.under.push({t:'roots',x0:X(s,2,0),x1:X(s,2,1),z0:-1.2,z1:-.3});s.under.push({t:'pipe',x:X(s,3,.15),z:-1.5,r:.28,c:'#7d8a96',l:'Drainage'});
call(s,'U-01',X(s,1),2.4);call(s,'P-01',X(s,0),7);call(s,'K-01',X(s,2,1),9.2);return s};
SC['3.1']=function(){var s=scene([{t:'fw',w:2.5},{t:'tree',w:2},{t:'lane',w:3.25}],{L:16,D:1.8,bld:false,seed:31});
[2,9].forEach(function(y){ob(s,'tree',X(s,1),y,{grille:1,h:7.5,r:3.2})});ob(s,'tree',X(s,1),15.2,{grille:1,h:6.5,r:2.6});ob(s,'person',X(s,0,.5),6);ob(s,'bench',X(s,1),12.3);
s.under.push({t:'rect',x0:X(s,0,.55),x1:X(s,1,1),z0:-1.35,z1:-.3,c:'#7a5a39',l:'Connected root trench'});s.under.push({t:'roots',x0:X(s,0,.55),x1:X(s,1,1),z0:-1.35,z1:-.3});s.under.push({t:'rect',x0:X(s,1,1)-.08,x1:X(s,1,1),z0:-1.35,z1:-.15,c:'#222'});
call(s,'T-01',X(s,1),5.5);call(s,'P-01',X(s,0),11);return s};
SC['5.6']=function(){var s=scene([{t:'fw',w:3,n:'Waiting footway at school gate'},{t:'lane',w:2.75,c:'#b48c3e'},{t:'lane',w:2.75,c:'#b48c3e'},{t:'fw',w:2}],{L:18,bld:false,seed:56});
patch(s,X(s,1,0),X(s,2,1),6,11,.15,'#d2a85a');zebra(s,X(s,1,0),X(s,2,1),6.5,10.5);mq(s,X(s,0,1)-.6,X(s,0,1),6.4,10.6,'#e8c12e');mq(s,X(s,3,0),X(s,3,0)+.6,6.4,10.6,'#e8c12e');dash(s,X(s,1,1),0,5,'#fff',2,2);dash(s,X(s,1,1),12,18,'#fff',2,2);
ob(s,'fence',0,0,{x:X(s,0,1)-.2,y0:0,y1:5.5});ob(s,'fence',0,0,{x:X(s,0,1)-.2,y0:11.5,y1:18});ob(s,'sign',X(s,3,.6),2);ob(s,'lamp',X(s,3,.6),8.5,{ax:-1});
[[X(s,1,.3),8],[X(s,1,.6),8.8],[X(s,2,.2),8.2],[X(s,0,.4),9],[X(s,0,.6),7.5]].forEach(function(p){ob(s,'person',p[0],p[1],{child:1})});ob(s,'person',X(s,2,.6),7.4,{vest:1,dr:false,c:'#2c3e50'});ob(s,'car',X(s,2),15,{c:'#d8dde3'});
call(s,'P-04',X(s,3,.15),11.6);call(s,'A-02',X(s,1),16);call(s,'K-02',X(s,0,.9),5.6);return s};
SC['6.4']=function(){var s=scene([{t:'fw',w:3.5},{t:'pick',w:2.75,n:'Ambulance and drop-off bays'},{t:'lane',w:3.25},{t:'lane',w:3.25}],{L:26,bld:true,seed:64});
mq(s,X(s,1,0)+.1,X(s,1,1)-.1,2,10,'#c0392b',.25);bay(s,X(s,1,0)+.1,X(s,1,1)-.1,2,10,'#e74c3c');
bay(s,X(s,1,0)+.1,X(s,1,1)-.1,13,25,'#fff');dash(s,X(s,2,1),0,26);mq(s,X(s,0,1)-1.2,X(s,0,1),10.6,12.4,'#c8c2b6');mq(s,X(s,0,1)-.6,X(s,0,1),10.6,12.4,'#e8c12e');
ob(s,'amb',X(s,1),6.2);ob(s,'car',X(s,1),19,{c:'#f5f5f5'});ob(s,'bajaj',X(s,1),23.3,{c:'#2f6fb3'});ob(s,'car',X(s,3),14,{c:'#2c3e50'});
ob(s,'shade',0,0,{x0:X(s,0,.2),x1:X(s,0,.6),y0:13,y1:19,h:2.8,c:'#f4efe6'});ob(s,'bench',X(s,0,.35),16);
ob(s,'person',X(s,0,.8),19.5);ob(s,'person',X(s,0,.85),20.4);ob(s,'person',X(s,0,.4),8);ob(s,'person',X(s,0,.5),15);ob(s,'person',X(s,0,.6),23);
call(s,'K-02',X(s,0,.8),11.5);call(s,'A-01',X(s,2),24);call(s,'P-01',X(s,0,.3),25);return s};
SC['7.4']=function(){var s=scene([{t:'fw',w:2.5},{t:'gut',w:.5,h:-.02,n:'Gutter with kerb inlets'},{t:'lane',w:3.25},{t:'lane',w:3.25}],{L:12,D:2,bld:false,seed:74});
[3,10.5].forEach(function(y){mq(s,X(s,1,.1),X(s,1,.9),y,y+.9,'#2a2a2a')});dash(s,X(s,2,1),0,12);ob(s,'person',X(s,0,.5),6);
s.under.push({t:'rect',x0:X(s,0,.85),x1:X(s,1,1)+.3,z0:-1.4,z1:-.1,c:'#bcb8b0',s:'#444',l:'Gully'});s.under.push({t:'rect',x0:X(s,0,.86),x1:X(s,1,1)+.28,z0:-1.38,z1:-1.05,c:'#d9c49a',l:'Sediment trap',lx:X(s,1,1)+.4,lz:-1.25});s.under.push({t:'pipe',x:X(s,2,.45),z:-1.55,r:.32,c:'#7d8a96',l:'Carrier pipe'});
call(s,'D-01',X(s,1),4.6);call(s,'K-01',X(s,0,1),8);return s};

SC['1.8']=function(){var s=scene([{t:'fw',w:2.5},{t:'tree',w:1.5},{t:'edge',w:.75},{t:'cstr',w:4,n:'Red cycle surface (cars as guests)'},{t:'edge',w:.75},{t:'tree',w:1.5},{t:'fw',w:2.5}],{L:30,seed:18});
solid(s,X(s,3,0),0,30,'#fff',.1);solid(s,X(s,3,1),0,30,'#fff',.1);
[4,12,20,28].forEach(function(y){ob(s,'tree',X(s,1),y,{grille:1});ob(s,'tree',X(s,5),y-4,{grille:1})});ob(s,'rack',X(s,1),14.5,{n:5});ob(s,'rack',X(s,5),17,{n:4});
[[X(s,3,.3),5],[X(s,3,.3),9],[X(s,3,.7),11],[X(s,3,.3),16],[X(s,3,.7),19],[X(s,3,.75),24],[X(s,3,.28),26.5]].forEach(function(q){ob(s,'cyc',q[0],q[1])});ob(s,'car',X(s,3,.5),2.4,{c:'#d8dde3'});
ob(s,'sign',X(s,6,.2),27.5,{c:'#2e86c1'});ob(s,'sign',X(s,0,.85),2.5,{c:'#2e86c1'});
[[X(s,0,.4),8],[X(s,0,.6),20],[X(s,6,.5),11],[X(s,6,.4),23]].forEach(function(q){ob(s,'person',q[0],q[1])});ob(s,'lamp',X(s,1),8,{ax:1});ob(s,'lamp',X(s,5),24,{ax:-1});
call(s,'P-03',X(s,3),28.5);call(s,'P-01',X(s,2),22);call(s,'F-05',X(s,1),18.5);call(s,'T-01',X(s,5),10);return s};
/* ---------- free-form (plan) scenes ---------- */
function ppip(x,y,P){var c=false;for(var i=0,j=P.length-1;i<P.length;j=i++){var xi=P[i][0],yi=P[i][1],xj=P[j][0],yj=P[j][1];if((yi>y)!=(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
function circ(cx,cy,r,n){n=n||56;var a=[];for(var i=0;i<n;i++){var t=i/n*Math.PI*2;a.push([cx+Math.cos(t)*r,cy+Math.sin(t)*r])}return a}
function rectP(x0,y0,x1,y1){return[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]}
function planScene(W,L,o){o=o||{};return{plan:1,W:W,L:L,Wt:W,D:o.D||.9,areas:[],b:[],objs:[],marks:[],pm:[],patches:[],under:[],calls:[],wires:[],bldX:!!o.bx,bldY:!!o.by,seed:o.seed||9}}
function area(s,pts,t,o){o=o||{};var d=T[t],a={pts:pts,t:t,h:o.h!=null?o.h:d.h,base:o.base!=null?o.base:0,sur:o.sur,c:o.c||d.c,n:o.n||d.n,m:o.m||d.m,walls:o.walls!==false};s.areas.push(a);return a}
function pmark(s,pts,c,op){s.pm.push({pts:pts,c:c,op:op})}
function carX(o){var W=1.8,L=4.5,x=o.x-2.25,y=o.y-.9,z=o.z,c=o.c||'#d8dde3',h=sh(x,y,z,L,W);
h+=box(x+.15,y+.08,z+.12,L-.3,W-.16,.25,'#24282c');h+=box(x,y,z+.32,L,W,.56,c,shade(c,1.05));h+=faceY(y+W+.003,x+.2,x+L-.2,z+.62,z+.66,shade(c,.55));
h+=wheelY(x+.95,y+W,z,.33)+wheelY(x+L-.95,y+W,z,.33);
h+=frustum([x+1.05,x+3.75,y+.08,y+W-.08],[x+1.6,x+3.2,y+.24,y+W-.24],z+.88,z+1.42,shade(c,1.03),'#3e5366','#2b3846');
h+=faceX(x+L+.003,y+.12,y+.45,z+.6,z+.74,'#fff2b8')+faceX(x+L+.003,y+W-.45,y+W-.12,z+.6,z+.74,'#fff2b8')+faceX(x+L+.003,y+.6,y+W-.6,z+.42,z+.52,'#2a2e33');return h}
function wheelY(x,y,z,r){var p=P(x,y+.01,z+r);return'<ellipse cx="'+f(p[0])+'" cy="'+f(p[1])+'" rx="'+f(r*S*.62)+'" ry="'+f(r*S*.92)+'" fill="#1b1e21"/><ellipse cx="'+f(p[0])+'" cy="'+f(p[1])+'" rx="'+f(r*S*.28)+'" ry="'+f(r*S*.42)+'" fill="#80868d"/>'}
function shrub(o,R){var h='',p=P(o.x,o.y,o.z),fl=o.c,sz=(o.r||.7)*S;shadow('<ellipse cx="'+f(p[0]-.5*S)+'" cy="'+f(p[1])+'" rx="'+f(sz*1.1)+'" ry="'+f(sz*.5)+'" fill="'+SHC+'"/>');
var g=['#4f7f3c','#5d8c45','#6b9a4f'];for(var i=0;i<7;i++){var a=R()*6.28,d=R()*.5;h+='<circle cx="'+f(p[0]+Math.cos(a)*d*sz)+'" cy="'+f(p[1]-sz*.55+Math.sin(a)*d*sz*.6)+'" r="'+f(sz*(.35+R()*.2))+'" fill="'+shade(g[i%3],i<3?.85:1.05)+'"/>'}
if(fl)for(i=0;i<9;i++){var a2=R()*6.28,d2=R()*.55;h+='<circle cx="'+f(p[0]+Math.cos(a2)*d2*sz)+'" cy="'+f(p[1]-sz*.7+Math.sin(a2)*d2*sz*.6)+'" r="'+f(sz*.12)+'" fill="'+fl+'"/>'}return h}
function rack(o){var h='',n=o.n||4,ax=o.ax;for(var i=0;i<n;i++){var x=o.x+(ax?i*.8:0),y=o.y+(ax?0:i*.8),a=ax?[x,y-.35]:[x-.35,y],b=ax?[x,y+.35]:[x+.35,y];h+='<path d="M'+pt(a[0],a[1],o.z)+'L'+pt(a[0],a[1],o.z+.75)+'L'+pt(b[0],b[1],o.z+.75)+'L'+pt(b[0],b[1],o.z)+'" stroke="#8b8f93" stroke-width="1.6" fill="none"/>';
if(i%2==0){var w1=ax?P(x-.25,y+.55,o.z+.35):P(x+.55,y-.25,o.z+.35),w2=ax?P(x+.25,y+.55,o.z+.35):P(x+.55,y+.25,o.z+.35),bc=['#2e86c1','#b03a2e','#222','#1e8449'][i%4];h+='<ellipse cx="'+f(w1[0])+'" cy="'+f(w1[1])+'" rx="3" ry="4" fill="none" stroke="#222" stroke-width="1.1"/><ellipse cx="'+f(w2[0])+'" cy="'+f(w2[1])+'" rx="3" ry="4" fill="none" stroke="#222" stroke-width="1.1"/><path d="M'+f(w1[0])+' '+f(w1[1])+'L'+f((w1[0]+w2[0])/2)+' '+f(w1[1]-5)+'L'+f(w2[0])+' '+f(w2[1])+'" stroke="'+bc+'" stroke-width="1.4" fill="none"/>'}}return h}
function pt(x,y,z){var p=P(x,y,z);return f(p[0])+' '+f(p[1])}
function play(o){var x=o.x,y=o.y,z=o.z,h='';sh(x-1,y-1,z,2.2,4);h+=line([x-1,y-1,z],[x-1,y-1,z+1.5],'#7d5a3a',2)+line([x+.2,y-1,z],[x+.2,y-1,z+1.5],'#7d5a3a',2);h+=box(x-1,y-1,z+1.5,1.2,1.2,.12,'#c0392b');h+=line([x-1,y+.2,z],[x-1,y+.2,z+1.5],'#7d5a3a',2)+line([x+.2,y+.2,z],[x+.2,y+.2,z+1.5],'#7d5a3a',2);
h+=poly([[x-.9,y+.2,z+1.5],[x+.1,y+.2,z+1.5],[x+.1,y+2.8,z+.1],[x-.9,y+2.8,z+.1]],'#f1c40f');h+=faceX(x+.1,y+.2,y+2.8,z+.1,z+.25,'#d4ac0d');
var sx=x+3.2;h+=line([sx,y-1.2,z],[sx,y,z+2.3],'#566573',2)+line([sx,y+1.2,z],[sx,y,z+2.3],'#566573',2)+line([sx+2.2,y-1.2,z],[sx+2.2,y,z+2.3],'#566573',2)+line([sx+2.2,y+1.2,z],[sx+2.2,y,z+2.3],'#566573',2)+line([sx,y,z+2.3],[sx+2.2,y,z+2.3],'#566573',2.2);
[sx+.7,sx+1.5].forEach(function(q){h+=line([q,y,z+2.3],[q,y,z+.5],'#999',.8)+box(q-.2,y-.15,z+.45,.4,.3,.06,'#2e86c1')});return h}
function tap(o){sh(o.x-.2,o.y-.2,o.z,.4,.4);return box(o.x-.2,o.y-.2,o.z,.4,.4,1,'#7f8c8d','#95a5a6')+box(o.x-.05,o.y+.2,o.z+.8,.1,.15,.06,'#555')}
DRAW.shrub=shrub;DRAW.rack=rack;DRAW.play=play;DRAW.tap=tap;
EX.play=[2.5,2];EX.rack=[.4,1.6];EX.shrub=[.6,.6];

function bldgsY(s,R){var h='',x=0,cs=['#ece5d6','#f2eee5','#e4d6bf','#dbe3e6','#eedcc6','#e5e9e8'],k;
while(x<s.W-.5){var w=Math.min(s.W-x,5+R()*4),ht=[5.2,6.4,8.4][Math.floor(R()*3)],c=cs[Math.floor(R()*cs.length)];
h+=box(x,-7,0,w,7,ht,c,shade(c,.94));h+=faceY(.005,x,x+w,ht-.35,ht,shade(c,.62));shadow(quad(x,x+w,0,.5,0,SHC));
for(k=x+.6;k+1.5<x+w;k+=2.1){h+=faceY(.01,k,k+1.5,.12,2.5,'#6a757f');if(ht>6){h+=faceY(.01,k+.2,k+1.3,3.4,4.95,shade(c,.78));h+=faceY(.012,k+.3,k+1.2,3.5,4.85,'#536a80')}if(ht>8){h+=faceY(.01,k+.2,k+1.3,6.2,7.65,shade(c,.78));h+=faceY(.012,k+.3,k+1.2,6.3,7.55,'#536a80')}}
if(R()<.6)h+=tank(x+1+R()*Math.max(.1,w-2),-3-R()*2.5,ht,R()<.5?'#2a2d31':'#e6e6e3');x+=w}return h}

function renderPlan(s,label){var R=rng(s.seed),W=s.W,L=s.L,D=s.D,SD=s.noScale?-D-.15:SD,o=[],defs=[],pf='ss'+(++NID)+'-';SHD=[];
var mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9;[s.bldX?-7:0,W].forEach(function(x){[s.bldY?-7:0,L].forEach(function(y){[-D-2.4,s.zTop!=null?s.zTop:((s.bldX||s.bldY)?9.8:8.5)].forEach(function(z){var p=P(x,y,z);mnx=Math.min(mnx,p[0]);mxx=Math.max(mxx,p[0]);mny=Math.min(mny,p[1]);mxy=Math.max(mxy,p[1])})})});
mnx-=14;mxx+=14;mny-=10;mxy+=10;
defs.push('<filter id="'+pf+'blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.4"/></filter>');
defs.push('<linearGradient id="'+pf+'soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a88b63"/><stop offset="1" stop-color="#7a6145"/></linearGradient><linearGradient id="'+pf+'soilx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#99805d"/><stop offset="1" stop-color="#6c553c"/></linearGradient>');
defs.push('<clipPath id="'+pf+'clip"><polygon points="'+pts([[0,0,.15],[W,0,.15],[W,L,.15],[0,L,.15]])+'"/></clipPath>');
var front=[];if(s.bldY)front.push(bldgsY(s,R));if(s.bldX)front.push(bldgs(s,R));
function onEdge(p){return p[0]<=1e-6||p[1]<=1e-6||p[0]>=W-1e-6||p[1]>=L-1e-6}
s.areas.forEach(function(a,i){var pd=surf(pf+'a'+i,a,R),fill=a.c;if(pd){defs.push(pd);fill='url(#'+pf+'a'+i+')'}front.push(poly(a.pts.map(function(p){return[p[0],p[1],a.h]}),fill));
if(!a.walls)return;var P2=a.pts,ar=0,j;for(j=0;j<P2.length;j++){var q=P2[(j+1)%P2.length];ar+=P2[j][0]*q[1]-q[0]*P2[j][1]}var sg=ar>0?1:-1;
for(j=0;j<P2.length;j++){var p=P2[j],q2=P2[(j+1)%P2.length],dx=q2[0]-p[0],dy=q2[1]-p[1],nx=sg*dy,ny=-sg*dx,v=nx+ny;
if(a.h>a.base+.01&&v>0)front.push(poly([[p[0],p[1],a.h],[q2[0],q2[1],a.h],[q2[0],q2[1],a.base],[p[0],p[1],a.base]],'#b4ad9f'));
if(a.sur!=null&&a.sur>a.h&&v<0&&!(onEdge(p)&&onEdge(q2)))front.push(poly([[p[0],p[1],a.sur],[q2[0],q2[1],a.sur],[q2[0],q2[1],a.h],[p[0],p[1],a.h]],'#b4ad9f'))}});
s.marks.forEach(function(m){var z=zAt(s,(m.x0+m.x1)/2,(m.y0+m.y1)/2)+.004;front.push(quad(m.x0,m.x1,m.y0,m.y1,z,m.c,' opacity="'+(m.op||.92)+'"'))});
s.pm.forEach(function(m){var cx=0,cy=0;m.pts.forEach(function(p){cx+=p[0];cy+=p[1]});cx/=m.pts.length;cy/=m.pts.length;var z=zAt(s,cx,cy)+.004;front.push(poly(m.pts.map(function(p){return[p[0],p[1],z]}),m.c,' opacity="'+(m.op||.92)+'"'))});
s.objs.forEach(function(ob){if(ob.z==null)ob.z=zAt(s,ob.x,ob.y)});s.objs.forEach(ext);var objs=order(s.objs).map(function(ob){return DRAW[ob.k](ob,R)});
o=o.concat(front);o.push('<g clip-path="url(#'+pf+'clip)"><g filter="url(#'+pf+'blur)" opacity=".26">'+SHD.join('')+'</g></g>');
/* front and right cuts follow the real surface heights */
var tp=[],x,y;for(x=0;x<=W+1e-6;x+=.25)tp.push([Math.min(x,W),L,zAt(s,Math.min(x,W-.01),L-.05)]);
o.push(faceY(L,0,W,SD,-.45,'url(#'+pf+'soil)'));o.push(faceY(L,0,W,-.45,-.16,'#bba98b'));o.push(poly(tp.concat([[W,L,-.16],[0,L,-.16]]),'#a39c8f'));
var rp=[];for(y=0;y<=L+1e-6;y+=.25)rp.push([W,Math.min(y,L),zAt(s,W-.05,Math.min(y,L-.01))]);
o.push(faceX(W,0,L,SD,-.16,'url(#'+pf+'soilx)'));o.push(poly(rp.concat([[W,L,-.16],[W,0,-.16]]),'#958f83'));
if(!s.noScale){var sb=P(1,L,-D-1.7),se=P(11,L,-D-1.7);o.push('<path d="M'+f(sb[0])+' '+f(sb[1])+'L'+f(se[0])+' '+f(se[1])+'" stroke="#333" stroke-width="2"/>');var sm=P(6,L,-D-1.9);o.push('<text transform="matrix(.866 .5 0 1 '+f(sm[0])+' '+f(sm[1])+')" font-size="9" text-anchor="middle" fill="#333" dy="11">10 m</text>')}
o=o.concat(objs);s.wires.forEach(function(w){o.push(wireS(w,L))});
s.calls.forEach(function(c){var p=P(c.x,c.y,zAt(s,c.x,c.y)+.3),w=c.c.length*5.6+12;o.push('<g transform="translate('+f(p[0])+' '+f(p[1])+')"><rect x="'+f(-w/2)+'" y="-9" width="'+f(w)+'" height="18" rx="9" fill="#111"/><text y="3.5" font-size="9" font-weight="700" text-anchor="middle" fill="#fff">'+c.c+'</text></g>')});
return'<svg viewBox="'+f(mnx)+' '+f(mny)+' '+f(mxx-mnx)+' '+f(mxy-mny)+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(label||'')+'" font-family="Segoe UI,system-ui,sans-serif"><defs>'+defs.join('')+'</defs>'+o.join('')+'</svg>'}

/* roundabout: union outline of a circle and four arms */
function rbOutline(c,R,a,ext){var out=[],th=Math.asin(a/R);for(var k=0;k<4;k++){var ph=k*Math.PI/2,d=[Math.cos(ph),Math.sin(ph)],n=[-d[1],d[0]],nx=(k+1)*Math.PI/2,i;
out.push([c+d[0]*R*Math.cos(th)-n[0]*a,c+d[1]*R*Math.cos(th)-n[1]*a]);out.push([c+d[0]*ext-n[0]*a,c+d[1]*ext-n[1]*a]);out.push([c+d[0]*ext+n[0]*a,c+d[1]*ext+n[1]*a]);out.push([c+d[0]*R*Math.cos(th)+n[0]*a,c+d[1]*R*Math.cos(th)+n[1]*a]);
for(i=1;i<12;i++){var t=ph+th+(nx-th-ph-th)*i/12;out.push([c+Math.cos(t)*R,c+Math.sin(t)*R])}}return out}
function armRect(c,k,r0,r1,hw){var ph=k*Math.PI/2,d=[Math.cos(ph),Math.sin(ph)],n=[-d[1],d[0]];return[[c+d[0]*r0-n[0]*hw,c+d[1]*r0-n[1]*hw],[c+d[0]*r1-n[0]*hw,c+d[1]*r1-n[1]*hw],[c+d[0]*r1+n[0]*hw,c+d[1]*r1+n[1]*hw],[c+d[0]*r0+n[0]*hw,c+d[1]*r0+n[1]*hw]]}
SC['5.3']=function(){var s=planScene(48,48,{seed:53,D:1}),c=24,k,i;
area(s,rectP(0,0,48,48),'fw');area(s,circ(c,c,18.6,72),'cyc');area(s,circ(c,c,16.5,72),'fw');
[[0,0],[48,0],[0,48],[48,48]].forEach(function(q){var x0=q[0]?36:3,y0=q[1]?36:3;area(s,rectP(x0,y0,x0+9,y0+9),'bed',{base:.15})});
area(s,rbOutline(c,13,3.6,24),'lane',{sur:.15});
for(k=0;k<4;k++){area(s,armRect(c,k,16.5,18.6,3.6),'cycx',{walls:false});area(s,armRect(c,k,13.8,23.8,.8),'med',{base:0})}
area(s,circ(c,c,8.6,60),'apron');area(s,circ(c,c,7,60),'island',{base:.06});
for(k=0;k<4;k++){var ph=k*Math.PI/2,dx=Math.cos(ph),dy=Math.sin(ph);for(var w=-3.3;w<3.2;w+=1){if(Math.abs(w+.25)<.9)continue;var a=[c+dx*14.3-dy*w,c+dy*14.3+dx*w],b=[c+dx*16.1-dy*(w+.5),c+dy*16.1+dx*(w+.5)];mq(s,Math.min(a[0],b[0]),Math.max(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[1],b[1]),'#fff')}
[16.7,18.2].forEach(function(r){for(var w2=-3.4;w2<3.4;w2+=.9){if(Math.abs(w2+.2)<.9)continue;var p=[c+dx*r-dy*w2,c+dy*r+dx*w2];mq(s,p[0]-.2,p[0]+.2,p[1]-.2,p[1]+.2,'#fff')}});
var e1=[c+dx*13.4-dy*2,c+dy*13.4+dx*2];for(i=0;i<3;i++){var tx=e1[0]-dy*i*.9,ty=e1[1]+dx*i*.9;pmark(s,[[tx-dy*.35,ty+dx*.35],[tx+dy*.35,ty-dx*.35],[tx-dx*.6,ty-dy*.6]],'#fff')}
[-1,1].forEach(function(sd){var q=[c+dx*15.2-dy*sd*4.05,c+dy*15.2+dx*sd*4.05];mq(s,q[0]-(dx?.9:.3),q[0]+(dx?.9:.3),q[1]-(dy?.9:.3),q[1]+(dy?.9:.3),'#e8c12e',.9)})}
ob(s,'tree',c,c,{h:8.5,r:3.6});[[c-4.5,c],[c+4.5,c],[c,c-4.5],[c,c+4.5],[c-3.2,c-3.2],[c+3.2,c+3.2],[c+3.2,c-3.2],[c-3.2,c+3.2]].forEach(function(q){ob(s,'shrub',q[0],q[1],{c:'#c2297a',r:.8})});
[[7.5,7.5],[40.5,7.5],[7.5,40.5],[40.5,40.5]].forEach(function(q){ob(s,'tree',q[0],q[1],{h:7.5,r:3});ob(s,'shrub',q[0]-2.5,q[1]+2.5,{c:'#c2297a'});ob(s,'shrub',q[0]+2.6,q[1]-2.4,{c:'#e67e22'});ob(s,'shrub',q[0]+2.5,q[1]+2.6)});
ob(s,'car',c+10.8,c+1,{c:'#d8dde3'});ob(s,'car',c-1,c-10.8,{ax:1,c:'#a93226'});ob(s,'car',c-2.2,c+20,{c:'#2c3e50'});ob(s,'car',c+20,c+2.2,{ax:1,c:'#f5f5f5'});ob(s,'bajaj',c+2.2,c-20,{c:'#e0a826'});ob(s,'car',c-20,c-2.2,{ax:1,c:'#5d6d7e'});
ob(s,'cyc',c+17.6,c-4);ob(s,'cyc',c-17.6,c+5);ob(s,'cyc',c+6,c+17.6,{ax:1});ob(s,'cyc',c-12.4,c-12.6);
[[c+15,c-2],[c+15.3,c+2.6],[c-2,c+15],[c+2.4,c+15.2],[c-15,c-1],[c-19,c+19],[c+19,c-19],[c+10,c+21],[c-21,c+9],[c-12,c-20]].forEach(function(q){ob(s,'person',q[0],q[1])});
ob(s,'rack',c+7,c+20.5,{n:5});[[c+11.5,c+11.5],[c-11.5,c-11.5],[c+11.5,c-11.5],[c-11.5,c+11.5]].forEach(function(q,i){ob(s,'lamp',q[0],q[1],{ax:i%2?1:-1})});
call(s,'P-03',c-12.4,c+12.6);call(s,'P-02',c+7.8,c+1.8);call(s,'A-01',c+21,c-1.8);call(s,'G-02',c-5,c+1.5);call(s,'P-04',c+15.2,c+4.05);return s};
SC['9.1']=function(){var s=planScene(36,36,{seed:91,bx:1,by:1}),i,j;
area(s,rectP(0,0,36,36),'ped');area(s,rectP(31,0,36,36),'lane',{sur:.15});area(s,rectP(2,3,14,33),'gravel');area(s,rectP(16,3,29,23),'prom');
area(s,rectP(17,26,22.5,32),'bed',{base:.15});area(s,rectP(24,26,29.5,32),'bed',{base:.15});
for(i=0;i<2;i++)for(j=0;j<5;j++)ob(s,'tree',5+i*6,6+j*6,{h:7.5,r:3.1});[9,15,21,27].forEach(function(y){ob(s,'bench',8,y)});
ob(s,'tree',19.7,29,{h:6.5,r:2.6});ob(s,'tree',26.7,29,{h:6.5,r:2.6});[[18,27.2],[21.5,31],[25,27],[28.5,31]].forEach(function(q){ob(s,'shrub',q[0],q[1],{c:'#c2297a'})});
ob(s,'shade',0,0,{x0:18,x1:27,y0:5,y1:12,h:4.2,c:'#f4efe6'});[[17.5,15.5],[20.3,15.8],[23.1,16.1]].forEach(function(q){ob(s,'stall',q[0]+.8,q[1]+1.1)});
ob(s,'kiosk',27.5,19);ob(s,'tap',15,24.5);
[[19,7],[20,7.6],[22.5,9],[24,8.4],[25.5,10.5],[21,11],[18.5,20.5],[19.2,21],[25,22],[16,13],[16.6,13.6],[10,10],[4,17],[13,26],[26,2],[30,14],[29.5,24],[22,25],[3,30]].forEach(function(q,k){ob(s,'person',q[0],q[1],{child:k==5||k==9||k==10})});
for(i=2;i<36;i+=2.6)ob(s,'bollard',31.4,i);ob(s,'car',33.5,9,{c:'#d8dde3'});ob(s,'bajaj',33.5,24,{c:'#2f6fb3'});
ob(s,'lamp',15,4,{ax:1});ob(s,'lamp',15,32,{ax:1});ob(s,'lamp',30,20,{ax:-1});ob(s,'rack',2.5,34,{n:4,ax:1});
call(s,'P-05',26,14);call(s,'S-01',11,33);call(s,'P-02',30,33);call(s,'F-01',8,27.6);call(s,'A-01',33.5,32);return s};
SC['9.2']=function(){var s=planScene(26,30,{seed:92,bx:1}),i;
area(s,rectP(0,0,26,30),'lawn');area(s,rectP(20,0,26,30),'fw');area(s,rectP(23,0,26,30),'lane',{sur:.15});
area(s,[[20,6.5],[20,8.5],[7,8.5],[7,30],[5,30],[5,6.5]],'gravel',{h:.12,base:.1});area(s,rectP(10,15,19,26),'play');
for(i=.5;i<30;i+=1.5){if(i>6&&i<9)continue;ob(s,'fence',0,0,{x:19.8,y0:i,y1:Math.min(i+1.5,29.8)})}
[[2.5,3],[14,3],[2.5,17],[2.5,26],[13,11.5],[17.5,11],[11,28.5]].forEach(function(q){ob(s,'tree',q[0],q[1],{h:7,r:2.9})});
[[9,3.5],[11,5],[16.5,4.5],[3,12],[9.5,12.5],[3.5,21],[9,27],[15,28.5],[18.5,28]].forEach(function(q,k){ob(s,'shrub',q[0],q[1],{c:k%3==0?'#c2297a':(k%3==1?'#e67e22':null)})});
ob(s,'play',12.5,19,{});ob(s,'shade',0,0,{x0:1.2,x1:4.4,y0:9.5,y1:15,h:3,c:'#c8774f'});ob(s,'bench',3.6,12.2);ob(s,'bench',8,20);ob(s,'bench',8,25);
[[14,18],[16.5,24],[11,25.5],[12,17],[6,15],[6.2,22.5],[21.5,10],[21.5,20],[15,7.5]].forEach(function(q,k){ob(s,'person',q[0],q[1],{child:k<4})});
ob(s,'car',24.5,14,{c:'#5d6d7e'});ob(s,'lamp',7.5,9,{ax:-1});ob(s,'lamp',7.5,24,{ax:-1});ob(s,'tap',8,16.5);
call(s,'G-02',3,6);call(s,'S-01',6,28);call(s,'R-01',17.5,25);call(s,'P-01',21.5,28.5);return s};


function signal(o){var z=o.z,h=line([o.x,o.y,z],[o.x,o.y,z+3.6],'#3a3f45',2.4);shadow(line([o.x,o.y,z],[o.x-1.3,o.y+1.3,z],SHC,2));h+=box(o.x-.18,o.y-.18,z+2.6,.36,.36,1.05,'#2a2e33','#3a3f45');
var L=[['#e74c3c','#5a1d18'],['#f1c40f','#5a4a14'],['#2ecc71','#17402a']],on=o.g?2:0;L.forEach(function(c,i){var zz=z+3.45-i*.33,cl=i==on?c[0]:c[1];h+=faceY(o.y+.18+.003,o.x-.09,o.x+.09,zz-.13,zz+.05,cl)+faceX(o.x+.18+.003,o.y-.09,o.y+.09,zz-.13,zz+.05,cl)});
h+=box(o.x+.18,o.y-.06,z+1.05,.12,.12,.2,'#f1c40f');return h}
DRAW.signal=signal;
function cross(c,hw,W){return[[c-hw,0],[c+hw,0],[c+hw,c-hw],[W,c-hw],[W,c+hw],[c+hw,c+hw],[c+hw,W],[c-hw,W],[c-hw,c+hw],[0,c+hw],[0,c-hw],[c-hw,c-hw]]}
SC['5.1']=function(){var s=scene([{t:'fw',w:2.5},{t:'tree',w:1},{t:'lane',w:3},{t:'lane',w:3},{t:'tree',w:1},{t:'fw',w:2.5}],{L:22,seed:51});
var x0=X(s,2,0),x1=X(s,3,1);patch(s,x0,x1,8,13,.15,'#6b7077');zebra(s,x0,x1,8.6,12.4);
[[6.4,8],[13,14.6]].forEach(function(r){var up=r[0]<8;for(var x=x0+.4;x+.9<x1;x+=1.5){var a=up?r[0]+.3:r[1]-.3,b=up?r[1]-.3:r[0]+.3;s.pm.push({pts:[[x,a],[x+.9,a],[x+.45,b]],c:'#fff',op:.95})}});
patch(s,x0,x1,6.4,8,.07,'#555a60');patch(s,x0,x1,13,14.6,.07,'#555a60');
dash(s,X(s,2,1),0,5.5);dash(s,X(s,2,1),16,22);mq(s,X(s,1,0),X(s,1,1),8.3,12.7,'#e8c12e');mq(s,X(s,4,0),X(s,4,1),8.3,12.7,'#e8c12e');
[8.4,12.6].forEach(function(y){ob(s,'bollard',X(s,1,.5),y);ob(s,'bollard',X(s,4,.5),y)});ob(s,'tree',X(s,1),3,{grille:1});ob(s,'tree',X(s,4),18,{grille:1});ob(s,'lamp',X(s,4,.4),10.5,{ax:-1});
ob(s,'car',X(s,2),3,{c:'#a93226'});ob(s,'bajaj',X(s,3),18.5,{c:'#2f6fb3'});
[[X(s,2,.4),10],[X(s,2,.7),11],[X(s,3,.5),9.6],[X(s,0,.5),10.2],[X(s,5,.4),11.4],[X(s,0,.3),17],[X(s,5,.6),5]].forEach(function(q,k){ob(s,'person',q[0],q[1],{child:k==1})});
call(s,'P-04',X(s,1),14.2);call(s,'K-02',X(s,2,.5),12.9);call(s,'F-03',X(s,4),7.4);call(s,'A-01',X(s,3),20.5);return s};
SC['5.2']=function(){var s=planScene(46,46,{seed:52,D:1}),c=23,i;
area(s,rectP(0,0,46,46),'fw');
[[4,4],[33,4],[4,33],[33,33]].forEach(function(q){area(s,rectP(q[0],q[1],q[0]+9,q[1]+9),'bed',{base:.15})});
area(s,[[c-3.5,0],[c+3.5,0],[c+3.5,c-7.5],[46,c-7.5],[46,c+7.5],[c+3.5,c+7.5],[c+3.5,46],[c-3.5,46],[c-3.5,c+7.5],[0,c+7.5],[0,c-7.5],[c-3.5,c-7.5]],'lane',{sur:.15});
area(s,rectP(0,c-1,c-13,c+1),'med',{base:0});area(s,rectP(c+13,c-1,46,c+1),'med',{base:0});
area(s,rectP(c-12.6,c-1,c-9.4,c+1),'med',{h:.03,base:0,c:'#c9c3b8'});area(s,rectP(c+9.4,c-1,c+12.6,c+1),'med',{h:.03,base:0,c:'#c9c3b8'});
function zx(xc,y0,y1){for(var y=y0+.3;y+.5<=y1;y+=1)mq(s,xc-1.5,xc+1.5,y,y+.5,'#fff')}function zy(yc,x0,x1){for(var x=x0+.3;x+.5<=x1;x+=1)mq(s,x,x+.5,yc-1.5,yc+1.5,'#fff')}
zx(c-11,c-7.5,c-1);zx(c-11,c+1,c+7.5);zx(c+11,c-7.5,c-1);zx(c+11,c+1,c+7.5);zy(c-9.5,c-3.5,c+3.5);zy(c+9.5,c-3.5,c+3.5);
mq(s,c-13.3,c-13,c+1,c+7.5,'#fff');mq(s,c+13,c+13.3,c-7.5,c-1,'#fff');mq(s,c-3.5,c,c+11.5,c+11.8,'#fff');mq(s,c,c+3.5,c-11.8,c-11.5,'#fff');
[c-4.25,c+4.25].forEach(function(y){dash(s,0,0,0);for(var x=0;x<c-13;x+=6)mq(s,x,x+3,y-.07,y+.07,'#fff');for(x=c+13.5;x<46;x+=6)mq(s,x,Math.min(x+3,46),y-.07,y+.07,'#fff')});
for(var y=0;y<c-12;y+=6)mq(s,c-.07,c+.07,y,y+3,'#fff');for(y=c+12;y<46;y+=6)mq(s,c-.07,c+.07,y,Math.min(y+3,46),'#fff');
[[c-12.6,c-8.6],[c-12.6,c+8.6],[c+12.6,c-8.6],[c+12.6,c+8.6]].forEach(function(q){mq(s,q[0]-.3,q[0]+.3,q[1]-.6,q[1]+.6,'#e8c12e',.9)});
[[c-14.2,c-8.6,1],[c+14.2,c+8.6,0],[c-4.6,c-10.8,0],[c+4.6,c+10.8,1],[c-11,c,1],[c+11,c,0]].forEach(function(q){ob(s,'signal',q[0],q[1],{g:q[2]})});
[[8.5,8.5],[37.5,8.5],[8.5,37.5],[37.5,37.5]].forEach(function(q){ob(s,'tree',q[0],q[1],{h:7.5,r:3});ob(s,'shrub',q[0]-2.6,q[1]+2.4,{c:'#c2297a'});ob(s,'shrub',q[0]+2.4,q[1]-2.6)});
ob(s,'car',c-15.5,c+5.7,{ax:1,c:'#d8dde3'});ob(s,'car',c-21,c+5.7,{ax:1,c:'#2c3e50'});ob(s,'bus',c+6,c+2.6,{ax:1});ob(s,'car',c+18,c-5.7,{ax:1,c:'#a93226'});ob(s,'bajaj',c+1.75,c-15,{c:'#e0a826'});ob(s,'car',c-1.75,c+16,{c:'#f5f5f5'});ob(s,'moto',c-1.4,c+12.6);
[[c-11,c-5],[c-10.6,c-3.4],[c-11.2,c+4],[c-10.8,c],[c+2,c-9.5],[c-1,c-9.3],[c+15,c+9.5],[c-16,c-12],[c+17,c-14],[c+12,c+18]].forEach(function(q,k){ob(s,'person',q[0],q[1],{child:k==3})});
[[c-12,c-12],[c+12,c+12],[c+12,c-12],[c-12,c+12]].forEach(function(q,k){ob(s,'lamp',q[0],q[1],{ax:k%2?1:-1})});
call(s,'A-01',c+20,c+4.2);call(s,'P-04',c-12.6,c+10.6);call(s,'K-02',c+12.6,c-10.6);call(s,'P-01',c-18,c-14);return s};
SC['5.7']=function(){var s=planScene(46,46,{seed:57,D:1}),c=23,i,k;
area(s,rectP(0,0,46,46),'fw');
[[3,3],[35,3],[3,35],[35,35]].forEach(function(q){area(s,rectP(q[0],q[1],q[0]+8,q[1]+8),'bed',{base:.15})});
area(s,cross(c,7.6,46),'cyc');area(s,cross(c,5.6,46),'med');area(s,rectP(c-5.6,c-5.6,c+5.6,c+5.6),'med');
[[c-5.6,c-5.6],[c+5.6,c-5.6],[c-5.6,c+5.6],[c+5.6,c+5.6]].forEach(function(q){var sx=q[0]<c?-1:1,sy=q[1]<c?-1:1;area(s,[[q[0],q[1]],[q[0]-sx*2,q[1]],[q[0],q[1]-sy*2]],'island',{h:.3,base:.15})});
area(s,cross(c,3.5,46),'lane',{sur:.15});
[[0,1],[1,0]].forEach(function(d){[-1,1].forEach(function(sg){var r0=5.6,r1=7.6;if(d[0])area(s,rectP(c+sg*r0<c+sg*r1?c+sg*r0:c+sg*r1,c-3.5,c+sg*r0<c+sg*r1?c+sg*r1:c+sg*r0,c+3.5),'cycx',{walls:false});else area(s,rectP(c-3.5,Math.min(c+sg*r0,c+sg*r1),c+3.5,Math.max(c+sg*r0,c+sg*r1)),'cycx',{walls:false})})});
function blocks(xa,xb,ya,yb,alongX){if(alongX)for(var x=xa;x<xb;x+=.9)[ya,yb].forEach(function(y){mq(s,x,x+.4,y-.2,y+.2,'#fff')});else for(var y=ya;y<yb;y+=.9)[xa,xb].forEach(function(x){mq(s,x-.2,x+.2,y,y+.4,'#fff')})}
[-1,1].forEach(function(sg){blocks(c+sg*5.8-.2,c+sg*5.8+.2,c-3.3,c+3.3,false);blocks(c+sg*7.4-.2,c+sg*7.4+.2,c-3.3,c+3.3,false);blocks(c-3.3,c+3.3,c+sg*5.8,c+sg*5.8,true);blocks(c-3.3,c+3.3,c+sg*7.4,c+sg*7.4,true)});
[-1,1].forEach(function(sg){var xc=c+sg*9.2;for(var y=c-3.2;y+.5<=c+3.3;y+=1)mq(s,xc-1.4,xc+1.4,y,y+.5,'#fff');var yc=c+sg*9.2;for(var x=c-3.2;x+.5<=c+3.3;x+=1)mq(s,x,x+.5,yc-1.4,yc+1.4,'#fff')});
for(var y=0;y<c-11;y+=6)mq(s,c-.07,c+.07,y,y+3,'#fff');for(y=c+11;y<46;y+=6)mq(s,c-.07,c+.07,y,Math.min(y+3,46),'#fff');for(var x=0;x<c-11;x+=6)mq(s,x,x+3,c-.07,c+.07,'#fff');for(x=c+11;x<46;x+=6)mq(s,x,Math.min(x+3,46),c-.07,c+.07,'#fff');
mq(s,c-10.9,c-10.6,c,c+3.5,'#fff');mq(s,c+10.6,c+10.9,c-3.5,c,'#fff');mq(s,c-3.5,c,c+10.6,c+10.9,'#fff');mq(s,c,c+3.5,c-10.9,c-10.6,'#fff');
[[c-9.2,c-4.2],[c-9.2,c+4.2],[c+9.2,c-4.2],[c+9.2,c+4.2],[c-4.2,c-9.2],[c+4.2,c-9.2],[c-4.2,c+9.2],[c+4.2,c+9.2]].forEach(function(q){mq(s,q[0]-.5,q[0]+.5,q[1]-.5,q[1]+.5,'#e8c12e',.9)});
[[c-6.6,c-6.6],[c+6.6,c+6.6],[c+6.6,c-6.6],[c-6.6,c+6.6]].forEach(function(q){ob(s,'shrub',q[0],q[1],{c:'#c2297a',r:.6})});
[[c-4.6,c-4.6,0],[c+4.6,c+4.6,1],[c+4.6,c-4.6,0],[c-4.6,c+4.6,1]].forEach(function(q){ob(s,'signal',q[0],q[1],{g:q[2]})});
[[7,7],[39,7],[7,39],[39,39]].forEach(function(q){ob(s,'tree',q[0],q[1],{h:7.5,r:3});ob(s,'shrub',q[0]+2.6,q[1]-2.4,{c:'#e67e22'})});
ob(s,'cyc',c+6.6,c+14);ob(s,'cyc',c-6.6,c-16);ob(s,'cyc',c+15,c-6.6,{ax:1});ob(s,'cyc',c-1,c+6.6,{ax:1});ob(s,'cyc',c+6.6,c-1);ob(s,'cyc',c-14,c+6.6,{ax:1});
ob(s,'car',c-1.75,c-16,{c:'#d8dde3'});ob(s,'car',c+1.75,c+15,{c:'#2c3e50'});ob(s,'car',c-17,c+1.75,{ax:1,c:'#a93226'});ob(s,'bajaj',c+16,c-1.75,{c:'#e0a826'});
[[c-9.2,c-1],[c-9.4,c+2],[c+1,c+9.2],[c+9.2,c-2.4],[c-12,c-12],[c+12,c+13],[c+14,c-11],[c-13,c+15]].forEach(function(q){ob(s,'person',q[0],q[1])});
ob(s,'rack',c+10,c+17,{n:5});ob(s,'rack',c-17,c-10,{n:5,ax:1});
call(s,'P-03',c+6.6,c+20);call(s,'P-04',c+9.2,c+5.4);call(s,'A-01',c-1.75,c+21);call(s,'F-05',c+10.2,c+21.3);return s};
/* ---------- batch 1 ---------- */
function rails(s,xc,y0,y1){[xc-1.9,xc+1.9].forEach(function(c){rail1(s,c,y0,y1)})}
function rail1(s,c,y0,y1){[c-.72,c+.72].forEach(function(r){mq(s,r-.05,r+.05,y0,y1,'#d5d9dc',1);mq(s,r+.05,r+.09,y0,y1,'#3c3f42',1)})}
function shelter(o){var x=o.x,y=o.y,z=o.z,h='';sh(x-.8,y-2,z,1.6,4);[[x-.75,y-1.9],[x-.75,y+1.9]].forEach(function(q){h+=line([q[0],q[1],z],[q[0],q[1],z+2.5],'#5a6068',1.8)});
h+=faceX(x-.75,y-1.9,y+1.9,z+.15,z+2.4,'#a9c4d6',' opacity=".5"');h+=box(x-.7,y-1.5,z,.45,3,.45,'#7a5c3e');h+=line([x+.75,y-1.9,z],[x+.75,y-1.9,z+2.5],'#5a6068',1.8)+line([x+.75,y+1.9,z],[x+.75,y+1.9,z+2.5],'#5a6068',1.8);
h+=box(x-.85,y-2.05,z+2.5,1.7,4.1,.14,'#4c5259','#5d646b');h+=faceY(y+1.9,x+.05,x+.7,z+1.6,z+2.4,'#1f6fb2');return h}
function wheelchair(o,R){var h=person({x:o.x,y:o.y,z:o.z-.35,dr:false,c:o.c},R);var p=P(o.x+.3,o.y,o.z+.33);h+=box(o.x-.3,o.y-.3,o.z+.45,.6,.6,.08,'#2b2f33');h+='<ellipse cx="'+f(p[0])+'" cy="'+f(p[1])+'" rx="'+f(.22*S)+'" ry="'+f(.33*S)+'" fill="none" stroke="#222" stroke-width="1.6"/>';return h}
function crate(o){sh(o.x-.3,o.y-.4,o.z,.6,.8);return box(o.x-.3,o.y-.4,o.z,.6,.8,.45,o.c||'#b9884f')+box(o.x-.25,o.y-.3,o.z+.45,.5,.6,.12,['#e74c3c','#27ae60','#f39c12','#8e44ad'][Math.floor((o.x*7+o.y*3)%4)])}
DRAW.shelter=shelter;DRAW.wchair=wheelchair;DRAW.crate=crate;EX.shelter=[.9,2.1];EX.wchair=[.35,.35];EX.crate=[.3,.4];

SC['4.2']=function(){var s=scene([{t:'fw',w:3},{t:'tree',w:2},{t:'lane',w:3.25},{t:'ptrack',w:7},{t:'lane',w:3.25},{t:'tree',w:2},{t:'fw',w:3}],{L:30,seed:42}),tc=X(s,3);
rails(s,tc,0,30);[tc-1.9,tc+1.9].forEach(function(c){s.wires.push({x:c,z:6.6})});solid(s,X(s,2,0)+.25,0,30);solid(s,X(s,4,1)-.25,0,30);mq(s,X(s,3,0),X(s,3,0)+.25,0,30,'#fff',.8);mq(s,X(s,3,1)-.25,X(s,3,1),0,30,'#fff',.8);
[3,21].forEach(function(y){ob(s,'pole',tc,y,{z:.02})});ob(s,'tram',tc-1.9,6,{z:.02,len:15});ob(s,'amb',tc+1.9,24.5);
ob(s,'car',X(s,2),26,{c:'#d8dde3'});ob(s,'bajaj',X(s,4),12,{c:'#e0a826'});ob(s,'car',X(s,4),26,{c:'#2c3e50'});
[3,11,19,27].forEach(function(y){ob(s,'tree',X(s,1),y,{grille:1});ob(s,'tree',X(s,5),y+3,{grille:1})});
[[X(s,0,.4),7],[X(s,0,.6),18],[X(s,6,.5),10],[X(s,6,.4),22],[X(s,6,.6),27]].forEach(function(q){ob(s,'person',q[0],q[1])});ob(s,'lamp',X(s,1),15,{ax:1});ob(s,'lamp',X(s,5),7,{ax:-1});
call(s,'P-06',tc,29);call(s,'A-01',X(s,2),20);call(s,'T-01',X(s,5),1.2);call(s,'P-01',X(s,6),15.5);return s};
SC['4.3']=function(){var s=scene([{t:'fw',w:3},{t:'tree',w:1.5},{t:'lane',w:3.25,n:'Traffic lane with tram track'},{t:'lane',w:3.25,n:'Traffic lane with tram track'},{t:'tree',w:1.5,n:'Tram stop build-out'},{t:'fw',w:3}],{L:28,seed:43});
rail1(s,X(s,2),0,28);rail1(s,X(s,3),0,28);s.wires.push({x:X(s,2),z:6.4});s.wires.push({x:X(s,3),z:6.4});dash(s,X(s,2,1),0,28);
patch(s,X(s,4,0),X(s,4,1),6,20,.15,'#d6d0c4',.15);mq(s,X(s,4,0),X(s,4,0)+.4,6,20,'#e8c12e');
ob(s,'shelter',X(s,5,.3),12);ob(s,'tram',X(s,3),4.5,{len:15});ob(s,'car',X(s,3),24.5,{c:'#a93226'});ob(s,'car',X(s,2),9,{c:'#d8dde3'});ob(s,'bajaj',X(s,2),20,{c:'#2f6fb3'});
[4,14,24].forEach(function(y){ob(s,'tree',X(s,1),y,{grille:1})});ob(s,'tree',X(s,4),24,{grille:1});ob(s,'tree',X(s,4),2.5,{grille:1});
[[X(s,4,.6),9],[X(s,4,.5),15],[X(s,4,.7),17],[X(s,5,.6),10],[X(s,5,.7),14.5],[X(s,0,.5),8],[X(s,0,.4),20],[X(s,5,.5),24]].forEach(function(q,k){ob(s,'person',q[0],q[1],{child:k==2})});ob(s,'lamp',X(s,1),9,{ax:1});
call(s,'P-04',X(s,4,.1),19);call(s,'A-01',X(s,2),26.5);call(s,'P-01',X(s,0),26);return s};
SC['4.4']=function(){var s=scene([{t:'fw',w:3},{t:'tree',w:1.5},{t:'cyc',w:2.5},{t:'ptrack',w:6.5},{t:'cyc',w:2.5},{t:'tree',w:1.5},{t:'fw',w:3}],{L:30,seed:44}),tc=X(s,3);
rails(s,tc,0,30);[tc-1.9,tc+1.9].forEach(function(c){s.wires.push({x:c,z:6.6})});[3,21].forEach(function(y){ob(s,'pole',tc,y,{z:.02})});ob(s,'tram',tc-1.9,8,{z:.02,len:15});
[[X(s,2,.5),4],[X(s,2,.5),12],[X(s,2,.5),22],[X(s,4,.5),7],[X(s,4,.5),16],[X(s,4,.5),26]].forEach(function(q){ob(s,'cyc',q[0],q[1])});
[4,12,20,28].forEach(function(y){ob(s,'tree',X(s,1),y,{grille:1});ob(s,'tree',X(s,5),y-2,{grille:1})});ob(s,'rack',X(s,5),13.5,{n:4});ob(s,'bench',X(s,1),16);
[[X(s,0,.5),9],[X(s,0,.3),24],[X(s,6,.4),6],[X(s,6,.6),19],[X(s,6,.5),27]].forEach(function(q){ob(s,'person',q[0],q[1])});[X(s,2,.3),X(s,2,.7)].forEach(function(x){ob(s,'bollard',x,29)});ob(s,'lamp',X(s,5),24,{ax:-1});
call(s,'P-03',X(s,4),28.5);call(s,'P-06',tc,27);call(s,'P-01',X(s,0),28);return s};
SC['4.5']=function(){var s=scene([{t:'fw',w:3},{t:'tree',w:1.5},{t:'bus',w:3.5},{t:'lane',w:3.25},{t:'med',w:2},{t:'lane',w:3.25},{t:'bus',w:3.5},{t:'tree',w:1.5},{t:'fw',w:3}],{L:32,seed:45});
solid(s,X(s,2,1),0,32,'#fff',.2);solid(s,X(s,6,0),0,32,'#fff',.2);ob(s,'shelter',X(s,0,.55),14);ob(s,'shelter',X(s,8,.55),22);
ob(s,'bus',X(s,2),14,{});ob(s,'bus',X(s,6),22,{c:'#f4d03f',s:'#2c3e50'});ob(s,'car',X(s,3),25,{c:'#d8dde3'});ob(s,'car',X(s,3),6,{c:'#2c3e50'});ob(s,'bajaj',X(s,5),9,{c:'#2f6fb3'});ob(s,'car',X(s,5),17,{c:'#a93226'});
[4,26].forEach(function(y){ob(s,'tree',X(s,1),y,{grille:1});ob(s,'tree',X(s,7),y+2,{grille:1})});[6,16,26].forEach(function(y){ob(s,'tree',X(s,4),y,{h:7})});
[[X(s,0,.3),12],[X(s,0,.25),15],[X(s,1,.5),13.5],[X(s,8,.3),21],[X(s,8,.4),23.5],[X(s,7,.5),22],[X(s,0,.5),27],[X(s,8,.5),6]].forEach(function(q){ob(s,'person',q[0],q[1])});ob(s,'lamp',X(s,4),11,{ax:-1});ob(s,'lamp',X(s,4),29,{ax:1});
call(s,'A-03',X(s,2),29.5);call(s,'A-01',X(s,5),29);call(s,'F-02',X(s,7),9);return s};
SC['4.6']=function(){var s=scene([{t:'ped',w:4},{t:'tree',w:2,n:'Stop platform and trees'},{t:'ptrack',w:6.5,c:'#cbbd9f',n:'Tram tracks set in paving'},{t:'tree',w:2,n:'Stop platform and trees'},{t:'ped',w:4}],{L:30,seed:46}),tc=X(s,2);
rails(s,tc,0,30);[tc-1.9,tc+1.9].forEach(function(c){s.wires.push({x:c,z:6.6})});mq(s,X(s,2,0),X(s,2,0)+.3,0,30,'#8a8f94');mq(s,X(s,2,1)-.3,X(s,2,1),0,30,'#8a8f94');
patch(s,X(s,1,0),X(s,1,1),9,23,.12,'#d9d2c4',.15);patch(s,X(s,3,0),X(s,3,1),9,23,.12,'#d9d2c4',.15);mq(s,X(s,1,1)-.4,X(s,1,1),9,23,'#e8c12e');mq(s,X(s,3,0),X(s,3,0)+.4,9,23,'#e8c12e');
ob(s,'shelter',X(s,1,.45),16);ob(s,'shelter',X(s,3,.6),16);ob(s,'tram',tc+1.9,8.5,{z:.02,len:15});[3,26].forEach(function(y){ob(s,'pole',tc,y,{z:.02});ob(s,'tree',X(s,1),y+1,{grille:1});ob(s,'tree',X(s,3),y-1,{grille:1})});
for(var k=0;k<16;k++){var side=k%2,x=side?X(s,4,.15+((k*37)%70)/100):X(s,0,.15+((k*53)%70)/100);ob(s,'person',x,1.5+k*1.75,{child:k%7==3})}[[tc-1,4],[tc+.5,27],[X(s,1,.6),12],[X(s,3,.4),20]].forEach(function(q){ob(s,'person',q[0],q[1])});
ob(s,'cyc',X(s,0,.6),20);ob(s,'lamp',X(s,1,.5),6,{ax:1});ob(s,'lamp',X(s,3,.5),24,{ax:-1});
call(s,'P-06',tc,29);call(s,'P-02',X(s,4),28);call(s,'P-04',X(s,3,.1),9.6);return s};
SC['2.1']=function(){var s=scene([{t:'fw',w:.6,n:'Frontage zone'},{t:'fw',w:2,n:'Clear walking zone'},{t:'tree',w:1,n:'Furniture zone'},{t:'lane',w:3.25}],{L:16,seed:21});
mq(s,X(s,2,0),X(s,2,1),11,13.5,'#e8c12e');zebra(s,X(s,3,0),X(s,3,1),11,13.5);mq(s,X(s,1,0)+.05,X(s,1,0)+.12,0,16,'#bfb9ad');
ob(s,'wchair',X(s,1,.5),7,{c:'#2e86c1'});ob(s,'person',X(s,1,.4),12.5);ob(s,'person',X(s,1,.6),3);ob(s,'tree',X(s,2),5,{grille:1});ob(s,'lamp',X(s,2,.5),9,{ax:1});ob(s,'bin',X(s,2,.5),2);ob(s,'bench',X(s,2,.5),15);
call(s,'P-01',X(s,1),14.5);call(s,'P-04',X(s,2),12.2);call(s,'K-02',X(s,2,1),10.2);return s};
SC['2.3']=function(){var s=scene([{t:'fw',w:.8,n:'Shop display zone'},{t:'fw',w:2.2,n:'Clear walking zone'},{t:'vend',w:2.5},{t:'lane',w:3.25}],{L:18,seed:23});
for(var y=.5;y<18;y+=.8)mq(s,X(s,2,0)+.05,X(s,2,0)+.2,y,y+.15,'#e8c12e');[2,5.5,9].forEach(function(y){ob(s,'stall',X(s,2),y)});mq(s,X(s,2,0)+.2,X(s,2,1),12,17,'#e8c12e',.22);
[1.5,3,6.5,10,14].forEach(function(y){ob(s,'crate',X(s,0,.5),y)});[[X(s,1,.3),4],[X(s,1,.7),7],[X(s,1,.4),11],[X(s,1,.6),14.5],[X(s,1,.5),16.5],[X(s,2,.8),13]].forEach(function(q){ob(s,'person',q[0],q[1])});ob(s,'bin',X(s,2,.8),15.5);ob(s,'bajaj',X(s,3),12,{c:'#e0a826'});
call(s,'P-02',X(s,2),16.5);call(s,'P-01',X(s,1),17.5);return s};
SC['2.4']=function(){var s=scene([{t:'arcade',w:3},{t:'fw',w:1.5},{t:'tree',w:1},{t:'lane',w:3.25}],{L:20,seed:24});
ob(s,'arcade',0,0,{x0:0,x1:3,y0:0,y1:20,c:'#d9c7a8'});[[1,4],[1.6,8],[2,12.5],[1.2,16.5],[2.3,5.5]].forEach(function(q){ob(s,'person',q[0],q[1])});[6,14].forEach(function(y){ob(s,'cafe',X(s,1,.5),y)});
ob(s,'tree',X(s,2),3,{grille:1});ob(s,'tree',X(s,2),11,{grille:1});ob(s,'tree',X(s,2),19,{grille:1});ob(s,'car',X(s,3),9,{c:'#d8dde3'});ob(s,'person',X(s,1,.5),18);
call(s,'P-01',1.5,19);call(s,'T-01',X(s,2),7);return s};
SC['2.5']=function(){var s=scene([{t:'fw',w:2.2},{t:'swale',w:1.6},{t:'buf',w:.3,n:'Kerb with openings'},{t:'lane',w:3.25}],{L:16,D:1.8,bld:false,seed:25});
[2,8,14].forEach(function(y){mq(s,X(s,2,0),X(s,2,1),y,y+.6,'#55595e')});mq(s,X(s,1,0),X(s,1,1),10.5,11.5,'#8a8f94');
[1,3.5,5.5,7.5,12.5,15].forEach(function(y,k){ob(s,'shrub',X(s,1,.3+(k%2)*.4),y,{c:k%3==0?'#c2297a':null,r:.55})});ob(s,'tree',X(s,1),4.5,{h:6.5,r:2.4});ob(s,'person',X(s,0,.5),6);ob(s,'person',X(s,0,.4),13);
s.under.push({t:'rect',x0:X(s,1,.05),x1:X(s,1,.95),z0:-.95,z1:-.35,c:'#b8ab92',l:'Gravel storage'});s.under.push({t:'pipe',x:X(s,1),z:-1.15,r:.14,c:'#7d8a96',l:'Overflow'});
call(s,'G-02',X(s,1),9.5);call(s,'K-01',X(s,2),5);call(s,'P-01',X(s,0),15);return s};
SC['2.6']=function(){var s=scene([{t:'fw',w:1,n:'Display zone'},{t:'fw',w:2.5,n:'Clear walking zone'},{t:'load',w:2.5},{t:'lane',w:3.25},{t:'lane',w:3.25}],{L:26,seed:26});
bay(s,X(s,2,0)+.1,X(s,2,1)-.1,3,16,'#f2c230');mq(s,X(s,1,1)-.9,X(s,1,1),9,11,'#c8c2b6');mq(s,X(s,1,1)-.5,X(s,1,1),9,11,'#e8c12e');dash(s,X(s,3,1),0,26);
ob(s,'truck',X(s,2),8,{c:'#e7e9eb'});ob(s,'person',X(s,1,.8),10,{vest:1,dr:false,c:'#2c3e50'});ob(s,'crate',X(s,1,.9),11.6);ob(s,'sign',X(s,1,.95),3,{c:'#2e86c1'});
[2,5,13,17,21].forEach(function(y){ob(s,'crate',X(s,0,.5),y)});[18,20,22,24].forEach(function(y){ob(s,'bollard',X(s,1,.92),y)});
[[X(s,1,.4),5],[X(s,1,.5),15],[X(s,1,.3),21],[X(s,1,.6),24]].forEach(function(q){ob(s,'person',q[0],q[1])});ob(s,'car',X(s,4),16,{c:'#5d6d7e'});ob(s,'bajaj',X(s,3),21,{c:'#2f6fb3'});
call(s,'K-02',X(s,1,.7),12.5);call(s,'A-01',X(s,4),24);call(s,'P-01',X(s,1),25);return s};
SC['5.5']=function(){var s=scene([{t:'vend',w:2.5},{t:'fw',w:2.5},{t:'lane',w:3.25},{t:'lane',w:3.25},{t:'fw',w:2.5},{t:'vend',w:2.5}],{L:26,seed:55});
var x0=X(s,2,0),x1=X(s,3,1);patch(s,x0,x1,10,16,.15,'#d8c7a6');zebra(s,x0,x1,10.4,15.6);dash(s,X(s,2,1),0,9);dash(s,X(s,2,1),17,26);
mq(s,X(s,0,0),X(s,0,1),7.5,18.5,'#e8c12e',.22);mq(s,X(s,5,0),X(s,5,1),7.5,18.5,'#e8c12e',.22);
[2,4.8,21,24].forEach(function(y){ob(s,'stall',X(s,0),y);ob(s,'stall',X(s,5),y+.6)});[10,16].forEach(function(y){ob(s,'bollard',X(s,1,.95),y);ob(s,'bollard',X(s,4,.05),y)});
for(var k=0;k<12;k++)ob(s,'person',x0+.6+((k*41)%60)/10,10.6+((k*17)%48)/10,{child:k%5==2});[[X(s,1,.4),6],[X(s,1,.6),20],[X(s,4,.5),8],[X(s,4,.4),22]].forEach(function(q){ob(s,'person',q[0],q[1])});
ob(s,'bajaj',X(s,3),21,{c:'#e0a826'});ob(s,'moto',X(s,2),5);ob(s,'lamp',X(s,4,.6),13,{ax:-1});
call(s,'P-02',X(s,3,.8),15.2);call(s,'F-03',X(s,4,.05),17.2);call(s,'A-01',X(s,3),25);return s};
SC['5.4']=function(){var s=planScene(46,46,{seed:54,D:1}),c=23;
area(s,rectP(0,0,46,46),'fw');[[3,3],[34,3],[3,34],[34,34]].forEach(function(q){area(s,rectP(q[0],q[1],q[0]+9,q[1]+9),'bed',{base:.15})});
area(s,[[c-7,0],[c+7,0],[c+7,c-3.5],[46,c-3.5],[46,c+3.5],[c+7,c+3.5],[c+7,46],[c-7,46],[c-7,c+3.5],[0,c+3.5],[0,c-3.5],[c-7,c-3.5]],'lane',{sur:.15});
area(s,rectP(c-3.75,0,c+3.75,c-12.5),'track',{base:0});area(s,rectP(c-3.75,c+12.5,c+3.75,46),'track',{base:0});area(s,rectP(c-3.75,c-12.5,c+3.75,c+12.5),'ptrack',{h:.01,walls:false});
[c-1.9,c+1.9].forEach(function(t){rail1(s,t,0,46);s.wires.push({x:t,z:6.6})});mq(s,c-3.85,c-3.65,0,c-3.5,'#fff');mq(s,c+3.65,c+3.85,0,c-3.5,'#fff');mq(s,c-3.85,c-3.65,c+3.5,46,'#fff');mq(s,c+3.65,c+3.85,c+3.5,46,'#fff');
[c-11,c+11].forEach(function(yc){for(var x=c-6.8;x+.5<=c+6.9;x+=1)mq(s,x,x+.5,yc-1.5,yc+1.5,'#fff')});[c-10.5,c+10.5].forEach(function(xc){for(var y=c-3.3;y+.5<=c+3.4;y+=1)mq(s,xc-1.5,xc+1.5,y,y+.5,'#fff')});
mq(s,c-7,c-3.75,c-13.2,c-12.9,'#fff');mq(s,c+3.75,c+7,c+12.9,c+13.2,'#fff');mq(s,c-12.6,c-12.3,c,c+3.5,'#fff');mq(s,c+12.3,c+12.6,c-3.5,c,'#fff');for(var x=0;x<c-13;x+=6)mq(s,x,x+3,c-.07,c+.07,'#fff');for(x=c+13;x<46;x+=6)mq(s,x,Math.min(x+3,46),c-.07,c+.07,'#fff');
[[c-11,c-7.6],[c+11,c-7.6],[c-11,c+7.6],[c+11,c+7.6],[c-7.6,c-10.5],[c-7.6,c+10.5],[c+7.6,c-10.5],[c+7.6,c+10.5]].forEach(function(q){mq(s,q[0]-.5,q[0]+.5,q[1]-.5,q[1]+.5,'#e8c12e',.9)});
[[c-8,c-5,0],[c+8,c+5,0],[c+8,c-5,1],[c-8,c+5,1],[c-4.1,c-14,1],[c+4.1,c+14,1]].forEach(function(q){ob(s,'signal',q[0],q[1],{g:q[2]})});
[[7.5,7.5],[38.5,7.5],[7.5,38.5],[38.5,38.5]].forEach(function(q){ob(s,'tree',q[0],q[1],{h:7.5,r:3});ob(s,'shrub',q[0]+2.5,q[1]-2.5,{c:'#c2297a'})});[c-16,c+16].forEach(function(y){ob(s,'pole',c,y,{z:.05})});
ob(s,'tram',c-1.9,c+5,{z:.05,len:15});ob(s,'car',c+5.4,8,{c:'#d8dde3'});ob(s,'bajaj',c-5.4,c-16,{c:'#e0a826'});ob(s,'car',c-5.4,c+18,{c:'#2c3e50'});ob(s,'car',c-17,c+1.75,{ax:1,c:'#a93226'});ob(s,'car',c+17,c-1.75,{ax:1,c:'#f5f5f5'});
[[c-5,c-11],[c+.5,c-11.2],[c+4,c-10.8],[c-10.5,c-1],[c+10.5,c+2],[c-14,c-14],[c+14,c+15],[c+15,c-13],[c-15,c+14]].forEach(function(q,k){ob(s,'person',q[0],q[1],{child:k==1})});
call(s,'G-01',c,42);call(s,'P-06',c+1,c-8);call(s,'A-01',c+5.4,2);call(s,'P-04',c+11,c+7.6);return s};

/* ---------- batches 2 and 3 ---------- */
function motoP(o){var x=o.x,y=o.y,z=o.z,h=sh(x-.2,y-.8,z,.4,1.6);h+=wheel(x+.17,y-.6,z,.3)+wheel(x+.17,y+.6,z,.3);h+=box(x-.17,y-.75,z+.32,.35,1.5,.35,o.c||'#2b2f33');h+=box(x-.15,y-.1,z+.67,.3,.6,.1,'#111');return h}
function planter(o,R){sh(o.x-.4,o.y-.4,o.z,.8,.8);return box(o.x-.4,o.y-.4,o.z,.8,.8,.6,'#8a6a4a','#5d4a32')+shrub({x:o.x,y:o.y,z:o.z+.6,r:.5,c:o.c},R)}
function archX(x,ya,yb,z0,z1,c){var r=(yb-ya)/2,ym=(ya+yb)/2,zs=z1-r,pts=[[x,ya,z0],[x,yb,z0],[x,yb,zs]];for(var i=1;i<12;i++){var t=i/12*Math.PI;pts.push([x,ym+r*Math.cos(t),zs+r*Math.sin(t)])}pts.push([x,ya,zs]);return poly(pts,c||'#55665f')}
function archY(y,xa,xb,z0,z1,c){var r=(xb-xa)/2,xm=(xa+xb)/2,zs=z1-r,pts=[[xa,y,z0],[xb,y,z0],[xb,y,zs]];for(var i=1;i<12;i++){var t=i/12*Math.PI;pts.push([xm+r*Math.cos(t),y,zs+r*Math.sin(t)])}pts.push([xa,y,zs]);return poly(pts,c||'#4a5952')}
function mosque(o){var x0=o.x0,x1=o.x1,y0=o.y0,y1=o.y1,H=o.h||7,c='#f3efe6',g='#3d8b6a',h='',x,y;sh(x0,y0,0,x1-x0,y1-y0);
h+=box(x0,y0,0,x1-x0,y1-y0,H,c,shade(c,.95));for(y=y0+1;y+1.5<y1;y+=2.5)h+=archX(x1+.005,y,y+1.4,0,H*.6);for(x=x0+1;x+1.5<x1;x+=2.5)h+=archY(y1+.005,x,x+1.4,0,H*.6);
h+=faceX(x1+.006,y0,y1,H-.55,H-.3,g)+faceY(y1+.006,x0,x1,H-.55,H-.3,shade(g,.8));
var cx=(x0+x1)/2,cy=(y0+y1)/2,p=P(cx,cy,H),r=Math.min(x1-x0,y1-y0)*.3*S;h+='<rect x="'+f(p[0]-r*.92)+'" y="'+f(p[1]-r*.55)+'" width="'+f(r*1.84)+'" height="'+f(r*.55)+'" fill="'+shade(c,.9)+'"/><ellipse cx="'+f(p[0])+'" cy="'+f(p[1])+'" rx="'+f(r*.92)+'" ry="'+f(r*.32)+'" fill="'+shade(c,.85)+'"/>';
var by=p[1]-r*.55;h+='<path d="M'+f(p[0]-r*.92)+' '+f(by)+'A'+f(r*.92)+' '+f(r*1.02)+' 0 0 1 '+f(p[0]+r*.92)+' '+f(by)+'Z" fill="'+g+'"/><path d="M'+f(p[0]-r*.92)+' '+f(by)+'A'+f(r*.92)+' '+f(r*1.02)+' 0 0 1 '+f(p[0])+' '+f(by-r*1.02)+'L'+f(p[0])+' '+f(by)+'Z" fill="#000" opacity=".15"/>'+'<line x1="'+f(p[0])+'" y1="'+f(by-r*1.02)+'" x2="'+f(p[0])+'" y2="'+f(by-r*1.35)+'" stroke="#c9a43a" stroke-width="1.6"/>';
var mx=x1+.5,my=y0+.3,mh=H*2.2;h+=box(mx,my,0,1.6,1.6,mh,c,shade(c,.95));h+=box(mx-.25,my-.25,mh*.78,2.1,2.1,.25,shade(c,.9));h+=faceX(mx+1.6+.003,my+.5,my+1.1,mh*.6,mh*.7,'#55665f');
h+=poly([[mx+1.6,my,mh],[mx+1.6,my+1.6,mh],[mx+.8,my+.8,mh+2.2]],g)+poly([[mx,my+1.6,mh],[mx+1.6,my+1.6,mh],[mx+.8,my+.8,mh+2.2]],shade(g,.75));return h}
function hall(o){var h='',H=o.h||5,c=o.c||'#c9d2d6',y;shadow(quad(o.x0-H*.3,o.x1-H*.3,o.y0+H*.3,o.y1+H*.3,0,SHC));
for(y=o.y0;y<=o.y1+1e-6;y+=4)[o.x0,o.x1].forEach(function(x){h+=box(x-.12,y-.12,0,.24,.24,H,'#7a8086')});
var e=.6,xm=(o.x0+o.x1)/2;h+=poly([[o.x0-e,o.y0-e,H],[xm,o.y0-e,H+1.2],[xm,o.y1+e,H+1.2],[o.x0-e,o.y1+e,H]],c,' opacity=".62"')+poly([[xm,o.y0-e,H+1.2],[o.x1+e,o.y0-e,H],[o.x1+e,o.y1+e,H],[xm,o.y1+e,H+1.2]],shade(c,1.06),' opacity=".62"');
h+=line([xm,o.y0-e,H+1.2],[xm,o.y1+e,H+1.2],'#7a8086',1.4)+faceY(o.y1+e,o.x0-e,o.x1+e,H-.25,H,'#7a8086')+poly([[o.x0-e,o.y1+e,H],[xm,o.y1+e,H+1.2],[o.x1+e,o.y1+e,H]],shade(c,.8),' opacity=".7"');return h}
DRAW.motoP=motoP;DRAW.planter=planter;DRAW.mosque=mosque;DRAW.hall=hall;EX.motoP=[.2,.85];EX.planter=[.4,.4];
function wireS(w,L){if(w.y==null)return line([w.x,0,w.z],[w.x,L,w.z],'#333',.8);var h='',n=Math.round((w.x1-w.x0)/.8);for(var i=0;i<=n;i++){var x=w.x0+(w.x1-w.x0)*i/n,sag=Math.sin(i/n*Math.PI)*.5,p=P(x,w.y,w.z-sag);h+='<circle cx="'+f(p[0])+'" cy="'+f(p[1])+'" r="1.7" fill="#ffd77a" stroke="#c99a2e" stroke-width=".4"/>';if(i)h=line([w.x0+(w.x1-w.x0)*(i-1)/n,w.y,w.z-Math.sin((i-1)/n*Math.PI)*.5],[x,w.y,w.z-sag],'#444',.6)+h}return h}

SC['3.2']=function(){var s=scene([{t:'fw',w:2.5},{t:'tree',w:1.2},{t:'lane',w:3},{t:'lane',w:3},{t:'tree',w:1.2},{t:'fw',w:2.5}],{L:30,seed:32});dash(s,X(s,2,1),0,30);
[2,10,18,26].forEach(function(y){ob(s,'tree',X(s,1),y,{grille:1,h:7,r:2.8});ob(s,'tree',X(s,4),y+4,{grille:1,h:7,r:2.8})});ob(s,'car',X(s,2),14,{c:'#d8dde3'});ob(s,'bajaj',X(s,3),23,{c:'#2f6fb3'});
[[X(s,0,.5),6],[X(s,0,.4),21],[X(s,5,.5),9],[X(s,5,.6),25]].forEach(function(q){ob(s,'person',q[0],q[1])});ob(s,'lamp',X(s,1),14,{ax:1});ob(s,'lamp',X(s,4),26,{ax:-1});
call(s,'T-01',X(s,4),6);call(s,'P-01',X(s,0),28);call(s,'A-01',X(s,3),28.5);return s};
SC['3.3']=function(){var s=scene([{t:'fw',w:3},{t:'tree',w:1.5},{t:'lane',w:3.25},{t:'lane',w:3.25},{t:'green',w:4,n:'Planted median',h:.2},{t:'lane',w:3.25},{t:'lane',w:3.25},{t:'tree',w:1.5},{t:'fw',w:3}],{L:32,seed:33});
dash(s,X(s,2,1),0,32);dash(s,X(s,5,1),0,32);[3,11,19,27].forEach(function(y){ob(s,'tree',X(s,4),y,{h:8.5,r:3.4})});[7,15,23,31].forEach(function(y){ob(s,'shrub',X(s,4,.3),y,{c:'#c2297a'});ob(s,'shrub',X(s,4,.7),y-1)});
[6,22].forEach(function(y){ob(s,'tree',X(s,1),y,{grille:1});ob(s,'tree',X(s,7),y+6,{grille:1})});ob(s,'car',X(s,2),8,{c:'#d8dde3'});ob(s,'car',X(s,3),20,{c:'#a93226'});ob(s,'bus',X(s,6),14,{});ob(s,'car',X(s,5),27,{c:'#2c3e50'});
[[X(s,0,.5),12],[X(s,8,.5),5],[X(s,8,.4),24]].forEach(function(q){ob(s,'person',q[0],q[1])});call(s,'G-02',X(s,4),30);call(s,'T-01',X(s,1),1.5);call(s,'A-01',X(s,6),29);return s};
SC['3.4']=function(){var s=scene([{t:'fw',w:2.5},{t:'green',w:2.5,n:'Drought-tolerant planting bed'},{t:'buf',w:.3,n:'Kerb'},{t:'lane',w:3.25}],{L:14,D:1.6,bld:false,seed:34});
var fl=['#c2297a',null,'#e67e22',null,'#f1c40f',null];for(var i=0;i<6;i++)for(var j=0;j<3;j++)ob(s,'shrub',X(s,1,.2+j*.3),1+i*2.2+(j%2)*1.1,{c:fl[(i+j)%6],r:.45+((i*j)%3)*.08});ob(s,'tree',X(s,1),7,{h:6,r:2.2});ob(s,'person',X(s,0,.5),4);ob(s,'person',X(s,0,.4),11);
s.under.push({t:'rect',x0:X(s,1,0),x1:X(s,1,1),z0:-.75,z1:-.05,c:'#8a6a4a',l:'Improved soil'});s.under.push({t:'rect',x0:X(s,1,0),x1:X(s,1,1),z0:-.05,z1:.1,c:'#9c7b55',l2:' '});s.under.push({t:'pipe',x:X(s,1,.5),z:-.2,r:.05,c:'#222',l:'Drip line'});
call(s,'G-02',X(s,1),13);call(s,'P-01',X(s,0),13);return s};
SC['3.5']=function(){var s=scene([{t:'fw',w:4.5,n:'Footway under shade canopy'},{t:'lane',w:3.25},{t:'lane',w:3.25}],{L:24,seed:35});dash(s,X(s,1,1),0,24);
[[0,7.6,'#f4efe6'],[8,15.6,'#c8774f'],[16,23.6,'#f4efe6']].forEach(function(q){ob(s,'shade',3.6,q[1],{x0:.8,x1:3.6,y0:q[0],y1:q[1],h:3.4,c:q[2],op:.9})});
[4,12,20].forEach(function(y){ob(s,'bench',1.2,y)});[[2.5,2.5],[3,9.5],[2.2,14],[3.2,18],[2.6,22]].forEach(function(q){ob(s,'person',q[0],q[1])});ob(s,'car',X(s,1),10,{c:'#d8dde3'});ob(s,'bajaj',X(s,2),19,{c:'#e0a826'});
call(s,'F-07',2.2,23);call(s,'P-01',4,1);return s};
SC['3.6']=function(){var s=scene([{t:'fw',w:2.2},{t:'vend',w:3.2},{t:'lane',w:3.5}],{L:20,seed:36});var cs=['#e0a826','#2a9179','#c0392b','#3a7fb5'];
for(var k=0;k<4;k++){var y0=k*5+.2;ob(s,'shade',X(s,1,.97),y0+4.6,{x0:X(s,1,.05),x1:X(s,1,.97),y0:y0,y1:y0+4.6,h:3.3,c:cs[k],op:.82});[1.2,3.3].forEach(function(dy){ob(s,'crate',X(s,1,.3),y0+dy);ob(s,'crate',X(s,1,.62),y0+dy+.4)});ob(s,'person',X(s,1,.82),y0+2.3)}
[[X(s,0,.5),3],[X(s,0,.4),9],[X(s,0,.6),14],[X(s,0,.5),18]].forEach(function(q){ob(s,'person',q[0],q[1])});ob(s,'bajaj',X(s,2),12,{c:'#2f6fb3'});call(s,'F-07',X(s,1),19.5);call(s,'P-02',X(s,1,.4),.6);return s};
SC['3.7']=function(){var s=scene([{t:'prom',w:4},{t:'green',w:3,n:'Salt-tolerant planting'},{t:'cyc',w:2.5},{t:'prom',w:2,n:'Seawall walk'},{t:'sea',w:5}],{L:18,D:1.4,bld:false,seed:37});
[3,9,15].forEach(function(y){ob(s,'palm',X(s,1),y,{h:7.5})});[1,5.5,7,11,12.5,17].forEach(function(y,k){ob(s,'shrub',X(s,1,k%2?.25:.75),y,{c:k%3==0?'#c2297a':null,r:.5})});
ob(s,'fence',0,0,{x:X(s,3,1)-.2,y0:0,y1:18});[[X(s,0,.5),4],[X(s,0,.4),12],[X(s,3,.5),8]].forEach(function(q){ob(s,'person',q[0],q[1])});ob(s,'cyc',X(s,2),10);ob(s,'bench',X(s,0,.2),8);
mq(s,X(s,4,0),X(s,4,1),0,18,'#a9d6ee',.5);call(s,'G-02',X(s,1),17);call(s,'P-05',X(s,0),16);call(s,'F-04',X(s,3),2);return s};
SC['7.2']=function(){var s=scene([{t:'fw',w:2.5},{t:'tree',w:1},{t:'lane',w:3.25}],{L:10,D:2,bld:false,seed:72});
[[.3,'#3b82c4'],[.55,'#c0392b'],[.8,'#d4892a']].forEach(function(q){[2,7].forEach(function(y){mq(s,X(s,0,q[0])-.12,X(s,0,q[0])+.12,y,y+.24,q[1])})});ob(s,'person',X(s,0,.5),5);ob(s,'tree',X(s,1),3,{grille:1});
s.under.push({t:'rect',x0:X(s,0,.1),x1:X(s,0,.95),z0:-.42,z1:-.38,c:'#e8c12e'});s.under.push({t:'pipe',x:X(s,0,.25),z:-1.05,r:.15,c:'#3b82c4',l:'Water'});s.under.push({t:'rect',x0:X(s,0,.45),x1:X(s,0,.65),z0:-.95,z1:-.7,c:'#c0392b'});s.under.push({t:'pipe',x:X(s,0,.55),z:-.6,r:0,c:'none',l:'Power'});
s.under.push({t:'pipe',x:X(s,0,.82),z:-.62,r:.06,c:'#d4892a',l:'Fiber'});s.under.push({t:'pipe',x:X(s,2,.4),z:-1.6,r:.3,c:'#7d8a96',l:'Drainage'});
call(s,'P-01',X(s,0),9.5);call(s,'K-01',X(s,1,1),8);return s};
SC['7.3']=function(){var s=scene([{t:'fw',w:1},{t:'fw',w:2.2,n:'Footway with liftable panels',m:'U-02'},{t:'tree',w:1},{t:'lane',w:3.25}],{L:10,D:1.6,bld:false,seed:73});
for(var y=.4;y<10;y+=1.25){if(y>3.5&&y<4.8){mq(s,X(s,1,.1),X(s,1,.9),y,y+1.2,'#2b2b2b');continue}mq(s,X(s,1,.1),X(s,1,.9),y,y+1.2,'#c9c4b9');mq(s,X(s,1,.1),X(s,1,.9),y+1.17,y+1.22,'#8f8a80')}
ob(s,'person',X(s,1,.95),4.3,{vest:1,dr:false,c:'#1f618d'});ob(s,'crate',X(s,0,.5),4.3,{c:'#c9c4b9'});ob(s,'person',X(s,1,.5),8.5);ob(s,'tree',X(s,2),2,{grille:1});
s.under.push({t:'rect',x0:X(s,1,.1),x1:X(s,1,.9),z0:-.7,z1:-.15,c:'#cfcbc3',s:'#555',l:'Shallow trough'});[.25,.38,.5,.62,.75].forEach(function(q,k){s.under.push({t:'pipe',x:X(s,1,q),z:-.5,r:.06,c:['#c0392b','#d4892a','#d4892a','#3b82c4','#555'][k]})});
call(s,'U-02',X(s,1),9.3);call(s,'P-01',X(s,0),1);return s};
SC['7.5']=function(){var s=scene([{t:'fw',w:2.5},{t:'lane',w:3.25},{t:'buf',w:.3,n:'Kerb with openings'},{t:'swale',w:3,n:'Bioswale median'},{t:'buf',w:.3,n:'Kerb with openings'},{t:'lane',w:3.25},{t:'fw',w:2.5}],{L:24,D:1.8,seed:75});
[2,8,14,20].forEach(function(y){mq(s,X(s,2,0),X(s,2,1),y,y+.6,'#55595e');mq(s,X(s,4,0),X(s,4,1),y+3,y+3.6,'#55595e')});[6,12,18].forEach(function(y){mq(s,X(s,3,0),X(s,3,1),y,y+.4,'#9a8f80')});
ob(s,'tree',X(s,3),3,{h:6.5,r:2.4});ob(s,'tree',X(s,3),15,{h:6.5,r:2.4});[8.5,10,20,22].forEach(function(y,k){ob(s,'shrub',X(s,3,k%2?.3:.7),y,{c:k==1?'#c2297a':null})});
ob(s,'car',X(s,1),11,{c:'#d8dde3'});ob(s,'car',X(s,5),19,{c:'#2c3e50'});ob(s,'person',X(s,0,.5),7);ob(s,'person',X(s,6,.5),16);
s.under.push({t:'rect',x0:X(s,3,.05),x1:X(s,3,.95),z0:-1,z1:-.35,c:'#b8ab92',l:'Gravel storage'});s.under.push({t:'pipe',x:X(s,3),z:-1.2,r:.15,c:'#7d8a96',l:'Overflow'});
call(s,'G-02',X(s,3),23);call(s,'K-01',X(s,2),21);call(s,'A-01',X(s,5),23);return s};
SC['7.6']=function(){var s=scene([{t:'fw',w:2.5},{t:'chan',w:2.5},{t:'buf',w:.6,n:'Railing strip'},{t:'lane',w:3.25},{t:'lane',w:3.25},{t:'fw',w:2.5}],{L:28,D:1.9,seed:76});
mq(s,X(s,1,.06),X(s,1,.94),0,28,'#5ea3c9',.75);patch(s,X(s,1,0),X(s,1,1),12,14.5,1.35,'#b8b3a9',-1.2);for(var x=X(s,1,.1);x<X(s,1,.9);x+=.3)mq(s,x,x+.06,12.1,14.4,'#6b6b6b');
ob(s,'fence',0,0,{x:X(s,2,.5),y0:0,y1:11.8});ob(s,'fence',0,0,{x:X(s,2,.5),y0:14.7,y1:28});ob(s,'fence',0,0,{x:X(s,0,1)-.1,y0:0,y1:11.8});ob(s,'fence',0,0,{x:X(s,0,1)-.1,y0:14.7,y1:28});dash(s,X(s,3,1),0,28);
ob(s,'person',X(s,1,.4),13);ob(s,'person',X(s,1,.7),13.6,{child:1});ob(s,'person',X(s,0,.5),6);ob(s,'person',X(s,5,.5),20);ob(s,'car',X(s,3),20,{c:'#d8dde3'});ob(s,'bajaj',X(s,4),7,{c:'#e0a826'});ob(s,'tree',X(s,5),4,{});ob(s,'tree',X(s,5),24,{});
call(s,'D-03',X(s,1),24);call(s,'F-04',X(s,2),5);call(s,'A-01',X(s,4),26);return s};
SC['7.7']=function(){var s=scene([{t:'fw',w:2.5},{t:'tree',w:2},{t:'lane',w:3.25}],{L:16,D:1.8,bld:false,seed:77});
[3,9,15].forEach(function(y){mq(s,X(s,2,0),X(s,2,0)+.4,y,y+.8,'#2a2a2a')});[4,11].forEach(function(y){ob(s,'tree',X(s,1),y,{grille:1,h:7,r:2.9})});ob(s,'person',X(s,0,.5),8);
s.under.push({t:'rect',x0:X(s,0,.6),x1:X(s,1,1),z0:-1.3,z1:-.3,c:'#7a5a39',l:'Root trench'});s.under.push({t:'roots',x0:X(s,0,.6),x1:X(s,1,1),z0:-1.3,z1:-.3});s.under.push({t:'pipe',x:X(s,1,.4),z:-.45,r:.07,c:'#3b82c4',l:'Distribution pipe'});
s.under.push({t:'rect',x0:X(s,2,0),x1:X(s,2,.2),z0:-.9,z1:-.1,c:'#bcb8b0',s:'#444',l:'Inlet'});s.under.push({t:'pipe',x:X(s,2,.55),z:-1.5,r:.25,c:'#7d8a96',l:'Overflow to drain'});
call(s,'T-01',X(s,1),15);call(s,'D-01',X(s,2,.05),9.4);return s};
SC['6.1']=function(){var s=scene([{t:'fw',w:3},{t:'load',w:2.5},{t:'lane',w:3.25},{t:'lane',w:3.25},{t:'fw',w:2}],{L:26,seed:61});
bay(s,X(s,1,0)+.1,X(s,1,1)-.1,1,12,'#f2c230');bay(s,X(s,1,0)+.1,X(s,1,1)-.1,15,25,'#f2c230');for(var y=1.5;y<11.5;y+=1.2)mq(s,X(s,1,.2),X(s,1,.8),y,y+.12,'#f2c230',.5);
mq(s,X(s,0,1)-1,X(s,0,1),12.5,14.5,'#c8c2b6');mq(s,X(s,0,1)-.5,X(s,0,1),12.5,14.5,'#e8c12e');dash(s,X(s,2,1),0,26);
ob(s,'truck',X(s,1),19,{c:'#e7e9eb'});ob(s,'sign',X(s,0,.95),1.5,{c:'#2e86c1'});ob(s,'sign',X(s,0,.95),15.5,{c:'#2e86c1'});ob(s,'person',X(s,0,.85),17,{vest:1,dr:false});ob(s,'crate',X(s,0,.7),18.5);
[[X(s,0,.4),7],[X(s,0,.3),23],[X(s,4,.5),10]].forEach(function(q){ob(s,'person',q[0],q[1])});ob(s,'car',X(s,2),8,{c:'#2c3e50'});
call(s,'A-01',X(s,1),6);call(s,'K-02',X(s,0,.8),11.5);call(s,'P-01',X(s,0),25);return s};
SC['6.2']=function(){var s=scene([{t:'fw',w:2.4,n:'Clear walking zone'},{t:'vend',w:3,n:'Licensed vending pitches'},{t:'lane',w:3.25}],{L:20,seed:62});
for(var y=0;y<=20;y+=2.5)mq(s,X(s,1,0),X(s,1,1),y,y+.08,'#8c7a5a');for(y=.5;y<20;y+=.8)mq(s,X(s,1,0)+.05,X(s,1,0)+.2,y,y+.15,'#e8c12e');
[1.25,3.75,6.25,11.25,13.75,16.25].forEach(function(y){ob(s,'stall',X(s,1,.45),y)});[5,15].forEach(function(y){ob(s,'tap',X(s,1,.93),y)});ob(s,'bin',X(s,1,.9),9.5);ob(s,'crate',X(s,1,.4),8.8);ob(s,'crate',X(s,1,.6),9.6);
[[X(s,0,.4),2],[X(s,0,.6),6],[X(s,0,.5),10],[X(s,0,.3),14],[X(s,0,.6),18]].forEach(function(q){ob(s,'person',q[0],q[1])});call(s,'P-02',X(s,1),19.5);call(s,'P-01',X(s,0),.6);return s};
SC['6.3']=function(){var s=scene([{t:'fw',w:2.5},{t:'tree',w:2.2},{t:'lane',w:3},{t:'lane',w:3},{t:'tree',w:2.2,n:'Tree zone with loading bay'},{t:'fw',w:2.5}],{L:30,seed:63});
dash(s,X(s,2,1),5,30);patch(s,X(s,2,0),X(s,4,0),.5,3.5,.15,'#5a6068');zebra(s,X(s,2,0),X(s,4,0),.8,3.2);
[8,14,20,26].forEach(function(y){ob(s,'tree',X(s,1),y,{grille:1})});[7,26].forEach(function(y){ob(s,'tree',X(s,4),y,{grille:1})});
patch(s,X(s,4,0),X(s,4,1),11,23,-.15,'#4c5259');bay(s,X(s,4,0)+.1,X(s,4,1)-.1,11.2,22.8,'#e8c12e');ob(s,'car',X(s,4),17,{c:'#f5f5f5'});
ob(s,'bajaj',X(s,3),20,{c:'#e0a826'});ob(s,'car',X(s,2),12,{c:'#2c3e50'});ob(s,'bench',X(s,1,.6),11);ob(s,'bench',X(s,1,.6),23);
[[X(s,0,.5),10],[X(s,5,.5),18],[X(s,1,.5),17],[X(s,2,.5),2]].forEach(function(q){ob(s,'person',q[0],q[1])});call(s,'A-01',X(s,2),4.8);call(s,'K-01',X(s,4,1),29);call(s,'T-01',X(s,1),18.5);return s};
SC['6.5']=function(){var s=scene([{t:'fw',w:3},{t:'park',w:3,n:'Motorcycle and bajaj stand'},{t:'lane',w:3.25},{t:'lane',w:3.25}],{L:22,seed:65});dash(s,X(s,2,1),0,22);
for(var y=1;y<12;y+=.9)ob(s,'motoP',X(s,1,.35),y,{c:['#2b2f33','#7a1f1f','#1f3a5f'][Math.round(y*3)%3]});bay(s,X(s,1,0)+.1,X(s,1,1)-.1,.3,12.6,'#fff');bay(s,X(s,1,0)+.1,X(s,1,1)-.1,13.4,21.7,'#f2c230');
[15,17.8,20.6].forEach(function(y,k){ob(s,'bajaj',X(s,1),y,{c:['#e0a826','#2f6fb3','#1e8449'][k]})});ob(s,'sign',X(s,0,.95),13.6,{c:'#2e86c1'});ob(s,'person',X(s,0,.7),15);ob(s,'person',X(s,0,.75),16);ob(s,'person',X(s,0,.4),5);ob(s,'car',X(s,3),9,{c:'#d8dde3'});
call(s,'A-01',X(s,2),20);call(s,'P-01',X(s,0),21);return s};
SC['6.6']=function(){var s=scene([{t:'fw',w:2.5},{t:'tree',w:2.2,n:'Reclaimed kerbside'},{t:'lane',w:3},{t:'lane',w:3},{t:'tree',w:2.2},{t:'fw',w:2.5}],{L:26,seed:66});dash(s,X(s,2,1),0,26);
patch(s,X(s,1,0),X(s,1,1),9,19,.15,'#9c7a54');for(var y=9.3;y<19;y+=.4)mq(s,X(s,1,0),X(s,1,1),y,y+.03,'#7d5f3f');ob(s,'fence',0,0,{x:X(s,1,1)-.1,y0:9.6,y1:18.4});
[[X(s,1,.5),9.5],[X(s,1,.5),18.5],[X(s,1,.85),14]].forEach(function(q){ob(s,'planter',q[0],q[1],{c:'#c2297a'})});[11.5,15.8].forEach(function(y){ob(s,'cafe',X(s,1,.4),y)});ob(s,'bench',X(s,1,.25),13.6);
[[X(s,1,.6),12],[X(s,1,.3),16.5],[X(s,0,.5),5],[X(s,0,.6),22],[X(s,5,.5),12]].forEach(function(q){ob(s,'person',q[0],q[1])});[4,23].forEach(function(y){ob(s,'tree',X(s,1),y,{grille:1})});[6,14,22].forEach(function(y){ob(s,'tree',X(s,4),y,{grille:1})});ob(s,'car',X(s,3),20,{c:'#2c3e50'});
call(s,'F-06',X(s,1,.5),17.6);call(s,'F-04',X(s,1,1),10);call(s,'A-01',X(s,3),24);return s};
SC['6.7']=function(){var s=scene([{t:'fw',w:2.5},{t:'lane',w:3.5,n:'Traffic lane (market stalls in the evening)'},{t:'lane',w:3.5,n:'Traffic lane (market stalls in the evening)'},{t:'fw',w:2.5}],{L:30,seed:67});
for(var y=2;y<29;y+=3.4){ob(s,'stall',X(s,1,.4),y);ob(s,'stall',X(s,2,.6),y+1.7);[[X(s,1,.1),y-1.4],[X(s,2,.9),y+.3]].forEach(function(q){mq(s,q[0]-.05,q[0]+.05,q[1],q[1]+.5,'#fff');mq(s,q[0]-.05,q[0]+.5,q[1]-.05,q[1]+.05,'#fff')})}
for(y=3;y<30;y+=5)s.wires.push({y:y,x0:X(s,0,.9),x1:X(s,3,.1),z:4.6});[X(s,1,.25),X(s,1,.75),X(s,2,.25),X(s,2,.75)].forEach(function(x){ob(s,'bollard',x,.4)});
for(var k=0;k<14;k++)ob(s,'person',X(s,1,.85)+((k*29)%12)/10,1+k*2,{child:k%6==4});[[X(s,0,.5),8],[X(s,3,.5),15],[X(s,0,.4),22]].forEach(function(q){ob(s,'person',q[0],q[1])});
call(s,'F-03',X(s,1,.5),1.6);call(s,'A-01',X(s,2),29.4);return s};
SC['9.3']=function(){var s=planScene(36,36,{seed:93,bx:1,by:1}),i,j;area(s,rectP(0,0,36,36),'ped');area(s,rectP(31,0,36,36),'lane',{sur:.15});
for(i=0;i<5;i++)for(j=0;j<3;j++){var x=8+i*3.8,y=8.5+j*4.5;ob(s,'crate',x,y);ob(s,'crate',x+.9,y+.3);ob(s,'person',x+.5,y+1.8,{child:(i+j)%5==3})}
ob(s,'hall',26,22,{x0:6,x1:26,y0:6,y1:22,h:5});[[8,27],[12,27],[16,27],[20,27],[24,27],[10,31],[14,31],[18,31],[22,31]].forEach(function(q){ob(s,'stall',q[0],q[1])});
bay(s,27.5,30.6,4,16,'#f2c230');ob(s,'truck',29,10,{c:'#e7e9eb'});ob(s,'kiosk',3,30);[[2.5,4],[2.5,14],[2.5,24]].forEach(function(q){ob(s,'tree',q[0],q[1],{h:7,r:2.6})});[4,33.5].forEach(function(y){ob(s,'tap',28,y)});
[[27,24],[29,30],[5,20],[4,8],[14,24.5],[22,24.5],[30,20]].forEach(function(q){ob(s,'person',q[0],q[1])});for(i=1;i<36;i+=3)ob(s,'bollard',31.4,i);ob(s,'bajaj',33.5,24,{c:'#e0a826'});
call(s,'P-02',20,34);call(s,'A-01',33.5,33);call(s,'F-07',16,22.6);return s};
SC['9.4']=function(){var s=scene([{t:'fw',w:2.5},{t:'lane',w:3.25},{t:'fw',w:2},{t:'lawn',w:4,n:'Planted edge'},{t:'gravel',w:2.5,n:'Park path'},{t:'lawn',w:4,n:'Planted edge'},{t:'cyc',w:2.5},{t:'fw',w:2.5}],{L:32,seed:94});
[[3,.4,4],[3,.6,15],[3,.3,26],[5,.5,9],[5,.4,20],[5,.6,30]].forEach(function(q){ob(s,'tree',X(s,q[0],q[1]),q[2],{h:7.5,r:3})});[2,7,12,17,22,27].forEach(function(y,k){ob(s,'shrub',X(s,k%2?3:5,k%2?.75:.25),y,{c:k%3==0?'#c2297a':null})});
[6,18,29].forEach(function(y){ob(s,'bench',X(s,4,.15),y)});[[X(s,4,.5),3],[X(s,4,.4),11],[X(s,4,.6),16],[X(s,4,.5),24],[X(s,7,.5),8],[X(s,0,.5),20]].forEach(function(q,k){ob(s,'person',q[0],q[1],{child:k==2})});
ob(s,'cyc',X(s,6),13);ob(s,'cyc',X(s,6),25);ob(s,'car',X(s,1),10,{c:'#d8dde3'});ob(s,'lamp',X(s,4,.9),14,{ax:-1});call(s,'S-01',X(s,4),31);call(s,'G-02',X(s,3),31);call(s,'P-03',X(s,6),2);return s};
SC['9.5']=function(){var s=planScene(30,32,{seed:95}),i;area(s,rectP(0,0,30,32),'ped');area(s,rectP(26,0,30,32),'lane',{sur:.15});area(s,rectP(3,14,19,28),'prom',{n:'Overflow prayer area'});
ob(s,'mosque',2,2,{x0:2,x1:18,y0:2,y1:11,h:7});[[22,4],[22,12],[22,20],[22,28]].forEach(function(q){ob(s,'tree',q[0],q[1],{h:7.5,r:3})});
for(i=0;i<5;i++)ob(s,'tap',20.5,14.5+i*1.2);bay(s,26.2,29.8,13,24,'#fff');for(i=1;i<32;i+=3)if(i<12||i>25)ob(s,'bollard',25.6,i);for(i=0;i<6;i++)ob(s,'motoP',24,26+i*.9);ob(s,'car',28,18,{c:'#f5f5f5'});
[[8,13],[10,13.4],[14,12.8],[21,15],[21.4,17],[24,9],[5,30],[16,30]].forEach(function(q,k){ob(s,'person',q[0],q[1],{child:k==6})});ob(s,'bench',23.8,6);ob(s,'bench',23.8,22);
call(s,'P-05',11,27);call(s,'P-02',24,31);call(s,'A-01',28,30);return s};

/* ---------- batch 4: furniture, lighting, stops, motifs ---------- */
function benchB(o){sh(o.x-.25,o.y-.9,o.z,.5,1.8);return box(o.x-.2,o.y-.85,o.z,.4,.12,.4,'#555')+box(o.x-.2,o.y+.73,o.z,.4,.12,.4,'#555')+box(o.x-.25,o.y-.9,o.z+.4,.5,1.8,.07,'#8a6a4a','#9a7a58')}
function seatwall(o,R){var h=box(o.x-1.3,o.y-1.5,o.z,1,3,.55,'#bfb8aa','#7c9a55');shadow(quad(o.x-1.9,o.x+.1,o.y-1.2,o.y+1.9,o.z,SHC));h+=box(o.x-.3,o.y-1.5,o.z,.55,3,.42,'#cfc8bb')+box(o.x-.32,o.y-1.5,o.z+.42,.6,3,.06,'#9a7a58','#a8875f');
[-1,0,1].forEach(function(d){h+=shrub({x:o.x-.8,y:o.y+d,z:o.z+.55,r:.45,c:d==0?'#c2297a':null},R)});return h}
function recyc(o){sh(o.x-.6,o.y-.3,o.z,1.2,.6);return box(o.x-.6,o.y-.28,o.z,.55,.56,.95,'#2e6fb3','#1f4f82')+box(o.x+.05,o.y-.28,o.z,.55,.56,.95,'#3d8b4f','#2b6639')+faceX(o.x+.6+.003,o.y-.1,o.y+.1,o.z+.6,o.z+.8,'#fff')}
function wheelie(o){sh(o.x-.65,o.y-.5,o.z,1.3,1);return box(o.x-.6,o.y-.45,o.z+.12,1.2,.9,1.05,'#2f5d3a','#244a2e')+box(o.x-.65,o.y-.5,o.z+1.17,1.3,1,.08,'#1f3d27')+wheelY(o.x-.35,o.y+.45,o.z,.12)+wheelY(o.x+.35,o.y+.45,o.z,.12)}
function bollardR(o){sh(o.x-.1,o.y-.1,o.z,.2,.2);return quad(o.x-.2,o.x+.2,o.y-.2,o.y+.2,o.z+.005,'#6b6f73')+box(o.x-.1,o.y-.1,o.z,.2,.2,.95,'#4a4e52','#6a6e72')+faceX(o.x+.1+.003,o.y-.1,o.y+.1,o.z+.7,o.z+.85,'#f1c40f')+faceY(o.y+.1+.003,o.x-.1,o.x+.1,o.z+.7,o.z+.85,'#d4ac0d')}
function bollardP(o,R){sh(o.x-.3,o.y-.3,o.z,.6,.6);return box(o.x-.3,o.y-.3,o.z,.6,.6,.55,'#cfc8bb','#7c9a55')+shrub({x:o.x,y:o.y,z:o.z+.55,r:.4},R)}
function lampH(o){var H=o.h||8,ax=o.ax||1,z=o.z,h='';shadow(line([o.x,o.y,z],[o.x-H*.3,o.y+H*.3,z],SHC,2.2));h+=line([o.x,o.y,z],[o.x,o.y,z+H],'#5a5f66',2.4);
if(o.ped){h+=box(o.x-.2,o.y-.2,z+H-.6,.4,.4,.55,'#3a3f45','#2a2e33');h+=faceX(o.x+.2+.003,o.y-.15,o.y+.15,z+H-.5,z+H-.15,'#fff2b8')+faceY(o.y+.2+.003,o.x-.15,o.x+.15,z+H-.5,z+H-.15,'#f4e2a0');h+=poly([[o.x-.35,o.y-.3,z+H+.05],[o.x+.35,o.y-.3,z+H+.05],[o.x+.35,o.y+.3,z+H+.3],[o.x-.35,o.y+.3,z+H+.3]],'#1f3a5f');return h}
var arm=o.arm||1.3;h+=line([o.x,o.y,z+H],[o.x+ax*arm,o.y,z+H+.1],'#5a5f66',1.8);var e=P(o.x+ax*arm,o.y,z+H);h+='<ellipse cx="'+f(e[0])+'" cy="'+f(e[1])+'" rx="5" ry="2.2" fill="#3a3f45"/><ellipse cx="'+f(e[0])+'" cy="'+f(e[1]+1.2)+'" rx="3.5" ry="1.2" fill="#fff6c8"/>';
if(o.two){h+=line([o.x,o.y,z+H],[o.x-ax*1,o.y,z+H+.1],'#5a5f66',1.8);var e2=P(o.x-ax*1,o.y,z+H);h+='<ellipse cx="'+f(e2[0])+'" cy="'+f(e2[1])+'" rx="4" ry="1.8" fill="#3a3f45"/>'}
h+=poly([[o.x-.5,o.y-.4,z+H+.5],[o.x+.5,o.y-.4,z+H+.5],[o.x+.5,o.y+.4,z+H+.9],[o.x-.5,o.y+.4,z+H+.9]],'#1f3a5f');return h}
function info(o){return line([o.x,o.y,o.z],[o.x,o.y,o.z+2.8],'#5a6068',1.8)+faceY(o.y+.003,o.x-.35,o.x+.35,o.z+1.9,o.z+2.7,'#1f6fb2')+faceY(o.y+.004,o.x-.28,o.x+.28,o.z+2.05,o.z+2.2,'#fff')}
DRAW.benchB=benchB;DRAW.seatwall=seatwall;DRAW.recyc=recyc;DRAW.wheelie=wheelie;DRAW.bollardR=bollardR;DRAW.bollardP=bollardP;DRAW.lampH=lampH;DRAW.info=info;
EX.benchB=[.3,.9];EX.seatwall=[1.3,1.5];EX.recyc=[.6,.3];EX.wheelie=[.65,.5];EX.bollardP=[.3,.3];
var IT={'F-01':[3,3,1.5,function(s){ob(s,'bench',1.5,1.5)}],'F-08':[3,3,1.5,function(s){ob(s,'benchB',1.5,1.5)}],'F-09':[4,4,1.8,function(s){ob(s,'seatwall',2.6,2)}],
'F-02':[2,2,1.5,function(s){ob(s,'bin',1,1)}],'F-10':[2.5,2,1.5,function(s){ob(s,'recyc',1.25,1)}],'F-11':[3,3,1.8,function(s){ob(s,'wheelie',1.5,1.5)}],
'F-03':[2,2,1.4,function(s){ob(s,'bollard',1,1)}],'F-12':[2,2,1.4,function(s){ob(s,'bollardR',1,1)}],'F-13':[2,2,1.6,function(s){ob(s,'bollardP',1,1)}],
'LT-01':[4,4,9.2,function(s){ob(s,'lampH',1.4,2,{h:8})}],'LT-02':[3,3,5.4,function(s){ob(s,'lampH',1.5,1.5,{h:4.5,ped:1})}],'LT-03':[5,4,7,function(s){ob(s,'lampH',1,2,{h:6,arm:3})}],
'F-14':[6,6,3.5,function(s){ob(s,'shelter',3,3);ob(s,'info',4.6,5.4);ob(s,'person',3.9,2.2)}],'F-15':[5,6,3.5,function(s){ob(s,'shelter',2.5,3);ob(s,'info',4,5.4);ob(s,'person',3.4,3.6)}]};
var icache={};function itemSvg(c){if(icache[c])return icache[c];var d=IT[c];if(!d)return'';var s=planScene(d[0],d[1],{seed:81,D:.25});s.noScale=1;s.zTop=d[2];area(s,rectP(0,0,d[0],d[1]),'fw');d[3](s);return icache[c]=renderPlan(s,c)}
function motifTile(k,c1,c2){var p='',i,j;if(k==0){for(i=0;i<4;i++)for(j=0;j<4;j++){var x=15+i*30,y=15+j*30;p+='<path d="M'+x+' '+(y-13)+'L'+(x+13)+' '+y+'L'+x+' '+(y+13)+'L'+(x-13)+' '+y+'Z" fill="'+((i+j)%2?c1:c2)+'"/><path d="M'+x+' '+(y-5)+'L'+(x+5)+' '+y+'L'+x+' '+(y+5)+'L'+(x-5)+' '+y+'Z" fill="#f7f3ea"/>'}}
else if(k==1){for(j=0;j<6;j++)p+='<path d="M0 '+(j*20+10)+'L20 '+(j*20)+'L40 '+(j*20+10)+'L60 '+(j*20)+'L80 '+(j*20+10)+'L100 '+(j*20)+'L120 '+(j*20+10)+'" stroke="'+(j%2?c1:c2)+'" stroke-width="7" fill="none"/>'}
else if(k==2){for(i=0;i<2;i++)for(j=0;j<2;j++){var cx=30+i*60,cy=30+j*60;p+='<rect x="'+(cx-17)+'" y="'+(cy-17)+'" width="34" height="34" fill="'+c1+'"/><rect x="'+(cx-17)+'" y="'+(cy-17)+'" width="34" height="34" fill="'+c2+'" transform="rotate(45 '+cx+' '+cy+')"/><circle cx="'+cx+'" cy="'+cy+'" r="8" fill="#f7f3ea"/>'}}
else{for(j=0;j<5;j++){var y0=12+j*24;p+='<path d="M0 '+y0+'Q15 '+(y0-12)+' 30 '+y0+'T60 '+y0+'T90 '+y0+'T120 '+y0+'" stroke="'+(j%2?c1:c2)+'" stroke-width="6" fill="none"/>'}}
return'<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Motif example"><rect width="120" height="120" fill="#f7f3ea"/>'+p+'</svg>'}
var MOTIFS=[['Woven diamond','Inland residential districts','#3d8b6a','#c9a43a',0],['Chevron','Market and commercial districts','#b0644e','#d9a441',1],['Eight-point star','Civic centres and mosque forecourts','#2f6f55','#3a7fb5',2],['Wave','Coastal districts','#2e86c1','#d8c7a6',3]];

SC['8.7']=function(){var s=scene([{t:'fw',w:3},{t:'lane',w:3.25},{t:'plat',w:3},{t:'ptrack',w:7},{t:'plat',w:3},{t:'lane',w:3.25},{t:'fw',w:3}],{L:30,seed:87}),tc=X(s,3);
rails(s,tc,0,30);[tc-1.9,tc+1.9].forEach(function(c){s.wires.push({x:c,z:6.6})});mq(s,X(s,2,1)-.45,X(s,2,1),3,27,'#e8c12e');mq(s,X(s,4,0),X(s,4,0)+.45,3,27,'#e8c12e');
zebra(s,X(s,1,0),X(s,1,1),.4,2.8);zebra(s,X(s,5,0),X(s,5,1),27.2,29.6);
ob(s,'shelter',X(s,2,.35),12,{});ob(s,'shelter',X(s,4,.65),18,{});ob(s,'info',X(s,2,.5),20);ob(s,'info',X(s,4,.5),8);ob(s,'tram',tc+1.9,5,{z:.02,len:22});ob(s,'pole',tc,2,{z:.02});
[[X(s,2,.5),8],[X(s,2,.6),15],[X(s,2,.4),23],[X(s,4,.4),12],[X(s,4,.5),24],[X(s,0,.5),4],[X(s,6,.5),20]].forEach(function(q,k){ob(s,'person',q[0],q[1],{child:k==4})});ob(s,'car',X(s,1),18,{c:'#d8dde3'});ob(s,'bajaj',X(s,5),9,{c:'#e0a826'});ob(s,'lampH',X(s,2,.2),26,{h:6,ax:1});
call(s,'F-14',X(s,2),10);call(s,'P-04',X(s,4,.1),27);call(s,'P-06',tc,29);return s};
SC['8.8']=function(){var s=scene([{t:'fw',w:4.5,n:'Footway with shelter and boarding area'},{t:'bus',w:3.5,n:'Bus lane with stop box'},{t:'lane',w:3.25},{t:'lane',w:3.25},{t:'fw',w:2.5}],{L:26,seed:88});
bay(s,X(s,1,0)+.1,X(s,1,1)-.1,7,20,'#f2c230');mq(s,X(s,0,1)-.6,X(s,0,1),9,11,'#e8c12e');dash(s,X(s,2,1),0,26);solid(s,X(s,1,1),0,26,'#fff',.2);
ob(s,'shelter',X(s,0,.3),14,{});ob(s,'info',X(s,0,.75),19);ob(s,'bin',X(s,0,.75),7);ob(s,'bus',X(s,1),13.5,{});ob(s,'tree',X(s,0,.3),3,{grille:1});ob(s,'tree',X(s,0,.3),24,{grille:1});
[[X(s,0,.8),10],[X(s,0,.85),10.8],[X(s,0,.6),13],[X(s,0,.65),16],[X(s,0,.4),20.5]].forEach(function(q,k){ob(s,'person',q[0],q[1],{child:k==1})});ob(s,'wchair',X(s,0,.75),12.2,{c:'#2e86c1'});ob(s,'car',X(s,3),20,{c:'#2c3e50'});
call(s,'F-15',X(s,0,.3),16.8);call(s,'P-04',X(s,0,.85),22.5);call(s,'A-03',X(s,1),24);return s};

/* ---------- content ---------- */
var WC={W1:['6–9 m','Lanes, alleys and residential access'],W2:['10–14 m','Local streets'],W3:['15–20 m','Collector and market streets'],W4:['21–30 m','Main streets and avenues'],W5:['Over 30 m','Major corridors and transit streets']};
var MAT=[['P-01','Footway paver','Precast concrete, 300 × 300 × 60 mm','Light grey','Footways, arcades','#dcd8cf'],['P-02','Shared-surface paver','Precast concrete, 200 × 100 × 80 mm, herringbone','Warm sand','Shared and pedestrian streets, vending zones','#d8c7a6'],['P-03','Cycle track surface','Pigmented asphalt or 200 × 100 × 80 mm paver','Terracotta red','Cycle tracks','#b5544a'],['P-04','Tactile paver','Precast concrete, 300 × 300 mm, blister or bar profile','Yellow, high contrast','Crossings, kerb ramps, platform edges','#e8c12e'],['P-05','Promenade paver','Sulphate-resistant concrete, 400 × 400 × 80 mm','Pale sand','Seafront promenades','#e2d6bd'],['A-01','Asphalt carriageway','Dense asphalt surface course','Dark grey','Traffic lanes, loading bays','#3d4248'],['A-02','Coloured asphalt','Pigmented asphalt or surface treatment','Ochre','School zones','#c99a3c'],['K-01','Upstand kerb','Precast concrete, 150 mm upstand','Grey','Footway and carriageway edges','#bdb6aa'],['K-02','Dropped kerb','Precast concrete, flush (0–6 mm)','Grey','Crossings, kerb ramps, drop-off bays','#c8c2b6'],['G-01','Trackbed groundcover','Grass or drought-tolerant groundcover on a drainage layer','Green','Tram trackbed','#7fae5a'],['D-01','Kerb inlet and gully','Cast-iron grate, gully with sediment trap','Black','Carriageway drainage','#3a3a3a'],['D-02','Channel drain','Precast concrete or cast-iron linear channel','Grey','Shared and pedestrian streets','#9b978f'],['U-01','Gallery cover slab','Precast concrete, liftable, non-slip finish','Light grey','Utility galleries','#c9c4b9'],['T-01','Tree pit and root trench','Structural soil or soil cells, cast-iron grille','—','Tree zones','#7a5a39'],['F-01','Bench','Hardwood or concrete, with backrest','—','Seating areas','#8a6a4a'],['F-02','Litter bin','Galvanised steel, lidded','Green-grey','All streets','#56705a'],['F-03','Bollard','Galvanised steel, 1.0 m','Dark grey','Entries, footway protection','#4a4e52'],['F-04','Railing','Galvanised steel, 1.1 m','Grey','Seawalls, school gates','#8b8f93'],['F-05','Bicycle rack','Galvanised steel hoop','Grey','Cycle parking','#8b8f93'],['G-02','Drought-tolerant planting','Native shrubs and groundcover on improved soil, no lawn irrigation','Green','Islands, beds, parks','#94ad66'],['S-01','Stabilised gravel','Compacted crushed stone with binder, 100 mm','Sand','Park paths, tree groves','#d8ccb2'],['R-01','Play surface','Poured rubber or engineered wood fibre','Terracotta','Play areas','#c9714f'],['P-06','Trackbed paving','Concrete slab or 200 × 100 × 80 mm paver, flush with the rails','Light grey','Paved tram trackbeds','#bdb8ae'],['A-03','Bus lane surface','Red-brown pigmented asphalt','Red-brown','Bus lanes','#7d2f2b'],['D-03','Open flood channel','Precast concrete U-channel with gratings at crossings','Grey','Flood channels','#9a968e'],['U-02','Liftable footway panel','Precast concrete, 600 × 1200 mm, with lifting keys','Light grey','Shallow utility troughs','#c9c4b9'],['F-06','Parklet deck','Hardwood or composite boards on an adjustable frame','Wood','Parklets','#9c7a54'],['F-07','Shade canopy','Steel frame with fire-retardant fabric or perforated metal','Varies','Footways, markets, plazas','#c8774f'],['F-08','Backless bench','Concrete or hardwood, 450 mm high','Wood','Plazas, parks','#9a7a58'],['F-09','Seating wall','Concrete with hardwood top, 450 mm high, with planter','Light grey','Plazas, planting edges','#cfc8bb'],['F-10','Recycling bin pair','Galvanised steel, lidded, colour-coded','Blue and green','Busy streets, markets','#2e6fb3'],['F-11','Communal waste container','1,100 litre wheeled container with lid','Dark green','Collection bays, markets','#2f5d3a'],['F-12','Removable bollard','Galvanised steel in a locking ground socket','Dark grey, yellow band','Emergency access points, evening markets','#4a4e52'],['F-13','Planter bollard','Precast concrete block with planting, 0.6 m','Light grey','Plazas, wide entries','#cfc8bb'],['F-14','Tram stop shelter','Steel frame, glass back and roof, seating, lighting, information panel','Grey','Tram stops','#5d646b'],['F-15','Bus shelter','Steel frame, glass back, solar roof, seating, information panel','Grey','Bus stops','#5d646b'],['LT-02','Pedestrian light','Solar LED lantern on a 4.5 m pole','Grey','Footways, plazas, parks','#3a3f45'],['LT-03','Crossing light','Solar LED on a 6 m pole with a 3 m arm over the crossing','Grey','Pedestrian crossings','#5a5f66'],['LT-01','Street light','Solar LED, 6–8 m pole','Grey','All streets','#5a5f66']];
var CATS=[[1,'Complete Street Layouts',[['1.1','Shared street'],['1.2','Pedestrian street'],['1.3','Two-lane street'],['1.4','Four-lane street'],['1.5','Market street'],['1.6','School street'],['1.7','Coastal street'],['1.8','Cycle street']]],
[2,'Sidewalks & Frontages',[['2.1','Basic accessible sidewalk'],['2.2','Utility-gallery sidewalk'],['2.3','Market sidewalk'],['2.4','Shaded arcade'],['2.5','Bioswale sidewalk'],['2.6','Shopfront and loading arrangement']]],
[3,'Trees, Canopy & Shade',[['3.1','Continuous canopy with root trench'],['3.2','Alternating trees'],['3.3','Median trees'],['3.4','Drought-tolerant planting'],['3.5','Structural shade'],['3.6','Market shade'],['3.7','Coastal planting']]],
[4,'Transit Streets',[['4.1','Grassy centre-running tram'],['4.2','Paved tramway'],['4.3','Tram mixed with cars'],['4.4','Tram-and-cycle street'],['4.5','Bus-priority street'],['4.6','Car-free transit street']]],
[5,'Intersections & Crossings',[['5.1','Raised crossing'],['5.2','Signalised junction'],['5.3','Compact roundabout'],['5.4','Tram intersection'],['5.5','Market crossing'],['5.6','School crossing'],['5.7','Protected cycle junction']]],
[6,'Markets, Loading & Curbside',[['6.1','Loading bay'],['6.2','Vending zone'],['6.3','No street parking'],['6.4','Passenger pickup and ambulance bay'],['6.5','Motorcycle area'],['6.6','Parklet'],['6.7','Flexible evening market']]],
[7,'Utilities, Drainage & Water',[['7.1','Sidewalk utility gallery','2.2'],['7.2','Separate conduits'],['7.3','Liftable panels'],['7.4','Curb drainage'],['7.5','Bioswale'],['7.6','Flood channel'],['7.7','Tree-water reuse']]],
[8,'Materials, Furniture & Lighting',[['8.1','Paver palette and kerbs'],['8.2','Kerbs','8.1'],['8.3','Benches'],['8.4','Bins'],['8.5','Bollards'],['8.6','Lighting'],['8.7','Tram stops'],['8.8','Bus shelters']]],
[9,'Plazas & Parks',[['9.1','Neighbourhood plaza'],['9.2','Pocket park'],['9.3','Market square'],['9.4','Linear park'],['9.5','Mosque and civic forecourt']]],
[10,'Rules & Approvals',[['10.1','Rules and approvals']]]];
var PG={
'1.1':{cls:['W1'],ctx:['Residential','Old town'],use:'Narrow streets with very little traffic, where there is no room for separate footways. People walking have priority across the whole width; vehicles enter at walking pace.',
mand:['Level surface from building to building, with no upstand kerbs','Entry threshold (ramp or change of surface) and sign at every entry','Design speed 15 km/h','A continuous 3.5 m route kept clear for fire and ambulance access','Continuous drainage channel (D-02)','Tactile guidance strip about 0.5 m from building fronts on both sides','Street lighting along the whole length'],
opt:['Trees in pits where the width is 8 m or more','Seating and planters to break up long straight runs','Vehicle access limited to residents and deliveries'],
maint:'District works team. Drainage channels cleared before the Gu and Deyr rains.',cost:'Low to medium',rel:['1.2','7.4','8.1']},
'1.2':{cls:['W1','W2','W3'],ctx:['Market','Old town','Civic'],use:'Busy walking streets where shops, markets or public buildings draw large crowds and through traffic is not needed.',
mand:['A continuous 3.5 m route kept clear for emergency and service vehicles','Deliveries only within hours set by the city','Level surface with drainage channels (D-02)','Shade over at least half the walking area, from trees or structures','Lighting along the whole length, including the clear route'],
opt:['Kiosks, cafe seating and water points in the shade zone','Evening market use (6.7)','Removable bollards at entries'],
maint:'Municipality. Kiosk and seating permits managed by the district.',cost:'Medium',rel:['1.1','1.5','3.1']},
'1.3':{cls:['W2'],ctx:['Residential','Mixed use'],use:'The standard local street: one lane each way, footways both sides, trees, and loading bays only where shops need them. No street parking.',
mand:['Footways at least 2.0 m clear on both sides','Traffic lanes no wider than 3.25 m','Design speed 30 km/h','Kerb ramps and tactile paving at every crossing','A crossing at least every 150 m on busy frontages','Kerb inlets (D-01) on both sides'],
opt:['Loading bays (6.1) on one side, set between trees','Raised crossings (5.1) at schools, clinics and mosques','A stop for bajaj and minibuses'],
maint:'Municipality roads department; trees by the district.',cost:'Low to medium',rel:['1.4','5.1','7.4']},
'1.4':{cls:['W4'],ctx:['Main street','Commercial'],use:'Main streets carrying through traffic and buses, where crossing safely is the main design problem.',
mand:['Planted median at least 2.0 m wide, with a refuge at every crossing','A crossing at least every 200 m','Design speed no more than 50 km/h','Footways at least 2.5 m clear','Cycle tracks separated from traffic by a raised buffer','Signal-controlled crossings near schools and hospitals'],
opt:['Outer lanes converted to bus priority (4.5)','Service lanes for loading','Trees in the median and both tree zones'],
maint:'National or municipal roads authority, depending on road class.',cost:'High',rel:['1.3','4.5','5.2']},
'1.5':{cls:['W3'],ctx:['Market'],use:'Streets where trading spills out of the shops. The design gives traders a marked place so the walking route stays clear.',
mand:['A walking route at least 2.0 m clear on both sides, kept free of goods','Trading only inside the marked vending zone','Marked loading bays with time limits','One-way traffic at 20 km/h','Bins and waste collection points at least every 50 m','Shade over walking and vending zones'],
opt:['Close the lane in the evening for an evening market (6.7)','Arcades along building fronts (2.4)','Water and power points for stalls'],
maint:'District market office for vending zones; municipality for the street.',cost:'Medium',rel:['1.2','6.1','6.2']},
'1.6':{cls:['W2'],ctx:['School'],use:'The street outside a school gate. The goal is slow traffic, a safe crossing and space for children to wait.',
mand:['Raised crossing at the school gate (5.6)','School zone marked with coloured surface (A-02) at least 50 m each side of the gate','Design speed 20 km/h during school hours','Waiting footway at least 3.0 m at the gate','Railing or bollards so vehicles cannot park on the footway at the gate','Drop-off bay at least 30 m from the gate'],
opt:['Close the street to vehicles at the start and end of the school day','Shade trees at the gate','A crossing guard'],
maint:'Municipality, with the school responsible for reporting damage.',cost:'Low',rel:['5.6','5.1','6.4']},
'1.7':{cls:['W4'],ctx:['Coastal'],use:'Streets along the sea, where the promenade is the main public space and salt and storms shape the materials.',
mand:['Promenade at least 6.0 m wide','Railing (F-04) wherever the drop to the sea or beach is more than 0.6 m','Salt-resistant materials: sulphate-resistant concrete and galvanised or stainless fittings','Drainage outfalls with flap valves to stop seawater backing up','Salt-tolerant planting (3.7)','No street parking on either side'],
opt:['Cycle track along the promenade','Shade structures and kiosks','Seating facing the sea'],
maint:'Municipality, with the port or coastal authority for the seawall.',cost:'High',rel:['3.7','1.4']},
'4.1':{cls:['W4','W5'],ctx:['Transit corridor'],use:'Major corridors where a tram runs in the middle of the street on its own grass trackbed, with one traffic lane each way.',
mand:['Trackbed 7.0 to 7.5 m for two tracks, in the centre of the street','Trackbed separated from traffic by a kerb, except at junctions','One general traffic lane each way, no wider than 3.25 m','No utilities under the trackbed except crossings in ducts; services go in the footway galleries (2.2)','Stops every 400 to 600 m with level boarding platforms','Tram priority at traffic signals'],
opt:['Irrigate the grass with reused drainage water (7.7)','Use drought-tolerant groundcover or a paved trackbed (4.2) where water is short','Cycle tracks on both sides'],
note:'Grass needs regular water in Mogadishu’s climate. The water source should be settled before choosing a grass trackbed.',
maint:'Tram operator for the trackbed; municipality for the rest of the street; each utility for its own pipes in the galleries.',cost:'Very high',rel:['2.2','3.1','5.4','7.4'],used:1},
'4.2':{cls:['W4','W5'],ctx:['Transit corridor','Where there is little water for irrigation'],use:'The same centre-running tram as 4.1, with a paved trackbed instead of grass. It needs no watering, and ambulances and fire engines can use the trackbed to get past traffic.',
mand:['Trackbed 7.0 m for two tracks, paved (P-06) flush with the rails','Trackbed separated from the traffic lanes by a low kerb or marked edge','Emergency vehicles allowed on the trackbed; other traffic not allowed','One traffic lane each way, no wider than 3.25 m','Utilities in the footway galleries (2.2), not under the trackbed','Stops every 400 to 600 m with level boarding'],
opt:['Trees in the furniture zones on both sides','A trackbed paving colour that differs from the traffic lanes'],maint:'Tram operator for the trackbed; municipality for the rest of the street.',cost:'Very high',rel:['4.1','4.3','5.4']},
'4.3':{cls:['W2','W3'],ctx:['Narrow streets on a tram route'],use:'On streets too narrow for a separate trackbed, the tram runs in the traffic lanes with cars. Stops are built out from the kerb so people board from the footway.',
mand:['Tracks set in the traffic lanes, flush with the asphalt','Design speed 30 km/h','No parking or loading in the lanes the tram uses','Stops built out from the kerb to the track, with level boarding','Tactile paving (P-04) along the stop edge','Tram priority at traffic signals'],
opt:['A shelter at each stop (8.7)','Cars restricted at peak hours'],maint:'Tram operator for the tracks; municipality for the street.',cost:'High',rel:['4.2','4.4','8.7']},
'4.4':{cls:['W3','W4'],ctx:['City centre','Main cycle route'],use:'A street for trams, bicycles and people only. Cars are kept out, apart from deliveries at set hours.',
mand:['Paved trackbed (P-06) in the centre','Cycle tracks (P-03) at least 2.0 m wide on both sides, separated from the tracks by a kerb or level change','No cars; deliveries only at set hours','Where cyclists must cross the rails, they cross at close to a right angle so wheels do not catch','Footways at least 3.0 m wide'],
opt:['Trees and seating in the furniture zones','Bicycle parking (F-05) near stops'],maint:'Tram operator and municipality.',cost:'High',rel:['4.2','1.8','4.6']},
'4.5':{cls:['W4','W5'],ctx:['Main roads not yet served by tram','Feeder routes to tram stops'],use:'Specialised bus service: a lane each way kept for buses on main roads that trams do not yet serve, and on feeder routes into tram stops. Buses complement the tram network; they do not replace it.',
mand:['Kerbside bus lanes at least 3.5 m wide, surfaced in red-brown (A-03)','Bus lanes enforced at hours set by the city; whether taxis and bajaj may use them is the city’s decision','Stops every 300 to 500 m, each with a shelter (8.8) and a waiting area at least 2.5 m deep','Median at least 2.0 m wide, with refuges at crossings','Footway at least 2.5 m clear behind each shelter'],
opt:['Bus priority at traffic signals (5.2)','Raised kerbs at stops for level boarding','Keep the centre of the road free so a tram can replace the bus lanes later'],maint:'Municipality roads department; the bus operator for shelters if agreed.',cost:'Medium',rel:['5.2','1.4','8.8']},
'4.6':{cls:['W3','W4'],ctx:['City centre','Market districts'],use:'A pedestrian street with a tram running slowly through the middle. People can walk across the tracks anywhere.',
mand:['Tram speed limited to about 15 km/h','Tracks set flush in the paving, with a contrasting band each side marking the tram path','No other vehicles except emergency vehicles and timed deliveries','Low platforms at stops, step-free from the street','Lighting along the whole street'],
opt:['Trees and seating on both sides of the tracks','Evening market use outside tram hours (6.7)'],maint:'Tram operator for the tracks; district for the paving and furniture.',cost:'High',rel:['4.4','1.2','4.2']},
'2.1':{cls:['W1','W2','W3','W4','W5'],ctx:['All streets'],use:'The minimum footway for every street: a clear, level path that a wheelchair user, a parent with a pram or a blind person can use without meeting obstacles.',
mand:['Clear walking zone at least 1.8 m wide (2.0 m preferred), kept free of all obstacles','No steps; cross slope no more than 2%','Lights, signs, bins and trees only in the furniture zone','At least 2.2 m headroom under signs, awnings and branches','Kerb ramps (K-02) with tactile paving (P-04) at every crossing','At driveways the footway stays level; any ramp goes in the furniture zone'],
opt:['Seating every 50 to 100 m','Shade trees in the furniture zone'],maint:'Municipality; property owners report damage outside their frontage.',cost:'Low',rel:['2.2','2.3','5.1']},
'2.3':{cls:['W2','W3'],ctx:['Market streets'],use:'A footway on a busy trading street, with marked zones for stalls and shop displays so the walking route stays open.',
mand:['Walking zone at least 2.2 m clear, kept free of goods','Vending zone marked with a line of metal studs or coloured paving','Shop displays no deeper than 0.8 m from the building front','No trading within 5 m of a crossing, marked on the ground','Bins and waste points at least every 50 m'],
opt:['Shade over the vending zone (3.6)','Water and power points for traders'],maint:'District market office for the vending zone; municipality for the footway.',cost:'Low to medium',rel:['1.5','6.2','5.5']},
'2.4':{cls:['W2','W3','W4'],ctx:['Commercial streets'],use:'A covered walkway along building fronts that gives shade and shelter from rain. It is built as part of the buildings.',
mand:['At least 2.5 m clear walking width under the arcade','At least 3.5 m clear height','Level floor, continuous from one building to the next, with no steps','Columns in a line along the street edge','Lighting under the arcade'],
opt:['A footway outside the arcade for trees and furniture','Cafe seating at the outer edge'],note:'Arcades are built by property owners, so the city needs a planning rule that requires them on chosen streets.',
maint:'Property owners for the arcade; municipality for the footway outside it.',cost:'Medium, mostly paid by developers',rel:['2.1','1.5','3.5']},
'2.5':{cls:['W2','W3','W4'],ctx:['Streets that flood'],use:'A sunken planted strip between the footway and the road. It takes rainwater from the street, holds it, and lets it soak into the ground.',
mand:['Swale about 300 mm below the footway, with gentle side slopes','Kerb openings at least every 6 m so street water can flow in','Gravel storage layer and an overflow pipe to the drains','Drought-tolerant plants (G-02) that survive both flooding and dry months','A crossing plate or gap at least every 20 m'],
opt:['Trees in the swale where it is wide enough','Sediment traps at the kerb openings, cleared before the Gu and Deyr rains'],note:'Swales work best on sandy soils that drain well. On clay soils, test the soil first.',
maint:'District for planting; municipality drainage team for inlets and pipes.',cost:'Medium',rel:['7.5','7.4','3.4']},
'2.6':{cls:['W2','W3'],ctx:['Shopping streets'],use:'How shops, footways and deliveries fit together: a display zone at the shopfront, a clear walking route, and a loading bay at the kerb.',
mand:['Display zone at the shopfront no deeper than 1.0 m','Walking zone at least 2.0 m clear','A loading bay within 50 m of every shop, with signed time limits','Dropped kerb (K-02) next to the loading bay for trolleys','Goods never left in the walking zone'],
opt:['Loading only in the early morning, with the bay used as a bajaj rank at other times','Bollards (F-03) so vehicles cannot mount the footway'],maint:'Municipality; shop owners keep their display zone clear and tidy.',cost:'Low',rel:['6.1','2.1','2.3']},
'5.4':{cls:['W4','W5'],ctx:['Where a tram street crosses a local street'],use:'Where the tram crosses a side street. The trackbed is paved through the junction so vehicles and people can cross it, and the signals give the tram priority.',
mand:['Trackbed paved (P-06) through the junction and at crossings, flush with the road','Tram priority at the signals','Zebra crossings across the tram street, with the trackbed paved where people cross','Turning vehicles must not wait on the tracks; mark keep-clear boxes where needed','Tactile paving (P-04) at every crossing'],
opt:['Tram signal heads that look different from traffic signals','Warning signs for trams on the side-street approaches'],
dims:[['Main street','trackbed 7.5 m, one lane of 3.25 m each way'],['Side street','two lanes of 3.5 m'],['Paved trackbed through the junction','about 25 m'],['Crossings','3.0 m wide']],
maint:'Tram operator for track and tram signals; municipality for the rest.',cost:'Very high',rel:['4.1','4.2','5.2']},
'5.5':{cls:['W2','W3'],ctx:['Market streets'],use:'A wide raised crossing on a market street where crowds cross all day. It is paved like the footway, so drivers know they are entering a pedestrian area.',
mand:['Crossing at least 6 m wide, raised to footway level','Paved in footway paving (P-02) with zebra markings','No trading within 5 m on either side, marked on the ground','Bollards (F-03) at the edges so vehicles cannot turn onto the footway','20 km/h on the approaches'],
opt:['A crossing at least every 50 m on long market streets','Shade over the waiting areas'],maint:'Municipality roads department; district market office enforces the no-trading zone.',cost:'Low',rel:['1.5','2.3','5.1']},
'3.2':{cls:['W2','W3'],ctx:['Local streets'],use:'Trees planted on alternating sides of the street. Each side gets shade for part of the day, and it suits streets where one footway is too narrow for a full row.',
mand:['Trees about 8 m apart on each side, staggered by half a spacing','Tree pits with grilles or root trenches (T-01)','At least 1.8 m clear footway beside every tree','Species from the approved list (3.4)'],opt:['Lights placed between trees so canopies do not block them','Benches next to trees on the wider side'],maint:'District for watering and pruning.',cost:'Low',rel:['3.1','3.4','2.1']},
'3.3':{cls:['W4','W5'],ctx:['Main roads with a median'],use:'Large shade trees in a planted median. The trees shade the carriageway, lower road temperatures and make a wide road feel narrower and slower.',
mand:['Median at least 3.0 m wide for large trees (4.0 m preferred)','Trees about 8 m apart, with root space under the whole median','Planting kept below 0.6 m within 10 m of crossings so people stay visible','Drought-tolerant planting (G-02) between trees','A kerb that stops vehicles mounting the median'],opt:['Rainwater from the road led into the median (7.5)','Pedestrian refuges in the median at crossings'],maint:'Municipality roads department, with the district for planting.',cost:'Medium',rel:['7.5','1.4','3.4']},
'3.4':{cls:['W1','W2','W3','W4','W5'],ctx:['Planting beds, medians, islands, parks'],use:'Planting that survives Mogadishu’s long dry seasons with little or no watering once established, in place of lawn or thirsty ornamental plants.',
mand:['Species only from the approved drought-tolerant list','Improved soil at least 600 mm deep in beds','Mulch on every bed to keep moisture in','Drip watering for the first two years only','No irrigated lawn on streets'],opt:['Flowering shrubs for colour near entrances and junctions','Beds fed by street runoff (7.5)'],
review:'The approved species list must be confirmed by a Somali horticulturist or the relevant ministry before use. Native and well-adapted species are preferred; some widely planted trees can become invasive.',
maint:'District parks team.',cost:'Low',rel:['3.1','3.7','7.5']},
'3.5':{cls:['W2','W3','W4'],ctx:['Footways where trees cannot grow'],use:'Built shade over the footway where trees cannot grow, for example above utility galleries, on narrow footways or while young trees are growing.',
mand:['Shade canopies (F-07) covering the walking zone, at least 2.6 m clear height','Posts kept out of the clear walking zone','Wind loads checked by an engineer for the coastal climate','Rainwater from canopies led to planting or drains, not onto the footway','Lighting fixed under the canopies'],opt:['Solar panels on canopy roofs to power street lights','Removable fabric panels for the hottest months'],maint:'Municipality; fabric replaced every few years.',cost:'Medium',rel:['3.6','2.4','3.1']},
'3.6':{cls:['W2','W3'],ctx:['Market streets','Vending zones'],use:'Shade structures over a market vending zone, replacing the mix of umbrellas and sheets that traders put up themselves.',
mand:['Shade (F-07) over the whole vending zone at least 3.0 m high','Posts at pitch boundaries so they do not block stalls','Clear walking zone outside the shaded area kept open','Fire-retardant fabric','Fixings that let the shade be removed for repairs and events'],opt:['Colours that help people find different parts of the market','Lights under the shade for evening trading'],
maint:'District market office.',cost:'Low to medium',rel:['2.3','6.2','1.5']},
'3.7':{cls:['W3','W4'],ctx:['Coastal streets and promenades'],use:'Planting that tolerates salt spray, sea wind and sandy soil along the coast.',
mand:['Species from the approved salt-tolerant list','Sandy, well-drained soil with organic matter added','Palms and low shrubs on the seaward side; larger shade trees further inland','No planting on the seawall itself','Railing (F-04) wherever the drop to the beach is more than 0.6 m'],opt:['Dune planting on the beach side to hold sand','Shade structures where palms give too little shade'],
review:'The salt-tolerant species list must be confirmed locally, including which palms and shrubs already do well on the Mogadishu seafront.',
maint:'Municipality, with the coastal authority.',cost:'Medium',rel:['1.7','3.4','3.5']},
'7.2':{cls:['W1','W2','W3'],ctx:['Streets where a gallery is too costly'],use:'The basic way to lay utilities: each service in its own pipe or duct at a fixed position and depth under the footway, recorded so others can find it.',
mand:['A fixed position and depth for each utility, the same on every street','Water about 1.0 m deep, power ducts about 0.8 m, fibre about 0.6 m, drainage under the carriageway','Yellow warning tape about 0.3 m above every service','Coloured markers in the paving above each service','Every service recorded on the street record when laid'],opt:['Spare empty ducts laid at the same time','Move to a gallery (2.2) when the street is fully rebuilt'],maint:'Each utility for its own service; municipality for the records.',cost:'Low',rel:['2.2','7.3','7.4']},
'7.3':{cls:['W2','W3'],ctx:['Busy footways with many cables'],use:'A shallow concrete trough under the footway with lift-out panels, so cables can be added or fixed without digging. Cheaper than a full gallery.',
mand:['Trough at least 0.5 m deep under the walking zone','Panels (U-02) flush, non-slip and liftable by two people with keys','Separate trays for power and telecoms','At least 2.0 m clear walking width on the panels','Drainage holes in the trough floor'],opt:['A water main laid alongside, outside the trough','Panels marked with the owner of each tray'],maint:'Municipality owns the trough; each utility its own cables.',cost:'Medium',rel:['2.2','7.2']},
'7.5':{cls:['W3','W4'],ctx:['Streets that flood','Medians'],use:'A sunken planted median that collects rainwater from both carriageways, slows it down and lets it soak into the ground.',
mand:['Median sunk about 300 mm below the road edge','Kerb openings at least every 6 m on both sides','Stone check dams every 6 m to slow the water','Gravel storage layer and an overflow pipe to the drains','Drought-tolerant plants (G-02) that survive flooding and dry months'],opt:['Trees in the median','Sediment traps at the kerb openings, cleared before the Gu and Deyr rains'],note:'Works best on sandy soils. Test the soil first where it is clay.',
maint:'Municipality drainage team for inlets and pipes; district for planting.',cost:'Medium',rel:['2.5','3.3','7.6']},
'7.6':{cls:['W3','W4'],ctx:['Streets along natural drainage lines'],use:'An open concrete channel alongside the street that carries flood water during heavy rain, with covered crossings where people need to get across.',
mand:['Channel size set by a flood study for the agreed storm','Railing (F-04) on both sides wherever the channel is deeper than 0.6 m','Covered crossings with gratings at least every 50 m and at every building entrance','Access ramps for cleaning equipment','Cleaned of sand and rubbish before the Gu and Deyr rains'],opt:['Planted banks where there is space','A walking path beside the channel'],
review:'Channel sizes depend on local flood records and catchment studies, which are needed before any design is fixed.',
maint:'Municipality drainage team.',cost:'High',rel:['7.5','7.4','2.5']},
'7.7':{cls:['W2','W3','W4'],ctx:['Any street with a tree zone'],use:'Kerb inlets that send street runoff into a connected root trench, so trees are watered by the rain that falls on the road.',
mand:['Kerb inlets at least every 6 m leading into the tree trench','A sediment trap at every inlet','Perforated distribution pipe along the top of the trench','Overflow from the trench to the street drain','Root barrier between the trench and any utility gallery'],opt:['Rainwater from nearby roofs piped into the trench','Monitoring of soil moisture in the first years'],maint:'District for trees; municipality drainage team for inlets.',cost:'Medium',rel:['3.1','7.4','7.5']},
'6.1':{cls:['W2','W3'],ctx:['Shopping and market streets'],use:'A marked kerbside bay where vans and trucks load and unload without blocking the traffic lane or the footway.',
mand:['Bay at least 2.5 × 10 m, marked in yellow','Signed loading hours and a maximum stay','Dropped kerb (K-02) and tactile paving next to the bay for trolleys','Within 50 m of the shops it serves','No loading from the traffic lane'],opt:['Bay used as a bajaj rank outside loading hours','Bollards to stop vehicles mounting the footway'],maint:'Municipality; enforcement by the traffic police.',cost:'Low',rel:['2.6','6.3','6.5']},
'6.2':{cls:['W2','W3'],ctx:['Market streets'],use:'Numbered, licensed pitches for traders at the kerb, with water and power points, so trade is organised and the footway stays clear.',
mand:['Pitches marked on the paving, numbered and about 2.5 m long','Zone edge marked with metal studs','Clear walking zone at least 2.2 m beside the pitches','Water points at least every 10 m','Bins at least every 50 m','No pitches within 5 m of a crossing'],opt:['Power points for lights and refrigeration','Shade over the zone (3.6)'],
review:'Pitch sizes, numbering and licensing must follow how trading is licensed in Mogadishu today, agreed with traders and the district market office.',
maint:'District market office.',cost:'Low',rel:['2.3','3.6','6.7']},
'6.3':{cls:['W2','W3','W4','W5'],ctx:['Every street'],use:'Streets carry no routine parking. Kerbside space goes to footways, trees, loading and passenger pickup. Residents park on their own plots and visitors use district civic garages.',
mand:['No marked or informal parking bays on any street template','Homes and new residential buildings provide parking on site','Destination parking in structured district civic garages within walking distance of centres','Kerbside space only for loading (6.1), passenger pickup and ambulance bays (6.4), and motorcycle and bajaj stands (6.5)','Bollards (F-03) where vehicles would otherwise park on footways'],
opt:['Civic garages with shops on the ground floor, wide footways and a district identity','Short-stay bays for disabled drivers at civic and health buildings'],
review:'Garage locations, capacities and the phase-in period for streets that have parking today are not yet decided.',maint:'Municipality; enforcement by the traffic police.',cost:'Low',rel:['6.1','6.4','6.6']},
'6.5':{cls:['W2','W3'],ctx:['Markets, transport stops, busy streets'],use:'A marked kerbside stand for motorcycles and a waiting rank for bajaj, so they stop parking on footways and crossings.',
mand:['Motorcycle stand marked at the kerb, not on the footway','Bajaj rank with a waiting area for passengers on the footway','Rank signed and kept clear of crossings','Clear walking zone kept behind the stand','Within 100 m of markets and transport stops'],opt:['Shade for waiting passengers','Phone or radio point for calling bajaj'],maint:'Municipality; the bajaj association for the rank.',cost:'Low',rel:['6.1','6.4','4.5']},
'6.6':{cls:['W2','W3'],ctx:['Streets where kerbside space is being reclaimed'],use:'A small public deck built on kerbside space reclaimed from informal parking, with seating and planting. It can be removed later.',
mand:['Deck (F-06) level with the footway, with no gap at the kerb','Railing (F-04) or planters on the traffic side','Open to everyone, even when a nearby shop maintains it','Drainage kept clear under the deck along the kerb','Not within 10 m of a crossing'],opt:['Shade over the deck','Bicycle parking at one end'],maint:'Usually a nearby business under a permit; the municipality inspects.',cost:'Low',rel:['6.3','1.2']},
'6.7':{cls:['W2','W3'],ctx:['Neighbourhood centres','Market streets'],use:'A street that becomes a market in the evening. Traffic is stopped with removable bollards and stalls are set out on marked pitches in the roadway.',
mand:['Removable bollards (F-03) at both ends during market hours','A 3.5 m route kept clear for emergency vehicles','Stall pitches marked on the road surface','Lighting over the whole market area','Bins and cleaning after every market'],opt:['String lights between buildings','Shade (3.6) for daytime use'],
review:'Market hours, licensing and who manages the market must be agreed with the district, traders and residents.',
maint:'District market office.',cost:'Low',rel:['6.2','1.5','9.3']},
'9.3':{cls:[],size:'About 30 × 30 m to 60 × 80 m',ctx:['District markets'],use:'An open-sided market hall with trading space around it, a loading area, water points and toilets.',
mand:['Covered hall with natural ventilation and translucent roof panels','Trading aisles at least 2.5 m wide','Loading area separate from where shoppers walk','Water points, toilets and waste collection','A 3.5 m route for emergency vehicles around and through the market','Lighting throughout'],opt:['Shaded outdoor pitches around the hall','Cold storage for fish, meat and produce'],
review:'Layout, stall sizes and management should be worked out with traders and the district market office.',
dims:[['Typical size','30 × 30 m to 60 × 80 m'],['Hall aisles','2.5 m wide'],['Hall height','at least 5 m'],['Loading bays','2.5 × 10 m']],maint:'District market office.',cost:'High',rel:['6.2','6.7','9.1']},
'9.4':{cls:['W4','W5'],ctx:['Former drains, rail lines, wide medians'],use:'A long, narrow park running beside a street, with a shaded walking path, planting and a cycle track. It links neighbourhoods as well as giving green space.',
mand:['Shaded path at least 2.5 m wide along the whole length','Separate cycle track (P-03)','Drought-tolerant planting (G-02) instead of lawn','Seating at least every 50 m','Crossings to the park at every junction','Lighting along the path'],opt:['Play and exercise equipment','Rain gardens collecting street runoff (7.5)'],maint:'District parks team.',cost:'Medium',rel:['9.2','1.8','7.5']},
'9.5':{cls:[],size:'About 20 × 20 m to 40 × 40 m',ctx:['Mosques, schools, clinics, district offices'],use:'The paved space in front of a mosque or public building: shade, places to wait and meet, overflow space on busy days, and safe drop-off.',
mand:['Level paved area large enough for overflow on the busiest days','Shade trees along the edges','Drop-off bay on the street, not on the forecourt','Motorcycle and bicycle parking at the edge','Step-free access to the building entrance','Lighting across the forecourt'],opt:['Water points for ablution where the mosque wants them','Seating under the trees','Low wall or bollards along the street edge'],
review:'The layout must be developed with the mosque committee or the building’s users, so it fits how the space is actually used on ordinary days and on Fridays and holidays.',
dims:[['Typical size','20 × 20 m to 40 × 40 m'],['Overflow area','sized for the busiest day'],['Drop-off bay','2.5 × 12 m'],['Shade','along at least two sides']],maint:'Shared between the mosque or institution and the district.',cost:'Medium',rel:['9.1','6.4','6.5']},
'8.3':{cls:[],ctx:['Streets, plazas, parks, stops'],use:'The standard seats for streets, plazas and stops. Three types cover most places.',items:['F-01','F-08','F-09'],
mand:['Seat height about 450 mm; at least half the benches have backrests and armrests to help older people stand up','Placed in the furniture zone or a plaza, never in the clear walking zone','In shade wherever possible','At least one bench every 100 m on main streets and at every stop','A level space 900 mm wide beside benches for a wheelchair or pram'],
opt:['Seating walls combined with planting beds'],maint:'District; timber oiled once a year.',cost:'Low',rel:['8.4','8.5','9.1']},
'8.4':{cls:[],ctx:['All streets, markets, stops'],use:'Litter bins, recycling bins and communal containers, placed so rubbish is collected before it reaches drains and the sea.',items:['F-02','F-10','F-11'],
mand:['Lidded bins so wind and animals do not spread rubbish','A bin at least every 50 m on busy streets, and at every stop and crossing','Fixed to the ground in the furniture zone','Large containers only in marked collection bays, never on footways','Emptied on a set schedule, more often in markets'],
opt:['Recycling pairs where separate collection exists'],maint:'District waste service.',cost:'Low',rel:['8.3','6.1','9.3']},
'8.5':{cls:[],ctx:['Footway edges, crossings, plazas, market entries'],use:'Bollards that keep vehicles off footways and plazas while letting people, wheelchairs and emergency vehicles through.',items:['F-03','F-12','F-13'],
mand:['About 1.0 m high, with a contrasting band near the top so people with poor sight can see them','At least 1.5 m clear between bollards for wheelchairs and prams','Removable bollards (F-12) wherever emergency vehicles need access','Never placed in the clear walking zone'],
opt:['Planter bollards (F-13) in plazas and at wide entries'],maint:'Municipality.',cost:'Low',rel:['5.1','6.7','9.1']},
'8.6':{cls:[],ctx:['All streets and public spaces'],use:'Solar street lighting that keeps working during power cuts, with taller lights for roads and lower lanterns for people on foot.',items:['LT-01','LT-02','LT-03'],
mand:['Solar LED lights with battery storage for at least two nights','Main streets: 8 m poles about 25 to 30 m apart on both sides','Footways, plazas and parks: 4.5 m pedestrian lights (LT-02)','Extra lighting over every crossing (LT-03)','Warm-white light, shielded so it does not shine into homes','Poles in the furniture zone, never in the clear walking zone'],
opt:['Lights fixed to buildings in narrow streets, by agreement with owners','Remote monitoring so failed lights are found quickly'],note:'Exact spacing depends on pole height and the light chosen. A lighting engineer should check each street.',
maint:'Municipality; batteries replaced every 5 to 7 years.',cost:'Medium',rel:['2.1','5.1','9.1']},
'8.7':{cls:['W4','W5'],ctx:['Tram corridors'],use:'Side platforms beside a centre-running tram, reached by crossings at each end, with shelters, information and level boarding.',items:['F-14'],
mand:['Platforms at least 3.0 m wide and as long as the longest tram plus 5 m','Platform level with the tram floor, about 300 mm high','Tactile warning strip (P-04) along every platform edge','Step-free access from crossings at both ends','A shelter (F-14) with seating, lighting, a map and timetable','Stops every 400 to 600 m'],
opt:['Real-time information screens','Shade trees at the platform ends'],maint:'Tram operator.',cost:'High',rel:['4.1','4.3','4.6']},
'8.8':{cls:['W2','W3','W4','W5'],ctx:['All bus routes'],use:'A kerbside bus stop with a shelter, seating, information and a clear boarding area.',items:['F-15'],
mand:['A shelter (F-15) with roof, seating and lighting at every busy stop','Boarding area at least 2.0 m clear between the shelter and the kerb','Raised kerb at the boarding point for an easier step up','Tactile paving (P-04) where the front door stops','Stop name, routes and map in Somali and English','Bus stop box marked on the road, with no parking'],
opt:['Real-time information','Solar panel on the roof powering lights and screens'],maint:'Municipality or the bus operator, by agreement.',cost:'Low to medium',rel:['4.5','8.3','8.4']},
'2.2':{cls:['W3','W4','W5'],ctx:['Any street being fully rebuilt'],use:'A footway with a walk-in or accessible concrete gallery underneath, so water, power and fiber can be repaired without digging up the street.',
mand:['Gallery under the footway, never under the carriageway or trackbed','Separate compartments or trays for water, power and telecoms','Liftable cover slabs (U-01) flush with the footway and non-slip','At least 2.0 m clear walking width on the covers','Every utility recorded on the street record, with one permit to open the gallery'],
opt:['Spare ducts for future services','Drainage carried in its own pipe outside the gallery'],
maint:'Municipality owns the structure; each utility maintains its own services inside.',cost:'High to build, lower over its life',rel:['4.1','7.4','3.1'],used:1},
'3.1':{cls:['W2','W3','W4','W5'],ctx:['Any street with a tree zone'],use:'Shade trees planted close enough for their canopies to meet, with a connected root trench so they grow large next to pipes and paving.',
mand:['Trees no more than 8 to 10 m apart, so canopies join','Connected root trench at least 1.2 m wide and 1.0 m deep, extending under the footway','Root barrier between the trench and any utility gallery','Species from the approved drought-tolerant list (3.4)','Watering for the first three years'],
opt:['Feed the trench from kerb inlets (7.7)','Seating between trees'],
maint:'District for watering and pruning; municipality for the trench.',cost:'Medium',rel:['3.4','7.7','2.2'],used:1},
'5.1':{cls:['W1','W2','W3'],ctx:['Schools, clinics, mosques, markets','Mid-block crossings'],use:'A pedestrian crossing raised to footway level. Drivers must slow down to cross the hump, and people walk across on the level without stepping down.',
mand:['Crossing table raised to footway level, about 150 mm, so it is step-free','Ramps of about 1:15 on both approaches, marked with white triangles','Zebra markings at least 3.0 m wide','Tactile paving (P-04) at both ends','No parking within 10 m on either side','Lighting over the crossing'],
opt:['Bollards (F-03) at the ends so vehicles cannot cut across the footway','A different paving colour on the table','Kerb build-outs to shorten the crossing'],
maint:'Municipality roads department.',cost:'Low',rel:['5.6','1.3','1.6']},
'5.2':{cls:['W3','W4','W5'],ctx:['Main road meets a local street'],use:'A junction of a main road and a local street controlled by traffic signals, used where traffic is too heavy for a roundabout or space is too tight for one.',
mand:['Signals for vehicles and for people on every arm, with a countdown for people crossing','Zebra crossings on every arm, behind the stop lines','A refuge in the median at least 2.0 m deep, so people can cross a wide road in two stages','Tactile paving (P-04) and dropped kerbs (K-02) at every crossing','Battery backup for the signals, solar where possible, so the junction keeps working in power cuts','Lighting over the whole junction'],
opt:['Bus priority at the signals','Advance stop boxes for motorcycles and bajaj','A few seconds of green for people before vehicles move'],
note:'Signals that fail in a power cut make a junction more dangerous than no signals at all. Settle the power supply first, or choose a roundabout (5.3).',
dims:[['Main road','four lanes of 3.25 m with a 2.0 m median'],['Side road','two lanes of 3.5 m'],['Crossings','at least 3.0 m wide'],['Stop lines','about 2 m before the crossing'],['Median refuge','at least 2.0 m deep']],
maint:'Municipality traffic department for the signals; roads department for the rest.',cost:'High',rel:['5.3','5.7','1.4']},
'5.7':{cls:['W3','W4'],ctx:['Where two streets with cycle tracks cross'],use:'A junction where the cycle tracks stay separate from traffic all the way through. Corner islands hold turning vehicles back, so drivers see cyclists and people crossing before they turn.',
mand:['Cycle tracks (P-03) continue around every corner, behind a raised corner island','Corner islands at least 2.0 m wide between the carriageway and the cycle track','Red cycle crossings set back from the carriageway edge, with white block markings','Zebra crossings beside and outside the cycle crossings','Tactile paving (P-04) at every crossing','Signals with a separate stage for cyclists where traffic is heavy'],
opt:['Low planting on the corner islands','Bicycle parking (F-05) at the corners','Signals (5.2) where traffic needs them'],
dims:[['Cycle tracks','2.0 m, one-way on each side'],['Corner islands','2.0 m between carriageway and cycle track'],['Carriageway','two lanes of 3.5 m'],['Cycle crossings','set back about 2 m from the carriageway'],['Zebra crossings','about 3 m wide, outside the cycle crossings']],
maint:'Municipality roads department; signals by the traffic department.',cost:'Medium to high',rel:['5.2','5.3','1.8']},
'5.6':{cls:['W1','W2','W3'],ctx:['School'],use:'The crossing directly outside a school gate, raised to footway level so vehicles slow down and children cross on the level.',
mand:['Crossing raised to footway level, with gentle ramps for vehicles','Zebra markings and tactile paving (P-04) at both ends','Placed on the main walking line within 30 m of the gate','No parking within 20 m of either side, so children can be seen','Lighting over the crossing','20 km/h signs on both approaches'],
opt:['Kerb build-outs to shorten the crossing','A crossing guard at the start and end of the school day','Signals instead, where the street has four lanes (5.2)'],
maint:'Municipality roads department.',cost:'Low',rel:['1.6','5.1'],used:1},
'6.4':{cls:['W2','W3','W4'],ctx:['Hospitals','Clinics','Large public buildings'],use:'Kerbside space outside hospitals and busy buildings, with a reserved ambulance bay closest to the entrance and a separate bay for drop-off.',
mand:['Ambulance bay at least 3.0 × 8.0 m, nearest the entrance, reserved at all times','Drop-off bay at least 2.5 × 12 m, separate from the ambulance bay','Dropped kerb (K-02) and tactile paving next to both bays','Shade and seating for people waiting','Private vehicles limited to short stops; bajaj and taxis wait away from the ambulance bay'],
opt:['A marked waiting area for bajaj','A shelter with lighting and signage in Somali and English'],
maint:'Municipality, with the hospital enforcing the ambulance bay.',cost:'Low',rel:['1.3','6.1'],used:1},
'7.4':{cls:['W2','W3','W4','W5'],ctx:['Any street with kerbs'],use:'Kerb inlets and gullies that take rainwater off the carriageway, with sediment traps so sand does not block the pipes.',
mand:['Inlet spacing and pipe sizes set by a drainage calculation for the agreed design storm','Gullies with sediment traps, cleaned before the Gu and Deyr rains','Inlets at low points and on the upstream side of every crossing','Grates safe for bicycles, wheelchairs and heels','Outfalls never discharge onto private plots'],
opt:['Send part of the flow into tree trenches or bioswales (7.5, 7.7)'],
maint:'Municipality drainage team.',cost:'Medium',rel:['2.2','3.1','7.5'],used:1},
'1.8':{cls:['W2','W3'],ctx:['Residential','Main cycle route'],use:'Quiet streets on the main cycle network. Bicycles ride down the middle on a red surface and cars are allowed only as guests, behind them.',
mand:['Red cycle surface (P-03) at least 4.0 m wide down the centre','Concrete edge strips about 0.75 m wide on both sides','Design speed 30 km/h; cars may not overtake bicycles','Sign at every entry: “Cycle street: cars are guests”','The street must not be a through route for cars','Bicycle parking (F-05) at least every 50 m'],
opt:['Raised tables where the cycle street crosses other streets','Trees and seating in the furniture zones','Car access for residents and deliveries only'],
maint:'Municipality roads department.',cost:'Low to medium',rel:['5.3','1.3','8.1']},
'5.3':{cls:['W2','W3','W4'],ctx:['Junction of two streets'],use:'A single-lane roundabout where two streets cross. It slows every vehicle to about 25 km/h and handles more traffic than a stop sign, without traffic signals.',
mand:['One circulating lane, about 26 m outer diameter','Central island with a traversable apron (P-02) so trucks and buses can turn','Splitter islands on every arm, wide enough to shelter people crossing','Zebra crossings about one car length back from the circle','A cycle track (P-03) in a ring outside the carriageway, crossing each arm on red with priority markings','Tactile paving (P-04) and dropped kerbs (K-02) at every crossing','Lighting over every crossing'],
opt:['Shade tree and low planting on the central island, kept below 0.6 m near the edge','Planting beds at the corners'],
note:'Roundabouts need no signals, so they keep working during power cuts.',
dims:[['Carriageway, outer diameter','26 m'],['Central island','14 m diameter'],['Traversable apron','1.6 m wide'],['Cycle ring','2.1 m wide, about 33–37 m across'],['Crossings set back from the circle','about 1 to 3 m beyond the give-way line'],['Splitter islands','1.6 m wide']],
maint:'Municipality roads department; island planting by the district.',cost:'Medium',rel:['5.1','1.8','1.4']},
'9.1':{cls:[],size:'About 30 × 30 m to 50 × 60 m',ctx:['Neighbourhood centre','Next to a mosque, school or market'],use:'A paved, shaded square at the heart of a neighbourhood, for meeting, children’s play, evening markets and overflow space on busy prayer days.',
mand:['Shade over at least half of the square at midday, from trees or structures','Level, step-free paving with drainage falls to channels','A continuous 3.5 m route for emergency vehicles','Lighting across the whole square','Seating in the shade','A drinking water point'],
opt:['Kiosks and space for an evening market (6.7)','Raised planting beds with seating edges','Play equipment for young children'],
dims:[['Typical size','30 × 30 m to 50 × 60 m'],['Shade at midday','at least 50% of the area'],['Emergency route','3.5 m clear'],['Tree grove spacing','about 6 m'],['Seating','in the shade, at least every 15 m']],
maint:'District, with a local committee for day-to-day care.',cost:'Medium',rel:['9.2','1.2','6.7']},
'9.2':{cls:[],size:'About 400 to 1,500 m²',ctx:['Residential blocks','Empty or leftover plots'],use:'A small park on a leftover or empty plot, with shade trees, drought-tolerant planting, a play area and seats.',
mand:['At least two entrances, both step-free','Shade trees covering at least 60% of the area once grown','Drought-tolerant planting and groundcover (G-02) instead of irrigated lawn','Play area with a soft surface (R-01) for young children','Paths at least 2.0 m wide, with seating along them','Lighting along the paths'],
opt:['Rainwater from the street led into planting beds (7.5)','A shade pergola','A low railing at the edge'],
dims:[['Typical size','400 to 1,500 m²'],['Shade once grown','at least 60% of the area'],['Paths','2.0 m wide, step-free'],['Entrances','at least two']],
maint:'District parks team, with neighbours helping with watering.',cost:'Low to medium',rel:['9.1','3.4','7.5']},
'8.1':{cls:['W1','W2','W3','W4','W5'],ctx:['All streets'],use:'The approved surfaces, kerbs and fittings. Every drawing and every purchase refers to these codes, so streets match and spare parts fit.',
mand:['Use only catalogue items for new and rebuilt streets','Quote the code on drawings and purchase orders','Tactile paving (P-04) at every crossing and kerb ramp'],opt:['New items added to the catalogue only after testing and approval'],
maint:'Municipality procurement keeps the catalogue and approved suppliers.',cost:'—',rel:['10.1'],used:1}};

/* ---------- i18n ---------- */
var UI={so:{'Street design templates':'Qaababka naqshadda wadooyinka','Draft template':'Qaab qabyo ah','Draft standard':'Heer qabyo ah','Street layouts':'Qaab-dhismeedka wadooyinka','When to use':'Goorta la isticmaalo','Where allowed':'Halka la oggol yahay','Width class':'Heerka ballaca','Context':'Duruufta','Section (typical)':'Qayb-goyn (caadi)','Mandatory':'Waajib','Optional':'Ikhtiyaari','Materials':'Agabka','Maintenance':'Dayactirka','Cost tier':'Heerka kharashka','Related':'La xiriira','Used on':'Lagu isticmaalay','Print':'Daabac','Back to map':'Dib ugu noqo khariidadda','Draft standard':'Heer qabyo ah','Not adopted by any authority':'Weli ma ansixin hay’ad dowladeed','National':'Qaran','Planned':'La qorsheeyay','Width classes':'Heerarka ballaca','Zone':'Aag','Width':'Ballac','Surface':'Dusha','All categories':'Qaybaha oo dhan','Note':'Fiiro gaar ah','Code':'Koodh','Item':'Shay','Specification':'Faahfaahin','Colour':'Midab','Use':'Isticmaal','Component':'Qayb','Level':'Heer','Why here':'Sababta','Layout':'Qaab-dhismeed','Designed to':'Loo naqshadeeyay','Components':'Qaybaha','See':'Eeg','total':'wadar',
'Key dimensions':'Cabbirrada muhiimka ah','Catalogue items':'Alaabta buugga','Example motifs':'Tusaalooyinka naqshadda','Furniture and lighting':'Qalabka iyo iftiinka','Needs local review':'Waxay u baahan tahay dib-u-eegis maxalli ah','Sidewalks and components':'Dhinac-socodka iyo qaybaha','Junctions, plazas and parks':'Isgoysyada, fagaarayaasha iyo beeraha','Size':'Cabbir','Text note':'Qoraalka faahfaahinta weli waa Ingiriisi; tarjumaadda waa la dib-u-eegi doonaa.','Illustrative':'Sawir tusaale ah. Cabbirradu waa qiyam caadi ah oo wada-hadal loogu talagalay, waxaana dib u eegi doona injineero.'},
zh:{'Street design templates':'街道设计模板','Draft template':'模板草案','Draft standard':'标准草案','Street layouts':'街道布局','When to use':'适用情形','Where allowed':'适用范围','Width class':'宽度等级','Context':'环境','Section (typical)':'断面（典型）','Mandatory':'强制','Optional':'可选','Materials':'材料','Maintenance':'维护','Cost tier':'造价等级','Related':'相关','Used on':'应用于','Print':'打印','Back to map':'返回地图','Draft standard':'标准草案','Not adopted by any authority':'尚未经任何机构采纳','National':'国家级','Planned':'计划中','Width classes':'宽度等级','Zone':'分区','Width':'宽度','Surface':'面层','All categories':'全部类别','Note':'注','Code':'编码','Item':'项目','Specification':'规格','Colour':'颜色','Use':'用途','Component':'组成部分','Level':'层级','Why here':'原因','Layout':'布局','Designed to':'设计依据','Components':'组成部分','See':'见','total':'合计',
'Key dimensions':'主要尺寸','Catalogue items':'目录项目','Example motifs':'图案示例','Furniture and lighting':'设施与照明','Needs local review':'需本地审核','Sidewalks and components':'人行道与组成部分','Junctions, plazas and parks':'交叉口、广场与公园','Size':'规模','Text note':'正文目前为英文，译文待审校。','Illustrative':'示意图。尺寸为供讨论的典型值，须经工程审查。'}};
var NM={so:{'1.1':'Wado la wadaago','1.2':'Wadada lugta','1.3':'Wado laba haad leh','1.4':'Wado afar haad leh','1.5':'Wadada suuqa','1.6':'Wadada dugsiga','1.7':'Wadada xeebta','4.1':'Tareen tram ah oo caws dhexe leh','2.2':'Dhinac-socod leh marin adeegyada','3.1':'Geedo is-xiga iyo godka xididdada','5.6':'Goobta laga gudbo ee dugsiga','6.4':'Goobta rakaabka iyo ambalaaska','7.4':'Biyo-mareenka geeska wadada','8.1':'Agabka dhulka iyo geesaha','1.8':'Wadada baaskiilka','8.3':'Kuraasta','8.4':'Qashin-qubyada','8.5':'Tiirarka xannibaadda','8.6':'Iftiinka','8.7':'Joogsiyada tram-ka','8.8':'Hoyga baska','3.2':'Geedo isbeddelaya','3.3':'Geedaha bartamaha wadada','3.4':'Dhir u adkaysata abaarta','3.5':'Hoos la dhisay','3.6':'Hooska suuqa','3.7':'Dhirta xeebta','7.2':'Tuubbooyin kala gooni ah','7.3':'Daboollo la qaadi karo','7.5':'Beer biyo-qabata ee bartamaha','7.6':'Kanaalka daadka','7.7':'Biyaha roobka ee geedaha','6.1':'Goobta rarida','6.2':'Aagga iibiyeyaasha','6.3':'Wadada baarkin ma leh','6.5':'Aagga mootooyinka iyo bajaajta','6.6':'Fadhi-wadeed','6.7':'Suuqa fiidkii','9.3':'Fagaaraha suuqa','9.4':'Beer dheer','9.5':'Barxadda masjidka iyo xarumaha dadweynaha','4.2':'Tram jid dhagax leh','4.3':'Tram la wadaaga baabuurta','4.4':'Wado tram iyo baaskiil','4.5':'Wado mudnaan bas leh','4.6':'Wado tram oo aan baabuur lahayn','2.1':'Dhinac-socod la wada isticmaali karo','2.3':'Dhinac-socodka suuqa','2.4':'Barxad hoos leh','2.5':'Dhinac-socod leh beer biyo-qabata','2.6':'Wejiga dukaanka iyo rarida','5.4':'Isgoyska tram-ka','5.5':'Goob-gudubka suuqa','5.1':'Goob-gudub sare loo qaaday','5.2':'Isgoys nalal leh','5.7':'Isgoys baaskiil oo la ilaaliyay','5.3':'Wareeg yar','9.1':'Fagaaraha xaafadda','9.2':'Beer yar','10.1':'Xeerarka iyo ansixinta',
c1:'Qaab-dhismeedka wadooyinka dhammaystiran',c2:'Dhinacyada socodka iyo wejiyada dhismaha',c3:'Geedaha iyo hooska',c4:'Wadooyinka gaadiidka dadweynaha',c5:'Isgoysyada iyo goobaha laga gudbo',c6:'Suuqyada, rarida iyo geeska wadada',c7:'Adeegyada, biyo-mareenka iyo biyaha',c8:'Agabka, qalabka iyo iftiinka',c9:'Fagaarayaasha iyo beeraha',c10:'Xeerarka iyo ansixinta'},
zh:{'1.1':'共享街道','1.2':'步行街','1.3':'双车道街道','1.4':'四车道街道','1.5':'市场街','1.6':'学校街道','1.7':'滨海街道','4.1':'中央绿化有轨电车街道','2.2':'带综合管廊的人行道','3.1':'连续树冠与根系沟槽','5.6':'学校过街','6.4':'乘客上下客与救护车停靠区','7.4':'路缘排水','8.1':'铺装与路缘石色板','1.8':'自行车街','8.3':'座椅','8.4':'垃圾桶','8.5':'护柱','8.6':'照明','8.7':'有轨电车站','8.8':'公交候车亭','3.2':'交错行道树','3.3':'中央分隔带树木','3.4':'耐旱植物','3.5':'构筑物遮荫','3.6':'市场遮荫','3.7':'滨海植物','7.2':'分离管线','7.3':'可开启盖板管槽','7.5':'中央生物滞留带','7.6':'防洪明渠','7.7':'树木雨水回用','6.1':'装卸车位','6.2':'摊贩区','6.3':'禁止路边停车','6.5':'摩托车与三轮车停放区','6.6':'路边微公园','6.7':'灵活夜市','9.3':'市场广场','9.4':'线性公园','9.5':'清真寺与公共建筑前广场','4.2':'铺装有轨电车道','4.3':'有轨电车与汽车混行','4.4':'有轨电车与自行车街道','4.5':'公交优先街道','4.6':'无车公交街道','2.1':'无障碍人行道','2.3':'市场人行道','2.4':'遮荫骑楼','2.5':'生物滞留人行道','2.6':'店面与装卸布置','5.4':'有轨电车交叉口','5.5':'市场过街','5.1':'抬高式人行横道','5.2':'信号灯交叉口','5.7':'受保护自行车交叉口','5.3':'紧凑型环岛','9.1':'社区广场','9.2':'口袋公园','10.1':'规则与审批',
c1:'完整街道布局',c2:'人行道与沿街界面',c3:'树木、树冠与遮荫',c4:'公交街道',c5:'交叉口与过街',c6:'市场、装卸与路缘',c7:'管线、排水与水',c8:'材料、设施与照明',c9:'广场与公园',c10:'规则与审批'}};
function u(k){return LANG!='en'&&UI[LANG][k]||k}
function nm(code,en){return LANG!='en'&&NM[LANG][code]||en}
function cn(n,en){return LANG!='en'&&NM[LANG]['c'+n]||en}
function esc(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}

/* ---------- pages ---------- */
var NAME={},CATOF={},REDIR={};CATS.forEach(function(c){c[2].forEach(function(it){NAME[it[0]]=it[1];CATOF[it[0]]=c;if(it[2])REDIR[it[0]]=it[2]})});
var cache={};function svgFor(code){if(!SC[code]){var pp=PG[code];if(pp&&pp.items)return itemSvg(pp.items[0]);if(pp&&pp.motifs)return motifTile(2,'#2f6f55','#3a7fb5');return''}if(!cache[code]){var sc=SC[code]();cache[code]=sc.plan?renderPlan(sc,code+' '+NAME[code]):render(sc,code+' '+NAME[code])}return cache[code]}
function link(code){return'<a href="#standards/'+code+'"><span class="code">'+code+'</span>'+esc(nm(code,NAME[code]))+'</a>'}
function badges(){return'<div class="bdg"><span class="tag tdr">'+u('Draft template')+' '+VER+' · '+VDATE+'</span><span class="tag">'+u('Not adopted by any authority')+'</span><span class="tag tnat">'+u('National')+'</span></div>'}
function crumbs(code){var h='<div class="crumbs"><button class="btn noprint" data-go="'+(SS.back||'national')+'" style="float:right;padding:6px 14px;font-size:14px">&lsaquo; '+u('Back to map')+'</button><a href="#standards">'+u('Street design templates')+'</a>';if(code){var c=CATOF[code];h+=' &rsaquo; '+c[0]+'. '+esc(cn(c[0],c[1]))+' &rsaquo; '+code}return h+'</div>'}
function trnote(){return LANG=='en'?'':'<p class="sm mut">'+u('Text note')+'</p>'}
function wcTable(){var h='<table class="zt"><tr><th>'+u('Width class')+'</th><th>'+u('Width')+'</th><th>'+u('Use')+'</th></tr>';Object.keys(WC).forEach(function(k){h+='<tr><td><b>'+k+'</b></td><td>'+WC[k][0]+'</td><td>'+WC[k][1]+'</td></tr>'});return h+'</table>'}
var GAL=['1.1','1.2','1.3','1.4','1.5','1.6','1.7','1.8','4.1','4.2','4.3','4.4','4.5','4.6'],GAL2=['5.1','5.2','5.3','5.4','5.5','5.7','9.1','9.2','9.3','9.4','9.5'],GAL4=['8.3','8.4','8.5','8.6','8.7','8.8'],GAL3=['2.1','2.2','2.3','2.4','2.5','2.6','3.1','3.2','3.3','3.4','3.5','3.6','3.7','6.1','6.2','6.3','6.4','6.5','6.6','6.7','7.2','7.3','7.4','7.5','7.6','7.7'];
function indexPage(){var h=crumbs()+'<h1 id="sth" tabindex="-1">'+u('Street design templates')+'</h1>'+badges()+'<p class="lead">A draft national library of street layouts and components for Somali cities. Each page shows what is mandatory, what is optional and which catalogue materials to use.</p>'+trnote();
function card(c){var p=PG[c];return'<a class="gc" href="#standards/'+c+'"><div class="paper lz" data-c="'+c+'" style="aspect-ratio:4/3"></div><div class="t"><span class="code">'+c+'</span><b>'+esc(nm(c,NAME[c]))+'</b>'+(p.review?' <span class="tag sm tdr">'+u('Needs local review')+'</span>':'')+'<div class="sm mut">'+(p.size?esc(p.size):p.cls.map(function(k){return k+' · '+WC[k][0]}).join(', '))+'</div></div></a>'}
h+='<h2>'+u('Street layouts')+'</h2><div class="gal">'+GAL.map(card).join('')+'</div><h2 style="margin-top:28px">'+u('Junctions, plazas and parks')+'</h2><div class="gal">'+GAL2.map(card).join('')+'</div><h2 style="margin-top:28px">'+u('Sidewalks and components')+'</h2><div class="gal">'+GAL3.map(card).join('')+'</div><h2 style="margin-top:28px">'+u('Furniture and lighting')+'</h2><div class="gal">'+GAL4.map(card).join('')+'</div>';
h+='<div class="g2" style="margin-top:28px"><div class="card"><h2>'+u('Width classes')+'</h2>'+wcTable()+'<p class="sm mut" style="margin-top:10px">Measured from property line to property line. See <a href="#standards/10.1">10.1</a> for how classes are applied.</p></div>';
h+='<div class="card"><h2>'+u('All categories')+'</h2><div class="cats">';CATS.forEach(function(c){h+='<section><h3>'+c[0]+'. '+esc(cn(c[0],c[1]))+'</h3><ul class="il">';c[2].forEach(function(it){if(PG[it[0]]||it[0]=='10.1')h+='<li>'+link(it[0])+'</li>';else if(it[2])h+='<li class="pl"><span class="code">'+it[0]+'</span>'+esc(it[1])+' · '+u('See')+' <a href="#standards/'+it[2]+'">'+it[2]+'</a></li>';else h+='<li class="pl"><span class="code">'+it[0]+'</span>'+esc(it[1])+' <span class="tag sm">'+u('Planned')+'</span></li>'});h+='</ul></section>'});h+='</div></div></div>';return h}
function matLinks(s){var seen={},o=[];(s.plan?s.areas:s.b).forEach(function(b){String(b.m).split(/,\s*/).forEach(function(m){if(m&&m!='—'&&!seen[m]&&/^[A-Z]+-\d+$/.test(m)){seen[m]=1;o.push(m)}})});s.calls.forEach(function(c){if(!seen[c.c]){seen[c.c]=1;o.push(c.c)}});return o}
function matChip(m){var r=MAT.filter(function(x){return x[0]==m})[0];return'<a class="tag mt" href="#standards/8.1"><i style="background:'+(r?r[5]:'#999')+'"></i>'+m+(r?' '+esc(r[1]):'')+'</a>'}
function page(code){if(REDIR[code])code=REDIR[code];if(code=='10.1')return rules();if(code=='8.1')return catalogue();var p=PG[code];if(!p)return indexPage();var s=SC[code]?SC[code]():null;
var h=crumbs(code)+'<h1 id="sth" tabindex="-1"><span class="code">'+code+'</span>'+esc(nm(code,NAME[code]))+'</h1>'+badges()+(p.review?'<p class="note rv"><b>'+u('Needs local review')+':</b> '+esc(p.review)+'</p>':'')+trnote();
if(s)h+='<figure class="paper big">'+svgFor(code)+'</figure><p class="sm mut">'+u('Illustrative')+'</p>';
if(p.items)h+='<div class="card" style="margin-top:16px"><h2>'+u('Catalogue items')+'</h2><div class="gal">'+p.items.map(function(c){var r=MAT.filter(function(x){return x[0]==c})[0]||[c,'','','',''];return'<div class="gc"><div class="paper">'+itemSvg(c)+'</div><div class="t"><span class="code">'+c+'</span><b>'+esc(r[1])+'</b><div class="sm mut">'+esc(r[2])+'</div><div class="sm">'+esc(r[4])+'</div></div></div>'}).join('')+'</div></div>';
if(p.motifs)h+='<div class="card" style="margin-top:16px"><h2>'+u('Example motifs')+'</h2><div class="gal">'+MOTIFS.map(function(m){return'<div class="gc"><div class="paper" style="padding:10px">'+motifTile(m[4],m[2],m[3])+'</div><div class="t"><b>'+esc(m[0])+'</b><div class="sm mut">'+esc(m[1])+'</div><div style="margin-top:6px"><i class="sw" style="background:'+m[2]+';width:18px;height:18px;margin-right:4px"></i><i class="sw" style="background:'+m[3]+';width:18px;height:18px"></i></div></div></div>'}).join('')+'</div><p class="sm mut" style="margin-top:10px">Where motifs go: bench end panels, the band near the top of bollards, a printed pattern on shelter glass, and paving insets at crossings and plazas.</p></div>';
h+='<div class="grid st"><div>';
h+='<div class="card"><h2>'+u('When to use')+'</h2><p>'+esc(p.use)+'</p>'+(p.note?'<p class="note"><b>'+u('Note')+':</b> '+esc(p.note)+'</p>':'')+'<h3>'+u('Where allowed')+'</h3><div>'+(p.size?'<span class="tag">'+u('Size')+': '+esc(p.size)+'</span>':'')+p.cls.map(function(k){return'<span class="tag">'+k+' · '+WC[k][0]+'</span>'}).join('')+p.ctx.map(function(c){return'<span class="tag tc">'+esc(c)+'</span>'}).join('')+'</div></div>';
if(s&&s.plan){h+='<div class="card"><h2>'+u('Key dimensions')+'</h2><table class="zt">'+(p.dims||[]).map(function(d){return'<tr><td>'+esc(d[0])+'</td><td><b>'+esc(d[1])+'</b></td></tr>'}).join('')+'</table></div>'}
else if(s){h+='<div class="card"><h2>'+u('Section (typical)')+'</h2>'+strip(s)+'<table class="zt"><tr><th>#</th><th>'+u('Zone')+'</th><th>'+u('Width')+'</th><th>'+u('Surface')+'</th></tr>';s.b.forEach(function(b,i){h+='<tr><td>'+(i+1)+'</td><td>'+esc(b.n)+'</td><td>'+(b.ext?'—':fmt(b.w)+' m')+'</td><td>'+esc(b.m)+'</td></tr>'});h+='<tr><td></td><td><b>'+u('total')+'</b></td><td><b>'+fmt(s.Wt)+' m</b></td><td></td></tr></table></div>'}
h+='</div><div>';
h+='<div class="card"><h2>'+u('Mandatory')+'</h2><ul class="ck m">'+p.mand.map(function(t){return'<li>'+esc(t)+'</li>'}).join('')+'</ul><h2>'+u('Optional')+'</h2><ul class="ck o">'+p.opt.map(function(t){return'<li>'+esc(t)+'</li>'}).join('')+'</ul></div>';
h+='<div class="card">'+(s||p.items?'<h3>'+u('Materials')+'</h3><div>'+(s?matLinks(s):[]).concat((p.items||[]).filter(function(c){return!s||matLinks(s).indexOf(c)<0})).map(matChip).join('')+'</div>':'')+'<dl style="margin-top:12px"><dt>'+u('Maintenance')+'</dt><dd>'+esc(p.maint)+'</dd><dt>'+u('Cost tier')+'</dt><dd>'+esc(p.cost)+'</dd><dt>'+u('Related')+'</dt><dd class="rl">'+p.rel.map(link).join('')+'</dd>'+'</dl><button class="btn noprint" onclick="window.print()">'+u('Print')+'</button></div>';
return h+'</div></div>'}
function catalogue(){var p=PG['8.1'],h=crumbs('8.1')+'<h1 id="sth" tabindex="-1"><span class="code">8.1</span>'+esc(nm('8.1',NAME['8.1']))+'</h1>'+badges()+trnote()+'<div class="card"><p>'+esc(p.use)+'</p><ul class="ck m">'+p.mand.map(function(t){return'<li>'+esc(t)+'</li>'}).join('')+'</ul></div>';
h+='<div class="card" style="margin-top:20px;overflow-x:auto"><table class="zt cat"><tr><th></th><th>'+u('Code')+'</th><th>'+u('Item')+'</th><th>'+u('Specification')+'</th><th>'+u('Colour')+'</th><th>'+u('Use')+'</th></tr>';MAT.forEach(function(m){h+='<tr><td><i class="sw" style="background:'+m[5]+'"></i></td><td><b>'+m[0]+'</b></td><td>'+esc(m[1])+'</td><td>'+esc(m[2])+'</td><td>'+esc(m[3])+'</td><td>'+esc(m[4])+'</td></tr>'});
h+='</table><p class="sm mut" style="margin-top:10px">Sizes and specifications are draft and need checking against what local precast yards can produce. '+esc(p.maint)+'</p><button class="btn noprint" onclick="window.print()">'+u('Print')+'</button></div>';return h}
function rules(){var h=crumbs('10.1')+'<h1 id="sth" tabindex="-1"><span class="code">10.1</span>'+esc(nm('10.1','Rules and approvals'))+'</h1>'+badges()+trnote()+'<div class="g2">';
h+='<div class="card"><h2>Status of this document</h2><p>Draft '+VER+', '+VDATE+'. Prepared by Somali Systems for discussion. It has not been adopted by any authority, and nothing in it is a legal requirement until it is adopted.</p><h3>How to read a page</h3><p><b>Mandatory</b> items must be met on any street built or rebuilt to these standards, unless an exception is approved. <b>Optional</b> items are recommended; the designer chooses them to suit the place.</p><h3>Levels</h3><p>Every item in this draft is national. City and district supplements have not been written.</p></div>';
h+='<div class="card"><h2>Existing streets</h2><p>The standards apply when a street is built or rebuilt. An existing street that does not meet them is not in breach just because it has been left as it is.</p><h2>Exceptions</h2><p>When a mandatory item cannot fit, the designer records which item it is, why it cannot be met, the alternative proposed and who approved it. Exceptions are published with the street record.</p><h2>Versions</h2><p>Every street design states the version it was designed to, for example “Designed to '+VER+'”. A later version does not change a design that has already been approved.</p></div>';
h+='<div class="card"><h2>'+u('Width classes')+'</h2>'+wcTable()+'</div></div>';return h}

/* ---------- sheet control ---------- */
var el=null,cur='';
SS.open=function(code){el=el||document.getElementById('std');if(!el)return;cur=code||'';var inn=document.getElementById('stdin');inn.innerHTML=code?page(code):indexPage();hydrate(inn);el.classList.add('on');el.setAttribute('aria-hidden','false');document.body.classList.add('lock');el.scrollTop=0;try{document.getElementById('sth').focus({preventScroll:true})}catch(e){}};
function hydrate(root){var L=[].slice.call(root.querySelectorAll('.lz'));function fill(d){if(d.dataset.done)return;d.dataset.done=1;d.innerHTML=svgFor(d.dataset.c);d.style.aspectRatio=''}
if(!window.IntersectionObserver){L.forEach(fill);return}var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){fill(e.target);io.unobserve(e.target)}})},{root:el,rootMargin:'300px'});L.forEach(function(d){io.observe(d)})}
SS.close=function(){el=el||document.getElementById('std');if(!el||!el.classList.contains('on'))return;el.classList.remove('on');el.setAttribute('aria-hidden','true');document.body.classList.remove('lock')};
SS.isOpen=function(){el=el||document.getElementById('std');return!!(el&&el.classList.contains('on'))};
SS.design=function(){};
SS.lang=function(l){LANG=l in UI||l=='en'?l:'en';SS.design();if(SS.isOpen())SS.open(cur)};
SS._render=function(code){return svgFor(code)};SS._page=page;SS._index=indexPage;
if(document.readyState!='loading')SS.design();else document.addEventListener('DOMContentLoaded',SS.design);
})();
