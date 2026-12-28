// name | colours | style categories | moods | description

const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function hsl(h){const[r,g,b]=rgb(h).map(v=>v/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2;let H=0;
 if(d){H=M===r?(g-b)/d%6:M===g?(b-r)/d+2:(r-g)/d+4;H=(H*60+360)%360}
 return[Math.round(H),Math.round(d?d/(1-Math.abs(2*l-1))*100:0),Math.round(l*100),d]}
const lum=h=>{const[r,g,b]=rgb(h).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const ink=h=>ratio(h,'#000000')>=ratio(h,'#FFFFFF')?'#000000':'#FFFFFF';
const rgbS=h=>`rgb(${rgb(h).join(', ')})`,hslS=h=>{const[a,b,c]=hsl(h);return`hsl(${a}, ${b}%, ${c}%)`};

const NAMES=`000000 Black,FFFFFF White,808080 Grey,C0C0C0 Silver,36454F Charcoal,708090 Slate,F5F5DC Beige,FFFDD0 Cream,FAF0E6 Linen,D2B48C Tan,C19A6B Camel,8B4513 Saddle Brown,4E3524 Coffee,A0522D Sienna,CC5500 Burnt Orange,E2725B Terracotta,B7410E Rust,FF7F50 Coral,FA8072 Salmon,FFCBA4 Peach,FFA500 Orange,FFBF00 Amber,DAA520 Goldenrod,D4AF37 Gold,FFD700 Sunflower,FFFF66 Lemon,F0E68C Khaki,808000 Olive,6B8E23 Olive Green,9ACD32 Yellow Green,BFFF00 Lime,228B22 Forest Green,355E3B Hunter Green,014421 Deep Green,50C878 Emerald,9CAF88 Sage,98FF98 Mint,2E8B57 Sea Green,008080 Teal,40E0D0 Turquoise,00FFFF Cyan,87CEEB Sky Blue,ADD8E6 Light Blue,4682B4 Steel Blue,0077B6 Ocean Blue,4169E1 Royal Blue,0000CD Blue,000080 Navy,191970 Midnight Blue,4B0082 Indigo,8A2BE2 Violet,800080 Purple,E6E6FA Lavender,C8A2C8 Lilac,8E4585 Plum,4A1942 Aubergine,FF00FF Magenta,FF1493 Deep Pink,FF69B4 Hot Pink,FFC0CB Pink,FFE4E1 Blush,DC143C Crimson,FF0000 Red,800000 Maroon,722F37 Wine,B76E79 Rose,E0FBFC Ice,8A8175 Taupe,DCD3C6 Oatmeal`.split(',').map(s=>['#'+s.slice(0,6),s.slice(7)]);
const nameCache={};
function lab(h){const[r,g,b]=rgb(h).map(v=>(v/=255)>.04045?((v+.055)/1.055)**2.4:v/12.92);const f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;
 const x=f((r*.4124+g*.3576+b*.1805)/.95047),y=f(r*.2126+g*.7152+b*.0722),z=f((r*.0193+g*.1192+b*.9505)/1.08883);return[116*y-16,500*(x-y),200*(y-z)]}
const NL=NAMES.map(([h,n])=>[lab(h),n]);
function cname(h){if(!nameCache[h]){const a=lab(h);nameCache[h]=NL.reduce((p,[b,n])=>{const d=(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;return d<p[0]?[d,n]:p},[1e9,''])[1]}return nameCache[h]}
function family(h){const[H,S,L,d]=hsl(h);if(d<.1||L>95||L<8)return'Neutral';if(H>=15&&H<50&&(L<45||S<45))return'Brown';
 if(H<15||H>=345)return L>72?'Pink':'Red';return H<42?'Orange':H<68?'Yellow':H<160?'Green':H<195?'Teal':H<250?'Blue':H<300?'Purple':'Pink'}

function normHex(v){let h=String(v).trim().replace(/^#/,'');if(/^[0-9a-f]{3}$/i.test(h))h=[...h].map(c=>c+c).join('');return/^[0-9a-f]{6}$/i.test(h)?'#'+h.toUpperCase():null}
const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'palette';
function build(o,n){
 const colors=o.colors,hs=colors.map(hsl),avg=k=>hs.reduce((a,c)=>a+c[k],0)/hs.length,L=avg(2),S=avg(1);
 let t=0;hs.forEach(([H,,,d])=>{t+=(H<75||H>=315?1:H>=150&&H<290?-1:0)*d});
 const tone=t>.25?'Warm':t<-.25?'Cool':'Balanced',light=L>=66?'Light':L<=40?'Dark':'Medium';
 const style=hs.every(c=>c[2]>=65)&&S>=30?'Pastel':S>=60&&L>30&&L<72?'Vibrant':'';
 const categories=[...new Set([...(o.categories||[]),tone,light,style].filter(c=>c&&c!=='Balanced'&&c!=='Medium'))];
 const moods=o.moods||[],tags=[...new Set([...(o.tags||[]),...moods,...colors.map(family),...o.name.split(' ').filter(w=>w.length>3)].map(s=>s.toLowerCase()))];
 return{id:o.id||slug(o.name),n,name:o.name,colors,description:o.description||'',categories:categories.length?categories:['Classic'],moods,tags:[...new Set([...tags,...(o.names||[]).map(s=>s.toLowerCase())])],group:o.local?'Yours':o.group||'Colour Atlas',names:o.names,tone,light,style,
  families:[...new Set(colors.map(family))],source:o.source||'Original palette by Colour Atlas',licence:o.licence||'Original work',local:!!o.local}}
const BASE=RAW.split('\n').map((line,i)=>{const[name,cols,cats,moods,description]=line.split('|');return build({name,colors:cols.split(',').map(c=>'#'+c),categories:cats.split(','),moods:moods.split(','),description},i+1)});
EXPERT.forEach(o=>BASE.push(build(o,BASE.length+1)));
const P=[...BASE];
let CATS='Warm,Cool,Pastel,Vintage,Earthy,Minimalist,Luxury,Romantic,Nature,Modern,Retro,Neutral,Monochromatic,Vibrant,Dark,Light,Seasonal'.split(',');
const MOODS=[...new Set(P.flatMap(p=>p.moods))].sort();
const FAM={Red:'#c62f2f',Orange:'#ea7a1a',Yellow:'#f2cc2c',Green:'#3c9a55',Teal:'#168c8c',Blue:'#2f63c4',Purple:'#7a45b5',Pink:'#e770a0',Brown:'#8a5a3b',Neutral:'#9a9d9c'};

const store={get(k,d){try{return JSON.parse(localStorage.getItem('atlas.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('atlas.'+k,JSON.stringify(v))}catch{}}};
let favs=new Set(store.get('favs',[])),views=store.get('views',{});
const F={q:'',count:'',tone:'',light:'',style:'',cat:'',mood:'',fam:'',sort:'rec',src:'',limit:24,all:[],any:[],none:[],near:'15',readable:'',fav:''};
const resetF=()=>Object.assign(F,{src:'',all:[],any:[],none:[],near:'15',readable:'',fav:'',q:'',count:'',tone:'',light:'',style:'',cat:'',mood:'',fam:'',limit:24});

let tt;function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,1600)}
function copy(text){const fail=()=>{open(`<h3>Copy this</h3><pre>${esc(text)}</pre>`)};
 try{navigator.clipboard.writeText(text).then(()=>toast(text.length<=24?'Copied '+text:'Copied'),fail)}catch{fail()}}
function open(html){const d=$('#dlg');d.innerHTML=html+'<button class="btn" data-close type="button" style="width:100%;margin-top:10px">Close</button>';if(!d.open)d.showModal()}
const vals=h=>[['HEX',h],['RGB',rgbS(h)],['HSL',hslS(h)]].map(([k,v])=>`<button type="button" class="val" data-copy="${v}" aria-label="Copy ${k} ${v}"><span>${v}</span><span>Copy ${k}</span></button>`).join('');
const swatches=p=>p.colors.map(c=>`<button type="button" style="background:${c};color:${ink(c)}" data-color="${c}" aria-label="${cname(c)} ${c}" title="${c}"></button>`).join('');
const favBtn=(p,cls='btn fav')=>{const on=favs.has(p.id);return`<button type="button" class="${cls}" data-fav="${p.id}" aria-pressed="${on}" aria-label="${on?'Remove from':'Add to'} favourites">${on?'♥':'♡'}</button>`};
const card=p=>`<article class="pal"><div class="sw">${swatches(p)}</div><div class="info"><h3><a href="#p-${p.id}">${esc(p.name)}</a></h3>
<small>${p.colors.length} colours · ${esc(p.group)}</small><div class="acts">${favBtn(p)}<button type="button" class="btn" data-copy="${p.colors.join(', ')}">Copy all</button><a class="btn" href="#p-${p.id}">View</a></div></div></article>`;
const grid=l=>`<div class="grid">${l.map(card).join('')}</div>`;
const sec=(title,body,link)=>`<section><div class="head"><h2>${title}</h2>${link||''}</div>${body}</section>`;

// random picks for the home page: new on each load, Home tap or Shuffle; kept when you press Back
let homePick=null;
const sample=(list,n)=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)};
function deal(){const by=g=>P.filter(p=>p.group===g);
 const wada=sample(by('Sanzo Wada').filter(p=>p.colors.length>2),8);
 homePick={hero:wada[0],featured:sample([...wada.slice(1),...sample(by('Cynthia Brewer').filter(p=>p.colors.length<=8),1)],8),originals:sample(by('Colour Atlas'),4)}}
function home(){
 if(!homePick)deal();
 const hero=homePick.hero;
 const popular=P.filter(p=>views[p.id]).sort((a,b)=>views[b.id]-views[a.id]).slice(0,4);
 const picks=store.get('featured',[]).map(id=>P.find(p=>p.id===id)).filter(Boolean),featured=picks.length?picks.slice(0,8):homePick.featured;
 const chips=(list,key,dot)=>`<div class="chips">${list.map(x=>`<a href="#library" data-set="${key}:${esc(x)}">${dot?`<i class="dot" style="background:${FAM[x]}"></i>`:''}${esc(x)}</a>`).join('')}</div>`;
 return`<div class="hero"><div><h1>A world of colour, <em>one palette</em> at a time.</h1>
 <p>${P.length} palettes to search, save and export, including combinations by Sanzo Wada and Cynthia Brewer.</p>
 <form class="search" id="hsearch"><input type="search" id="hq" placeholder="Try “teal”, “cosy” or #E76F51" aria-label="Search palettes"><button class="btn">Search</button></form>
 <div class="cta"><a class="btn main" href="#library" data-set="reset:">Explore palettes</a><a class="btn" href="#random">Surprise me</a></div></div><figure class="plate"><div class="bands">${swatches(hero)}</div><figcaption><span>Random pick</span><a href="#p-${hero.id}">${hero.name} →</a></figcaption></figure></div>`
 +sec('Recommended: made by experts',grid(featured),'<div class="acts"><button type="button" class="btn" data-shuffle>Shuffle</button><a class="btn" href="#library" data-set="reset:">See all</a></div>')
 +sec('Colour tools',toolCards(),'<a href="#tools">All tools</a>')
 +sec('Popular on this device',popular.length?grid(popular):'<p class="empty">Open a few palettes and the ones you visit most will appear here.</p>')
 +sec('Colour Atlas originals',grid(homePick.originals),'<a href="#library" data-set="reset:">See all</a>')
 +sec('Explore by colour',`<div class="famgrid">${Object.keys(FAM).map(f=>`<a href="#library" data-set="fam:${f}"><i style="background:${FAM[f]}"></i>${f}</a>`).join('')}</div>`)
 +sec('Explore by mood',chips(MOODS,'mood'))
 +sec('Explore by category',chips(CATS,'cat'))
 +sec('Discover at random',discover());
}

const opt=(key,label,list)=>`<label>${label}<select id="f-${key}" data-f="${key}">${list.map(([v,t])=>`<option value="${esc(v)}"${F[key]===v?' selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
const any=l=>[['','Any'],...l.map(x=>[x,x])];
function library(){
 const hasViews=Object.keys(views).length;
 return`<h2>Palette library</h2><div class="search" style="margin-top:16px"><input type="search" id="q" value="${esc(F.q)}" placeholder="Name, HEX, colour, category or tag" aria-label="Search palettes"><button type="button" class="btn" id="ftoggle">Filters</button></div>
 <div class="lib"><div class="filters" id="filters">
 ${opt('sort','Sort',[['rec','Recommended'],['new','Recently added'],['az','Alphabetical'],['rand','Random'],['saved','Saved first'],...(hasViews?[['views','Most viewed here']]:[])])}
 ${opt('src','Made by',[['','Anyone'],['Sanzo Wada','Sanzo Wada'],['Cynthia Brewer','Cynthia Brewer'],['Colour Atlas','Colour Atlas originals'],['Yours','You']])}
 ${ruleBox('all','Must have (every one)')}${ruleBox('any','Has at least one of')}${ruleBox('none','Leave out')}
 ${opt('near','HEX matching',[['0.5','Exact only'],['15','Similar shades'],['28','Loosely similar']])}
 ${opt('readable','Readable text pair',[['','Any'],['AA','Passes AA'],['AAA','Passes AAA']])}
 ${opt('fav','Show',[['','All palettes'],['Yes','Favourites only']])}
 ${opt('count','Number of colours',[['','Any'],['2','2'],['3','3'],['4','4'],['5','5'],['6','6 or more']])}
 ${opt('fam','Colour family',any(Object.keys(FAM)))}
 ${opt('cat','Category',any(CATS))}
 ${opt('mood','Mood',any(MOODS))}
 ${opt('tone','Temperature',any(['Warm','Cool','Balanced']))}
 ${opt('light','Lightness',any(['Light','Medium','Dark']))}
 ${opt('style','Intensity',any(['Pastel','Vibrant']))}
 <button type="button" class="btn" data-set="reset:">Clear filters</button></div>
 <div style="min-width:0"><div id="active" class="chips"></div><div id="results"></div></div></div>`;
}
let order=[];const reshuffle=()=>order=[...P].sort(()=>Math.random()-.5);
const RULE_NAMES={all:'Must have',any:'One of',none:'Without'};
const ruleChips=k=>F[k].map((v,i)=>`<button type="button" class="chip-x" data-unpick="${k}:${i}" aria-label="Remove ${v}"><i class="dot" style="background:${FAM[v]||v}"></i> ${v} ✕</button>`).join('');
const ruleBox=(k,label)=>`<fieldset class="rule"><legend>${label}</legend>
 <select data-pick="${k}" aria-label="${label}: colour family"><option value="">Add a colour family…</option>${Object.keys(FAM).map(f=>`<option>${f}</option>`).join('')}</select>
 <div class="rule-hex"><input type="color" id="hex-${k}" value="#2f63c4" aria-label="${label}: exact colour"><button type="button" class="btn" data-addhex="${k}">Add this shade</button></div>
 <div class="chips" id="rule-${k}">${ruleChips(k)}</div></fieldset>`;
function addRule(k,v){if(v&&!F[k].includes(v)){F[k]=[...F[k],v];F.limit=24;$('#rule-'+k).innerHTML=ruleChips(k);results()}}
const has=(p,v)=>v[0]==='#'?p.colors.some(c=>dE(c,v)<=+F.near):p.families.includes(v);
const best=p=>Math.max(...p.colors.flatMap(a=>p.colors.map(b=>ratio(a,b))));
function match(p){
 if(!F.all.every(v=>has(p,v))||(F.any.length&&!F.any.some(v=>has(p,v)))||F.none.some(v=>has(p,v)))return false;
 if(F.readable&&best(p)<(F.readable==='AAA'?7:4.5))return false;
 if(F.fav&&!favs.has(p.id))return false;
 if(F.src&&p.group!==F.src)return false;
 const q=F.q.trim().toLowerCase();
 if(q){const hex=/^#?[0-9a-f]{6}$/.test(q)?'#'+q.replace('#','').toUpperCase():null;
  const hay=[p.name,p.group,...p.colors,...p.colors.map(cname),...p.families,...p.categories,...p.tags].join(' ').toLowerCase();
  if(hex?!p.colors.includes(hex):!q.split(/\s+/).every(w=>hay.includes(w)))return false}
 return(!F.count||(F.count==='6'?p.colors.length>=6:p.colors.length==F.count))&&(!F.fam||p.families.includes(F.fam))&&(!F.cat||p.categories.includes(F.cat))
  &&(!F.mood||p.moods.includes(F.mood))&&(!F.tone||p.tone===F.tone)&&(!F.light||p.light===F.light)&&(!F.style||p.style===F.style);
}
const LABELS={q:'Search',src:'Made by',count:'Colours',fam:'Family',cat:'Category',mood:'Mood',tone:'Temperature',light:'Lightness',style:'Intensity',readable:'Text pair',fav:'Favourites'};
function active(){const on=Object.keys(LABELS).filter(k=>F[k]);
 $('#active').innerHTML=on.map(k=>`<button type="button" class="chip-x" data-unset="${k}" aria-label="Remove ${LABELS[k]} filter">${LABELS[k]}: ${esc(F[k]==='6'?'6 or more':F[k])} ✕</button>`).join('')+Object.keys(RULE_NAMES).flatMap(k=>F[k].map((v,i)=>`<button type="button" class="chip-x" data-unpick="${k}:${i}">${RULE_NAMES[k]}: ${v} ✕</button>`)).join('');
 const n=on.filter(k=>k!=='q').length+F.all.length+F.any.length+F.none.length;$('#ftoggle').textContent=n?`Filters (${n})`:'Filters'}
// expert-made first; four and three colour Wada sets lead because they suit most designs
const rank=p=>p.group==='Sanzo Wada'?(p.colors.length===4?0:p.colors.length===3?1:2):p.group==='Cynthia Brewer'?3:p.group==='Yours'?4:5;
let shown=[],rolled='';
function roll(){const pool=shown.filter(p=>p.id!==rolled),p=(pool.length?pool:shown)[Math.random()*(pool.length||shown.length)|0];if(!p)return;rolled=p.id;
 open(`<p class="mute">Picked from ${shown.length} palettes</p><h3 style="margin:2px 0 10px">${esc(p.name)}</h3><div class="sw pick">${swatches(p)}</div><p class="mute" style="margin-top:8px">${p.colors.join(' · ')}</p><div class="acts">${favBtn(p)}<button type="button" class="btn" data-roll>Pick again</button><a class="btn main" href="#p-${p.id}">View</a></div>`)}
function results(){
 active();
 let l=(F.sort==='rand'?(order.length===P.length?order:reshuffle()):[...P]).filter(match);
 if(F.sort==='rec')l.sort((a,b)=>rank(a)-rank(b));if(F.sort==='new')l.reverse();if(F.sort==='az')l.sort((a,b)=>a.name.localeCompare(b.name));
 if(F.sort==='saved')l.sort((a,b)=>favs.has(b.id)-favs.has(a.id));if(F.sort==='views')l.sort((a,b)=>(views[b.id]||0)-(views[a.id]||0));
 const changed=l.map(p=>p.id).join()!==shown.map(p=>p.id).join();shown=l;$('#results').innerHTML=`<div class="count"><p class="mute" role="status">${l.length} palette${l.length===1?'':'s'}</p>${l.length>1?'<button type="button" class="btn main" data-roll>🎲 Random pick</button>':''}</div>`+(l.length?grid(l.slice(0,F.limit)):'<p class="empty">No palettes match. Clear a filter or try another word.</p>')
  +(l.length>F.limit?'<p style="text-align:center;margin-top:22px"><button type="button" class="btn" id="more">Show more</button></p>':'');
 if(changed)fade($('#results').querySelectorAll('.pal'),25);
}

function dist(a,b){const x=a.colors.map(lab),y=b.colors.map(lab);const d=(u,v)=>u.reduce((s,c)=>s+Math.min(...v.map(e=>Math.hypot(c[0]-e[0],c[1]-e[1],c[2]-e[2]))),0)/u.length;return d(x,y)+d(y,x)}
const cssOf=p=>':root {\n'+p.colors.map((c,i)=>`  --color-${['primary','secondary','tertiary','accent'][i]||'extra-'+(i-3)}: ${c};`).join('\n')+'\n}';
const jsonOf=p=>JSON.stringify({id:p.id,name:p.name,description:p.description,colors:p.colors.map((h,i)=>({hex:h,name:p.names?.[i]||cname(h),rgb:rgbS(h),hsl:hslS(h)})),categories:p.categories,tags:p.tags,source:p.source,licence:p.licence},null,2);
const FORMATS={css:['CSS variables',cssOf,'css'],scss:['SCSS',p=>p.colors.map((c,i)=>`$color-${i+1}: ${c};`).join('\n'),'scss'],tw:['Tailwind',p=>`// tailwind.config.js\nmodule.exports = {\n  theme: { extend: { colors: {\n    atlas: {\n${p.colors.map((c,i)=>`      ${i+1}: '${c}',`).join('\n')}\n    },\n  } } },\n}`,'js'],json:['JSON',jsonOf,'json'],hex:['HEX',p=>p.colors.join('\n'),'txt'],rgb:['RGB',p=>p.colors.map(rgbS).join('\n'),'txt'],hsl:['HSL',p=>p.colors.map(hslS).join('\n'),'txt']};
let fmt='css';
function mocks(p){
 const s=[...p.colors].sort((a,b)=>lum(a)-lum(b)),dark=s[0],lightest=s[s.length-1];
 // fall back to black/white text when the palette pair is too faint
 const on=(bg,fg)=>ratio(bg,fg)>=4.5?fg:ink(bg);
 const acc=[...p.colors].filter(c=>c!==dark&&c!==lightest).sort((a,b)=>hsl(b)[3]-hsl(a)[3])[0]||dark;
 const bars=p.colors.map(c=>`<i style="flex:1;background:${c}"></i>`).join('');
 return`<div class="mocks">
 <div class="mock" style="background:${lightest};color:${on(lightest,dark)}"><small>Website</small><b>Fresh goods, made slowly</b><span>A small studio shop with new pieces every month.</span><span class="pill" style="background:${acc};color:${ink(acc)}">Shop the collection</span><div style="display:flex;gap:8px;height:80px;margin-top:auto">${bars}</div></div>
 <div class="mock" style="background:${dark};color:${on(dark,lightest)};text-align:center;align-items:center;justify-content:center"><small>Poster</small><div style="width:110px;height:110px;border-radius:50%;background:${acc}"></div><b>Open Studio</b><span>Saturday, 2 to 6 pm</span></div>
 <div class="mock" style="background:var(--card);justify-content:center"><small class="mute">Business card</small><div style="aspect-ratio:1.75;width:100%;background:${acc};color:${ink(acc)};padding:18px;border-radius:6px;display:flex;flex-direction:column;justify-content:space-between"><b>North & Field</b><span>hello@example.com</span></div><div style="display:flex;height:22px">${bars}</div></div></div>`;
}
function pairs(p){
 const list=[];p.colors.forEach(bg=>p.colors.forEach(fg=>{const r=ratio(fg,bg);if(bg!==fg&&r>=4.5)list.push([r,fg,bg])}));
 list.sort((a,b)=>b[0]-a[0]);
 return list.length?`<p class="mute" style="margin-bottom:12px">Pairs from this palette that pass WCAG AA for normal text. Tap to copy the CSS.</p><div class="rows">${list.slice(0,6).map(([r,fg,bg])=>`<button type="button" class="pair" style="background:${bg};color:${fg}" data-copy="color: ${fg}; background: ${bg};"><b>Aa</b><span>${fg} on ${bg}</span><span>${(Math.floor(r*10)/10).toFixed(1)} : 1 · ${r>=7?'AAA':'AA'}</span></button>`).join('')}</div>`
  :'<p class="empty">No two colours here are far enough apart for body text. Use black or white text on them.</p>'}
function stepper(p){if(!p.n)return'';const at=i=>P[(i+P.length)%P.length],i=P.indexOf(p);
 return`<div class="stepper"><a class="btn" href="#p-${at(i-1).id}">← ${esc(at(i-1).name)}</a><a class="btn" href="#p-${at(i+1).id}">${esc(at(i+1).name)} →</a></div>`}
function detail(p){
 const related=P.filter(x=>x!==p).sort((a,b)=>dist(p,a)-dist(p,b)).slice(0,4);
 return`<p><a href="#library">← All palettes</a></p>
 <div class="head" style="margin-top:16px"><div><p class="mute">${esc(p.group)} · ${p.colors.length} colours</p><h1>${esc(p.name)}</h1><p style="margin-top:8px">${esc(p.description)}</p></div><div class="acts top">${favBtn(p,'btn fav')}<button type="button" class="btn" data-collect="${p.id}">Add to collection</button><a class="btn" href="#lab" data-lab="${p.colors.join()}" data-name="${esc(p.name)}">Customise</a><button type="button" class="btn" data-compare="${p.id}">Compare</button><a class="btn" href="#studio" data-studio="${p.id}">Preview</a></div></div>
 <div class="big${p.colors.length<=5?' wide':''}">${p.colors.map(c=>`<button type="button" style="background:${c};color:${ink(c)}" data-color="${c}">${c}</button>`).join('')}</div>
 <div class="rows">${p.colors.map((c,i)=>`<div class="col"><button type="button" class="chip" style="background:${c}" data-color="${c}" aria-label="Details of ${c}"></button><div class="t"><h3>${esc(p.names?.[i]||cname(c))}</h3>${vals(c)}</div></div>`).join('')}</div>
 <p class="mute" style="margin-top:16px">${esc(p.categories.join(' · '))}<br>Tags: ${esc(p.tags.join(', '))}<br>Source: ${esc(p.source.replace(/\.$/,''))}. Licence: ${esc(p.licence)}.</p>
 ${sec('Readable text pairs',pairs(p))}
 ${sec('Export',`<div class="acts" style="flex-wrap:wrap;margin:0 0 12px">${Object.entries(FORMATS).map(([k,v])=>`<button type="button" class="btn${k===fmt?' main':''}" data-fmt="${k}">${v[0]}</button>`).join('')}</div>
 <pre>${esc(FORMATS[fmt][1](p))}</pre><div class="acts" style="flex-wrap:wrap"><button type="button" class="btn" data-copy="${esc(FORMATS[fmt][1](p))}">Copy output</button><button type="button" class="btn" data-file="${p.id}">Save file</button><button type="button" class="btn" data-png="${p.id}">Save PNG card</button></div>
 <p class="mute" style="margin-top:8px">${window.ATLAS_SITE&&!p.local&&p.n?`<button type="button" class="btn" data-copy="${new URL('p/'+p.id+'/',location.href.split('#')[0])}">Copy share link</button>`:"To share, copy this page's address from your browser."}${p.local?' This is your own palette, so share it with <a href="#c-'+p.colors.map(c=>c.slice(1)).join('-')+'">its colour link</a>.':''}</p>`)}
 ${sec('In use',mocks(p))}${sec('Related palettes',grid(related))}${stepper(p)}`;
}
function png(p){const c=document.createElement('canvas');c.width=1200;c.height=800;const x=c.getContext('2d'),w=1200/p.colors.length;
 x.fillStyle='#fff';x.fillRect(0,0,1200,800);p.colors.forEach((h,i)=>{x.fillStyle=h;x.fillRect(i*w,0,Math.ceil(w),600);x.fillStyle=ink(h);x.font='600 '+(p.colors.length>5?24:30)+'px sans-serif';x.textAlign='center';x.fillText(h,i*w+w/2,560)});
 x.fillStyle='#17201f';x.textAlign='left';x.font='56px Georgia';x.fillText(p.name,48,690);x.font='26px sans-serif';x.fillText('Colour Atlas',48,745);return c}
let dl=null;try{window.claude?.use('downloads').then(d=>dl=d,()=>{})}catch{}
async function save(filename,data,fallback){
 if(!dl){fallback();return}
 try{await dl.save({filename,data});toast('Saved')}catch(e){if(e?.code!=='declined')fallback()}
}

// small entrance animation; skipped for people who prefer reduced motion
function fade(els,step=35){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 [...els].slice(0,12).forEach((el,i)=>el.animate?.([{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],{duration:450,delay:Math.min(i,8)*step*2,easing:'cubic-bezier(.2,.7,.3,1)',fill:'backwards'}))}
let current='';const places={};
function render(keep){
 const h=location.hash.slice(1)||'home';
 if(h==='random'){const pool=P.filter(p=>'p-'+p.id!==current);location.replace('#p-'+pool[Math.random()*pool.length|0].id);return}
 let p=h.startsWith('p-')&&P.find(x=>x.id===h.slice(2));
 if(h.startsWith('c-')){const c=h.slice(2).split('-').map(normHex).filter(Boolean);if(c.length>1)p=build({id:h,name:'Shared palette',colors:c.slice(0,12),source:'Opened from a colour link',licence:'Not specified'},0)}
 if(p&&!keep&&p.n){views[p.id]=(views[p.id]||0)+1;store.set('views',views);store.set('recent',[p.id,...store.get('recent',[]).filter(i=>i!==p.id)].slice(0,8))}
 const y=scrollY,app=$('#app');if(!keep){if(current)places[current]=y;if($('#dlg').open)$('#dlg').close()}current=h;
 if(p){app.innerHTML=detail(p)+'<p style="margin-top:24px"><a class="btn main" href="#random">Another random palette</a></p>'}
 else if(h==='library'){app.innerHTML=library();results()}
 else if(PAGES[h]){PAGES[h](app)}
 else app.innerHTML=home();
 document.title=p?p.name+' · Colour Atlas':'Colour Atlas';
 const tab=['explorer','lab','contrast','compare'].includes(h)?'tools':h==='manage'?'saved':p?'library':h;
 document.querySelectorAll('nav a').forEach(a=>a.getAttribute('href')==='#'+tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 scrollTo(0,keep?y:(h==='library'||h==='saved')?places[h]||0:0);
 if(!keep)fade(app.children);
}
document.addEventListener('click',e=>{
 const t=e.target.closest('button,a');if(!t)return;const d=t.dataset;if(toolClick(t,d,e))return;
 if(d.set!==undefined){const[k,v]=d.set.split(':');resetF();if(k!=='reset')F[k]=v;if(current==='library'){e.preventDefault();render(true)}return}
 // on the home page, tapping a palette's colours opens the palette itself
 const box=current==='home'&&d.color&&t.closest('.pal,.plate');
 if(box){location.hash=(box.querySelector('h3 a')||box.querySelector('figcaption a')).getAttribute('href');return}
 if(d.copy!==undefined)copy(d.copy);
 else if(d.color){open(`<div style="height:110px;border-radius:6px;background:${d.color};margin-bottom:10px"></div><h3>${cname(d.color)}</h3>${vals(d.color)}<div class="acts"><button type="button" class="btn" data-explore="${d.color}">Shades and matches</button><button type="button" class="btn" data-check="${d.color}">Check contrast</button></div>`)}
 else if(d.fav){favs.has(d.fav)?favs.delete(d.fav):favs.add(d.fav);store.set('favs',[...favs]);toast(favs.has(d.fav)?'Saved':'Removed');
  if(current==='saved')render(true);else document.querySelectorAll(`[data-fav="${d.fav}"]`).forEach(b=>{const on=favs.has(d.fav);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',(on?'Remove from':'Add to')+' favourites');b.textContent=on?'♥':'♡'})}
 else if(d.fmt){fmt=d.fmt;render(true)}
 else if(d.file){const p=P.find(x=>x.id===d.file),[,fn,ext]=FORMATS[fmt],text=fn(p);save(`${p.id}.${ext}`,text,()=>copy(text))}
 else if(d.png){const p=P.find(x=>x.id===d.png),c=png(p),show=()=>open(`<p>Press and hold or right-click the image to save it.</p><img alt="${esc(p.name)} palette card" src="${c.toDataURL()}">`);
  c.toBlob(b=>save(p.id+'.png',b,show))}
 else if(t.id==='more'){F.limit+=24;results()}
 else if(t.id==='ftoggle')$('#filters').classList.toggle('open');
 else if(d.addhex)addRule(d.addhex,$('#hex-'+d.addhex).value.toUpperCase());
 else if(d.unpick){const[k,i]=d.unpick.split(':');F[k]=F[k].filter((_,j)=>j!==+i);F.limit=24;$('#rule-'+k).innerHTML=ruleChips(k);results()}
 else if(t.hasAttribute('data-roll')){const again=$('#dlg').open;roll();if(again)fade($('#dlg').querySelectorAll('h3,.sw'),0)}
 else if(t.hasAttribute('data-shuffle')){deal();render(true);fade($('#app').querySelectorAll('.plate,.pal'))}
 else if(t.getAttribute('href')==='#home'){homePick=null;if(current==='home'){e.preventDefault();render()}}
 else if(d.unset){F[d.unset]='';F.limit=24;render(true)}
 else if(d.close!==undefined)$('#dlg').close();
});
document.addEventListener('input',e=>{if(e.target.id==='q'){F.q=e.target.value;F.limit=24;results()}});
document.addEventListener('change',e=>{const pk=e.target.dataset.pick;if(pk){addRule(pk,e.target.value);e.target.value='';return}const k=e.target.dataset.f;if(k){F[k]=e.target.value;F.limit=24;if(k==='sort'&&F.sort==='rand')reshuffle();results()}});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='hsearch'){const q=$('#hq').value;resetF();F.q=q;location.hash='library'}});
$('#theme').onclick=()=>{const r=document.documentElement,dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;r.dataset.theme=dark?'light':'dark';store.set('theme',r.dataset.theme)};
const th=store.get('theme',null);if(th)document.documentElement.dataset.theme=th;
addEventListener('hashchange',()=>render());
// tap outside to close: popups, and the filter panel on phones
let downOutside=false;
const outside=e=>{const r=$('#dlg').getBoundingClientRect();return e.target===$('#dlg')&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)};
$('#dlg').addEventListener('pointerdown',e=>downOutside=outside(e));
$('#dlg').addEventListener('click',e=>{if(downOutside&&outside(e))$('#dlg').close();downOutside=false});
document.addEventListener('click',e=>{const f=$('#filters');if(f&&f.classList.contains('open')&&!e.target.closest('#filters,#ftoggle,#dlg,#active'))f.classList.remove('open')},true);
// keyboard shortcuts: / searches, space generates in the lab
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||$('#dlg').open||e.target.closest('input,textarea,select,button,a'))return;
 if(e.key==='/'){e.preventDefault();const box=$('#q')||$('#hq');if(box)box.focus();else location.hash='library'}
 else if(e.key===' '&&current==='lab'){e.preventDefault();labAction('gen')}});
