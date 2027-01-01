const universitySources={
  "85": "https://ir.iitr.ac.in/pdf/Ordinances_and_Regulations.pdf",
  "149": "https://ir.iitr.ac.in/pdf/Application-Guideline-UTokyo-Spring-2027.pdf",
  "103": "https://ir.iitr.ac.in/pdf/ESTP-Fact-sheet-25-26.pdf",
  "107": "https://ir.iitr.ac.in/pdf/fact_sheet_ENSEM.pdf",
  "108": "https://ir.iitr.ac.in/pdf/fact_sheet_universite_de_lorraine_ENSIC.pdf",
  "116": "https://ir.iitr.ac.in/pdf/Fact_Sheet_Ecole_Centrale_Nantes_2026_2027.pdf",
  "120": "https://ir.iitr.ac.in/pdf/HM_Factsheet.pdf",
  "124": "https://ir.iitr.ac.in/pdf/TUM_GAO_Incoming_Fact_Sheet_2026-2027.pdf",
  "159": "https://ir.iitr.ac.in/pdf/Fact_Sheet_RTU_2026-27.pdf",
  "165": "https://ir.iitr.ac.in/pdf/UKM-Fact-Sheet-Session-2026-27.pdf",
  "172": "https://ir.iitr.ac.in/pdf/UPLB_Info_Sheet_sping_semester2026.pdf",
  "195": "https://ir.iitr.ac.in/pdf/HSLU_Fact_IT.pdf",
  "196": "https://ir.iitr.ac.in/pdf/HSLU_Fact_Arch_Sep2026.pdf",
  "185": "https://www.sutd.edu.sg/wp-content/uploads/2026/07/inbound-exchange-guide-20260730.pdf#page=8"
}
// Historical evidence only. Never infer current rules or dates from a past call.
function confirmRemoval(title,detail,label,action){
 const modal=document.createElement('dialog')
 modal.className='u-confirm'
 modal.setAttribute('aria-labelledby','removal-title')
 modal.setAttribute('aria-describedby','removal-detail')
 modal.innerHTML='<h2 id="removal-title"></h2><p id="removal-detail"></p><form method="dialog"><button autofocus value="cancel">Cancel</button><button value="yes"></button></form>'
 modal.querySelector('h2').textContent=title
 modal.querySelector('p').textContent=detail
 modal.querySelector('[value=yes]').textContent=label
 modal.onclose=()=>{
  modal.remove()
  if(modal.returnValue==='yes')action()
 }
 document.body.append(modal)
 modal.showModal()
}
function renderUniversity(page,r){
 const get=s=>page.querySelector(s)
 const source='https://ir.iitr.ac.in/OutboundStudents'
 const key='amur.plan.1.'+r.code
 const categories=['Housing','Food and transport','Flights and visa','Fees and insurance','Other costs']
 const colors=['#4741a5','#eba932','#489683','#9580d6','#c05e49']
 const plan={fitVersions:[],route:[],checks:[],awards:[],spent:[],upfront:[],amounts:[],tasks:[],courses:[]}
 try{
  const data=JSON.parse(localStorage.getItem(key))
  for(const k in plan)if(Array.isArray(data?.[k]))plan[k]=data[k]
 }catch{}
 function persist(){
  try{localStorage.setItem(key,JSON.stringify(plan))}
  catch{message('Changes could not be saved on this device.')}
 }
 const termName=({UTokyo:'Spring 2027',HSLU:'Spring 2027',UKM:'Spring 2027',TUM:'Summer 2027'})[r.code]||historicalTerms[r.code]
 // Archived records stay closed unless an open call supplies a verified application link.
 const canApply=r.application?.status==='open'&&/^https:\/\//.test(r.application.url||'')
 const headings=['Costs','Eligibility','Courses','Dates','Experiences']
 const link='<a href="'+source+'" target="_blank" rel="noopener">IIT Roorkee notices '+icon('arrow')+'</a>'
 const symbols=['budget','branch','grade','calendar','chat']
 const keys=['house','food','plane','shield','dots']
 Object.assign(paths,{
 house:'M3 10l9-7 9 7v11H3zM9 21v-8h6v8',
 food:'M4 3v6q3 4 6 0V3M7 3v18M19 21V3q-5 3-5 11h5',
 plane:'M21 3Q19 1 15 6L4 5 2 7l9 4-5 6-3-1-1 1 5 5 1-1-1-3 6-5 4 9 2-2-1-11q5-4 3-6Z',
 shield:'M12 2l8 3v7q-1 6-8 10-7-4-8-10V5zM8 12l3 3 5-6',
 dots:'M4 12h1m6 0h1m6 0h1',
 tasks:'M3 6l2 2 4-5M12 6h9M3 15l2 2 4-5M12 15h9',
 lock:'M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 chat:'M3 4h18v13H9l-6 4zM7 9h10M7 13h6',
 globe:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18',
 edit:'M4 20l1-5L17 3l4 4-12 12zM14 6l4 4'
 })

 page.innerHTML=`
 <header class="u-cover" data-campus="${r.code}">
  <img src="public/explore/${r.id}.webp" alt="">
  <div><h1 tabindex="-1">${r.name}</h1><small>${icon('country')}${r.location}</small></div>
  <button class="u-down" aria-label="View university details"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18m-7-7 7 7 7-7"/></svg></button>
  <button class="u-save expand-pill">${icon('save')}<span><b>Save</b></span></button>
 </header>
 <div class="u-layout amur-wrap"><div class="u-read">
 <div class="u-nav" role="navigation" aria-label="University sections">${headings.map((h,n)=>`<button data-part="${n}" aria-label="${h}">${icon(symbols[n])}<span><b>${h}</b>${n===4?'<b class="u-short">Stories</b>':''}</span></button>`).join('')}</div>
 <section class="u-section" id="part0" tabindex="-1" aria-label="Semester costs">
 <div class="ledger">
 <div class="ledger-top">
 <div role="group" aria-label="Budget entries"><button data-list="estimate">Data</button><button data-list="amounts">My plan</button></div>
 <div role="group" aria-label="Chart view"><button data-chart="donut"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5m4 4h5"/></svg>Donut</button><button data-chart="flow"><svg viewBox="0 0 24 24"><path d="M3 5c10 0 8 14 18 14M3 11c9 0 9-6 18-6M3 18c8 0 9-6 18-6"/></svg>Flow</button></div>
 </div>
 <p class="cost-empty" hidden>Cost estimates aren’t available for this intake yet.</p>
 <details class="cost-source"><summary aria-label="About the data" title="About the data">${icon('info')}About the data</summary><div class="estimate-info"></div></details>
 <div class="ledger-stats"><div><small>Semester costs</small><b></b></div><div><small>Scholarships</small><b></b></div><div><small>After funding</small><b></b></div></div>
 <small hidden class="partial-note">Only entered amounts are included.</small>
 <div class="finance-plot">
 <div class="diagram"><svg viewBox="0 0 300 260" aria-hidden="true"></svg><div class="readout"><b></b><small></small></div></div>
 <div class="ledger-rows">${categories.map((c,i)=>`<div style="--accent:${colors[i]}"><button class="category">${icon(keys[i])}<span>${c}</span><b></b></button><label hidden>₹<input inputmode="numeric" aria-label="${c} in rupees" placeholder="—"></label></div>`).join('')}</div>
 </div>
 <div class="cash-tabs">
 <button aria-expanded="false" aria-controls="cash-box">${icon('budget')}Upfront cash${icon('down')}</button>
 <button aria-expanded="false" aria-controls="aid-box">${icon('funding')}Scholarships${icon('down')}</button>
 </div>
 <div id="cash-box" class="fin-panel" hidden>
 <label><span>Early payments (₹)</span><input inputmode="numeric" placeholder="Flights, visa, advance rent"></label>
 <label><span>Refundable deposits (₹)</span><input inputmode="numeric" placeholder="Housing or key deposit"></label>
 <output></output>
 <details><summary>${icon('info')} How is upfront cash counted?</summary>Include early payments in your expense categories once. They’re shown here for timing. Deposits add to cash needed before departure and stay out of semester costs.</details></div>
 <div id="aid-box" class="fin-panel" hidden>
 <label><span>Confirmed funding (₹)</span><input inputmode="numeric" placeholder="Total awards for this term"></label>
 <output></output>
 <div class="funding-links"></div>
 </div>
 <div class="ledger-bottom"><button id="u-clear">Clear costs</button><button id="u-edit">Edit amounts</button></div>
 </div></section>
 <section id="part1" class="u-section" tabindex="-1" aria-label="Eligibility"><div class="fit"></div></section>
 <section id="part2" class="u-section" tabindex="-1" aria-label="Course mapping"><div class="cm"></div></section>
 <section class="u-section" id="part3" tabindex="-1" aria-label="Important dates">${universityDates(r,source)}</section>
 <section class="u-section" id="part4" tabindex="-1" aria-label="Student experiences"></section>
 </div><aside class="u-side" aria-label="Exchange application">
 <h2 id="application-state">${icon(canApply?'calendar':'lock')}Applications ${canApply?'open':'closed'}</h2>
 ${termName?`<div class="u-meta">${icon('branch')}Intake<b>${termName}</b></div>`:''}
 <div class="u-meta">${icon('calendar')}Application deadline<b><time datetime="2026-${r.d}">${r.date}</time></b></div>
 <div class="u-actions"><button data-part="1">${icon('shield')}Eligibility <b>Check</b>${icon('down')}</button></div>
 ${canApply?`<a class="u-apply" href="${r.application.url}" target="_blank" rel="noopener">Apply now ${icon('arrow')}</a>`:'<button class="u-apply" disabled aria-describedby="application-state">Apply now</button>'}
 </aside></div>`
 get('.u-down').onclick=()=>{
  get('.u-nav button').focus({preventScroll:true})
  get('.u-layout').scrollIntoView({behavior:quietMotion.matches?'instant':'smooth'})
 }
 const save=get('.u-save')
 bookmark(save,r)
 function label(){save.querySelector('b').textContent=saved.has(r.code)?'Saved':'Save'}
 label();save.addEventListener('click',label)
 const nav=get('.u-nav'),sections=[...page.querySelectorAll('.u-section')]
 const links=[...nav.children]
 let selected=-1,frame=0,destination=null,lastY=scrollY,lastTime=performance.now(),settle,pending
 function activate(index,fast=false){
  if(selected===index)return
  links[selected]?.removeAttribute('aria-current')
  links[index].setAttribute('aria-current','location')
  nav.style.setProperty('--slide',fast?'100ms':'240ms')
  nav.style.setProperty('--section',index)
  selected=index
 }
 function measure(time){
  frame=0
  const fast=Math.abs(scrollY-lastY)/Math.max(1,time-lastTime)>2
  lastTime=time
  lastY=scrollY
  if(destination!==null)return
  const line=Math.max(112,Math.min(innerHeight*.25,175))
  let n=0
  sections.forEach((section,i)=>{
   if(section.getBoundingClientRect().top<=line+(i===selected?6:0))n=i
  })
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)n=links.length-1
  // Skip sections that only flash past during a fling.
  if(pending?.index===n)return
  clearTimeout(pending?.timer)
  pending=null
  if(fast&&n!==selected){
   pending={index:n,timer:setTimeout(()=>{pending=null;activate(n,true)},72)}
  }else activate(n)
 }
 function mark(){
  if(!frame)frame=requestAnimationFrame(measure)
 }
 function release(){
  clearTimeout(settle)
  destination=null
  mark()
 }
 function onScroll(){
  if(destination===null)return mark()
  clearTimeout(settle)
  settle=setTimeout(release,140)
 }
 const sizing=new ResizeObserver(mark)
 sections.forEach(section=>sizing.observe(section))
 const controller=new AbortController()
 const datesInfo=get('.ud-info')
 document.addEventListener('click',e=>{
  if(datesInfo.open&&!datesInfo.contains(e.target))datesInfo.open=false
 },{signal:controller.signal})
 datesInfo.onkeydown=e=>{
  if(e.key==='Escape'&&datesInfo.open){
   datesInfo.open=false
   datesInfo.querySelector('summary').focus()
  }
 }
 campusGallery(get('.u-cover'),r.id,controller.signal)
 window.addEventListener('scroll',onScroll,{passive:true,signal:controller.signal})
 window.addEventListener('resize',mark,{signal:controller.signal})
 document.fonts.ready.then(()=>{if(!controller.signal.aborted)mark()})
 page.dispose=()=>{document.querySelector('.u-confirm[open]')?.close();clearTimeout(settle);clearTimeout(pending?.timer);cancelAnimationFrame(frame);sizing.disconnect();controller.abort()}
 for(const b of page.querySelectorAll('[data-part]'))b.onclick=()=>{
  clearTimeout(pending?.timer)
  pending=null
  destination=Number(b.dataset.part)
  activate(destination)
  const section=sections[destination]
  onScroll()
  section.focus({preventScroll:true})
  section.scrollIntoView({behavior:quietMotion.matches?'instant':'smooth'})
 }
 mark()
 eligibility(get('.fit'),r,plan,persist,link,get('.u-actions [data-part="1"] b'))
 financeCard(get('.ledger'),plan,persist,categories,colors,controller.signal,r)
 const requestSignIn=courseMap(get('.cm'),r,plan.courses,controller.signal)
 universityCommunity(get('#part4'),r,controller.signal,requestSignIn)
}

const campusPhotos=[[["Yasuda Auditorium"], ["Library reading room", "0-1"], ["General Library", "0-2"]], [["Munich campus"], ["Mathematics and informatics", "1-1"], ["Garching research campus", "1-2"], ["Audimax lecture hall", "1-3"]], [["SUTD campus"], ["University library", "2-1"], ["3D printing lab", "2-2"]], [["Riga city view"], ["Scientific library", "3-1"], ["University swimming centre", "3-2"]], [["Munich · Maximilianeum"], ["Red Cube · campus", "4-1"], ["Munich old town", "4-2"]], [["Campus · DECTAR"], ["Nearby · Kuala Lumpur", "5-1"], ["Kuala Lumpur · Sultan Abdul Samad Building", "5-2"]], [["Cachan · Aqueduct"], ["Cachan town hall", "6-1"], ["Nearby · Louvre, Paris", "6-2"]], [["Nantes · Château des ducs"], ["Passage Pommeraye", "7-1"], ["Île de Nantes", "7-2"]], [["Nancy · Place Stanislas"], ["Nancy · ENSIC", "8-1"], ["Nancy · Historic pharmacy building", "8-2"]], [["Baker Hall"], ["Gonzalez Hall", "9-1"], ["College of Development Communication", "9-2"]], [["Lucerne · Chapel Bridge"], ["Rotkreuz campus", "10-1"], ["School of Music", "10-2"]]]
// The existing cover stays visible while the next photo decodes.
function campusGallery(cover,id,signal){
 const slides=campusPhotos[id]
 if(!slides?.length)return
 const tools=document.createElement('div'),caption=document.createElement('span')
 tools.className='gallery-tools';tools.role='group';tools.setAttribute('aria-label','University photos')
 caption.className='photo-label'
 cover.append(tools,caption)
 let clock,visible=false,current=0,sequence=0,playing=!quietMotion.matches
 const images=[cover.querySelector('img')]
 // Start on the campus photo when a panoramic thumbnail would need a deep crop.
 if(id===10&&innerWidth<760)current=1
 const dots=slides.map(([name],i)=>{
  const dot=button(tools,'',()=>{playing=false;tools.classList.add('manual');show(i)})
  dot.className='dot'
  dot.innerHTML='<span><i></i></span>'
  dot.setAttribute('aria-label','Photo '+(i+1)+' · '+name)
  return dot
 })
 const play=button(tools,'',()=>{playing=!playing;tools.classList.remove('manual');schedule()})
 play.className='playback'
 function schedule(){
  play.setAttribute('aria-label',playing?'Pause slideshow':'Play slideshow')
  play.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path stroke-width="3" d="'+(playing?'M8 5v14m8-14v14':'M6 4l13 8-13 8Z')+'"/></svg>'
  if(!clock||signal.aborted)return
  if(playing&&visible&&!document.hidden)clock.play()
  else clock.pause()
 }
 async function show(i){
  const request=++sequence
  clock?.cancel();clock=null
  if(!images[i]){
   const img=new Image()
   img.alt='';img.src='public/explore/gallery/'+slides[i][1]+'.jpg'
   try{await img.decode()}catch{
    if(request===sequence&&!signal.aborted){dots[i].disabled=true;playing=false;if(!clock)show(0);schedule()}
    return
   }
   if(signal.aborted||request!==sequence)return
   images[i]=img;images[0].after(img)
   img.getBoundingClientRect()
  }
  current=i
  images.forEach((img,n)=>img.classList.toggle('current',i===n))
  dots.forEach((dot,n)=>dot.setAttribute('aria-current',String(i===n)))
  caption.textContent=slides[i][0]
  clock=dots[i].querySelector('i').animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:6500,fill:'both'})
  clock.onfinish=()=>{if(!signal.aborted&&request===sequence&&playing)show((current+1)%slides.length)}
  schedule()
 }
 const observer=new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.2;schedule()},{threshold:.2})
 observer.observe(cover)
 document.addEventListener('visibilitychange',schedule,{signal})
 quietMotion.addEventListener('change',()=>{playing=false;schedule()},{signal})
 signal.addEventListener('abort',()=>{sequence++;clock?.cancel();observer.disconnect()},{once:true})
 show(current)
}

function financeCard(root,plan,persist,categories,colors,signal,record){
 const one=s=>root.querySelector(s),many=s=>[...root.querySelectorAll(s)]
 const rows=many('.ledger-rows>div'),fields=many('.ledger-rows input')
 const svg=one('.diagram svg'),read=one('.readout'),edit=one('#u-edit'),clear=one('#u-clear')
 const money=n=>n==null?'—':'₹'+n.toLocaleString('en-IN')
 const sum=a=>a.some(v=>v!=null)?a.reduce((s,v)=>s+(v||0),0):null
 // Only use reviewed, term-specific INR estimates. Keep missing categories null.
 const estimate=record.estimate
 const baseline=estimate?.source&&estimate?.term&&estimate?.currency==='INR'?categories.map((_,i)=>estimate.amounts?.[i]??null):[]
 const aid={
  UTokyo:[],
  RTU:[['Latvian state scholarships','https://www.rtu.lv/en/studies/scholarships-2','Check eligible countries and whether your exchange duration qualifies.']],
  UKM:[['UKM exchange funding guidance','https://www.ukm.my/pha/exchange/','Check external funding options with your home institution.']],
  HSLU:[['HSLU incoming IT students','https://www.hslu.ch/en/lucerne-school-of-information-technology/international/incoming/','See the grant guidance for your school and agreement.']]
 }
 const france=['autumn-session','spring-session-jan-june'].map((slug,i)=>['Charpak Exchange · '+(i?'Spring':'Autumn'),'https://www.inde.campusfrance.org/charpak-exchange-scholarship-'+slug,''])
 const resources=record.country==='France'?france:aid[record.code]||[]
 const links=one('.funding-links')
 links.innerHTML='<strong>Scholarships and funding</strong>'+resources.map(([name,url,note])=>`<a class="award-card" target="_blank" rel="noopener" href="${url}"><span>${icon('funding')}</span><div>${name}<small>${note||'Check the term, current deadline and eligibility with Campus France.'}</small></div>${icon('arrow')}</a>`).join('')+
 (resources.length?'':'<span>No verified scholarships for this university yet.</span>')+
 '<a target="_blank" rel="noopener" href="https://ir.iitr.ac.in/OutboundStudents">IIT Roorkee notices ↗</a>'
 let adjustments=[0,0]
 let list='estimate',flow=false,editing=false,selected=-1,raf,values=categories.map(()=>0)
 const amounts=()=>list==='estimate'?baseline:plan.amounts
 const count=()=>sum(amounts())
 const title=()=>list==='estimate'?'Data':'My plan'
 const info=one('.estimate-info')
 if(sum(baseline)==null)info.textContent='No verified semester costs for '+record.name+' yet. Student survey responses are too limited to calculate a reliable estimate. Enter your own amounts in My plan.'
 else {
  const a=document.createElement('a')
  a.href=estimate.source;a.target='_blank';a.rel='noopener';a.textContent=estimate.term+' · Estimate source ↗';info.append(a)
 }
 svg.innerHTML=`<defs>
 <linearGradient id="edge-light"><stop stop-opacity=".32"/><stop offset=".3" stop-opacity=".06"/><stop offset=".65" stop-opacity=".19"/><stop offset="1" stop-opacity=".46"/></linearGradient>
 <linearGradient id="arc-light" x2=".5" y2="1"><stop stop-color="white" stop-opacity=".28"/><stop offset=".6" stop-color="white" stop-opacity="0"/><stop offset="1" stop-opacity=".08"/></linearGradient>
 ${colors.map((color,i)=>`<linearGradient id="band-${i}" x1="0" x2="1"><stop stop-color="${color}" stop-opacity=".9"/><stop offset=".52" stop-color="${color}" stop-opacity=".48"/><stop offset="1" stop-color="${color}"/></linearGradient>`).join('')}
 </defs>`
 const groups=categories.map((name,i)=>{
  const g=document.createElementNS(svg.namespaceURI,'g')
  g.dataset.index=i;g.style.color=colors[i]
  svg.append(g)
  return g
 })
 // Timing and aid share a scale, separate from the spending breakdown.
 const extra=document.createElementNS(svg.namespaceURI,'g')
 extra.classList.add('adjustments')
 svg.append(extra)
 function overlays(cash,award,total){
  const data=[cash,award],scale=Math.max(total||0,cash||0,award||0,1)
  const visible=data.some(n=>n>0)
  svg.setAttribute('viewBox',visible?(flow?'0 0 300 312':'-14 -14 328 284'):'0 0 300 260')
  one('.diagram').classList.toggle('adjusted',visible)
  const markup=data.map((n,i)=>{
   if(!n)return ''
   const color=i?'#197969':'#b45521',share=n/scale
   const y=252+i*23,h=share*14
   const d=flow?`<path d="M8 ${y-h/2} C120 ${y-h/2} 190 ${y+5-h/2} 292 ${y+5-h/2}v${h}C190 ${y+5+h/2} 120 ${y+h/2} 8 ${y+h/2}Z" fill="${color}" opacity=".7"/><path d="M8 ${y}C120 ${y} 190 ${y+5} 292 ${y+5}" stroke="${color}" stroke-width="1"/><path d="M8 ${y-h/2}v${h}M292 ${y+5-h/2}v${h}" stroke="${color}" stroke-width="6" stroke-linecap="butt"/>`:
   `<circle r="${143+i*11}" transform="translate(150 127) scale(1 .855) rotate(-90)" fill="none" stroke="#dedfeb" stroke-width="7"/><circle r="${143+i*11}" transform="translate(150 127) scale(1 .855) rotate(-90)" fill="none" stroke="${color}" stroke-width="7" pathLength="100" stroke-dasharray="${100*share} 100"/>`
   return '<g data-cash="'+i+'"><title>'+(i?'Scholarships':'Upfront cash')+' · '+money(Math.round(n))+'</title>'+d+'</g>'
  }).join('')
  if(extra.dataset.markup===markup)return
  extra.dataset.markup=markup
  extra.innerHTML=markup
  extra.querySelectorAll('[data-cash]').forEach(g=>g.onclick=()=>many('.cash-tabs button')[+g.dataset.cash].click())
 }
 function highlight(i=-1){
  selected=i
  const amount=amounts()[i],total=count()
  const active=i>=0&&amount!=null&&total>0
  const share=active?100*amount/total:0
  read.firstElementChild.textContent=money(active?amount:total)
  read.lastElementChild.textContent=active?categories[i]:total==null?(list==='estimate'?'No estimate':'Add amounts'):title()+' · INR'
  read.dataset.share=active?(share>0&&share<1?'<1':Math.round(share))+'%':''
  rows.forEach((row,n)=>{
   row.classList.toggle('lit',i===n)
   groups[n].classList.toggle('raised',active&&i===n)
   groups[n].classList.toggle('faded',active&&i!==n)
  })
 }
 // Orthographic projection of an annular sector. The vertical faces have
 // separate shading and the sweep remains proportional even for tiny costs.
 function sector(start,end){
  const pt=(r,a,z=0)=>[150+Math.cos(a)*r,121+Math.sin(a)*r*.82+z].join(' ')
  const large=+(end-start>Math.PI)
  const face=z=>'M'+pt(129,start,z)+'A129 105.78 0 '+large+' 1 '+pt(129,end,z)+'L'+pt(88,end,z)+'A88 72.16 0 '+large+' 0 '+pt(88,start,z)+'Z'
  const wall=(r,a,b)=>'M'+pt(r,a)+'A'+r+' '+r*.82+' 0 ' + +(b-a>Math.PI)+' 1 '+pt(r,b)+'L'+pt(r,b,16)+'A'+r+' '+r*.82+' 0 ' + +(b-a>Math.PI)+' 0 '+pt(r,a,16)+'Z'
  const edge=a=>'M'+[pt(129,a),pt(88,a),pt(88,a,16),pt(129,a,16)].join('L')+'Z'
  const sides=[...[-Math.PI,0,Math.PI].map(a=>{const l=Math.max(a,start),r=Math.min(a+Math.PI,end);return r>l?wall(a===0?129:88,l,r):''}),edge(start),edge(end)].join(' ')
  return `<path fill="currentColor" d="${sides}"/><path fill="url(#edge-light)" d="${sides}"/><path class="surface-arc" fill="currentColor" d="${face(0)}"/><path fill="url(#arc-light)" d="${face(0)}"/>`
 }
 function draw(){
  const total=sum(values)
  let angle=-Math.PI/2,base=40
  svg.classList.toggle('empty',!total)
  values.forEach((v,i)=>{
   const part=total?v/total:0
   if(!v){groups[i].replaceChildren();return}
   if(flow){
    const width=part*162,y=26+i*48,h=Math.max(4,Math.min(15,width/2))
    const ribbon=`M13 ${base} C144 ${base} 148 ${y-h} 286 ${y-h} v${2*h} C148 ${y+h} 144 ${base+width} 13 ${base+width}Z`
    const spine=`M12 ${base+width/2} C144 ${base+width/2} 148 ${y} 288 ${y}`
    groups[i].innerHTML=`<path d="${ribbon}" fill="url(#band-${i})" class="stream"/><path d="${spine}" stroke="currentColor" stroke-width="${width<2?1:0}" opacity=".64"/><path d="${spine}" class="current" stroke="white" stroke-width="${Math.min(width/3,3)}"/><rect x="6" width="7" y="${base}" height="${width}" fill="currentColor"/><path d="M286 ${y-h}h4q3 0 3 3v${2*h-6}q0 3-3 3h-4Z" fill="currentColor"/>`
    base+=width
   }else{
    const sweep=2*Math.PI*part,gap=Math.min(.045,sweep*.15)
    groups[i].innerHTML=sector(angle+gap/2,angle+sweep-gap/2)
    angle+=sweep
   }
  })
 }
 function update(){
  const planned=count(),award=plan.awards[0],cash=sum(plan.upfront),personal=list==='amounts'
  const net=planned==null||award==null?null:Math.max(0,planned-award)
  one('.cost-empty').hidden=personal||planned!=null
  one('.cost-source').hidden=personal
  one('.ledger-stats').hidden=!personal&&planned==null
  one('.finance-plot').hidden=!personal&&planned==null
  one('[data-chart]').parentElement.hidden=!personal&&planned==null
  many('.ledger-stats b').forEach((b,i)=>b.textContent=money([planned,award,net][i]))
  one('.partial-note').hidden=planned==null||amounts().filter(v=>v!=null).length===categories.length
  rows.forEach((row,i)=>row.querySelector('b').textContent=amounts()[i]==null?(personal?'+ Add':'Unknown'):money(amounts()[i]))
  clear.hidden=!personal
  clear.disabled=planned==null
  const [early,deposit]=plan.upfront
  one('#cash-box output').textContent=cash==null?'':(early==null||deposit==null?'Entered so far':'Cash before departure')+' · '+money(cash)
  one('#aid-box output').textContent=net==null?'Enter only confirmed awards.':'After scholarships · '+money(net)
  many('.cash-tabs button').forEach((btn,i)=>{
   const n=i?award:cash
   btn.classList.toggle('has-value',n>0)
   let amount=btn.querySelector('b')
   if(!amount){amount=document.createElement('b');btn.lastElementChild.before(amount)}
   amount.hidden=n==null
   amount.textContent=money(n)
  })
  const next=[cash||0,award||0]
  const previous=adjustments.slice()
  highlight(selected)
  cancelAnimationFrame(raf)
  const from=values.slice(),to=categories.map((_,i)=>amounts()[i]||0),start=performance.now()
  function frame(now){
   const t=quietMotion.matches?1:Math.min(1,Math.max(0,(now-start)/490))
   values=to.map((v,i)=>t===1?v:v+(from[i]-v)*(1-t)**3)
   adjustments=next.map((v,i)=>t===1?v:v+(previous[i]-v)*(1-t)**3)
   overlays(...adjustments,planned)
   draw()
   if(t<1)raf=requestAnimationFrame(frame)
  }
  frame(start)
 }
 signal.addEventListener('abort',()=>cancelAnimationFrame(raf))
 function bind(el,i,key){
  el.value=plan[key][i]?.toLocaleString('en-IN')||''
  el.onbeforeinput=e=>{
   const i=el.selectionStart
   if(i!==el.selectionEnd)return
   if(e.inputType==='deleteContentBackward'&&el.value[i-1]===',')el.setSelectionRange(i-1,i-1)
   if(e.inputType==='deleteContentForward'&&el.value[i]===',')el.setSelectionRange(i+1,i+1)
  }
  el.oninput=()=>{
   const raw=el.value,digits=raw.replace(/^₹\s*/,'').replace(/,/g,'')
   if(!/^\d{0,8}$/.test(digits)){el.value=plan[key][i]?.toLocaleString('en-IN')||'';message('Use up to eight whole rupee digits.');return}
   let remaining=raw.slice(0,el.selectionStart).replace(/\D/g,'').length
   if(list==='estimate'&&key!=='amounts')one('[data-list=amounts]').click()
   plan[key][i]=digits?Number(digits):null
   el.value=plan[key][i]?.toLocaleString('en-IN')||''
   let pos=0
   while(remaining&&pos<el.value.length)if(el.value[pos++]!==',')remaining--
   el.setSelectionRange(pos,pos)
   persist();update()
  }
 }
 function mode(on,index=0){
  if(on&&list==='estimate')one('[data-list=amounts]').click()
  editing=on
  root.classList.toggle('editing',on)
  rows.forEach((row,i)=>{
   row.querySelector('label').hidden=!on
   row.querySelector('button').tabIndex=on?-1:0
   bind(fields[i],i,'amounts')
  })
  edit.textContent=on?'Done':list==='estimate'?'Plan my costs':count()==null?'Add amounts':'Edit amounts'
  if(on){
   fields[index].focus({preventScroll:true})
   const bounds=fields[index].getBoundingClientRect()
   if(bounds.top<92||bounds.bottom>innerHeight-12)fields[index].scrollIntoView({block:'center',behavior:quietMotion.matches?'instant':'smooth'})
  }
  highlight(on?index:-1)
 }
 rows.forEach((row,i)=>{
  for(const node of [row,groups[i]]){
   node.onpointerenter=e=>{if(e.pointerType!=='touch')highlight(i)}
   node.onpointerleave=e=>{if(e.pointerType!=='touch')highlight(fields.indexOf(document.activeElement))}
  }
  row.addEventListener('focusin',()=>highlight(i))
  row.addEventListener('focusout',()=>highlight())
  row.querySelector('button').onclick=groups[i].onclick=()=>mode(true,i)
  fields[i].onkeydown=e=>{if(e.key==='Enter'){mode(false);edit.focus()}}
 })
 edit.onclick=()=>mode(!editing)
 clear.onclick=()=>{
  confirmRemoval('Clear semester costs?','Upfront cash and scholarships will stay in your plan.','Clear costs',()=>{
   plan.amounts=categories.map(()=>null);persist();mode(editing);update()
   if(!editing)edit.focus({preventScroll:true})
  })
 }
 many('.cash-tabs button').forEach(b=>b.onclick=()=>{
  const open=b.getAttribute('aria-expanded')!=='true'
  many('.cash-tabs button').forEach(x=>{
   x.setAttribute('aria-expanded',String(open&&x===b))
   const panel=one('#'+x.getAttribute('aria-controls'))
   panel.hidden=!(open&&x===b)
   if(!panel.hidden&&!quietMotion.matches)panel.animate([{opacity:0,transform:'translateY(-7px)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'})
  })
 })
 many('#cash-box input').forEach((el,i)=>bind(el,i,'upfront'))
 bind(one('#aid-box input'),0,'awards')
 for(const b of many('.ledger-top button'))b.onclick=()=>{
  for(const x of b.parentElement.children)x.setAttribute('aria-pressed',String(x===b))
  if(b.dataset.list){
   list=b.dataset.list
   if(list==='amounts'&&!plan.amounts.length&&sum(baseline)!=null){plan.amounts=baseline.slice();persist()}
   mode(false)
  }
  else{flow=b.dataset.chart==='flow';root.classList.toggle('money-flow',flow)
   if(!quietMotion.matches)svg.animate([{opacity:.2,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:340})}
  update()
 }
 one('[data-chart=donut]').setAttribute('aria-pressed','true')
 one('[data-chart=flow]').setAttribute('aria-pressed','false')
 one(sum(plan.amounts)!=null||sum(plan.upfront)!=null||sum(plan.awards)!=null?'[data-list=amounts]':'[data-list=estimate]').click()
}

function eligibility(root,record,plan,persist,link,side){
 const nomination=['send','Home nomination','IIT Roorkee has nominated me for exchange']
 const profiles={
 UTokyo:[['School of Engineering',149,[
 ['branch','Courses for my degree','UG · Engineering, years 3–4<br>PG · Engineering or Information Science and Technology'],
 ['language','Language requirement','Japanese JLPT N1 for UG only · No English certificate required'],
 ['mentor','Supervisor in Tokyo','Professor’s agreement required, even for coursework only']]]],
 HSLU:[
 ['IT',195,[['calendar','Two semesters completed','At IIT Roorkee before the exchange starts'],['language','B2 language proof','English or German, unless the teaching language is my first language'],['branch','18–30 European credits','Per exchange semester']]],
 ['Architecture',196,[['language','English · B2','B2 or equivalent proficiency'],['branch','21–30 European credits','Per exchange semester']]]],
 SUTD:[['Singapore',185,[['grade','GPA · 3.0 out of 5','Cumulative GPA on SUTD’s scale or equivalent'],['language','Study in English','Coursework or research in English'],['send','Tuition waiver','Partner university nomination required']]]],
 RTU:[['Riga',159,[['branch','Undergraduate or postgraduate','Eligible UG or PG programme for autumn'],['send','Exchange nomination','IIT Roorkee submits name, email, year and field of study']]]],
 TUM:[['Technical University of Munich',124,[nomination,['language','German or English','Proof of proficiency in the teaching language'],['calendar','Up to two semesters','Maximum exchange duration']]]],
 HM:[['Munich University of Applied Sciences',120,[nomination,['language','German or English · B2','Minimum level in the teaching language']]]],
 UKM:[['Undergraduate exchange',165,[['branch','Full-time undergraduate','At least two semesters completed'],['grade','CGPA · 3.0 out of 4','Minimum on UKM’s scale'],['language','English proficiency','IELTS 6, TOEFL ITP 550 or another accepted certificate'],['budget','Costs and conditions','Cover expenses and accept placement rules']]]],
 UPLB:[['Los Baños',172,[nomination,['language','English · TOEIC 600','Equivalent scores accepted · Intensive English for 500–599'],['branch','Course level','UG · Courses 1–199 only<br>PG · Courses at any level']]]],
 ECN:[['Centrale Nantes',116,[nomination,['branch','Study route','Third-year bachelor’s students cannot take spring alone']]]],
 ESTP:[['English curriculum',103,[['language','English · B2','Required for English-taught courses'],['language','French · A2','Minimum French level for this track']]],['French curriculum',103,[['language','French · B2','Alternative language route available in the guide'],['language','English · A2','Minimum English level for this track']]]],
 Lorraine:[['ENSEM',107,[nomination,['branch','Autumn master’s track','At least six undergraduate semesters completed']]],['ENSIC',108,[nomination,['language','French or English · B1/B2','Level varies by course · Most are taught in French']]]]
 }
 const home=[
 ['send','Department recommendation','Credit transfer recommended by the committee chair'],
 ['shield','Course approval','Course match approved by the Dean of Academics']]
 const routes=profiles[record.code]
 const initial=routes.findIndex(x=>x[0]===plan.route[0])
 const route=initial<0?0:initial
 const [track,doc,abroad]=routes[route]
 const tokyo=record.code==='UTokyo'
 if(tokyo)home.unshift(['branch','Current enrolment','UG or PG student at IIT Roorkee'])
 const groups=[home,abroad],total=home.length+abroad.length
 const labels=['IIT Roorkee',tokyo?'University of Tokyo':record.name]
 const captions=[tokyo?'Enrolment and credit transfer':'Credit transfer approvals',tokyo?'School of Engineering requirements':routes.length>1?track+' requirements':'Exchange requirements']
 const key=record.date+'-v4-'+doc+'-'+route+'-'
 const checked=new Set(plan.checks.filter(k=>k.startsWith(key)))
 // Migrate matching approvals once. Revised degree and language checks need fresh answers.
 const legacy=record.date+'-v3-'+doc+'-'+route+'-'
 if(!plan.fitVersions.includes(key)){
  for(const k of plan.checks.filter(k=>k.startsWith(legacy))){
   const [g,i]=k.slice(legacy.length).split('-').map(Number)
   if(g===1)checked.add(key+'0-'+(i+Number(tokyo)))
   else if(!tokyo)checked.add(key+'1-'+i)
   else if(i===2)checked.add(key+'1-2')
  }
 }
 const colors=['#107b70','#4842ac']
 Object.assign(paths,{campus:'M2 9l10-6 10 6H2ZM5 12v6m5-6v6m4-6v6m5-6v6M2 21h20',send:'M3 11 21 3l-7 18-3-8-8-2ZM11 13 21 3',mentor:'M14 20v-2a6 5 0 0 0-12 0v2M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M15 11l2 2 5-6',language:'M2 5h12M8 2v3M12 5Q11 13 3 16M5 8q2 4 6 6M12 21l5-12 5 12M14 17h6'})
 const missing=record.code==='UPLB'?'The host sets no minimum GPA. IIT Roorkee’s cutoff is unverified.':['SUTD','UKM'].includes(record.code)?'IIT Roorkee’s cutoff and grade conversion are unverified.':'The published information we reviewed doesn’t specify a minimum CGPA.'
 const note=record.code==='ECN'?' B1 in the teaching language is recommended.':''
 const refs=[['Host guide',routes.length>1?track:record.name,universitySources[doc]],['IIT Roorkee','Exchange notices and application forms','https://ir.iitr.ac.in/OutboundStudents'],['Credit transfer','IIT Roorkee · Rule 35, page 37',universitySources[85]]]
 const stroke='<svg viewBox="0 0 160 22" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M2 12 Q39 8 81 3 Q87 2 74 7 L55 15 Q52 18 68 15 Q92 10 111 13 T158 8"/></svg>'
 root.innerHTML=`<div class="fit-head"><h2>Check your eligibility</h2><div class="fit-tracker"><div role="status"><b></b> of ${total} requirements met</div>
 <div class="fit-meter" aria-hidden="true">${groups.map((rules,g)=>`<div style="--ink:${colors[g]};flex:${rules.length}">${rules.map(()=>'<i></i>').join('')}</div>`).join('')}</div></div></div>
 ${routes.length>1?`<div class="fit-route" role="group" aria-label="Exchange track">${routes.map(([name],i)=>`<button aria-pressed="${i===route}">${name}</button>`).join('')}</div>`:''}
 <div class="fit-body">${groups.map((rules,g)=>`<div class="fit-group" role="group" aria-labelledby="fit-label-${g}" style="--ink:${colors[g]}"><div class="fit-label"><h3 id="fit-label-${g}">${icon(g?'globe':'campus')}<span>${labels[g]}<small>${captions[g]}</small></span></h3><b></b></div>
 ${rules.map(([symbol,name,detail],i)=>`<button type="button" role="checkbox" data-rule="${key+g+'-'+i}"><span class="fit-check"><svg viewBox="0 0 20 20"><path d="M4 10l4 4 8-9" pathLength="1"/></svg></span><span class="fit-icon" style="--ink:${({branch: '#4262b2',send:'#a75a0a',shield:'#007b68',language:'#8550b7',mentor:'#b34560',grade:'#90600b',calendar:'#a54062',budget:'#147863'})[symbol]}">${icon(symbol)}</span><span><strong>${name}${stroke}</strong><small>${detail}</small></span></button>`).join('')}</div>`).join('')}</div>
 <div class="fit-result" hidden role="status"><span><svg viewBox="0 0 32 32"><path d="M27 13a12 12 0 1 1-6-8M11 15l5 5L29 6" pathLength="1"/></svg></span><strong>Congratulations!</strong>
 <p>Your answers match the listed requirements for ${record.name}.</p>
 <p class="fit-next">This intake is closed. Check IIT Roorkee’s next notice for eligibility and deadlines.</p>
 <div class="fit-options"><button>Review requirements</button>${link}</div></div>
 <div class="fit-tools"><details class="fit-sources"><summary>${icon('info')}Sources and eligibility notes ${icon('down')}</summary>
 <div class="fit-caveat"><div><strong>Archived intake · Self-check only</strong><small>Your answers don’t confirm admission or eligibility for a future intake.</small><small>${missing}${note} We couldn’t verify which IIT Roorkee branches qualify or how nominees are selected.</small></div></div>
 ${refs.map(([name,detail,url])=>`<a href="${url}" target="_blank" rel="noopener"><div>${name}<small>${detail}</small></div>${icon('arrow')}</a>`).join('')}</details>
 <div class="fit-foot"><button>Reset</button></div></div>`
 root.querySelectorAll('.fit-route button').forEach((b,i)=>b.onclick=()=>{
  if(i===route)return
  clearTimeout(timer)
  plan.route=[routes[i][0]];persist()
  eligibility(root,record,plan,persist,link,side)
  root.querySelectorAll('.fit-route button')[i].focus({preventScroll:true})
 })
 function celebrate(){
  const paper=document.createElement('div')
  paper.className='fit-paper';paper.setAttribute('aria-hidden','true')
  result.append(paper)
  result.classList.add('celebrate')
  for(let i=0;i<64;i++){
   const piece=document.createElement('i'),x=Math.random()*100
   piece.style.left=x+'%'
   piece.style.background=['#594dcc','#fcad2e','#2db38b','#ec7564','#70a6ef'][i%5]
   paper.append(piece)
   const drift=Math.random()*100-50
   piece.animate(Array.from({length:10},(_,j)=>{
    const t=j/9
    return {transform:'translate('+ (drift*t+15*Math.sin(7*t+i))+'px,'+((result.clientHeight+45)*t-20)+'px) rotate('+ (i*37+t*620)+'deg) rotateY('+ (t*850)+'deg)',opacity:Math.min(1,(1-t)*4)}
   }),{duration:1450+Math.random()*950,delay:260+Math.random()*670,fill:'both'})
  }
  setTimeout(()=>{paper.remove();result.classList.remove('celebrate')},3450)
 }
 const rows=[...root.querySelectorAll('[data-rule]')],meter=root.querySelector('.fit-meter')
 const body=root.querySelector('.fit-body'),result=root.querySelector('.fit-result'),reset=root.querySelector('.fit-foot button')
 const reduce=()=>quietMotion.matches
 let timer
 function paint(animate=false){
  clearTimeout(timer)
 
  rows.forEach(b=>{
   const yes=checked.has(b.dataset.rule)
   b.setAttribute('aria-checked',String(yes))
  })
  const n=rows.filter(b=>checked.has(b.dataset.rule)).length
  root.querySelector('.fit-head b').textContent=n
  side.textContent=n===total?'Reviewed':n?n+' of '+total:'Check'
  root.querySelectorAll('.fit-group').forEach((group,g)=>{
   const checks=group.querySelectorAll('[data-rule]')
   const done=group.querySelectorAll('[aria-checked=true]').length
   group.querySelector('b').textContent=done+' / '+groups[g].length
   ;[...meter.children[g].children].forEach((el,i)=>el.classList.toggle('filled',checks[i].getAttribute('aria-checked')==='true'))
  })
  reset.hidden=!n
  if(n===total)timer=setTimeout(()=>{
   if(!root.isConnected)return
   const focused=body.contains(document.activeElement)
   body.hidden=true;result.hidden=false
   if(animate&&focused&&(result.getBoundingClientRect().top<75||result.getBoundingClientRect().bottom>innerHeight))root.closest('.u-section').scrollIntoView({block:'start',behavior:reduce()?'instant':'smooth'})
   if(focused)result.querySelector('button').focus({preventScroll:true})
   if(animate&&!reduce())celebrate()
   if(animate&&!reduce())result.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320})
  },animate&&!reduce()?380:0)
 }
 function save(){if(!plan.fitVersions.includes(key))plan.fitVersions.push(key);plan.checks=[...plan.checks.filter(k=>!k.startsWith(key)),...checked];persist();paint(true)}
 rows.forEach(b=>b.onclick=()=>{
  const k=b.dataset.rule
  if(checked.has(k))checked.delete(k)
  else checked.add(k)
  save()
 })
 function showRequirements(){
  result.querySelector('.fit-paper')?.remove()
  result.classList.remove('celebrate')
  result.hidden=true
  body.hidden=false
  rows[0].focus({preventScroll:true})
  root.closest('.u-section').scrollIntoView({block:'start',behavior:reduce()?'instant':'smooth'})
 }
 result.querySelector('button').onclick=showRequirements
 reset.onclick=()=>confirmRemoval('Reset eligibility?','This clears your answers for this exchange track.','Reset',()=>{
  checked.clear();save();showRequirements()
 })
 paint()
}