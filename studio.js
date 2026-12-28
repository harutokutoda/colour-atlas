// Preview studio: every template is drawn locally as SVG
let STU={pal:'terracotta-courtyard',tpl:'landing',style:'light'};
const R=(x,y,w,h,f,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const C=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const T=(x,y,s,size,f,o={})=>`<text x="${x}" y="${y}" font-size="${size}" fill="${f}" font-family="${o.serif?'Newsreader,Georgia,serif':'Figtree,system-ui,sans-serif'}" font-weight="${o.w||400}" text-anchor="${o.a||'start'}">${s}</text>`;
const Poly=(pts,f)=>`<polygon points="${pts}" fill="${f}"/>`;
function roles(p,style){
 const s=[...p.colors].sort((a,b)=>lum(a)-lum(b)),lo=s[0],hi=s.at(-1);
 const mid=s.length>2?s.slice(1,-1):s,vivid=[...mid].sort((a,b)=>hsl(b)[3]-hsl(a)[3]);
 const bgL=style==='dark'?lo:hi,strong=p.colors.filter(c=>ratio(c,bgL)>=2).sort((x,y)=>hsl(y)[3]-hsl(x)[3]);
 const a=style==='bold'?vivid[0]:strong[0]||vivid[0],b=vivid.find(c=>c!==a)||(s.length>2?lo:hi);
 const bg=style==='dark'?lo:style==='bold'?a:hi,soft=style==='dark'?hi:lo;
 const text=ratio(bg,soft)>=4.5?soft:ink(bg),acc=style==='bold'?(s.length>2?b:soft):a;
 return{bg,text,acc,a2:style==='bold'?soft:b,c:i=>p.colors[i%p.colors.length],on:x=>ink(x),lo,hi}}
const btn=(x,y,w,label,v)=>R(x,y,w,26,v.acc,4)+T(x+w/2,y+17,label,11,v.on(v.acc),{w:600,a:'middle'});
const lines=(x,y,w,n,f)=>Array.from({length:n},(_,i)=>`<rect x="${x}" y="${y+i*11}" width="${i===n-1?w*.6:w}" height="4" rx="2" fill="${f}" opacity=".45"/>`).join('');
const nav=v=>T(20,28,'Northfield',14,v.text,{serif:1,w:600})+[260,300,340].map(x=>R(x,22,28,5,v.text,2)).join('');
function room(v,items){return R(0,0,400,280,v.bg)+R(0,205,400,75,v.lo===v.bg?v.a2:v.lo)+R(0,201,400,4,v.a2)+items}
const win=(x,y,w,h,v)=>R(x,y,w,h,'#DDEBF3',3)+R(x+w/2-2,y,4,h,v.hi)+R(x,y+h/2-2,w,4,v.hi)+`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${v.hi}" stroke-width="5"/>`;
const plant=(x,y,v)=>C(x,y-30,14,v.c(3))+C(x-10,y-18,11,v.c(1))+C(x+10,y-18,11,v.c(2))+Poly(`${x-13},${y-12} ${x+13},${y-12} ${x+9},${y+10} ${x-9},${y+10}`,v.acc);
const TPL={
 'Websites':{
  landing:['Landing page',v=>R(0,0,400,280,v.bg)+nav(v)+T(20,92,'Make room for',26,v.text,{serif:1})+T(20,122,'good work.',26,v.text,{serif:1})+lines(20,138,170,3,v.text)+btn(20,180,96,'Get started',v)+R(220,60,160,150,v.a2,8)+C(300,135,46,v.acc)+[0,1,2].map(i=>R(20+i*123,226,114,40,v.c(i),6)).join('')],
  dashboard:['Dashboard',v=>R(0,0,400,280,v.bg)+R(0,0,80,280,v.a2)+[30,54,78,102].map(y=>R(14,y,50,6,v.on(v.a2),3)).join('')+T(96,28,'Overview',16,v.text,{serif:1,w:600})+[0,1,2].map(i=>R(96+i*100,42,90,52,v.c(i+1),6)+T(106+i*100,74,['128','42','97%'][i],18,v.on(v.c(i+1)),{w:600})).join('')+[40,70,55,100,82,120,96].map((h,i)=>R(100+i*40,250-h,24,h,i%2?v.acc:v.a2,3)).join('')+R(96,252,290,2,v.text)+T(96,270,'Example figures',9,v.text)],
  blog:['Blog',v=>R(0,0,400,280,v.bg)+nav(v)+R(20,44,360,96,v.a2,6)+C(320,92,30,v.acc)+Poly('20,140 110,80 200,140',v.c(2))+T(20,168,'Notes from a slow garden',18,v.text,{serif:1,w:600})+lines(20,180,360,4,v.text)+btn(20,236,80,'Read more',v)],
  shop:['E-commerce',v=>R(0,0,400,280,v.bg)+nav(v)+[0,1,2].map(i=>{const x=20+i*123;return R(x,46,114,130,v.c(i+1),6)+R(x+38,90,38,66,v.on(v.c(i+1)),8)+R(x+47,76,20,18,v.on(v.c(i+1)),3)+T(x,196,['Carafe','Vase','Bottle'][i],13,v.text,{serif:1,w:600})+T(x,214,['$24','$32','$18'][i],11,v.text)+btn(x,226,114,'Add to cart',v)}).join('')],
  portfolio:['Portfolio',v=>R(0,0,400,280,v.bg)+T(20,46,'Studio Rivers',26,v.text,{serif:1})+T(20,66,'Design and illustration',11,v.text)+R(20,84,180,176,v.acc,6)+C(110,172,48,v.a2)+R(212,84,168,84,v.a2,6)+Poly('232,160 296,100 360,160',v.c(3))+R(212,176,80,84,v.c(2),6)+R(300,176,80,84,v.c(4),6)]},
 'Branding':{
  logo:['Logo mockup',v=>R(0,0,400,280,v.bg)+C(200,108,62,v.acc)+Poly('160,134 196,74 232,134',v.on(v.acc))+Poly('196,134 220,98 244,134',v.a2)+T(200,210,'Highland & Co',26,v.text,{serif:1,a:'middle'})+T(200,232,'Goods for the road',11,v.text,{a:'middle'})],
  card:['Business card',v=>R(0,0,400,280,v.a2)+R(52,40,230,132,v.bg,8)+C(84,76,16,v.acc)+T(70,136,'Alex Morgan',17,v.text,{serif:1,w:600})+T(70,154,'hello@example.com',10,v.text)+R(128,122,230,132,v.acc,8)+T(243,194,'Morgan Studio',18,v.on(v.acc),{serif:1,a:'middle'})],
  board:['Brand identity board',v=>R(0,0,400,280,v.bg)+R(14,14,180,150,v.acc,4)+T(104,100,'Aa',64,v.on(v.acc),{serif:1,a:'middle'})+R(204,14,182,70,v.a2,4)+T(295,56,'Fieldnote',22,v.on(v.a2),{serif:1,a:'middle'})+Array.from({length:12},(_,i)=>C(220+(i%6)*30,108+Math.floor(i/6)*36,11,v.c(i))).join('')+[0,1,2,3,4].map(i=>R(14+i*75,176,70,66,v.c(i),4)+T(14+i*75,258,v.c(i),9,v.text)).join('')]},
 'Social media':{
  post:['Social post',v=>R(0,0,400,280,'none')+R(60,0,280,280,v.bg)+C(290,60,70,v.a2)+C(95,235,55,v.acc)+T(200,130,'New season',30,v.text,{serif:1,a:'middle'})+T(200,156,'arrives Friday',14,v.text,{a:'middle'})+btn(155,176,90,'See more',v)],
  banner:['Promotional banner',v=>R(0,0,400,280,'none')+R(0,70,400,140,v.bg)+Poly('250,70 400,70 400,210 210,210',v.acc)+T(24,122,'Summer sale',28,v.text,{serif:1})+T(24,144,'Up to 30% off this week',11,v.text)+btn(24,162,86,'Shop now',{...v})+C(320,140,42,v.a2)+T(320,147,'30%',20,v.on(v.a2),{w:600,a:'middle'})],
  cover:['Presentation cover',v=>R(0,0,400,280,'none')+R(0,28,400,225,v.bg)+R(0,28,14,225,v.acc)+T(40,126,'Where we go next',28,v.text,{serif:1})+T(40,150,'Annual planning review',12,v.text)+[0,1,2,3].map(i=>R(40+i*46,208,40,14,v.c(i+1))).join('')+C(350,75,24,v.a2)]},
 'Print':{
  poster:['Poster',v=>R(0,0,400,280,'none')+R(100,0,200,280,v.bg)+C(200,108,68,v.acc)+Poly('100,190 170,100 240,190',v.a2)+Poly('170,190 240,124 300,190',v.c(2))+T(200,222,'OPEN AIR',24,v.text,{serif:1,a:'middle'})+T(200,244,'Music by the lake',11,v.text,{a:'middle'})+T(200,262,'12 June, 5 pm',11,v.text,{a:'middle'})],
  invite:['Invitation',v=>R(0,0,400,280,v.a2)+R(90,16,220,248,v.bg,4)+`<rect x="102" y="28" width="196" height="224" fill="none" stroke="${v.acc}" stroke-width="2"/>`+C(200,62,12,v.acc)+T(200,108,'You are invited',12,v.text,{a:'middle'})+T(200,142,'Mira & Sam',28,v.text,{serif:1,a:'middle'})+R(170,160,60,2,v.acc)+T(200,188,'Saturday, 18 October',11,v.text,{a:'middle'})+T(200,208,'The Garden House',11,v.text,{a:'middle'})],
  editorial:['Editorial layout',v=>R(0,0,400,280,v.bg)+R(0,0,160,280,v.acc)+C(80,150,54,v.a2)+R(50,150,60,130,v.c(3))+T(180,48,'The quiet',26,v.text,{serif:1})+T(180,76,'coast',26,v.text,{serif:1})+lines(180,96,92,13,v.text)+lines(288,96,92,13,v.text)+R(180,250,200,2,v.acc)+T(380,268,'12',10,v.text,{a:'end'})]},
 'Interiors':{
  bedroom:['Bedroom',v=>room(v,win(34,36,90,90,v)+R(160,104,190,70,v.a2,10)+R(150,165,212,48,v.acc,8)+R(175,148,62,26,v.hi,8)+R(252,148,62,26,v.hi,8)+R(150,195,212,20,v.c(2))+R(156,213,8,18,v.lo)+R(348,213,8,18,v.lo)+R(100,178,40,42,v.c(3),3)+R(118,150,4,28,v.lo)+Poly('105,152 135,152 128,132 112,132',v.c(4)))],
  living:['Living room',v=>room(v,R(40,40,60,70,v.acc)+C(70,75,18,v.a2)+R(112,52,44,46,v.c(2))+R(80,138,220,56,v.a2,14)+R(66,166,248,48,v.a2,10)+R(98,160,90,36,v.c(2),8)+R(194,160,90,36,v.c(2),8)+R(108,148,34,30,v.acc,6)+R(84,212,8,14,v.lo)+R(288,212,8,14,v.lo)+`<ellipse cx="200" cy="248" rx="150" ry="20" fill="${v.c(3)}"/>`+R(150,228,100,8,v.acc,3)+plant(368,215,v))],
  kitchen:['Kitchen',v=>room(v,[0,1,2].map(i=>R(30+i*62,30,58,62,v.acc,3)+R(78+i*62,58,4,16,v.hi)).join('')+win(250,36,110,70,v)+Array.from({length:22},(_,i)=>R(30+(i%11)*31,108+Math.floor(i/11)*20,29,18,v.hi)).join('')+R(24,148,352,12,v.lo,2)+[0,1,2,3,4].map(i=>R(30+i*69,160,66,66,v.a2,3)+R(52+i*69,170,22,4,v.hi)).join('')+R(70,130,30,18,v.c(3),5)+C(200,140,9,v.c(2))+R(280,116,8,32,v.c(4),3))],
  bathroom:['Bathroom',v=>room(v,Array.from({length:40},(_,i)=>R(i%10*40+1,110+Math.floor(i/10)*23,38,21,v.a2)).join('')+C(285,72,38,'#DDEBF3')+`<circle cx="285" cy="72" r="38" fill="none" stroke="${v.acc}" stroke-width="5"/>`+R(248,140,76,18,v.hi,6)+R(256,158,60,62,v.acc,3)+R(282,124,5,16,v.lo)+`<path d="M30 160h170v24q0 38-38 38H68q-38 0-38-38z" fill="${v.hi}"/>`+R(24,154,182,9,v.hi,4)+R(52,220,10,12,v.lo)+R(168,220,10,12,v.lo)+R(352,120,30,60,v.c(3),4))],
  office:['Home office',v=>room(v,win(36,34,100,82,v)+R(250,48,120,6,v.lo)+[0,1,2,3,4].map(i=>R(258+i*14,22+i%2*6,11,26-i%2*6,v.c(i))).join('')+R(140,160,210,12,v.acc,2)+R(152,172,8,58,v.lo)+R(330,172,8,58,v.lo)+R(206,104,90,52,v.lo,4)+R(212,110,78,40,v.a2)+R(248,154,8,8,v.lo)+R(78,124,54,70,v.a2,10)+R(72,184,70,14,v.a2,6)+R(102,198,8,32,v.lo)+plant(324,148,v))],
  dining:['Dining room',v=>room(v,R(198,0,3,56,v.lo)+Poly('162,88 238,88 220,54 180,54',v.acc)+C(200,90,8,'#FFE9A8')+R(34,42,70,80,v.a2)+C(69,82,22,v.c(3))+[92,268].map(x=>R(x,128,40,70,v.a2,8)+R(x+4,198,6,32,v.lo)+R(x+30,198,6,32,v.lo)).join('')+R(108,168,184,12,v.acc,3)+R(128,180,8,54,v.lo)+R(264,180,8,54,v.lo)+`<ellipse cx="160" cy="166" rx="18" ry="4" fill="${v.hi}"/><ellipse cx="240" cy="166" rx="18" ry="4" fill="${v.hi}"/>`+R(192,142,16,26,v.c(2),5)+plant(360,215,v))]}
};
const tplFn=k=>Object.values(TPL).find(g=>g[k])[k];
PAGES.studio=app=>{
 const p=P.find(x=>x.id===STU.pal)||P[0],[name,draw]=tplFn(STU.tpl);
 app.innerHTML=title('Preview studio','See a palette at work. Pick a palette, a template and a style.')+`<div class="row"><label>Palette<select data-stu="pal">${palOptions(p.id)}</select></label><label>Template<select data-stu="tpl">${Object.entries(TPL).map(([g,o])=>`<optgroup label="${g}">${options(Object.entries(o).map(([k,v])=>[k,v[0]]),STU.tpl)}</optgroup>`).join('')}</select></label><label>Style<select data-stu="style">${options([['light','Light'],['dark','Dark'],['bold','Bold']],STU.style)}</select></label></div>
 <div class="stage" style="margin-top:14px"><svg viewBox="0 0 400 280" role="img" aria-label="${name} preview in ${esc(p.name)}">${draw(roles(p,STU.style))}</svg></div>
 <div class="row" style="margin:12px 0"><button type="button" class="btn" data-step="-1">← Previous</button><button type="button" class="btn" data-step="1">Next →</button><a class="btn" href="#p-${p.id}">Palette details</a></div>${strip(p.colors)}`;
};
document.addEventListener('change',e=>{const k=e.target.dataset.stu;if(k){STU[k]=e.target.value;render(true)}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-step]');if(b){const keys=Object.values(TPL).flatMap(o=>Object.keys(o));STU.tpl=keys[(keys.indexOf(STU.tpl)+ +b.dataset.step+keys.length)%keys.length];render(true)}});
render();
