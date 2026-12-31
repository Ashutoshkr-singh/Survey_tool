const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const records=[
[0,'University of Tokyo','Tokyo','Japan','09-25','Spring guidelines are listed. Confirm the year of study separately from the application year.','UTokyo'],
[10,'Lucerne University of Applied Sciences and Arts','Lucerne','Switzerland','10-10','Separate IT and architecture sheets are listed. Check the campus and the subjects available to your department.','HSLU'],
[2,'Singapore University of Technology and Design','Singapore','Singapore','04-20','Check the exchange guide and the subject and project catalogues for the route you plan to take.','SUTD'],
[3,'Riga Technical University','Riga','Latvia','11-14','The autumn call covered undergraduate and postgraduate students. Check the fact sheet for the semester, housing and course links.','RTU'],
[1,'Technical University of Munich','Munich','Germany','10-10','Course search instructions, a fact sheet and forms are listed. Check the programme and semester.','TUM'],
[7,'École Centrale Nantes','Nantes','France','10-10','A fact sheet and approval form are listed. Confirm access to the subjects you need.','ECN'],
[5,'Universiti Kebangsaan Malaysia','Bangi','Malaysia','10-31','Housing information and a fact sheet are listed. Confirm the session before using any fee estimates.','UKM'],
[4,'Hochschule München','Munich','Germany','11-12','This is Munich University of Applied Sciences. Check its fact sheet and approval form separately from TUM.','HM'],
[8,'University of Lorraine','Nancy','France','10-10','ENSEM and ENSIC have separate materials. Check the teaching language and campus for your school.','Lorraine'],
[9,'University of the Philippines Los Baños','Los Baños','Philippines','10-10','A course catalogue and spring fact sheet are listed. Confirm which semester the deadline covers.','UPLB'],
[6,'ESTP','Cachan','France','10-25','The listed fact sheet refers to 2025–26. Check for a newer edition before planning.','ESTP']
].map(([id,name,city,country,d,note,code])=>({id,name,city,country,d,note,code,location:city===country?city:city+', '+country,date:new Date('2026-'+d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}))
const paths={search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',country:'M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 1 1 18 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',branch:'M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7',budget:'M21 8H4a2 2 0 0 1 0-4h14v4M2 6v13q0 2 2 2h17zM21 12h-6v5h6',grade:'M4 20v-5M11 20V9M18 20V3',down:'M6 9l6 6 6-6',sort:'M7 3v18m-4-4 4 4 4-4M17 21V3m-4 4 4-4 4 4',save:'M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5z',arrow:'M5 19 19 5M6 5h13v13',calendar:'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5M12 7v.4'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
const query=$('#query'),results=$('#results')
function notify(title,msg){$('#notice h2').textContent=title;$('#notice p').textContent=msg;$('#notice').showModal()}
$('#about').innerHTML=icon('info')
$('#about').onclick=()=>notify('About the archive','These 11 exchange calls have closed. Dates are past IIT Roorkee deadlines. Check the official directory for current openings. Photos show campuses or their destinations.')
$('#login').onclick=()=>notify('Institute sign-in','IIT Roorkee Google sign-in isn’t connected yet. You can browse every record without an account.')
const labels={country:'Country',branch:'Branch',budget:'Semester budget',grade:'Minimum CGPA',sort:'Sort by'}
const lists={country:[...new Set(records.map(r=>r.country))].sort(),branch:['Architecture (B.Arch)','Chemical Engineering (ChE)','Civil Engineering (CE)','Computer Science and Engineering (CSE)','Electrical Engineering (EE)','Electronics and Communication (ECE)','Mechanical Engineering (ME)','Other branch'],sort:['Featured','Name A–Z','Latest deadline','Earliest deadline']}
let state={},term='',chosen=-1,matches=[]
let globeMode=false,pageNumber=1,releaseAtlas
const perPage=6
const spot=$('#spot'),panel=$('#refinement'),find=$('#find'),refine=$('#refine')
Object.assign(paths,{tune:'M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',cross:'M6 6l12 12M18 6 6 18',history:'M3 4v6h6M3 10a9 9 0 1 1 2 8M12 7v5l3 2',trend:'M3 18l7-8 4 4 7-9M14 5h7v7'})
find.insertAdjacentHTML('afterbegin',icon('search'))
if(/Mac|iPhone|iPad/.test(navigator.platform))$('kbd').textContent='⌘ K'
$('.bar').insertAdjacentHTML('afterbegin',icon('search'))
for(const b of all('.dismiss')){
 b.innerHTML=icon('cross')
 const dialog=b.closest('dialog')
 b.onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog){
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 }}
}
function reveal(dialog,button){
 dialog.showModal()
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const a=button.getBoundingClientRect(),b=dialog.getBoundingClientRect()
 if(dialog===spot){
  dialog.animate([{opacity:0,transform:'translateY(14px) scale(.975)'},{opacity:1,transform:'none'}],{duration:250,easing:'cubic-bezier(.2,.86,.32,1)'})
  return
 }
 const y=Math.max(-110,Math.min(110,a.top-b.top))
 dialog.animate([{opacity:0,transform:'translateY('+y+'px) scale(.96)',filter:'blur(4px)'},{opacity:1,transform:'none',filter:'none'}],{duration:295,easing:'cubic-bezier(.2,.85,.25,1)'})
}
function button(parent,label,action,kind){
 const b=document.createElement('button')
 if(kind)b.innerHTML=icon(kind)
 b.append(label);b.onclick=action;parent.append(b);return b
}
const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const indexed=records.map(r=>({r,fields:[r.name,r.code,r.city,r.country,...(r.code==='HSLU'?['Luzern']:r.code==='HM'?['Munich University of Applied Sciences']:r.code==='TUM'?['München']:[])].map(clean)}))
function ranked(q){
 const key=clean(q),words=key.split(' ')
 if(!q.trim())return [...records]
 if(!key)return []
 return indexed.map(({r,fields})=>{
  const score=fields.includes(key)?4:fields.some(f=>f.startsWith(key))?3:fields.some(f=>f.includes(key))?2:words.every(w=>fields.some(f=>f.includes(w)))?1:0
  return {r,score}
 }).filter(x=>x.score).sort((a,b)=>b.score-a.score).map(x=>x.r)
}
const historyKey='amur.discovery.v1'
let log=[]
try{log=JSON.parse(localStorage.getItem(historyKey)||'[]').filter(x=>typeof x.q==='string'&&Number.isFinite(x.at)).slice(0,60)}catch{}
function remember(q){
 if(q)log.unshift({q,at:Date.now()})
 log=log.slice(0,60)
 try{localStorage.setItem(historyKey,JSON.stringify(log))}catch{}
}
function sync(){
 const p=new URLSearchParams(state)
 // Keep personal thresholds out of links sent for feedback.
 p.delete('grade');p.delete('budget')
 if(term)p.set('q',term)
 if(savedOnly)p.set('saved','1')
 if(globeMode)p.set('view','globe')
 if(pageNumber>1)p.set('page',pageNumber)
 const url=new URL(location.href);url.search=p.toString();url.hash=''
 history.replaceState({...history.state,limits:{grade:state.grade,budget:state.budget}},'',url)
}
function commit(){pageNumber=1;sync();draw();$('#finder').scrollIntoView({block:'start',behavior:'instant'})}
function submit(){
 term=query.value.trim()
 if(term)remember(term)
 spot.close();commit()
}
function visit(r){
 if(spot.open){remember(query.value.trim());spot.close()}
 const expanded=all('.call[open]').map(el=>el.dataset.code)
 history.replaceState({...history.state,y:scrollY,id:r.id,expanded},'')
 history.pushState({fromGrid:true},'','#'+r.code);route()
}
function select(i,scroll=false){
 chosen=i
 const row=$('#match'+i)
 for(const option of all('#matches [role=option]'))option.setAttribute('aria-selected',String(option===row))
 if(!row)query.removeAttribute('aria-activedescendant')
 else query.setAttribute('aria-activedescendant',row.id)
 if(scroll)row.scrollIntoView({block:'nearest'})
 const r=matches[Math.max(0,i)],preview=$('#preview')
 if(!r){preview.replaceChildren();return}
 if(preview.firstElementChild?.dataset.code===r.code)return
 preview.scrollTop=0
 const link=document.createElement('a')
 link.href='#'+r.code
 link.dataset.code=r.code
 link.onclick=e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();visit(r)}}
 link.innerHTML='<img src="public/explore/'+r.id+'.webp" alt=""><div class="caption"><small>'+icon('country')+r.location+'</small><h2>'+r.name+'</h2><strong>Archived · Closed '+r.date+'</strong><span>View university '+icon('arrow')+'</span></div>'
 preview.replaceChildren(link)
}
function fill(q){query.value=q;query.focus();query.setSelectionRange(q.length,q.length);suggest()}
function suggest(){
 const hints=$('#hints'),box=$('#matches'),q=query.value.trim()
 hints.replaceChildren();box.replaceChildren()
 matches=q?ranked(q):[]
 spot.classList.toggle('idle',!matches.length)
 query.setAttribute('aria-expanded',String(!!matches.length))
 $('.suggestions').scrollTop=0
 const title=t=>{const el=document.createElement('strong');el.textContent=t;hints.append(el);return el}
 if(!matches.length){
  select(-1)
  const recent=new Map()
  for(const {q} of log)if(clean(q)&&!recent.has(clean(q)))recent.set(clean(q),q)
  if(!q&&recent.size){
   button(title('Recent searches'),'Clear history',()=>{log=[];remember('');fill('')})
   for(const text of [...recent.values()].slice(0,5))button(hints,text,()=>fill(text),'history')
  }else{
   title(q?'No matching universities':'No recent searches')
   const help=document.createElement('p')
   help.textContent=q?'Check the spelling or try a city or country.':'Search by university name, abbreviation, city or country.'
   hints.append(help)
   if(q)button(hints,'Clear search',()=>fill(''),'cross')
  }
  return
 }
 if(q&&clean(q)){
  const key=clean(q)
  const completions=[...new Set(matches.flatMap(r=>[r.city,r.country,r.code]))]
   .filter(x=>clean(x).startsWith(key)&&clean(x)!==key).slice(0,3)
  for(const v of completions)button(hints,v,()=>fill(v),'search')
 }
 title('Universities · '+matches.length)
 matches.forEach((r,i)=>{
  const row=document.createElement('div')
  row.id='match'+i;row.role='option'
  row.innerHTML='<img src="public/explore/'+r.id+'.webp" alt=""><div>'+r.name+'<small>'+r.location+'</small></div>'+icon('arrow')
  row.onpointermove=e=>{if(e.pointerType!=='touch'&&chosen!==i)select(i)}
  row.onclick=()=>visit(r);box.append(row)
 })
 const total=within(matches,state).filter(r=>!savedOnly||saved.has(r.code)).length
 $('#submitTerm').textContent='Search for “'+q+'”'
 $('#submitTerm').title=countLabel(total)+' with current filters'
 $('.suggestions').scrollTop=0
 select(-1)
}
$('.lookup').onclick=e=>{if(e.target===$('.lookup'))find.click()}
find.onclick=()=>{query.value='';suggest();reveal(spot,find);query.select()}
query.oninput=suggest
query.onkeydown=e=>{
 if(e.isComposing)return
 if(e.key==='Escape'){e.preventDefault();spot.close();return}
 if(e.key==='Enter'){e.preventDefault();if(!matches.length)return
  if(chosen<0)submit()
  else visit(matches[chosen])
  return}
 if(!matches.length)return
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  e.preventDefault()
  select(chosen<0?(e.key==='ArrowDown'?0:matches.length-1):(chosen+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length,true)
 }
 if(e.key==='ArrowRight'&&chosen>=0&&query.selectionStart===query.value.length){e.preventDefault();fill(matches[chosen].name)}
}
$('#submitTerm').onclick=submit
document.addEventListener('keydown',e=>{
 if(!$('#directory').hidden&&!$('dialog[open]')&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();find.click()}
})
// A draft keeps changes reversible until the student applies them.
let draft={},section='country'
const tiles={
 country:'<circle cx="22" cy="23" r="15" fill="#a5defb"/><path fill="#41ad8d" d="M9 16l8-7 8 1-5 6-5 2 1 5-7-2zm10 8 11 3-6 9-5-4zm12-12 5 7-5 4-4-5z"/><path fill="#fa7758" d="M34 23Q20 8 34 5Q48 8 34 23"/><circle cx="34" cy="12" r="3" fill="white"/>',
 branch:'<path fill="#7376dd" d="M10 20v11q12 9 24 0V20"/><path fill="#37316f" d="M2 16 22 7l20 9-20 10z"/><path d="M22 16 8 19v10" stroke="#e99714" stroke-width="2" fill="none"/><path fill="#ffc452" d="M5 33l3-8 3 8z"/>',
 budget:'<rect x="6" y="12" width="31" height="24" rx="5" fill="#754634"/><path fill="#45ba88" d="M7 17 31 5l6 13z"/><rect x="6" y="16" width="32" height="21" rx="4" fill="#ffb544"/><rect x="25" y="22" width="16" height="9" rx="4" fill="#b76234"/><circle cx="30" cy="26.5" r="2" fill="#fff2d6"/>',
 grade:'<rect x="8" y="6" width="27" height="33" rx="4" fill="#aaa9f8"/><rect x="11" y="9" width="21" height="26" rx="2" fill="#fff"/><path stroke="#4d49ae" stroke-width="2" d="M15 17h12m-12 5h10m-10 5h7"/><path fill="#ffb941" d="M32 19l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>'
}
const sections=$('#sections'),settings=$('#settings')
for(const [k,svg] of Object.entries(tiles)){
 const b=button(sections,({budget:'Budget',grade:'CGPA'})[k]||labels[k],()=>showSection(k))
 b.dataset.key=k
 b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 44 44">'+svg+'</svg>')
}
const values=(s,k)=>s[k]?s[k].split('|'):[]
const within=(rows,s)=>rows.filter(r=>!s.country||values(s,'country').includes(r.country))
const countLabel=n=>n+' '+(n===1?'university':'universities')
function refresh(){
 for(const b of sections.children){
  b.setAttribute('aria-pressed',String(b.dataset.key===section))
  b.classList.toggle('marked',!!draft[b.dataset.key])
 }
 const n=within(ranked(term),draft).filter(r=>!savedOnly||saved.has(r.code)).length
 const unknown=draft.budget||draft.grade||draft.branch
 $('#apply').title=unknown?'Includes '+n+' unconfirmed records':''
 $('#apply').textContent='Show '+countLabel(n)
 $('#apply').disabled=!!settings.querySelector(':invalid')
}
function showSection(k){
 if(settings.querySelector(':invalid')){settings.querySelector(':invalid').focus();return}
 const scroll=$('.choices'),previous=scroll.getBoundingClientRect().height
 section=k;settings.replaceChildren()
 const heading=document.createElement('h3');heading.textContent=labels[k];settings.append(heading)
 const body=document.createElement('div');body.className='picks';settings.append(body)
 if(lists[k]){
  for(const v of lists[k]){
   const b=button(body,v,()=>{
    const a=new Set(values(draft,k))
    if(a.has(v))a.delete(v);else a.add(v)
    if(a.size)draft[k]=[...a].join('|');else delete draft[k]
    b.setAttribute('aria-pressed',String(a.has(v)));refresh()
   })
   b.setAttribute('aria-pressed',String(values(draft,k).includes(v)))
  }
 }else{
  const cost=k==='budget',max=cost?2000000:10
  body.classList.add('amount')
  body.innerHTML='<label>'+(cost?'Maximum spend':'My CGPA')+'<span>'+(cost?'₹':'')+'<input placeholder="Any" '+(cost?'type="text" inputmode="numeric" maxlength="18" aria-label="Maximum spend in rupees"':'type="number" min="0" max="10" step=".01"')+'>'+(cost?'':' / 10')+'</span></label><input aria-label="'+labels[k]+'" type="range" min="0" max="'+max+'" step="'+(cost?10000:.1)+'">'
  const num=body.querySelector('input'),slider=body.lastChild
  const hint=document.createElement('small');hint.role='status'
  const marks=document.createElement('div');marks.className='marks'
  body.append(marks,hint)
  for(const n of cost?[300000,500000,750000,1000000,1500000]:[6,7,8,9,10]){
   button(marks,cost?'₹'+n/100000+'L':String(n),()=>set(n))
  }
  if(cost)num.onbeforeinput=e=>{
   const i=num.selectionStart
   if(i!==num.selectionEnd)return
   if(e.inputType==='deleteContentBackward'&&num.value[i-1]===',')num.setSelectionRange(i-1,i-1)
   if(e.inputType==='deleteContentForward'&&num.value[i]===',')num.setSelectionRange(i+1,i+1)
  }
  const format=v=>v&&cost?Number(v).toLocaleString('en-IN'):v
  function set(n){num.value=format(String(n));num.oninput()}
  num.oninput=()=>{
   let v=num.value
   if(cost){
    const position=num.selectionStart
    const digits=v.slice(0,position).replace(/\D/g,'').length
    v=v.replace(/[₹,\s]/g,'')
    num.setCustomValidity(v&&(!/^\d+$/.test(v)||Number(v)<1||Number(v)>max)?'Check amount':'')
    if(num.validity.valid&&v){
     v=String(Number(v))
     num.value=format(v)
     let cursor=0,left=digits
     while(left&&cursor<num.value.length)if(num.value[cursor++]!==',')left--
     num.setSelectionRange(cursor,cursor)
    }
   }
   if(v&&num.validity.valid)draft[k]=v
   else delete draft[k]
   slider.value=draft[k]??max
   slider.style.setProperty('--progress',100*slider.value/max+'%')
   slider.setAttribute('aria-valuetext',draft[k]?(cost?'₹':'')+format(draft[k]):'Any')
   num.setAttribute('aria-invalid',String(!num.validity.valid))
   hint.textContent=num.validity.valid?'':cost?'Enter whole rupees from ₹1 to ₹20,00,000.':'Enter 0 to 10 with up to two decimal places.'
   refresh()
  }
  slider.oninput=()=>set(cost?Math.max(10000,+slider.value):slider.value)
  set(draft[k]??'')
  button(heading,'Any',()=>{num.value='';num.oninput()})
 }
 if(k!=='country')settings.insertAdjacentHTML('beforeend','<small>These calls lack verified data for this filter. Results will stay visible.</small>')
 const sort=document.createElement('div');sort.className='picks'
 settings.insertAdjacentHTML('beforeend','<h3>Sort by</h3>');settings.append(sort)
 for(const v of lists.sort){
  const b=button(sort,v,()=>{
   if(v==='Featured')delete draft.sort;else draft.sort=v
   for(const el of sort.children)el.setAttribute('aria-pressed',String(el===b))
   refresh()
  })
  b.setAttribute('aria-pressed',String((draft.sort||'Featured')===v))
 }
 refresh()
 if(previous&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  scroll.getAnimations().forEach(a=>a.cancel())
  const target=scroll.getBoundingClientRect().height
  scroll.animate([{height:previous+'px'},{height:target+'px'}],{duration:260,easing:'cubic-bezier(.2,.8,.3,1)'})
 }
}
refine.onclick=()=>{draft={...state};settings.replaceChildren();showSection('country');reveal(panel,refine);$('.choices').scrollTop=0}
$('#reset').onclick=()=>{draft={};settings.replaceChildren();showSection(section)}
$('#apply').onclick=()=>{state=draft;panel.close();commit()}
all('#views button').forEach((b,i)=>b.onclick=()=>{
 if(globeMode===!!i)return
 globeMode=!!i;sync();draw()
})
// The hit area stays flat. Only the card tilts, never an open disclosure.
function enablePress(surface,card){
 let frame=0
 function reset(){
  cancelAnimationFrame(frame)
  frame=0
  card.style.removeProperty('transform')
 }
 surface.onpointermove=e=>{
  if(e.pointerType!=='mouse'||quietMotion.matches||card.querySelector('details[open]'))return reset()
  if(frame)return
  frame=requestAnimationFrame(()=>{
   frame=0
   const rect=card.getBoundingClientRect()
   const axis=(offset,length)=>Math.max(-1,Math.min(1,2*offset/length-1))
   const x=axis(e.clientX-rect.left,rect.width),y=axis(e.clientY-rect.top,rect.height)
   card.style.transform='perspective(1050px) rotateX('+(-1.45*y)+'deg) rotateY('+(1.45*x)+'deg)'
  })
 }
 surface.onpointerleave=surface.onpointercancel=surface.onfocusin=reset
 card.querySelector('details').addEventListener('toggle',reset)
}
// Preview after a short dwell. A deliberate click pins the native disclosure.
function enableDetails(details){
 const summary=details.querySelector('summary')
 let timer
 const dismiss=()=>{
  clearTimeout(timer)
  if(details.classList.contains('peeking')){
   details.open=false
   details.classList.remove('peeking')
  }
 }
 summary.onpointerenter=e=>{
  if(e.pointerType!=='mouse'||details.open)return
  timer=setTimeout(()=>{
   if(!details.open&&summary.matches(':hover')){
    details.classList.add('peeking')
    details.open=true
   }
  },200)
 }
 details.onpointerleave=()=>{if(!details.querySelector('.see-record:focus'))dismiss()}
 summary.onclick=e=>{
  clearTimeout(timer)
  if(details.classList.contains('peeking')){
   e.preventDefault()
   details.classList.remove('peeking')
  }
 }
 details.onfocusout=e=>{if(!details.contains(e.relatedTarget))dismiss()}
 details.onkeydown=e=>{if(e.key==='Escape'){dismiss();details.open=false;summary.focus()}}
}
// Source: the archived host inventory. A document label is not an eligibility rule.
const historicalTerms={UTokyo:'Spring',RTU:'Autumn',UPLB:'Spring'}
const historicalProgrammes={RTU:'Undergraduate and postgraduate'}
paths.funding='M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C1 8 6-3 12 8c11 0 6-11 0 0Z'
function facts(r){
 const fields=[
  ['budget','Semester cost',r.cost],
  ['grade','Minimum CGPA',r.grade],
  ['branch','Programmes',historicalProgrammes[r.code]],
  ['funding','Scholarships',r.funding]
 ]
 return '<dl class="card-facts">'+fields.map(([symbol,label,value])=>
  '<div><dt>'+icon(symbol)+label+'</dt><dd'+(value==null?' class="unknown"':'')+'>'+(value??'Not confirmed')+'</dd></div>'
 ).join('')+'</dl>'
}
const savedKey='amur.saved.universities.v1'
let savedOnly=false,saved=new Set(),toastTimer
function readSaved(){
 try{
  const codes=JSON.parse(localStorage.getItem(savedKey)||'[]')
  saved=new Set(records.filter(r=>codes.includes(r.code)).map(r=>r.code))
 }catch{}
}
readSaved()
function updateSavedCount(){
 const badge=$('#savedCount')
 badge.textContent=saved.size||''
 badge.hidden=!saved.size
}
updateSavedCount()
function message(text){
 const box=$('#feedback')
 box.textContent=text;box.classList.add('show')
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.classList.remove('show'),2800)
}
function bookmark(b,r){
 function reflect(){
  b.setAttribute('aria-pressed',String(saved.has(r.code)))
  b.setAttribute('aria-label',(saved.has(r.code)?'Remove from saved: ':'Save ')+r.name)
 }
 reflect()
 b.onclick=()=>{
  readSaved()
  const next=new Set(saved),remove=next.has(r.code)
  if(remove)next.delete(r.code)
  else if(next.size>=5){message('Five saved. Remove one to save another.');return}
  else next.add(r.code)
  try{localStorage.setItem(savedKey,JSON.stringify([...next]))}
  catch{message('Couldn’t save. Check browser storage.');return}
  saved=next;reflect();updateSavedCount()
  if(!quietMotion.matches)b.animate([{transform:'scale(1)'},{transform:'scale(.81)'},{transform:'scale(1.16)'},{transform:'scale(1)'}],{duration:355})
  message(remove?'Removed from saved':'Saved on this device')
  if(savedOnly){draw();sync()}
 }
}
window.addEventListener('storage',e=>{
 if(e.key===savedKey||e.key===null){readSaved();updateSavedCount();if(!$('#directory').hidden)draw()}
})
function showWarning(missing,n){
 const b=$('#checkInfo'),info=$('#checkText')
 info.hidePopover?.()
 b.hidden=!n||!missing.length
 if(b.hidden)return
 b.innerHTML=icon('info')+(missing.length===1?({ 'semester costs':'Cost','branch access':'Branch','minimum CGPA':'CGPA' })[missing[0]]+' unverified':'Criteria unverified')
 info.textContent='The archive does not confirm '+new Intl.ListFormat('en').format(missing)+'. These universities are still shown. Check the current call before applying.'
 b.onpointerdown=()=>{b.wasOpen=info.matches(':popover-open')}
 b.onclick=e=>{
  if(e.detail&&b.wasOpen){b.wasOpen=false;return}
  if(info.matches(':popover-open')){info.hidePopover();return}
  info.showPopover()
  const rect=b.getBoundingClientRect()
  info.style.left=Math.max(12,rect.right-info.offsetWidth)+'px'
  info.style.top=(rect.bottom+info.offsetHeight+12<innerHeight?rect.bottom+6:rect.top-info.offsetHeight-6)+'px'
 }
}
function draw(){
 releaseAtlas?.();releaseAtlas=null
 all('#views button').forEach((b,i)=>b.setAttribute('aria-pressed',String(globeMode===!!i)))
 $('#pager').hidden=true
 const rows=within(ranked(term),state).filter(r=>!savedOnly||saved.has(r.code))
 if(state.sort==='Name A–Z')rows.sort((a,b)=>a.name.localeCompare(b.name))
 else if(state.sort)rows.sort((a,b)=>a.d.localeCompare(b.d)*(state.sort==='Latest deadline'?-1:1))
 find.classList.toggle('empty',!term)
 $('#find span').textContent=term||'Search by university, city or country'
 const chips=$('#chips');chips.replaceChildren()
 let n=0
 function chip(label,remove){
  const b=button(chips,label,()=>{remove();commit();find.focus({preventScroll:true})})
  b.setAttribute('aria-label','Remove '+label);b.insertAdjacentHTML('beforeend',icon('cross'))
 }
 if(savedOnly)chip('Saved on this device',()=>savedOnly=false)
 if(term)chip('“'+term+'”',()=>term='')
 for(const k of Object.keys(labels)){
  for(const v of values(state,k)){
   n++
   chip(k==='budget'?'Up to ₹'+Number(v).toLocaleString('en-IN'):k==='grade'?'CGPA '+v:v,()=>{
    const rest=values(state,k).filter(x=>x!==v)
    if(rest.length)state[k]=rest.join('|');else delete state[k]
   })
  }
 }
 refine.innerHTML=icon('tune')+(n?'<b>'+n+'</b>':'')
 if(n>1)button(chips,'Reset filters',()=>{state={};commit()})
 $('#count').textContent=rows.length+' '+(rows.length===1?'university':'universities')
 results.innerHTML=''
 const missing=[state.branch&&'branch access',state.grade&&'minimum CGPA',state.budget&&'semester costs'].filter(Boolean)
 showWarning(missing,rows.length)
 if(savedOnly&&!saved.size){results.innerHTML='<h2>No saved universities on this device</h2>';button(results,'Browse universities',()=>{savedOnly=false;commit()}).className='apply';return}
 if(!rows.length){results.innerHTML='<h2>No universities found</h2><button class="apply">Clear search and filters</button>';results.querySelector('button').onclick=()=>{state={};term='';savedOnly=false;commit()};return}
 const pages=Math.ceil(rows.length/perPage)
 pageNumber=Math.min(pageNumber,pages)
 if(globeMode){releaseAtlas=mountAtlas(results,rows,visit);return}
 const grid=document.createElement('div');grid.className='grid';results.append(grid)
 const start=(pageNumber-1)*perPage
 renderPages($('#pager'),pages,pageNumber,n=>{
  pageNumber=n;sync();draw()
  $('#finder').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  $('#card'+rows[(n-1)*perPage].id).focus({preventScroll:true})
 })
 for(const r of rows.slice(start,start+perPage)){
 const card=document.createElement('div');card.className='card'
 const termLabel=historicalTerms[r.code]
 card.innerHTML=`<a id="card${r.id}" href="#${r.code}">
  <div class="photo"><img src="public/explore/${r.id}.webp" alt=""><span>Archived</span></div>
  <div class="body">
   <small>${icon('country')}${r.location}${termLabel?' · '+termLabel:''}</small>
   <h2>${r.name}</h2>
  </div>
 </a>
 <button class="save" aria-label="Save ${r.name}">${icon('save')}</button>
 <details class="call" data-code="${r.code}">
  <summary aria-label="Details for ${r.name}, closed ${r.date}"><span class="closed">${icon('calendar')}Closed ${r.date}</span><span class="more">Details${icon('down')}</span></summary>
  <div class="call-info">
   ${termLabel?'':'<div class="term">Term not confirmed</div>'}
   ${facts(r)}
   <a class="see-record" href="#${r.code}">View university ${icon('arrow')}</a>
  </div>
 </details>`
 enableDetails(card.querySelector('.call'))
 bookmark(card.querySelector('.save'),r)
 for(const link of card.querySelectorAll('a'))link.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();visit(r)}
 const surface=document.createElement('div')
 surface.className='surface'
 surface.append(card);grid.append(surface)
 enablePress(surface,card)
 }
}
function route(){
 spot.close();panel.close()
 releaseAtlas?.();releaseAtlas=null
 const params=new URLSearchParams(location.search)
 for(const key of ['grade','budget']){
  const value=history.state?.limits?.[key]
  if(value!=null)params.set(key,value)
 }
 savedOnly=params.get('saved')==='1'
 globeMode=params.get('view')==='globe'
 pageNumber=Math.max(1,parseInt(params.get('page'),10)||1)
 term=(params.get('q')||'').slice(0,100);state={}
 for(const [k,v] of params){
  if(k==='country'||k==='branch'){
   const valid=lists[k].filter(x=>v.split('|').includes(x))
   if(valid.length)state[k]=valid.join('|')
  }else if(k==='sort'&&lists.sort.includes(v))state.sort=v
  else if((k==='grade'||k==='budget')&&/^\d+(\.\d+)?$/.test(v)&&Number(v)<=(k==='grade'?10:2000000))state[k]=v
 }
 const r=records.find(x=>location.hash==='#'+x.code),page=$('#record')
 // The header shares the scene's sticky interval and leaves with it.
 const mast = $('.mast')
 if(r) document.body.prepend(mast)
 else $('.journey').prepend(mast)
 $('#nav-home').hidden=!!r
 const explore=$('#nav-explore')
 explore.hidden=!r
 explore.href='index.html'+location.search
 explore.onclick=e=>{
  if(!history.state?.fromGrid||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  history.back()
 }
 $('#directory').hidden=!!r;page.hidden=!r
 document.title=(r?r.name:'Explore universities')+' · Amur'
 if(!r){
  draw()
  for(const details of all('.call'))details.open=history.state?.expanded?.includes(details.dataset.code)??false
  scrollTo(0,history.state?.y??(location.search?$('#finder').offsetTop:0))
  if(history.state?.id!=null)$('#card'+history.state.id)?.focus({preventScroll:true})
  return
 }
 page.innerHTML=`<button>← Back to Explore</button><div class="detail"><img src="public/explore/${r.id}.webp" alt=""><section><small>${r.location}</small><h1 tabindex="-1">${r.name}</h1><b>Archived · Closed ${r.date}</b><p>${r.note}</p><h2>Before applying</h2><p>Find a current call in the IIT Roorkee directory. Confirm branch access, grade requirements and semester costs, then check course approval with your department.</p><a class="apply" href="https://ir.iitr.ac.in/OutboundStudents" target="_blank" rel="noopener">Check official calls ↗</a></section></div>`
 page.querySelector('button').onclick=()=>history.state?.fromGrid?history.back():location.hash=''
 scrollTo(0,0);page.querySelector('h1').focus({preventScroll:true})
}
history.scrollRestoration='manual';window.onpopstate=route;route()
