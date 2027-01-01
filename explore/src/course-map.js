// Profile data is supplied by the account layer. Never infer past transfers from local drafts.
function courseMap(root,record,legacy,signal){
 const host=record.code
 const catalogs=[courseCatalog.IITR,courseCatalog[host]||[]]
 const names=['IIT Roorkee',record.name]
 const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
 const compact=s=>norm(s).replaceAll(' ','')
 function resolve(side,item){
  const code=compact(item?.code||item?.title||item)
  const titles=catalogs[side].filter(r=>norm(r[1])===norm(item?.title||item))
  return catalogs[side].find(r=>code&&compact(r[0])===code)||
   (!item?.code&&titles.length===1&&titles[0])||
   [item?.code||'',item?.title||String(item||'')]
 }
 function suggest(home){
  const code=home[0]
  if(!code)return []
  if(signed){
   const past=profile.mappings?.[host]||[]
   for(const source of ['IR Cell','Senior']){
    const hit=past.find(m=>m.source===source&&compact(m.homeCode)===compact(code)&&(m.hostCode||m.hostTitle))
    if(hit)return [resolve(1,{code:hit.hostCode,title:hit.hostTitle||hit.hostCode}),source==='IR Cell'?'Past mapping · IR Cell':'Reported by a senior',null,hit]
   }
  }
  // Only a reviewed, source-backed pair can produce a new suggestion.
  const review=syllabusComparisons[host]?.[code]
  if(!review||!homeSyllabi[code]||!catalogs[0].includes(home))return []
  const course=catalogs[1].find(c=>c[0]===review.code)
  if(!course||!review.topics.length||(!review.url&&!hostSyllabi[host]&&host!=='UTokyo'))return []
  return [course,'Syllabus overlap',review]
 }
 function tokyoURL(code){
  return 'https://catalog.he.u-tokyo.ac.jp/detail?code='+encodeURIComponent(code)+'&year=2026&interface_language=en'
 }
 // Retrieval is separate from academic evidence. Only the latter gets a solid connector.
 function keywords(title){
  const expanded=norm(title).replace(/\b(dsa|ml|dbms|os|ai|nlp|cad)\b/g,k=>({
   dsa:'data structures algorithms',ml:'machine learning',dbms:'database management systems',
   os:'operating systems',ai:'artificial intelligence',nlp:'natural language processing',cad:'computer aided design'
  })[k])
  return [...new Set(expanded.split(' ').filter(w=>w.length>1&&!/^(the|of|and|to|in|for|an|with|on|by|from|introduction|basic|fundamental|fundamentals|principles|advanced|applied|ii|iii|iv|[0-9]+)$/.test(w)).map(w=>w.replace(/([^s])s$/,'$1')))]
 }
 const index=catalogs[1].map(course=>({course,words:keywords(course[1])}))
 const generic=new Set('engineering design technology science study project practice laboratory lab theory system analysis management method topic seminar research workshop course special technique training internship modelling model application based industrial mechanical electrical civil computer environmental general introduction'.split(' '))
 const otherTerm=course=>host==='UTokyo'&&tokyoAutumnOnly.has(course[0])
 function discover(home){
  const words=keywords(home[1])
  if(!words.some(w=>!generic.has(w)))return []
  const ranked=[]
  for(const item of index){
   const overlap=words.filter(w=>item.words.includes(w))
   if(!overlap.some(w=>!generic.has(w)))continue
   if(['seminar','thesis','internship','dissertation','workshop'].some(k=>item.words.includes(k)!==words.includes(k)))continue
   const exact=norm(home[1])===norm(item.course[1])
   if(!exact&&item.course[3]?.includes('Graduate')&&!/graduate/i.test(home[1]))continue
   if(!exact&&(overlap.length<2&&!(words.length===1&&item.words.length<=2)||overlap.length*2<words.length))continue
   const score=exact?2:2*overlap.length/(words.length+item.words.length)
   if(score>=.5)ranked.push({...item,score})
  }
  return ranked.sort((a,b)=>Number(otherTerm(a.course))-Number(otherTerm(b.course))||b.score-a.score).slice(0,4)
 }
 function courseURL(course){
  return course[2]||(host==='UTokyo'&&course[0]?tokyoURL(course[0]):courseSources[host])
 }
 function details(home,target,review,hit,leads){
  popup(target[1])
  const panel=el(body,'div','','cm-proof-body')
  el(panel,'small',[record.name,target[0]&&'Course code '+target[0],target[3],review?.offering].filter(Boolean).join(' · '))
  if(otherTerm(target))el(panel,'p','Tokyo listed this course in autumn 2026, outside the spring exchange. Check the new timetable before including it.')
  if(review||hit)explain(panel,home,target,review,hit)
  else if(leads.length){
   el(panel,'p','The course titles share subject terms. We haven’t verified the syllabi or a past transfer. Check the content, credits, language and term.')
   if(leads.length>1){
    el(panel,'strong','Other titles to compare')
    for(const {course} of leads.slice(1)){
     const a=el(panel,'a',course[1]+(otherTerm(course)?' · Autumn 2026':'')+' ↗','cm-alt')
     a.href=courseURL(course);a.target='_blank';a.rel='noopener'
    }
   }
  }else el(panel,'p','You selected this course. Confirm the syllabus and credit transfer with your department.')
  if(!review){
   const a=el(panel,'a','Open host catalogue ↗','cm-alt')
   a.href=courseURL(target);a.target='_blank';a.rel='noopener'
  }
 }
 function explain(panel,home,target,review,hit){
  if(hit){
   el(panel,'p',hit.source==='IR Cell'?'An IR Cell record links these courses for a previous exchange. Your department must review your own plan.':'A former exchange student reported this pairing. Confirm it with your department before relying on it.')
   return
  }
  el(panel,'strong','Shared topics')
  const tags=el(panel,'ul')
  for(const topic of review.topics)el(tags,'li',topic)
  el(panel,'strong','What to check')
  el(panel,'p',review.check)
  if(review.workload)el(panel,'p',review.workload)
  const links=el(panel,'div','','cm-sources')
  for(const [label,url] of [['IITR outline',homeSyllabi[home[0]]],['Host outline',review.url||(host==='UTokyo'?tokyoURL(target[0]):hostSyllabi[host])]]){
   const link=el(links,'a',label+' ↗')
   link.href=url;link.target='_blank';link.rel='noopener'
  }
 }
 root.innerHTML=`<div class="cm-bar"><h2>Course mapping</h2><div class="cm-term"></div></div>
 <p class="cm-note">Search by code or title. Course suggestions need academic approval.</p>
 <div class="cm-board">
  <div class="cm-head"><strong>IIT Roorkee</strong><strong></strong></div>
  <div class="cm-list"></div>
  <div class="cm-actions"></div>
  <small role="status"></small>
 </div>
 <details class="cm-guide"><summary>${icon('info')}How matching works ${icon('down')}</summary>
 <p>We look for past IR Cell mappings first, then student reports. Syllabus overlap means both outlines share documented topics. A dashed line with “Title only” is an automatic search result, not a transfer recommendation. Open the eye icon for sources and differences.</p>
 <p>Coverage varies by programme and year. Your department reviews the syllabi and recommends credit transfer. The Dean of Academic Affairs makes the final decision.</p>
 <a href="${courseSources.IITR}" target="_blank" rel="noopener">Study Portal · IIT Roorkee ↗</a>
 <a href="${courseSources[host]}" target="_blank" rel="noopener">Host course list ↗</a>
 ${host==='UTokyo'?'<a href="https://ir.iitr.ac.in/pdf/Application-Guideline-UTokyo-Spring-2027.pdf" target="_blank" rel="noopener">Tokyo Engineering · April 2027 exchange guide ↗</a>':''}
 <a href="https://ir.iitr.ac.in/pdf/89_6_Credit_transfer.pdf" target="_blank" rel="noopener">IIT Roorkee credit transfer guidelines ↗</a></details>
 <dialog class="cm-popup" aria-labelledby="cm-title"><div class="cm-bar"><h2 id="cm-title"></h2><button aria-label="Close"><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 5l10 10M15 5 5 15"/></svg></button></div><div class="cm-content"></div></dialog>`
 const get=s=>root.querySelector(s),list=get('.cm-list'),bar=get('.cm-term'),status=get('[role=status]'),dialog=get('dialog'),body=get('.cm-content')
 get('.cm-head strong:last-child').textContent=record.name
 get('.cm-popup button').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target!==dialog)return
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}
 signal.addEventListener('abort',()=>dialog.close(),{once:true})
 function el(parent,tag,text,cls){
  const item=document.createElement(tag)
  if(cls)item.className=cls
  item.textContent=text||'';parent.append(item);return item
 }
 function button(parent,text,fn,cls){
  const b=el(parent,'button',text,cls);b.type='button';b.onclick=fn;return b
 }
 function popup(title,description){
  dialog.classList.toggle('cm-access',!!description)
  dialog.removeAttribute('aria-describedby')
  get('#cm-title').textContent=title
  body.replaceChildren();body.onkeydown=null
  if(description){
   el(body,'p',description).id='cm-description'
   dialog.setAttribute('aria-describedby','cm-description')
  }
  dialog.showModal()
 }
 function signIn(){
  access('My semesters','Sign in with your IIT Roorkee account to switch semesters and see course matches for your registered classes.')
 }
 function access(title,description){
  popup(title,description)
  const action=button(body,'Sign in',async()=>{
   if(typeof window.amurSignIn!=='function'){
    feedback.textContent='IIT Roorkee sign-in isn’t connected yet.'
    return
   }
   action.disabled=true
   try{
    await window.amurSignIn()
    if(body.contains(action))dialog.close()
   }catch{
    feedback.textContent='Sign-in didn’t finish. Please try again.'
   }finally{action.disabled=false}
  },'cm-primary')
  const feedback=el(body,'small','','cm-feedback')
  feedback.setAttribute('role','status')
 }
 let profile,signed,state,key,rows
 function load(){
  dialog.close()
  profile=window.amurAcademicProfile
  signed=!!profile?.id
  key='amur.mapping.1.'+host+'.'+(signed?'account.'+profile.id:'guest')
  state=null
  try{state=JSON.parse(localStorage.getItem(key))}catch{}
  const sets=profile?.coursesBySemester||{}
  const semesters=Object.keys(sets)
  if(!state)state={semester:signed?String(profile.currentSemester||semesters[0]||1):'draft',rows:signed?[]:legacy.map(([host,home])=>({home,host,sem:'draft'}))}
  bar.replaceChildren()
  if(signed){
   const select=el(bar,'select')
   select.setAttribute('aria-label','IIT Roorkee semester')
   for(const n of new Set([...semesters,state.semester,...state.rows.map(r=>r.sem)]))select.add(new Option(n==='draft'?'Unassigned':'Semester '+n,n))
   select.value=state.semester
   select.onchange=()=>{state.semester=select.value;commit()}
  }else{
   const gate=button(bar,'',signIn,'cm-gate')
   gate.innerHTML=icon('calendar')+'Semester '+icon('down')
   gate.setAttribute('aria-haspopup','dialog')
  }
  render()
 }
 function commit(item){
  const wasOpen=dialog.open
  dialog.close();render()
  if(wasOpen){
   const pair=list.children[rows.indexOf(item)]
   const focus=pair?.querySelector('button.cm-node')||get('.cm-plus')
   focus.focus({preventScroll:true})
   const rect=focus.getBoundingClientRect()
   if(rect.top<96||rect.bottom>innerHeight-12)focus.scrollIntoView({block:'center',behavior:'instant'})
  }
  try{localStorage.setItem(key,JSON.stringify(state))}catch{status.textContent='Could not save changes on this device.'}
 }
 function picker(side,row){
  const field=side?'host':'home'
  popup(names[side])
  const input=el(body,'input')
  input.type='search';input.placeholder='Search by course code or name';input.maxLength=150
  input.setAttribute('aria-label',input.placeholder)
  const matches=el(body,'div','','cm-results')
  const note=el(body,'small');note.setAttribute('role','status')
  const controls=el(body,'div','','cm-controls')
  const custom=button(controls,'',()=>choose(['',input.value.trim()]))
  if(row){
   if(side&&row.host&&row.home)button(controls,suggest(resolve(0,{code:row.homeCode,title:row.home}))[0]?'Use suggestion':'Clear selection',()=>{delete row.host;delete row.hostCode;delete row.manualHost;commit(row)})
   if(!row.enrolled){
    const remove=button(controls,'Remove pair',()=>{
     if(remove.dataset.confirm){
      state.rows=state.rows.filter(r=>r!==row);commit();return
     }
     remove.dataset.confirm='yes'
     remove.textContent='Confirm removal'
    },'cm-remove')
    remove.onblur=()=>{delete remove.dataset.confirm;remove.textContent='Remove pair'}
   }
  }
  function choose([code,title]){
   if(!title)return
   if(!side&&rows.some(r=>r!==row&&(code&&r.homeCode?compact(r.homeCode)===compact(code):norm(r.home)===norm(title)))){
    note.textContent='This course is already in your map.';return
   }
   const pending=rows.filter(r=>!r.home)
   const item=row||(!side&&pending.length===1?pending[0]:{sem:state.semester})
   if(!side&&item.home&&!item.manualHost){delete item.host;delete item.hostCode}
   item[field]=title;item[field+'Code']=code
   if(side)item.manualHost=true
   if(!state.rows.includes(item))state.rows.push(item)
   commit(item)
  }
  function search(){
   const q=input.value.trim(),words=norm(q).split(' '),id=compact(q)
   const found=catalogs[side].filter(([c,t])=>!q||id&&compact(c).includes(id)||words.every(w=>norm(c+' '+t).includes(w)))
   const rank=([c,t])=>id&&compact(c)===id?0:norm(t)===norm(q)?1:id&&compact(c).startsWith(id)?2:norm(t).startsWith(norm(q))?3:4
   if(q)found.sort((a,b)=>rank(a)-rank(b))
   matches.replaceChildren()
   let count=0
   function more(){
    for(const course of found.slice(count,count+40)){
     const option=button(matches,'',()=>choose(course))
     el(option,'strong',course[1]);if(course[0])el(option,'small',course[0])
    }
    count+=40
    if(found.length>count){const next=button(matches,'Show more courses',()=>{next.remove();const first=count;more();matches.children[first]?.focus()})}
   }
   more();matches.scrollTop=0
   note.textContent=found.length?found.length+' course'+(found.length===1?'':'s'):'No result in this catalogue. Try another title or add your own.'
   custom.hidden=!q||found.some(([c,t])=>norm(t)===norm(q)||id&&compact(c)===id)
   custom.textContent='Add “'+q+'” manually'
  }
  input.oninput=search
  input.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();dialog.close()}}
  body.onkeydown=e=>{
   const options=[...matches.children],i=options.indexOf(e.target)
   if(e.isComposing)return
   if(e.key==='Enter'&&e.target===input){
    e.preventDefault()
    if(input.value.trim()){
     if(options.length===1||custom.hidden)options[0]?.click()
     else (options[0]||custom).focus()
    }
   }
   if(!['ArrowUp','ArrowDown'].includes(e.key)||i<0&&e.target!==input)return
   e.preventDefault();(e.key==='ArrowDown'?options[i+1]:options[i-1]||input)?.focus()
  }
  search();input.focus()
 }
 function render(){
  list.replaceChildren()
  const sem=state.semester
  const local=state.rows.filter(r=>r.sem===sem)
  const enrolled=signed?profile.coursesBySemester?.[sem]||[]:[]
  rows=enrolled.map(item=>{
   const [homeCode,home]=resolve(0,item)
   return local.find(r=>r.enrolled&&(homeCode?r.homeCode===homeCode:r.home===home))||{homeCode,home,enrolled:true,sem}
  })
  rows.push(...local.filter(r=>!r.enrolled))
  const actions=get('.cm-actions')
  actions.replaceChildren()
  names.forEach((name,side)=>{
   const add=button(actions,'',()=>picker(side),'cm-plus')
   el(add,'span','+');el(add,'strong',side?'Add host course':'Add IITR course')
   add.setAttribute('aria-label','Add course at '+name)
  })
  let missing=0
  for(const row of rows){
   const pair=el(list,'div','','cm-row')
   const home=row.home&&resolve(0,{code:row.homeCode,title:row.home})
   let [target,reason,review,hit]=row.host?[resolve(1,{code:row.hostCode,title:row.host}),'Your selection']:suggest(home)
   const leads=!target&&home?discover(home):[]
   if(leads.length){
    target=leads[0].course
    reason=otherTerm(target)?'Autumn only · 2026':'Title only'
   }
   if(home&&target&&!leads.length)pair.classList.add('linked')
   if(!target)missing++
   ;[home,target].forEach((course,side)=>{
    const cell=el(pair,'div','','cm-cell')
    const fixed=!side&&row.enrolled
    const node=fixed?el(cell,'div','','cm-node'):button(cell,'',()=>picker(side,row),'cm-node')
    el(node,'small',names[side],'cm-campus')
    if(course){
     if(side||course[0])el(node,'small',side?reason:course[0],leads.length&&side?'cm-lead':'cm-code')
     el(node,'strong',course[1])
     if(!fixed)node.title='Change course'
     if(side){
      const eye=button(cell,'',()=>details(home,target,review,hit,leads),'cm-eye')
      eye.setAttribute('aria-label','View details for '+course[1])
      eye.setAttribute('aria-haspopup','dialog')
      eye.title='Course details'
      eye.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>'
     }else if(!fixed)node.insertAdjacentHTML('beforeend','<svg class="cm-pencil" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 16 16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1zM14 6l4 4"/></svg>')
    }else{
     el(node,'small',side?'No result in this list':'Your course')
     el(node,'strong',side?'+ Search host courses':'+ Choose IITR course')
    }
   })
  }
  status.textContent=missing?'Our course lists are partial. You can add a missing host course manually.':''
 }
 window.addEventListener('amur:profilechange',load,{signal})
 load()
 return access
}
