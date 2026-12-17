/* Somali Systems: Heliwaa street inventory, draft structure v0.1 (9 Dec 2026).
   One record per mapped road way. Fields that need the LiDAR survey are shown as "Not surveyed", never as zero. */
(function(){
'use strict';
if(!window.G)return;
var VER='v0.1',VDATE='9 Dec 2026';
var O0=45.2,A0=1.9,K=Math.cos(2.08*Math.PI/180),M=111195;
function dec(f){var n=f.length/2,o=new Float64Array(n*2),x=f[0],y=f[1];o[0]=O0+x*1e-5;o[1]=A0+y*1e-5;for(var i=1;i<n;i++){x+=f[2*i];y+=f[2*i+1];o[2*i]=O0+x*1e-5;o[2*i+1]=A0+y*1e-5}return o}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fmt(n){return Math.round(n).toLocaleString('en-US')}
function dseg(qx,qy,ax,ay,bx,by){ax*=K;bx*=K;qx*=K;var dx=bx-ax,dy=by-ay,t=((qx-ax)*dx+(qy-ay)*dy)/(dx*dx+dy*dy||1e-18);t=t<0?0:t>1?1:t;return Math.hypot(qx-ax-t*dx,qy-ay-t*dy)*M}
function dline(x,y,p){var m=1e9;for(var i=2;i<p.length;i+=2)m=Math.min(m,dseg(x,y,p[i-2],p[i-1],p[i],p[i+1]));return m}

/* ---------- classification vocabulary ---------- */
var ROLE={
A:{n:'Corridor',d:'Cross-city route carrying through traffic and future trunk transit.',osm:'OSM trunk, primary',tpl:['4.1','4.2','4.6','1.4']},
B:{n:'District distributor',d:'Links neighbourhoods to the corridors; main local bus and trade routes.',osm:'OSM secondary, tertiary',tpl:['1.3','4.3','1.5','4.4']},
C:{n:'Local access',d:'Residential street serving the homes and shops along it.',osm:'OSM residential, unclassified',tpl:['1.1','1.6','1.8']},
D:{n:'Lane',d:'Narrow access, often too tight for two vehicles to pass.',osm:'OSM service, track',tpl:['1.1','1.2']},
E:{n:'Path',d:'Pedestrian only.',osm:'OSM footway, path',tpl:['1.2']},};
var PLACE=[['MKT','Market and commercial','Shops, stalls and trading frontage dominate.'],['RES','Residential','Mostly homes and compounds.'],['SCH','School frontage','A school entrance or boundary on the street.'],['HLT','Health frontage','A hospital or clinic on the street.'],['CIV','Mosque and civic','Mosque, government or community building frontage.'],['CST','Coastal','Faces the sea or the beach.'],['IND','Port and industrial','Warehouses, yards, port access.'],['SET','Settlement edge','Edge of an informal or displacement settlement.'],['OPN','Open land','Little or no built frontage.']];
var WIDTH=[['R1','under 6 m'],['R2','6 to 10 m'],['R3','10 to 15 m'],['R4','15 to 20 m'],['R5','20 to 30 m'],['R6','over 30 m']];
var SURF=[['ASP','Asphalt'],['CON','Concrete or pavers'],['GRV','Gravel'],['ERT','Earth or sand']];
var COND=[['1','Good'],['2','Fair'],['3','Poor'],['4','Failed']];
var FLAGS=[['Ponding','Standing water or flood marks after rain.'],['Encroachment','Structures or trading inside the right of way.'],['Poles','Poles, wires or meters in the walking zone.'],['Barriers','Blast walls, checkpoints or gates that narrow the usable width.'],['Tram','Derived: wide and flat enough for a tram template.']];
var MEAS=[['Right-of-way width','building face to building face; min, median and max per segment','mm'],['Carriageway width','kerb to kerb, or edge to edge where there is no kerb','mm'],['Footway width, left and right','clear walking width','mm'],['Kerb height','where kerbs exist','mm'],['Cross-fall','across the carriageway','%'],['Gradient','along the street','%'],['Cross-section spacing','one LiDAR section every 10 m','m'],['Measurement accuracy','stated for every value; widths published to the nearest cm','mm']];

/* ---------- records ---------- */
var HP=null;G.d.forEach(function(d){if(d[0]=='Heliwaa')HP=dec(d[1][0])});
var FAC=G.f.map(function(f){return{n:f[0],k:f[1],x:f[3],y:f[4]}});
var HWROLE={trunk:'A',trunk_link:'A',motorway:'A',motorway_link:'A',primary:'A',primary_link:'A',secondary:'B',secondary_link:'B',tertiary:'B',tertiary_link:'B',residential:'C',unclassified:'C',living_street:'C',road:'C',service:'D',track:'D',footway:'E',path:'E',pedestrian:'E',steps:'E',cycleway:'E',bridleway:'E'};
var PARTS=[];G.h.forEach(function(r){(PARTS[r[2]]=PARTS[r[2]]||[]).push(dec(r[1]))});
var R=(G.hm||[]).map(function(m,i){var ps=PARTS[i]||[],b=[1e9,1e9,-1e9,-1e9];ps.forEach(function(p){for(var j=0;j<p.length;j+=2){b[0]=Math.min(b[0],p[j]);b[1]=Math.min(b[1],p[j+1]);b[2]=Math.max(b[2],p[j]);b[3]=Math.max(b[3],p[j+1])}});
var rec={i:i,id:'HLW-'+('000'+(i+1)).slice(-4),osm:String(m[0]),hw:m[1],name:m[2],surf:m[3],L:m[4],lanes:m[5],width:m[6],sidewalk:m[7],lit:m[8],oneway:m[9],role:HWROLE[m[1]]||'C',ps:ps,b:b,fac:[]};
FAC.forEach(function(f){if(f.x<b[0]-.001||f.x>b[2]+.001||f.y<b[1]-.001||f.y>b[3]+.001)return;var d=1e9;ps.forEach(function(p){d=Math.min(d,dline(f.x,f.y,p))});if(d<=75)rec.fac.push({n:f.n,k:f.k,d:Math.round(d)})});
rec.place=rec.fac.some(function(f){return f.k=='e'})?'SCH':rec.fac.some(function(f){return f.k=='h'})?'HLT':'';
return rec});
var TOT={n:R.length,km:R.reduce(function(a,r){return a+r.L},0)/1000};
function surfClass(s){return /^(paved|asphalt|concrete|paving_stones|sett|chipseal)$/.test(s)?'P':/^(unpaved|compacted|gravel|fine_gravel|dirt|earth|ground|sand|mud)$/.test(s)?'U':''}
function surfText(s){var c=surfClass(s);return c=='P'?'Paved':c=='U'?'Unpaved':''}
function cnt(fn){return R.filter(fn).length}
function km(fn){return R.filter(fn).reduce(function(a,r){return a+r.L},0)/1000}

/* ---------- markup helpers ---------- */
var PEND='<span class="pend">Not surveyed</span>',NREC='<span class="pend">Not recorded</span>';
function ev(k){return k=='d'?'<span class="ev d">Derived · OSM</span>':k=='o'?'<span class="ev o">Observed</span>':'<span class="ev n">Awaiting survey</span>'}
function roleChip(r){return'<span class="rc r'+r+'">'+r+'</span>'}
function placeName(c){for(var i=0;i<PLACE.length;i++)if(PLACE[i][0]==c)return PLACE[i][1];return''}
function tplLinks(a){return a.map(function(c){return'<a class="tpl" href="#standards/'+c+'">'+c+' '+esc(TN[c]||'')+'</a>'}).join('')}
var TN={'1.1':'Shared street','1.2':'Pedestrian street','1.3':'Two-lane street','1.4':'Four-lane street','1.5':'Market street','1.6':'School street','1.7':'Coastal street','1.8':'Cycle street','4.1':'Grassy centre-running tram','4.2':'Paved tramway','4.3':'Tram mixed with cars','4.4':'Tram-and-cycle street','4.5':'Bus-priority street','4.6':'Car-free transit street'};

/* ---------- page ---------- */
var el,inn,sel=0,flt={role:'',place:'',surf:'',q:''},shown=30,cv,MS=null,hov=-1;
function rows(){var q=flt.q.trim().toLowerCase();return R.filter(function(r){if(flt.role&&r.role!=flt.role)return false;if(flt.surf&&surfClass(r.surf)!=(flt.surf=='N'?'':flt.surf))return false;if(flt.place=='none'&&r.place)return false;if(flt.place&&flt.place!='none'&&r.place!=flt.place)return false;if(q&&r.id.toLowerCase().indexOf(q)<0&&r.name.toLowerCase().indexOf(q)<0&&r.osm.indexOf(q)<0)return false;return true}).sort(function(a,b){var o={A:0,B:1,C:2,D:3,E:4};return o[a.role]-o[b.role]||b.L-a.L})}
function tiles(){var ab=km(function(r){return r.role=='A'||r.role=='B'}),nm=cnt(function(r){return!!r.name}),un=km(function(r){return surfClass(r.surf)=='U'});
return'<div class="tiles">'+
'<div class="tile"><b>'+fmt(TOT.n)+'</b><span>mapped street and path features in Heliwaa</span><i>OSM snapshot 30 Nov 2026, processed 1 Dec 2026</i></div>'+
'<div class="tile"><b>'+TOT.km.toFixed(1)+' km</b><span>mapped street and path network</span><i>'+ab.toFixed(1)+' km of it corridors and distributors (A and B)</i></div>'+
'<div class="tile"><b>'+Math.round(100*un/TOT.km)+'%</b><span>tagged unpaved in OSM, by length</span><i>Only '+fmt(nm)+' of '+fmt(TOT.n)+' features carry a name</i></div>'+
'<div class="tile pz"><b>0 km</b><span>scanned with LiDAR</span><div class="prog" role="img" aria-label="0 percent surveyed"><s style="width:0"></s></div><i>Survey planned</i></div></div>'}
function pilotCard(){var T={"en": {"t": "Choosing the pilot street together", "i": "We want to choose the pilot street, or a small group of streets, in Heliwaa together with district officials. On that street we would:", "l": ["<b>Assess needs</b> with district officials, so the platform is built around the decisions they make.", "<b>Capture the street and its buildings</b> with photos and video first, and LiDAR scanning in the longer term.", "<b>Support cadastral mapping</b> of plots and property boundaries.", "<b>Help with transit planning</b> and any other planning work the district needs."], "n": "This inventory of every street in Heliwaa is the starting point for that choice."}, "so": {"t": "Si wadajir ah u dooranno wadada tijaabada", "i": "Waxaan rabnaa inaan saraakiisha degmada la dooranno wadada tijaabada, ama koox yar oo wadooyin ah, ee Heliwaa. Wadadaas waxaan:", "l": ["<b>Qiimeyn baahiyeed</b> la samayno saraakiisha degmada, si madasha loogu dhiso go’aamada ay gaaraan.", "<b>Diiwaangelinno wadada iyo dhismayaasheeda</b>, marka hore sawirro iyo muuqaal, mustaqbalkana sahan LiDAR ah.", "<b>Taageero khariidaynta dhulka (cadastral)</b> ee goobaha iyo xuduudaha hantida.", "<b>Ka caawinno qorshaynta gaadiidka</b> iyo shaqo kasta oo qorshayn ah oo degmadu u baahato."], "n": "Diiwaankan oo ka kooban wado kasta oo Heliwaa ah ayaa ah barta laga bilaabayo doorashadaas."}, "zh": {"t": "共同选定试点街道", "i": "我们希望与区政府官员共同选定赫利瓦的试点街道（一条或一小组街道）。在该街道上，我们将：", "l": ["与区政府官员<b>开展需求评估</b>，围绕他们的决策需要打造平台。", "<b>采集街道及沿街建筑数据</b>：先用照片和视频，长期使用激光雷达（LiDAR）扫描。", "<b>协助地籍测绘</b>，包括地块与产权边界。", "<b>协助公共交通规划</b>以及区里需要的其他规划工作。"], "n": "这份涵盖赫利瓦每条街道的清单，是做出这一选择的起点。"}},L=document.documentElement.lang,t=T[L]||T.en;return '<div class="card" style="margin:20px 0;border-left:4px solid var(--br)"><h2>'+t.t+'</h2><p>'+t.i+'</p><ol>'+t.l.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ol><p class="sm mut" style="margin:8px 0 0">'+t.n+'</p></div>'}
function recordCard(){var r=R[sel],ro=ROLE[r.role];
var h='<div class="card" id="invrec"><div class="rh"><span class="rid">'+r.id+'</span>'+'</div>';
h+='<h2>'+(r.name?esc(r.name):'Unnamed in OpenStreetMap')+'</h2>';
h+='<div class="code" aria-label="Street type code">'+roleChip(r.role)+'<span class="cp'+(r.place?'':' q')+'">'+(r.place||'Place ?')+'</span><span class="cp q">Width ?</span><span class="cp q">'+(surfText(r.surf)?'OSM: '+surfText(r.surf).toLowerCase():'Surface ?')+'</span></div>';
h+='<table class="zt kv"><tbody>';
h+='<tr><th>Network role</th><td>'+r.role+' '+esc(ro.n)+'<br><span class="sm mut">OSM highway='+esc(r.hw)+'</span><br>'+ev('d')+'</td></tr>';
h+='<tr><th>Place</th><td>'+(r.place?esc(placeName(r.place))+'<br><span class="sm mut">'+r.fac.map(function(f){return esc(f.n)+' ('+f.d+' m)'}).join(', ')+'</span><br>'+ev('d'):'Not yet classified<br>'+ev('n'))+'</td></tr>';
h+='<tr><th>Length in Heliwaa</th><td>'+fmt(r.L)+' m<br>'+ev('d')+'</td></tr>';
h+='<tr><th>OSM way</th><td>'+r.osm+'</td></tr>';
h+='<tr><th>Right-of-way width</th><td>'+PEND+'</td></tr>';
h+='<tr><th>Carriageway width</th><td>'+(r.width?esc(r.width)+' m (OSM tag)<br>'+ev('d'):PEND)+'</td></tr>';
if(r.lanes)h+='<tr><th>Lanes</th><td>'+esc(r.lanes)+' (OSM tag)<br>'+ev('d')+'</td></tr>';
h+='<tr><th>Footways</th><td>'+(r.sidewalk?esc(r.sidewalk)+' (OSM tag)<br>'+ev('d'):PEND)+'</td></tr>';
h+='<tr><th>Surface</th><td>'+(r.surf?esc(surfText(r.surf)||r.surf)+' (OSM tag: '+esc(r.surf)+')<br>'+ev('d'):NREC)+'</td></tr>';
h+='<tr><th>Condition</th><td>'+PEND+'</td></tr>';
h+='<tr><th>Flags</th><td>'+PEND+'</td></tr>';
h+='</tbody></table>';
h+='<h3 style="margin-top:14px">Candidate templates</h3><p class="sm mut" style="margin-bottom:6px">Indicative, from network role only. Measured width decides which ones fit.</p><div>'+tplLinks(ro.tpl)+'</div>';
return h+'</div>'}
function tableRows(){var L=rows(),h='';L.slice(0,shown).forEach(function(r){h+='<tr data-i="'+r.i+'"'+(r.i==sel?' aria-selected="true"':'')+' tabindex="0"><td><b>'+r.id+'</b>'+(r.name?'<br><span class="sm mut">'+esc(r.name)+'</span>':'')+'</td><td>'+roleChip(r.role)+'</td><td>'+(r.place?esc(placeName(r.place)):'<span class="pend">Pending</span>')+'</td><td class="num">'+fmt(r.L)+'</td><td>'+PEND+'</td><td>'+(surfText(r.surf)||NREC)+'</td><td>'+PEND+'</td></tr>'});
return{h:h,n:L.length}}
function table(){var t=tableRows();
return'<div class="card"><h2>All streets</h2><div class="flt">'+
'<label>Role <select id="iRole"><option value="">All</option><option value="A">A Corridor</option><option value="B">B District distributor</option><option value="C">C Local access</option><option value="D">D Lane</option><option value="E">E Path</option></select></label>'+
'<label>Surface (OSM) <select id="iSurf"><option value="">All</option><option value="P">Paved</option><option value="U">Unpaved</option><option value="N">Not recorded</option></select></label>'+
'<label>Place <select id="iPlace"><option value="">All</option><option value="SCH">School frontage</option><option value="HLT">Health frontage</option><option value="none">Not yet classified</option></select></label>'+
'<label>Find <input id="iQ" type="search" placeholder="ID, name or OSM way"></label></div>'+
'<p class="sm mut" id="iCount" aria-live="polite">'+fmt(t.n)+' records</p>'+
'<div class="tw"><table class="zt it"><thead><tr><th>ID</th><th>Role</th><th>Place</th><th class="num">Length (m)</th><th>Width band</th><th>Surface</th><th>Condition</th></tr></thead><tbody id="iBody">'+t.h+'</tbody></table></div>'+
'<p style="margin:12px 0 0"><button class="btn" id="iMore"'+(t.n>shown?'':' hidden')+'>Show 30 more</button></p>'+
'<p class="sm mut" style="margin:10px 0 0">Each row is one mapped OSM highway way, clipped to Heliwaa. The survey will split ways into junction-to-junction segments and add a segment wherever the width band changes.</p></div>'}
function axes(){
var rl=['A','B','C','D','E'].map(function(k){var o=ROLE[k],n=fmt(cnt(function(r){return r.role==k}))+' ways, '+km(function(r){return r.role==k}).toFixed(1)+' km';return'<tr><td>'+roleChip(k)+'</td><td><b>'+o.n+'</b><br><span class="sm mut">'+o.d+'</span></td><td class="sm">'+o.osm+'</td><td class="sm">'+n+'</td></tr>'}).join('');
var pl=PLACE.map(function(p){var n=p[0]=='SCH'||p[0]=='HLT'?cnt(function(r){return r.place==p[0]})+' so far':'Pending';return'<tr><td><span class="cp">'+p[0]+'</span></td><td><b>'+p[1]+'</b><br><span class="sm mut">'+p[2]+'</span></td><td class="sm">'+n+'</td></tr>'}).join('');
var wd=WIDTH.map(function(w){return'<tr><td><span class="cp">'+w[0]+'</span></td><td>'+w[1]+'</td></tr>'}).join('');
var sf=SURF.map(function(s){return'<tr><td><span class="cp">'+s[0]+'</span></td><td>'+s[1]+'</td></tr>'}).join('');
var cd=COND.map(function(s){return'<tr><td><span class="cp">'+s[0]+'</span></td><td>'+s[1]+'</td></tr>'}).join('');
var fl=FLAGS.map(function(f){return'<li><b>'+f[0]+':</b> '+f[1]+'</li>'}).join('');
return'<h2 style="margin-top:28px" id="iax">How streets are classified</h2><p class="lead" style="margin-bottom:14px">Each street gets a short type code built from four independent axes, for example <span class="code il">'+roleChip('B')+'<span class="cp">MKT</span><span class="cp">R3</span><span class="cp">ERT</span></span>: a district distributor with market frontage, 10 to 15 m wide, earth surface. The code describes the street as it is. Design templates describe what it could become.</p>'+
'<div class="g2 ax"><div class="card"><h3>1. Network role</h3><p class="sm mut">What the street does in the network. Assigned from the OSM highway tag today; to be confirmed in the field.</p><table class="zt"><thead><tr><th>Code</th><th>Role</th><th>OSM start point</th><th>Heliwaa (OSM)</th></tr></thead><tbody>'+rl+'</tbody></table></div>'+
'<div class="card"><h3>2. Place</h3><p class="sm mut">What fronts the street. Dominant frontage, with secondary tags allowed.</p><table class="zt"><thead><tr><th>Code</th><th>Place</th><th>Heliwaa today</th></tr></thead><tbody>'+pl+'</tbody></table></div>'+
'<div class="card"><h3>3. Physical form</h3><p class="sm mut">Measured from the LiDAR and imagery survey.</p><div class="g3"><div><h4>Right-of-way width</h4><table class="zt"><tbody>'+wd+'</tbody></table></div><div><h4>Surface</h4><table class="zt"><tbody>'+sf+'</tbody></table><h4 style="margin-top:10px">Condition</h4><table class="zt"><tbody>'+cd+'</tbody></table></div></div></div>'+
'<div class="card"><h3>4. Constraint flags</h3><p class="sm mut">Recorded as yes, no or partial for each segment.</p><ul>'+fl+'</ul></div></div>'}
function fields(){return'<div class="card" style="margin-top:20px"><h2>LiDAR measurements per segment</h2><p class="sm mut">Stored in millimetres with a stated accuracy for every value. Mobile LiDAR is typically accurate to about 1 to 3 cm, so published widths are rounded to the nearest centimetre.</p><div class="tw"><table class="zt"><thead><tr><th>Field</th><th>Definition</th><th>Unit</th><th>Status</th></tr></thead><tbody>'+
MEAS.map(function(m){return'<tr><td><b>'+m[0]+'</b></td><td class="sm">'+m[1]+'</td><td>'+m[2]+'</td><td>'+PEND+'</td></tr>'}).join('')+'</tbody></table></div></div>'}
function page(){return'<div class="crumbs"><button class="btn" data-go="district" style="float:right;padding:6px 14px;font-size:14px">&lsaquo; Back to map</button><button data-go="national">Somalia</button> &rsaquo; <button data-go="home">Mogadishu</button> &rsaquo; <button data-go="district">Heliwaa</button> &rsaquo; Street inventory</div>'+
'<h1 id="invh" tabindex="-1">Heliwaa street inventory</h1><p class="lead">One record for every street in the pilot district. Today each record holds what OpenStreetMap already tells us. Width, surface and condition stay empty until the LiDAR and imagery survey.</p><div class="bdg"><span class="tag tdr">Draft structure '+VER+' · '+VDATE+'</span><span class="tag">Categories will be revised after the first survey</span></div>'+
pilotCard()+tiles()+
'<div class="grid" style="margin-top:20px"><div class="card"><h2>Network role</h2><div class="mapwrap"><canvas id="cvI" role="img" aria-label="Map of Heliwaa streets coloured by network role. Select a street to open its record."></canvas></div><div class="lg"><span><i class="ln" style="background:var(--m2);height:5px"></i>A Corridor</span><span><i class="ln" style="background:var(--m1);height:3px"></i>B District distributor</span><span><i class="ln" style="background:var(--m0);height:2px"></i>C Local access</span><span><i class="ln" style="background:none;border-top:2px dashed var(--m0);height:0"></i>D Lane and E Path</span><span><i class="ln" style="background:var(--fut);height:5px"></i>Selected</span></div><p class="sm mut" style="margin:8px 0 0">Select any street on the map or in the table.</p></div><div id="invrecw">'+recordCard()+'</div></div>'+
table()+axes()+fields()+
'<div class="card" style="margin-top:20px"><b>Sources.</b> <span class="sm mut">&copy; OpenStreetMap contributors (ODbL 1.0). Streets: OSM Somalia snapshot of 30 November 2026, obtained through Geofabrik, processed and validated 1 December 2026; every highway way clipped to the Heliwaa working boundary. Facilities: an earlier HOT extract of OSM. District boundary: OCHA COD-AB, simplified. Facility frontage: OSM health and education points within 75 m of the street, status unverified. Lengths are ellipsoidal centreline lengths from the validated extract, not lane lengths. Not mapped does not mean absent.</span>'+
'<div class="lg"><span>'+ev('o')+' measured in the field</span><span>'+ev('d')+' computed from existing data</span><span>'+ev('n')+' empty until the survey</span></div></div>'}

/* ---------- map ---------- */
function css(v){return getComputedStyle(document.documentElement).getPropertyValue(v).trim()}
function fitMap(){var r=cv.getBoundingClientRect(),d=window.devicePixelRatio||1;if(!r.width)return;cv.width=r.width*d;cv.height=r.height*d;var c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);
var b=[1e9,1e9,-1e9,-1e9];for(var i=0;i<HP.length;i+=2){b[0]=Math.min(b[0],HP[i]);b[1]=Math.min(b[1],HP[i+1]);b[2]=Math.max(b[2],HP[i]);b[3]=Math.max(b[3],HP[i+1])}
var z=Math.min((r.width-30)/((b[2]-b[0])*K),(r.height-30)/(b[3]-b[1]));MS={W:r.width,H:r.height,z:z,cx:(b[0]+b[2])/2,cy:(b[1]+b[3])/2};drawMap()}
function px(x,y){return[(x-MS.cx)*K*MS.z+MS.W/2,(MS.cy-y)*MS.z+MS.H/2]}
function pth(c,p,close){var a=px(p[0],p[1]);c.moveTo(a[0],a[1]);for(var i=2;i<p.length;i+=2){a=px(p[i],p[i+1]);c.lineTo(a[0],a[1])}if(close)c.closePath()}
function pthR(c,r){r.ps.forEach(function(p){pth(c,p)})}
function drawMap(){if(!MS||!cv)return;var c=cv.getContext('2d'),W=MS.W,H=MS.H;c.clearRect(0,0,W,H);c.lineJoin=c.lineCap='round';
c.fillStyle=css('--land')||'#eaf1f9';c.fillRect(0,0,W,H);c.beginPath();pth(c,HP,1);c.fillStyle=css('--card');c.fill();c.strokeStyle=css('--br');c.lineWidth=1.5;c.stroke();
c.save();c.beginPath();pth(c,HP,1);c.clip();var st={E:[css('--m0'),.8,[3,3]],D:[css('--m0'),1,[4,3]],C:[css('--m0'),1,[]],B:[css('--m1'),2.6,[]],A:[css('--m2'),4,[]]};['E','D','C','B','A'].forEach(function(k){c.beginPath();c.strokeStyle=st[k][0];c.lineWidth=st[k][1];c.setLineDash(st[k][2]);R.forEach(function(r){if(r.role==k)pthR(c,r)});c.stroke()});c.setLineDash([]);
FAC.forEach(function(f){var a=px(f.x,f.y);if(a[0]<0||a[1]<0||a[0]>W||a[1]>H)return;c.beginPath();c.arc(a[0],a[1],3,0,7);c.fillStyle=f.k=='h'?css('--fpk'):css('--fcy');c.fill()});
c.restore();if(hov>=0&&hov!=sel){c.beginPath();pthR(c,R[hov]);c.strokeStyle=css('--ink');c.lineWidth=4;c.stroke()}
c.beginPath();pthR(c,R[sel]);c.strokeStyle=css('--fut');c.globalAlpha=.3;c.lineWidth=12;c.stroke();c.globalAlpha=1;c.lineWidth=4.5;c.stroke()}
function pick(x,y){var best=-1,bd=10;R.forEach(function(r){r.ps.forEach(function(p){for(var i=2;i<p.length;i+=2){var a=px(p[i-2],p[i-1]),b=px(p[i],p[i+1]),dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy);if(d<bd){bd=d;best=r.i}}})});return best}

/* ---------- behaviour ---------- */
function select(i,fromTable){sel=i;var w=inn.querySelector('#invrecw');if(w)w.innerHTML=recordCard();[].forEach.call(inn.querySelectorAll('#iBody tr'),function(t){t.setAttribute('aria-selected',t.dataset.i==i)});drawMap();try{history.replaceState(null,'','#inventory/'+R[i].id)}catch(e){}
if(fromTable){var m=inn.querySelector('#cvI');if(m)m.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'})}}
function refreshTable(){var t=tableRows();inn.querySelector('#iBody').innerHTML=t.h;inn.querySelector('#iCount').textContent=fmt(t.n)+(t.n==1?' record':' records');inn.querySelector('#iMore').hidden=t.n<=shown}
function wire(){cv=inn.querySelector('#cvI');
cv.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect(),h=pick(e.clientX-r.left,e.clientY-r.top);cv.style.cursor=h>=0?'pointer':'default';if(h!=hov){hov=h;drawMap()}});
cv.addEventListener('pointerleave',function(){hov=-1;drawMap()});
cv.addEventListener('click',function(e){var r=cv.getBoundingClientRect(),h=pick(e.clientX-r.left,e.clientY-r.top);if(h>=0)select(h)});
inn.querySelector('#iRole').onchange=function(e){flt.role=e.target.value;shown=30;refreshTable()};
inn.querySelector('#iSurf').onchange=function(e){flt.surf=e.target.value;shown=30;refreshTable()};
inn.querySelector('#iPlace').onchange=function(e){flt.place=e.target.value;shown=30;refreshTable()};
inn.querySelector('#iQ').oninput=function(e){flt.q=e.target.value;shown=30;refreshTable()};
inn.querySelector('#iMore').onclick=function(){shown+=30;refreshTable()};
var tb=inn.querySelector('#iBody');tb.addEventListener('click',function(e){var t=e.target.closest('tr');if(t)select(+t.dataset.i,1)});tb.addEventListener('keydown',function(e){if(e.key=='Enter'||e.key==' '){var t=e.target.closest('tr');if(t){e.preventDefault();select(+t.dataset.i,1)}}});
requestAnimationFrame(fitMap)}
var INV={back:null};window.INV=INV;
INV.open=function(arg){el=el||document.getElementById('inv');inn=document.getElementById('invin');if(!el)return;
if(arg){var m=/HLW-(\d+)/i.exec(arg);if(m&&R[+m[1]-1])sel=+m[1]-1}
inn.innerHTML=page();wire();el.classList.add('on');el.setAttribute('aria-hidden','false');document.body.classList.add('lock');el.scrollTop=0;try{document.getElementById('invh').focus({preventScroll:true})}catch(e){}};
INV.close=function(){el=el||document.getElementById('inv');if(!el||!el.classList.contains('on'))return;el.classList.remove('on');el.setAttribute('aria-hidden','true');document.body.classList.remove('lock')};
INV.isOpen=function(){el=el||document.getElementById('inv');return!!(el&&el.classList.contains('on'))};
window.addEventListener('resize',function(){if(INV.isOpen())fitMap()});
new MutationObserver(function(){if(INV.isOpen())drawMap()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
})();
