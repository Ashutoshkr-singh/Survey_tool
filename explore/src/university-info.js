// Only exact dates from the linked editions. Tokyo's guide reuses AY2026
// for arrival and exams, so those dates do not belong to its 2027 intake.
const hostCalendars={
 UTokyo:[149,'Tokyo · School of Engineering · April 2027',[
  ['2026-10-15','Create a T-cens account'],
  ['2026-10-30','Confirm your Tokyo supervisor']
 ]],
 TUM:[124,'Technical University of Munich · Summer term 2027',[
  ['2026-10-17','IIT Roorkee nomination deadline'],
  ['2026-10-31','TUM application deadline']
 ]],
 HSLU:[196,'Lucerne School of Engineering and Architecture · Spring 2027',[
  ['2027-02-08','Intensive weeks','2027-02-20'],
  ['2027-02-22','Teaching period','2027-06-05'],
  ['2027-06-21','Exam period','2027-07-10']
 ]],
 UKM:[165,'Universiti Kebangsaan Malaysia · Spring 2027',[
  ['2026-11-05','IIT Roorkee nomination deadline'],
  ['2026-11-30','UKM application deadline'],
  ['2027-03-15','Arrive in Malaysia'],
  ['2027-03-16','Register at UKM'],
  ['2027-06-28','Final exams at UKM','2027-07-18']
 ]]
}
function universityDates(r,source){
 const [doc,scope,events]=hostCalendars[r.code]||[]
 const date=s=>'<time datetime="'+s+'">'+new Date(s+'T00:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'})+'</time>'
 const rows=[['2026-'+r.d,'IIT Roorkee application deadline'],...(events||[])]
 return `<div class="u-info">
 <div class="ud-heading"><h2>Important dates</h2><details class="ud-info">
 <summary aria-label="Date sources" title="Date sources">${icon('info')}</summary>
 <div class="ud-links">
 <a href="${source}" target="_blank" rel="noopener">IIT Roorkee notices ${icon('arrow')}</a>
 ${doc?`<a href="${universitySources[doc]}" target="_blank" rel="noopener">Host guide (PDF) ${icon('arrow')}</a>`:''}
 </div></details></div>
 <p>${scope||r.name}</p>
 <ol class="ud-list">${rows.map(([start,title,end])=>`<li>
 <span class="ud-when">${date(start)}${end?' – '+date(end):''}</span>
 <span class="ud-pin"></span><strong>${title}</strong></li>`).join('')}</ol></div>`
}

const publishedExperiences={}
// Fictional local previews only. Published stories must be approved for their host.
const previewQuotes={
 UTokyo:[
  'I used T-cens to contact a Tokyo professor. My first message explained one project I wanted to work on in their lab.',
  'I sent my IITR adviser the Tokyo Fluid Mechanics 2 syllabus. We went through the prerequisites before I picked it.',
  'I practised reading Japanese problem sheets before my first engineering lecture in Tokyo. The diagrams helped me learn the terms.',
  'Even on a coursework exchange, I needed a supervisor in Tokyo. I started with the labs closest to my final-year project.',
  'I compared the commute to Hongo with the rent. A room one train stop farther out left more of my budget for food.',
  'My Tokyo lab met on Fridays. I kept that afternoon free when I chose my S1 classes.',
  'I asked my supervisor about the last lab meeting before booking my flight home from Tokyo.',
  'I kept the S1 and S2 timetables side by side. Two Tokyo electives I liked ran in the same half of the semester.'
 ],
 HSLU:[
  'I checked the train to Rotkreuz before choosing a room in Lucerne. Most of my IT classes were there.',
  'I used the Horw timetable for my engineering courses. The IT timetable covered a different campus.',
  'I kept the intensive weeks separate from my regular Lucerne classes when planning travel.',
  'I waited for the Lucerne exam timetable before booking my return. Teaching finished weeks before my last paper.'
 ],
 TUM:[
  'I compared the trip to Garching with the trip to central Munich. My TUM modules were split across both.',
  'I searched TUMonline by module number to find the German and English course descriptions.',
  'I sent my nomination details to IITR before starting the separate TUM application.',
  'My last TUM exam fell after lectures ended. I checked the exam calendar before extending my room booking.'
 ],
 SUTD:[
  'I compared the SUTD subject catalogue with the iUROP project list before choosing coursework.',
  'I sent my IITR department the design brief from SUTD. It explained the studio hours better than the course title.'
 ],
 RTU:[
  'For my autumn exchange in Riga, I checked the teaching language of each RTU course before submitting my list.',
  'I compared RTU housing with a shared flat by timing the trip to my building on Ķīpsala.'
 ],
 HM:[
  'I used the Hochschule München fact sheet to check which language certificate matched my modules.',
  'I included the full name of Munich University of Applied Sciences on my IITR form to avoid confusion with TUM.'
 ],
 UKM:[
  'I kept the UKM arrival and registration dates separate and booked my room in Bangi from arrival day.',
  'I checked UKM’s revision week and final exam window before agreeing on a summer internship start date.'
 ],
 Lorraine:[
  'I used the ENSEM syllabus from Nancy to compare my electrical engineering electives with IITR courses.',
  'I asked ENSIC which labs were taught in French before finalising my course list in Nancy.'
 ],
 ECN:[
  'I checked the length of my study route with Centrale Nantes before planning a spring exchange.',
  'I sent the Centrale Nantes module descriptions with my IITR approval form so my adviser could see the lab hours.'
 ],
 UPLB:[
  'I used the Los Baños course catalogue to shortlist electives and asked which sections would run that semester.',
  'I sent UPLB my English test result early so I could check whether I needed a language class.'
 ],
 ESTP:[
  'I compared the French and English tracks at ESTP before choosing my civil engineering modules.',
  'I checked the commute to Cachan before looking at rooms in Paris. It changed my housing shortlist.'
 ]
}
function previewStories(code){
 const profiles=[
  ['Anika','Electrical',2025],['Kabir','Mechanical',2024],['Mira','Civil',2025],['Dev','Computer Science',2023],
  ['Tara','Architecture',2024],['Ishaan','Electronics',2025],['Nisha','Chemical',2023],['Arjun','Mechanical',2025]
 ]
 return (previewQuotes[code]||[]).map((quote,i)=>{
  const [name,branch,year]=profiles[i]
  return {name,branch,year,quote}
 })
}
function universityCommunity(root,r,signal,requestSignIn){
 const preview=location.protocol==='file:'&&!publishedExperiences[r.code]?.length
 const stories=preview?previewStories(r.code):publishedExperiences[r.code]||[]
 const key='amur.senior.draft.1.'+r.code
 root.innerHTML=`<div class="u-info">
 ${stories.length?`<div class="uc-head"><h2>Student experiences</h2>${preview?'<small>Fictional reviews · Preview</small>':''}</div>
 <div class="uc-stories" hidden></div><h3>Ask a senior</h3>`:'<h2>Ask a senior</h2>'}
 <p>Write your question, then sign in to continue.</p>
 <form class="uc-form">
 <textarea rows="2" aria-label="Your question for a senior" maxlength="400" placeholder="What would you like to know about studying in ${r.city}?"></textarea>
 <div class="uc-actions"><span role="status"></span><button type="button">Save draft</button><button type="submit" aria-haspopup="dialog">Continue ${icon('send')}</button></div></form></div>`
 const form=root.querySelector('form'),field=form.querySelector('textarea'),status=form.querySelector('[role=status]')
 const [save,send]=form.querySelectorAll('button')
 let saved=''
 try{saved=localStorage.getItem(key)||''}catch{}
 field.value=saved
 function update(){
  send.disabled=!field.value.trim()
  save.disabled=field.value===saved||(!saved&&send.disabled)
  save.textContent=saved&&send.disabled?'Delete draft':'Save draft'
  status.textContent=saved&&field.value===saved?'Saved on this device':field.value.length+' / 400'
 }
 field.oninput=update
 update()
 function saveDraft(){
  const next=field.value.trim()?field.value:''
  try{
   if(next)localStorage.setItem(key,next)
   else localStorage.removeItem(key)
   saved=field.value=next
   update()
   if(!saved)status.textContent='Draft deleted'
  }catch{status.textContent='Couldn’t save on this device'}
 }
 save.onclick=saveDraft
 field.onkeydown=e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){
   e.preventDefault()
   if(!send.disabled)form.requestSubmit()
  }
 }
 form.onsubmit=e=>{
  e.preventDefault()
  if(!field.value.trim())return
  saveDraft()
  if(window.amurAcademicProfile?.id){
   status.textContent='No senior is available yet.'
   return
  }
  requestSignIn('Ask a senior','Sign in with your IIT Roorkee account to review your question. You can send it when a senior is available.')
 }
 if(!stories.length)return
 const area=root.querySelector('.uc-stories')
 area.hidden=false
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 let paused=media.matches
 const toggle=document.createElement('button')
 toggle.type='button'
 const label=()=>toggle.textContent=paused?'Play stories':'Pause stories'
 label()
 const tracks=[]
 const groups=stories.length>=6?[stories.filter((_,i)=>!(i%2)),stories.filter((_,i)=>i%2)]:[stories]
 for(const [i,group] of groups.entries()){
  const lane=document.createElement('div')
  lane.className='uc-lane'
  lane.tabIndex=0
  lane.setAttribute('aria-label','Student stories · Row '+(i+1))
  area.append(lane)
  const set=document.createElement('div')
  lane.append(set)
  for(const story of group){
   const card=document.createElement('figure')
   const quote=document.createElement('blockquote'),by=document.createElement('figcaption')
   quote.textContent=story.quote
   const avatar=document.createElement('span'),author=document.createElement('strong'),meta=document.createElement('small')
   avatar.setAttribute('aria-hidden','true')
   avatar.textContent=story.name.slice(0,1)
   author.textContent=story.name
   meta.textContent=[story.branch,story.year?'Class of '+story.year:''].filter(Boolean).join(' · ')
   by.append(avatar,author,meta)
   card.append(by,quote)
   set.append(card)
  }
  const clone=set.cloneNode(true)
  clone.setAttribute('aria-hidden','true')
  lane.append(clone)
  tracks.push({lane,set,clone,reverse:i===1,animations:[]})
 }
 root.querySelector('.uc-head').append(toggle)
 toggle.className='uc-toggle'
 // Use compositor transforms while moving and native scroll for manual reading.
 function sync(){
  const hold=paused||area.matches(':hover,:focus-within')
  for(const track of tracks){
   const {lane,set,clone,reverse,animations}=track
   const width=set.getBoundingClientRect().width
   clone.hidden=width<=lane.clientWidth
   if(animations.length&&(hold||clone.hidden||width!==track.width)){
    const progress=animations[0].effect.getComputedTiming().progress||0
    animations.splice(0).forEach(a=>a.cancel())
    lane.style.overflowX=''
    lane.scrollLeft=width*progress
   }
   if(hold||clone.hidden||animations.length)continue
   track.width=width
   const duration=width/28*1000
   const position=lane.scrollLeft%width/width
   lane.scrollLeft=0
   lane.style.overflowX='clip'
   for(const part of [set,clone]){
    const anim=part.animate([{transform:'translate3d(0,0,0)'},{transform:'translate3d(-100%,0,0)'}],
     {duration,iterations:Infinity,direction:reverse?'reverse':'normal',easing:'linear'})
    anim.currentTime=(reverse?1-position:position)*duration
    animations.push(anim)
   }
  }
  toggle.hidden=tracks.every(t=>t.clone.hidden)
 }
 toggle.onclick=()=>{paused=!paused;label();sync()}
 media.addEventListener('change',()=>{paused=media.matches;label();sync()},{signal})
 for(const event of ['mouseenter','mouseleave','focusin','focusout'])area.addEventListener(event,sync,{signal})
 const resize=new ResizeObserver(sync)
 tracks.forEach(t=>resize.observe(t.lane))
 signal.addEventListener('abort',()=>{
  resize.disconnect()
  tracks.forEach(t=>t.animations.forEach(a=>a.cancel()))
 },{once:true})
}
