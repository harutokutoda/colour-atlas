// Colour tools, saved items, collections and data manager
function hex(h,s,l){h=((h%360)+360)%360;s=Math.max(0,Math.min(100,s))/100;l=Math.max(0,Math.min(100,l))/100;
 const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return('#'+f(0)+f(8)+f(4)).toUpperCase()}
const rnd=(a,b)=>a+Math.random()*(b-a);
const RULES={random:['Random'],complementary:['Complementary',[0,180]],analogous:['Analogous',[0,30,-30]],triadic:['Triadic',[0,120,240]],split:['Split-complementary',[0,150,210]],tetradic:['Tetradic',[0,90,180,270]],mono:['Monochromatic',[0]]};
function harmony(rule,base,n){
 const[h,s,l]=base?hsl(base):[rnd(0,360),rnd(45,85),rnd(38,65)];
 if(rule==='random')return Array.from({length:n},()=>hex(rnd(0,360),rnd(30,90),rnd(22,86)));
 const off=RULES[rule][1];
 if(rule==='mono')return Array.from({length:n},(_,i)=>i===0&&base?base:hex(h,s,18+i*(70/Math.max(1,n-1))));
 return Array.from({length:n},(_,i)=>{const round=Math.floor(i/off.length);return i===0&&base?base:hex(h+off[i%off.length],s,l+(round?(round%2?22:-20)*Math.ceil(round/2):0))})}

const dE=(a,b)=>{const x=lab(a),y=lab(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])};
const strip=c=>`<div class="strip">${c.map(x=>`<button type="button" style="background:${x}" data-color="${x}" aria-label="${x}" title="${x}"></button>`).join('')}</div>`;
const title=(t,s)=>`<h2>${t}</h2><p class="mute" style="margin:6px 0 18px">${s}</p>`;
const options=(list,sel)=>list.map(([v,t])=>`<option value="${esc(v)}"${v===sel?' selected':''}>${esc(t)}</option>`).join('');
const palOptions=sel=>['Sanzo Wada','Cynthia Brewer','Colour Atlas','Yours'].map(g=>{const l=P.filter(p=>p.group===g);return l.length?`<optgroup label="${g}">${options(l.map(p=>[p.id,p.name]),sel)}</optgroup>`:''}).join('');

const TOOLS=[['explorer','Colour explorer','Start from one colour and find shades, harmonies and matching palettes.'],['lab','Palette lab','Generate, lock, reorder, adjust and save your own palettes.'],['contrast','Contrast checker','Test WCAG AA and AAA, with colour vision previews.'],['compare','Compare palettes','See shared and similar colours side by side.'],['studio','Preview studio','Try a palette on websites, print, branding and rooms.']];
function toolCards(){return`<div class="tiles">${TOOLS.map(([h,n,d])=>`<a class="tile" href="#${h}"><h3>${n}</h3><p>${d}</p></a>`).join('')}</div>`}
function discover(){return`<div class="row"><a class="btn main" href="#random">Random palette</a><button type="button" class="btn" data-rand="colour">Random colour</button><button type="button" class="btn" data-rand="cat">Random category</button><button type="button" class="btn" data-rand="mood">Random mood</button></div>`}

// ---------- user palettes ----------
const clean=o=>({id:o.id,name:o.name,colors:o.colors,description:o.description,categories:o.categories,tags:o.tags,source:o.source,licence:o.licence});
function loadMine(){P.length=BASE.length;store.get('mine',[]).forEach(o=>{const colors=(o.colors||[]).map(normHex).filter(Boolean);if(colors.length>1&&o.name)P.push(build({...o,colors,local:true},P.length+1))});
 CATS=[...new Set([...CATS,...P.flatMap(p=>p.categories)])]}
const uniqueId=(name,taken)=>{let id=slug(name),i=2;while(taken.has(id))id=slug(name)+'-'+i++;return id};
function addMine(o){const mine=store.get('mine',[]),id=uniqueId(o.name,new Set([...P.map(p=>p.id),...mine.map(m=>m.id)]));mine.push({...o,id});store.set('mine',mine);loadMine();return id}
const signature=c=>[...c].sort().join();

// ---------- explorer ----------
let exc='#2743A6';
function explorer(app){
 const[h,s,l]=hsl(exc);
 const sets=[['Shades and tints',[12,24,36,48,60,72,84,93].map(x=>hex(h,s,x))],['Similar colours',[[-14,0],[-7,6],[0,-8],[0,0],[0,8],[7,-6],[14,0]].map(([a,b])=>hex(h+a,s,l+b))],
  ...['complementary','analogous','triadic','split','mono'].map(k=>[RULES[k][0],harmony(k,exc,k==='complementary'?2:k==='mono'?5:3)])];
 const found=P.map(p=>[Math.min(...p.colors.map(c=>dE(c,exc))),p]).filter(x=>x[0]<18).sort((a,b)=>a[0]-b[0]).slice(0,8).map(x=>x[1]);
 app.innerHTML=title('Colour explorer','Pick a colour or type a HEX value.')+`<div class="row"><input type="color" id="exp" value="${exc.toLowerCase()}" aria-label="Pick a colour"><label>HEX<input type="text" id="exh" value="${exc}" maxlength="7"></label><button type="button" class="btn" data-rand="colour">Random colour</button></div>
 <div class="two" style="margin-top:18px"><div class="col"><button type="button" class="chip" style="background:${exc};height:150px" data-color="${exc}" aria-label="Details of ${exc}"></button><div class="t"><h3>${cname(exc)}</h3>${vals(exc)}</div></div>
 <div style="display:grid;gap:16px;min-width:0">${sets.map(([n,c])=>`<div><div class="head" style="margin-bottom:6px"><h3>${n}</h3><a href="#lab" data-lab="${c.join()}" data-name="${n}">Open in lab</a></div>${strip(c)}</div>`).join('')}</div></div>`
 +sec('Palettes with this colour or close to it',found.length?grid(found):'<p class="empty">No palette in the library is close to this colour yet.</p>');
}

// ---------- lab (generator + customiser) ----------
let L=store.get('lab',null)||{colors:harmony('analogous',null,5),locks:[],name:'My palette',desc:'',tags:'',rule:'analogous'},past=[],future=[],sel=0;
const snap=()=>JSON.stringify(L);
function change(fn){const before=snap();fn();if(snap()!==before){past.push(before);future=[];if(past.length>60)past.shift()}store.set('lab',L);render(true)}
function lab_(app){
 sel=Math.min(sel,L.colors.length-1);const[h,s,l]=hsl(L.colors[sel]),locked=i=>L.locks.includes(i);
 app.innerHTML=title('Palette lab','Tap a colour to adjust it. Locked colours stay when you regenerate. On a keyboard, press space to generate.')+`
 <div class="row" style="margin-bottom:14px"><label>Harmony<select id="rule">${options(Object.entries(RULES).map(([k,v])=>[k,v[0]]),L.rule)}</select></label><label>Colours<select id="count">${options([2,3,4,5,6,7,8,9,10].map(n=>[String(n),String(n)]),String(L.colors.length))}</select></label>
 <button type="button" class="btn main" data-lb="gen">Generate</button><button type="button" class="btn" data-lb="undo"${past.length?'':' disabled'}>Undo</button><button type="button" class="btn" data-lb="redo"${future.length?'':' disabled'}>Redo</button></div>
 <div class="lab">${L.colors.map((c,i)=>`<div class="col"><button type="button" class="chip" style="background:${c}" data-sel="${i}" aria-pressed="${i===sel}" aria-label="Select ${c}"></button><div class="t"><input type="text" data-hex="${i}" value="${c}" maxlength="7" aria-label="HEX of colour ${i+1}">
 <div class="mini"><button type="button" data-lock="${i}" aria-pressed="${locked(i)}" aria-label="${locked(i)?'Unlock':'Lock'}" title="Lock">${locked(i)?'🔒':'🔓'}</button><button type="button" data-move="${i}:-1" aria-label="Move left"${i?'':' disabled'}>←</button><button type="button" data-move="${i}:1" aria-label="Move right"${i<L.colors.length-1?'':' disabled'}>→</button><button type="button" data-del="${i}" aria-label="Remove"${L.colors.length>2?'':' disabled'}>✕</button></div></div></div>`).join('')}</div>
 <div class="two" style="margin-top:18px"><div class="panel"><h3>Adjust colour ${sel+1}</h3><input type="color" id="pick" value="${L.colors[sel].toLowerCase()}" aria-label="Replace colour">
 <label class="field">Hue<input type="range" data-adj="0" min="0" max="359" value="${h}"></label><label class="field">Saturation<input type="range" data-adj="1" min="0" max="100" value="${s}"></label><label class="field">Lightness<input type="range" data-adj="2" min="0" max="100" value="${l}"></label>
 <button type="button" class="btn" data-lb="add"${L.colors.length<10?'':' disabled'}>Add a colour</button></div>
 <div class="panel"><h3>Save to your library</h3><label class="field">Name<input type="text" id="lname" value="${esc(L.name)}" maxlength="50"></label><label class="field">Description<textarea id="ldesc" rows="2" maxlength="200">${esc(L.desc)}</textarea></label><label class="field">Tags, separated by commas<input type="text" id="ltags" value="${esc(L.tags)}" maxlength="120"></label>
 <div class="row"><button type="button" class="btn main" data-lb="save">Save palette</button><button type="button" class="btn" data-copy="${L.colors.join(', ')}">Copy HEX</button></div></div></div>`;
}
function labAction(a){
 if(a==='gen')change(()=>{const locked=L.locks.map(i=>L.colors[i]),fresh=harmony(L.rule,locked[0],L.colors.length);
  let j=locked.length&&L.rule!=='random'?1:0;L.colors=L.colors.map((c,i)=>L.locks.includes(i)?c:fresh[j++%fresh.length])}),fade([...document.querySelectorAll('.lab .col')].filter((_,i)=>!L.locks.includes(i)));
 else if(a==='undo'&&past.length){future.push(snap());L=JSON.parse(past.pop());store.set('lab',L);render(true)}
 else if(a==='redo'&&future.length){past.push(snap());L=JSON.parse(future.pop());store.set('lab',L);render(true)}
 else if(a==='add')change(()=>{const[h,s,l]=hsl(L.colors.at(-1));L.colors.push(hex(h+40,s,l));sel=L.colors.length-1});
 else if(a==='save'){const id=addMine({name:L.name.trim()||'My palette',colors:[...L.colors],description:L.desc,categories:[],tags:L.tags.split(',').map(x=>x.trim()).filter(Boolean),source:'Created by you',licence:'Your own palette'});toast('Saved to your library');location.hash='p-'+id}
}

// ---------- contrast ----------
let CT={fg:'#17201F',bg:'#F3F4F2'};
function fix(fg,bg,target){if(ratio(fg,bg)>=target)return fg;const[h,s,l]=hsl(fg);for(let d=1;d<=100;d++)for(const x of[l-d,l+d])if(x>=0&&x<=100){const c=hex(h,s,x);if(ratio(c,bg)>=target)return c}return null}
const CVD={'Protanopia':[.152286,1.052583,-.204868,.114503,.786281,.099216,-.003882,-.048116,1.051998],'Deuteranopia':[.367322,.860646,-.227968,.280085,.672501,.047413,-.01182,.04294,.968881],'Tritanopia':[1.255528,-.076749,-.178779,-.078411,.930809,.147602,.004733,.691367,.3039],'Greyscale':[.2126,.7152,.0722,.2126,.7152,.0722,.2126,.7152,.0722]};
function sim(h,m){const lin=rgb(h).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 return'#'+[0,1,2].map(r=>{let v=m[r*3]*lin[0]+m[r*3+1]*lin[1]+m[r*3+2]*lin[2];v=Math.max(0,Math.min(1,v));v=v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055;return Math.round(v*255).toString(16).padStart(2,'0')}).join('').toUpperCase()}
function contrast(app){
 const{fg,bg}=CT,r=ratio(fg,bg),shown=Math.floor(r*100)/100;
 const mark=ok=>ok?'<span class="pass">Pass</span>':'<span class="fail">Fail</span>';
 const sug=[4.5,7].filter(t=>r<t).map(t=>[t,fix(fg,bg,t)]);
 const sample=(f,b,n)=>`<div class="col" style="background:${b};color:${f};padding:14px"><small>${n}</small><div style="font:500 1.6rem var(--serif)">Large heading</div><p>Body text at normal size.</p></div>`;
 app.innerHTML=title('Contrast checker','WCAG 2 contrast between text and background.')+`<div class="row">${[['fg','Text'],['bg','Background']].map(([k,n])=>`<label>${n}<span style="display:flex;gap:6px"><input type="color" data-ct="${k}" value="${CT[k].toLowerCase()}" aria-label="${n} picker"><input type="text" data-ct="${k}" value="${CT[k]}" maxlength="7" aria-label="${n} HEX"></span></label>`).join('')}<button type="button" class="btn" data-swap>Swap</button></div>
 <div class="two" style="margin-top:18px">${sample(fg,bg,'Preview')}<div class="panel"><h2>${shown.toFixed(2)} : 1</h2><div class="scroll"><table><tr><th></th><th>AA</th><th>AAA</th></tr><tr><td>Normal text</td><td>${mark(r>=4.5)}</td><td>${mark(r>=7)}</td></tr><tr><td>Large text</td><td>${mark(r>=3)}</td><td>${mark(r>=4.5)}</td></tr></table></div>
 ${sug.map(([t,c])=>c?`<button type="button" class="btn" data-use="${c}"><i class="dot" style="background:${c};margin-right:8px"></i>Use ${c} to reach ${t}:1</button>`:`<p class="mute">No lightness of this text colour reaches ${t}:1 here. Change the background.</p>`).join('')}</div></div>`
 +sec('Colour vision preview',`<div class="rows">${Object.entries(CVD).map(([n,m])=>sample(sim(fg,m),sim(bg,m),n)).join('')}</div><p class="mute" style="margin-top:10px">These are approximations. Real perception varies from person to person.</p>`);
}

// ---------- compare ----------
let CMP=['terracotta-courtyard','desert-road'];
function compare(app){
 const list=CMP.map(id=>P.find(p=>p.id===id)).filter(Boolean);
 const avg=p=>{let x=0,y=0,s=0,l=0;p.colors.forEach(c=>{const[h,S,Lg,d]=hsl(c);x+=Math.cos(h*Math.PI/180)*d;y+=Math.sin(h*Math.PI/180)*d;s+=S;l+=Lg});const n=p.colors.length;return[Math.hypot(x,y)<.05?'–':Math.round((Math.atan2(y,x)*180/Math.PI+360)%360)+'°',Math.round(s/n)+'%',Math.round(l/n)+'%']};
 const pairs=[];list.forEach((a,i)=>list.slice(i+1).forEach(b=>{const shared=[],near=[];a.colors.forEach(x=>b.colors.forEach(y=>{if(x===y)shared.push(x);else if(dE(x,y)<15)near.push([x,y])}));pairs.push({a,b,shared,near})}));
 app.innerHTML=title('Compare palettes','Choose two to four palettes.')+`<div class="row">${CMP.map((id,i)=>`<label>Palette ${i+1}<select data-cmp="${i}">${palOptions(id)}</select></label>`).join('')}${CMP.length<4?'<button type="button" class="btn" data-cmpn="1">Add</button>':''}${CMP.length>2?'<button type="button" class="btn" data-cmpn="-1">Remove last</button>':''}</div>
 <div style="display:grid;gap:12px;margin-top:18px">${list.map(p=>`<div><h3 style="margin-bottom:6px">${esc(p.name)}</h3>${strip(p.colors)}</div>`).join('')}</div>
 ${sec('Averages',`<div class="scroll"><table><tr><th>Palette</th><th>Colours</th><th>Hue</th><th>Saturation</th><th>Lightness</th></tr>${list.map(p=>`<tr><td>${esc(p.name)}</td><td>${p.colors.length}</td>${avg(p).map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</table></div>`)}
 ${sec('Shared and similar',pairs.map(q=>`<div class="panel" style="margin-bottom:10px"><h3>${esc(q.a.name)} and ${esc(q.b.name)}</h3><p>Shared: ${q.shared.join(', ')||'none'}</p>${q.near.length?q.near.slice(0,8).map(n=>`<div style="max-width:260px">${strip(n)}<small class="mute">${n.join(' is close to ')}</small></div>`).join(''):'<p class="mute">No similar colours.</p>'}</div>`).join(''))}`;
}

// ---------- saved + collections ----------
const cols=()=>store.get('cols',[]);
function collectDialog(pid){
 open(`<h3>Add to collection</h3><div style="display:grid;gap:8px;margin:12px 0">${cols().map(c=>`<label style="display:flex;gap:8px"><input type="checkbox" data-col="${c.id}" data-pid="${esc(pid)}"${c.ids.includes(pid)?' checked':''}>${esc(c.name)}</label>`).join('')||'<p class="mute">No collections yet.</p>'}</div>
 <div class="search" style="margin:0"><input type="text" id="newcol" placeholder="New collection name" maxlength="40" aria-label="New collection name"><button type="button" class="btn" data-newcol="${esc(pid)}">Create</button></div>`)}
const byIds=ids=>ids.map(id=>P.find(p=>p.id===id)).filter(Boolean);
function saved(app){
 const fav=P.filter(x=>favs.has(x.id)),mine=P.filter(p=>p.local),recent=byIds(store.get('recent',[]));
 app.innerHTML=title('Your atlas','Everything here is kept in this browser. Export a backup to move it.')
 +`<div class="row"><button type="button" class="btn" data-backup>Export backup</button><label>Import backup<input type="file" id="restore" accept=".json,application/json"></label><button type="button" class="btn" data-newcol="">New collection</button></div>`
 +sec('Favourites',fav.length?grid(fav):'<p class="empty">Tap the heart on any palette to keep it here.</p>')
 +cols().map(c=>sec(esc(c.name),(c.ids.length?`<div class="grid">${byIds(c.ids).map(p=>`<div style="min-width:0">${card(p)}<button type="button" class="btn" style="width:100%;margin-top:6px" data-uncol="${c.id}:${p.id}">Remove from collection</button></div>`).join('')}</div>`:'<p class="empty">Empty. Open a palette and choose “Add to collection”.</p>'),`<div class="acts"><button type="button" class="btn" data-rename="${c.id}">Rename</button><button type="button" class="btn" data-delcol="${c.id}">Delete</button></div>`)).join('')
 +sec('Made or imported by you',mine.length?grid(mine):'<p class="empty">Palettes you save from the <a href="#lab">lab</a> appear here.</p>','<a href="#manage">Manage data</a>')
 +sec('Recently viewed',recent.length?grid(recent):'<p class="empty">Nothing viewed yet.</p>');
}
const download=(name,text)=>save(name,text,()=>copy(text));
function backup(){download('colour-atlas-backup.json',JSON.stringify({favs:[...favs],cols:cols(),mine:store.get('mine',[]),featured:store.get('featured',[])},null,2))}
async function restore(file){
 try{const d=JSON.parse(await file.text());if(!d||!Array.isArray(d.favs))throw 0;
  const mine=store.get('mine',[]),have=new Set(mine.map(m=>m.id));(d.mine||[]).forEach(m=>{if(m.id&&m.name&&Array.isArray(m.colors)&&!have.has(m.id))mine.push(m)});store.set('mine',mine);
  d.favs.forEach(f=>favs.add(String(f)));store.set('favs',[...favs]);
  const c=cols(),ids=new Set(c.map(x=>x.id));(d.cols||[]).forEach(x=>{if(!ids.has(x.id)&&Array.isArray(x.ids))c.push({id:slug(x.id),name:String(x.name).slice(0,40),ids:x.ids.map(String)})});store.set('cols',c);
  loadMine();render(true);toast('Backup imported')}catch{toast('That is not a Colour Atlas backup')}}

// ---------- data manager ----------
let review=[];
function csvRows(t){const rows=[[]];let v='',q=false;for(let i=0;i<t.length;i++){const c=t[i];
 if(q){if(c==='"'){if(t[i+1]==='"'){v+='"';i++}else q=false}else v+=c}else if(c==='"')q=true;else if(c===','){rows.at(-1).push(v);v=''}else if(c==='\n'){rows.at(-1).push(v);v='';rows.push([])}else if(c!=='\r')v+=c}
 rows.at(-1).push(v);return rows.filter(r=>r.some(x=>x.trim()))}
const list=v=>(Array.isArray(v)?v:String(v||'').split(/[;|,]/)).map(x=>String(x).trim()).filter(Boolean);
function parseImport(text,isCsv){
 let items;
 if(isCsv){const[head,...rows]=csvRows(text.replace(/^\uFEFF/,''));const keys=head.map(k=>k.trim().toLowerCase());items=rows.map(r=>Object.fromEntries(keys.map((k,i)=>[k,r[i]||''])))}
 else{const d=JSON.parse(text);items=Array.isArray(d)?d:d.palettes||[d]}
 const seen=new Set(P.map(p=>signature(p.colors)));
 return items.map((o,i)=>{const raw=o.colors??o.colours??'';const parts=(Array.isArray(raw)?raw.map(c=>c?.hex??c):String(raw).split(/[\s;|,]+/)).filter(Boolean);
  const colors=parts.map(normHex),name=String(o.name||'').trim().slice(0,50);
  let error=!name?'No name':colors.some(c=>!c)?'Invalid HEX value':colors.length<2?'Needs at least 2 colours':colors.length>12?'More than 12 colours':'';
  if(!error){const s=signature(colors);if(seen.has(s))error='Duplicate palette';else seen.add(s)}
  return{row:i+1,error,name,colors,description:String(o.description||''),categories:list(o.categories),tags:list(o.tags),source:String(o.source||'Imported, source not given'),licence:String(o.licence||o.license||'Not specified')}})}
function manage(app){
 const mine=P.filter(p=>p.local),ok=review.filter(r=>!r.error),feat=store.get('featured',[]);
 app.innerHTML=title('Data manager','Changes stay in this browser. They do not update the public site: export the JSON and add it to the project to publish.')+`
 <div class="panel"><h3>Import JSON or CSV</h3><input type="file" id="imp" accept=".json,.csv,text/csv,application/json" aria-label="Import file"><p class="mute">CSV columns: name, colors (separated by spaces), categories, tags, description, source, licence. Only import palettes you have permission to use.</p></div>
 ${review.length?sec('Review before adding',`<div class="scroll"><table><tr><th>Row</th><th>Name</th><th>Colours</th><th>Licence</th><th>Status</th></tr>${review.map(r=>`<tr><td>${r.row}</td><td>${esc(r.name)}</td><td><span style="display:flex;width:120px;height:20px">${r.colors.filter(Boolean).map(c=>`<i style="flex:1;background:${c}"></i>`).join('')}</span></td><td>${esc(r.licence)}</td><td>${r.error?`<span class="fail">${r.error}</span>`:'<span class="pass">Ready</span>'}</td></tr>`).join('')}</table></div><div class="acts"><button type="button" class="btn main" data-approve${ok.length?'':' disabled'}>Add ${ok.length} palette${ok.length===1?'':'s'}</button><button type="button" class="btn" data-discard>Discard</button></div>`):''}
 ${sec('Your palettes',mine.length?`<div class="scroll"><table>${mine.map(p=>`<tr><td>${esc(p.name)}</td><td>${p.colors.length} colours</td><td><button type="button" class="btn" data-edit="${p.id}">Edit</button> <button type="button" class="btn" data-remove="${p.id}">Delete</button></td></tr>`).join('')}</table></div>`:'<p class="empty">No palettes added yet. Save one in the <a href="#lab">lab</a> or import a file.</p>')}
 ${sec('Featured on the home page',`<p class="mute" style="margin-bottom:10px">Choose up to 8. With none chosen, random ones show.</p><div class="row"><label>Palette<select id="featsel">${palOptions()}</select></label><button type="button" class="btn" data-feat="">Feature it</button></div><div class="chips" style="margin-top:10px">${byIds(feat).map(p=>`<button type="button" class="btn" data-feat="${p.id}">${esc(p.name)} ✕</button>`).join('')}</div>`)}
 ${sec('Export',`<button type="button" class="btn" data-exportdb>Export all ${P.length} palettes as JSON</button>`)}`;
}
function editDialog(id){const m=store.get('mine',[]).find(x=>x.id===id);if(!m)return;
 const f=(k,n,v)=>`<label class="field">${n}<input type="text" id="e-${k}" value="${esc(v)}"></label>`;
 open(`<h3>Edit palette</h3><div style="display:grid;gap:8px;margin-top:10px">${f('name','Name',m.name)}${f('colors','Colours',m.colors.join(' '))}${f('description','Description',m.description||'')}${f('categories','Categories',list(m.categories).join(', '))}${f('tags','Tags',list(m.tags).join(', '))}${f('source','Source',m.source||'')}${f('licence','Licence',m.licence||'')}<button type="button" class="btn main" data-editsave="${esc(id)}">Save changes</button></div>`)}
function editSave(id){const mine=store.get('mine',[]),m=mine.find(x=>x.id===id),v=k=>$('#e-'+k).value.trim(),colors=v('colors').split(/[\s,;]+/).filter(Boolean).map(normHex);
 if(!v('name')||colors.length<2||colors.length>12||colors.some(c=>!c)){toast('Give a name and 2 to 12 valid HEX colours');return}
 Object.assign(m,{name:v('name'),colors,description:v('description'),categories:list(v('categories')),tags:list(v('tags')),source:v('source'),licence:v('licence')});store.set('mine',mine);$('#dlg').close();loadMine();render(true)}

// ---------- hub, pages, events ----------
const PAGES={tools:a=>a.innerHTML=title('Colour tools','All of them run on your device.')+toolCards()+sec('Discover at random',discover()),explorer,lab:lab_,contrast,compare,saved,manage};
function armed(t){ // two-tap confirm for destructive actions
 if(t.dataset.armed)return true;t.dataset.armed=1;const old=t.textContent;t.textContent='Tap again to confirm';setTimeout(()=>{delete t.dataset.armed;t.textContent=old},2500);return false}
const pick=a=>a[Math.random()*a.length|0];
function toolClick(t,d,e){
 const go=h=>current===h?render():location.hash=h;
 if(d.explore){exc=d.explore;$('#dlg').close();go('explorer');return true}
 if(d.check){CT={fg:ink(d.check),bg:d.check};$('#dlg').close();go('contrast');return true}
 if(d.lab){change(()=>{L={...L,colors:d.lab.split(','),locks:[],name:d.name||'My palette',desc:'',tags:''}});return true}
 if(d.studio){STU.pal=d.studio;return true}
 if(d.compare){CMP=[d.compare,...CMP.filter(x=>x!==d.compare)].slice(0,Math.max(2,CMP.length));go('compare')}
 else if(d.rand==='colour'){exc=hex(rnd(0,360),rnd(35,85),rnd(30,70));go('explorer')}
 else if(d.rand){resetF();d.rand==='cat'?F.cat=pick(CATS.filter(c=>P.some(p=>p.categories.includes(c)))):F.mood=pick(MOODS);go('library')}
 else if(d.lb)labAction(d.lb);
 else if(d.sel!==undefined){sel=+d.sel;render(true)}
 else if(d.lock!==undefined){const i=+d.lock;change(()=>L.locks=L.locks.includes(i)?L.locks.filter(x=>x!==i):[...L.locks,i])}
 else if(d.move){const[i,by]=d.move.split(':').map(Number),j=i+by;change(()=>{[L.colors[i],L.colors[j]]=[L.colors[j],L.colors[i]];L.locks=L.locks.map(x=>x===i?j:x===j?i:x);sel=j})}
 else if(d.del!==undefined){const i=+d.del;change(()=>{L.colors.splice(i,1);L.locks=L.locks.filter(x=>x!==i).map(x=>x>i?x-1:x)})}
 else if(t.hasAttribute('data-swap')){CT={fg:CT.bg,bg:CT.fg};render(true)}
 else if(d.use){CT.fg=d.use;render(true)}
 else if(d.cmpn){d.cmpn==='1'?CMP.push(pick(P).id):CMP.pop();render(true)}
 else if(d.collect)collectDialog(d.collect);
 else if(d.newcol!==undefined){const i=$('#newcol');if(!i){open(`<h3>New collection</h3><div class="search" style="margin:12px 0 0"><input type="text" id="newcol" maxlength="40" aria-label="Collection name"><button type="button" class="btn" data-newcol="">Create</button></div>`);return true}
  const n=i.value.trim();if(!n){toast('Type a name first');return true}const c=cols();c.push({id:'c'+Date.now(),name:n,ids:d.newcol?[d.newcol]:[]});store.set('cols',c);$('#dlg').close();toast('Collection created');if(current==='saved')render(true)}
 else if(d.uncol){const[c,p]=d.uncol.split(':');store.set('cols',cols().map(x=>x.id===c?{...x,ids:x.ids.filter(i=>i!==p)}:x));render(true)}
 else if(d.rename){const c=cols().find(x=>x.id===d.rename);open(`<h3>Rename collection</h3><div class="search" style="margin:12px 0 0"><input type="text" id="ren" value="${esc(c.name)}" maxlength="40" aria-label="New name"><button type="button" class="btn" data-rensave="${c.id}">Save</button></div>`)}
 else if(d.rensave){const n=$('#ren').value.trim();if(n){store.set('cols',cols().map(x=>x.id===d.rensave?{...x,name:n}:x));$('#dlg').close();render(true)}}
 else if(d.delcol){if(armed(t)){store.set('cols',cols().filter(x=>x.id!==d.delcol));render(true)}}
 else if(t.hasAttribute('data-backup'))backup();
 else if(t.hasAttribute('data-approve')){review.filter(r=>!r.error).forEach(({row,error,...o})=>addMine(o));review=[];render(true);toast('Added to your library')}
 else if(t.hasAttribute('data-discard')){review=[];render(true)}
 else if(d.edit)editDialog(d.edit);
 else if(d.editsave)editSave(d.editsave);
 else if(d.remove){if(armed(t)){store.set('mine',store.get('mine',[]).filter(m=>m.id!==d.remove));favs.delete(d.remove);store.set('favs',[...favs]);loadMine();render(true)}}
 else if(d.feat!==undefined){let f=store.get('featured',[]);if(d.feat)f=f.filter(x=>x!==d.feat);else{const v=$('#featsel').value;if(!f.includes(v))f=[...f,v].slice(0,8)}store.set('featured',f);render(true)}
 else if(t.hasAttribute('data-exportdb'))download('palettes.json',JSON.stringify(P.map(clean),null,2));
 else return false;
 return true}
document.addEventListener('change',async e=>{const t=e.target,d=t.dataset,f=t.files?.[0];
 if(t.id==='exh'||t.id==='exp'){const c=normHex(t.value);if(c){exc=c;render(true)}else toast('Enter a HEX like #2743A6')}
 else if(t.id==='rule')change(()=>L.rule=t.value);
 else if(t.id==='count')change(()=>{const n=+t.value;if(n<L.colors.length)L.colors.length=n;else L.colors.push(...harmony(L.rule,L.colors[0],n).slice(L.colors.length));L.locks=L.locks.filter(i=>i<n)});
 else if(d.hex!==undefined){const c=normHex(t.value);if(c)change(()=>L.colors[+d.hex]=c);else{toast('Not a valid HEX');render(true)}}
 else if(t.id==='pick')change(()=>L.colors[sel]=normHex(t.value));
 else if(d.adj!==undefined){const v=[...document.querySelectorAll('[data-adj]')].map(x=>+x.value);change(()=>L.colors[sel]=hex(...v))}
 else if(t.id==='lname'||t.id==='ldesc'||t.id==='ltags'){L[{lname:'name',ldesc:'desc',ltags:'tags'}[t.id]]=t.value;store.set('lab',L)}
 else if(d.ct){const c=normHex(t.value);if(c)CT[d.ct]=c;else toast('Not a valid HEX');render(true)}
 else if(d.cmp!==undefined){CMP[+d.cmp]=t.value;render(true)}
 else if(d.col){store.set('cols',cols().map(c=>c.id===d.col?{...c,ids:t.checked?[...new Set([...c.ids,d.pid])]:c.ids.filter(i=>i!==d.pid)}:c))}
 else if(t.id==='restore'&&f)restore(f);
 else if(t.id==='imp'&&f){try{if(f.size>2e6)throw 0;review=parseImport(await f.text(),/\.csv$/i.test(f.name));render(true)}catch{toast('Could not read that file')}}
});
// live preview while dragging a slider
document.addEventListener('input',e=>{if(e.target.dataset.adj!==undefined){const v=[...document.querySelectorAll('[data-adj]')].map(x=>+x.value),c=hex(...v),b=document.querySelector(`[data-sel="${sel}"]`);b.style.background=c;document.querySelector(`[data-hex="${sel}"]`).value=c}});
loadMine();
