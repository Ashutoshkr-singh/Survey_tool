// Positions are fractions of the stage, with two overlapping rows inside the footer.
(()=>{
 const stage=document.querySelector('#souvenirs')
 const labels=['Tokyo','Lucerne','Singapore','Munich','Paris','Kuala Lumpur','Riga','Roorkee','Philippines']
 const layout=[[3,6,-10],[0,0,7],[4,7,-4],[1,1,7],[5,4,12],[6,40,-9],[7,36,3],[2,44,-8],[8,42,10]]
 // Work in footer coordinates. Account for rotation, lift and shadow on every edge.
 const placements=[]
 function arrange(){for(const place of placements)place()}
 new ResizeObserver(arrange).observe(stage)
 let level=10
 const reset=document.querySelector('#resetArt')
 // A native link drag can start behind the print after it moves away from the grab point.
 stage.closest('footer').addEventListener('dragstart',e=>{
  if(stage.querySelector('.held'))e.preventDefault()
 })
 stage.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!reset.hidden)reset.click()
 })
 reset.onclick=()=>{
  for(const tile of stage.children){
   tile.resetPaper()
   for(const key of ['left','top','zIndex'])tile.style[key]=''
  }
  reset.hidden=true
  level=10
  arrange()
  stage.firstElementChild?.focus({preventScroll:true})
 }
 for(const link of document.querySelectorAll('.footLinks a[href*="?view="]')){
  link.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||document.querySelector('#directory').hidden)return
   e.preventDefault()
   globeMode=link.search.includes('globe');savedOnly=false
   sync();draw()
   document.querySelector('#find').focus({preventScroll:true})
   document.querySelector('#finder').scrollIntoView({behavior:quietMotion.matches?'instant':'smooth'})
  }
 }

 // The print is divided into hinged strips only while the paper is airborne.
 function paper(el){
  const sheet=el.firstElementChild
  const bands=14
  let raf=0,last=0,height=0,speed=0,lean=0,twist=0,spin=0,held=false
  let gripX=0,gripY=0,size=0,fall=0
  function rest(){
   cancelAnimationFrame(raf)
   raf=last=height=speed=lean=twist=spin=fall=0
   held=false
   el.classList.remove('airborne','held')
   el.style.removeProperty('filter')
   sheet.style.transform=''
   sheet.replaceChildren()
  }
  function tick(now){
   if(quietMotion.matches||!el.isConnected){rest();return}
   const dt=Math.min(.04,Math.max(.001,(now-last)/1000))
   last=now
   // Integrate in short steps so a dropped frame cannot throw the sheet.
   for(let d=dt;d>0;d-=.006){
    const step=Math.min(d,.006)
    if(held)speed+=(410*(1-height)-36*speed)*step
    else speed-=49*step
    height+=speed*step
    if(height<=0){height=speed=0;fall+=step}
    const target=held?gripX*4+lean:0
    spin+=((target-twist)*210-spin*23)*step
    twist+=spin*step
    lean*=Math.exp(-step*8)
   }
   if(!held&&fall>.23){rest();return}
   const lift=size*.095*height
   const flex=height*.38+(held?0:.1*(1-height)*Math.exp(-fall*18)*Math.cos(fall*24))
   const stride=size/bands
   let y=0,z=0
   // Each hinge starts at the preceding edge. The free end hangs below the grip.
   for(let j=0;j<bands;j++){
    const u=(j+.5)/bands
    const pitch=(gripY-u)*flex
    const strip=sheet.children[j]
    strip.style.transform='translate3d(0,'+y+'px,'+z+'px) rotateX('+pitch+'rad)'
    y+=stride*Math.cos(pitch)
    z+=stride*Math.sin(pitch)
   }
   const h=height
   sheet.style.transform='perspective('+(size*3.6)+'px) translate3d(0,'+(-lift*.56)+'px,'+lift+'px) rotateZ('+twist+'deg) rotateY('+(-gripX*h*10-twist*.35)+'deg)'
   el.style.filter='drop-shadow('+(lift*.28)+'px '+(2+lift*.83)+'px '+(1.6+lift*.46)+'px rgba(29,24,64,'+(.18+.16*h)+'))'
   raf=requestAnimationFrame(tick)
  }
  function take(x,y){
   el.classList.add('held')
   if(quietMotion.matches)return
   size=el.offsetWidth
   gripX=Math.max(-1,Math.min(1,x/size*2-1))
   gripY=Math.max(0,Math.min(1,y/size))
   held=true;fall=0;speed=Math.max(0,speed)
   if(raf)return
   for(let j=0;j<bands;j++){
    const strip=document.createElement('i')
    strip.style.setProperty('--cut',j)
    sheet.append(strip)
   }
   el.classList.add('airborne')
   last=performance.now()
   raf=requestAnimationFrame(tick)
  }
  return {take,rest,trail(dx,ms){lean=Math.max(-5,Math.min(5,-dx/Math.max(ms,8)*3))},
   drop(){
    el.classList.remove('held')
    if(!raf)return
    held=false;fall=0;speed=Math.min(speed,0)
   }}
 }
 for(const [i,top,angle] of layout){
  const el=document.createElement('button')
  el.setAttribute('aria-label',labels[i]+' sticker')
  el.title=labels[i]
  const index=stage.childElementCount
  // The printed columns have different widths. Sample each up to its transparent gutter.
  const edges=[0,406,824,1254],col=i%3
  const width=edges[col+1]-edges[col]
  const x=edges[col]*100/(1254-width)
  el.style.cssText='--a:'+angle+'deg;--print:'+x+'% '+Math.floor(i/3)*50+'%;--sheet-width:'+125400/width+'%'
  el.innerHTML='<span aria-hidden="true"></span>'
  stage.append(el)
  const motion=paper(el)
  el.resetPaper=()=>{start=null;placed=null;motion.rest()}
  let start,placed
  const theta=angle*Math.PI/180
  function place(){
   const w=stage.clientWidth,h=stage.clientHeight,s=el.offsetWidth
   if(!w||!h)return
   const inset=s*((Math.abs(Math.cos(theta))+Math.abs(Math.sin(theta))-1)/2+.048)+2
   const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
   const slot=index<5?index/4:(index-5)/3
   const x=placed?placed.x*w:slot*(w-s-2*inset)+inset
   const y=placed?placed.y*h:h-s*(index<5?1.53-top/100:1.07+(top-36)/100)
   el.style.left=clamp(x,inset,w-s-inset)+'px'
   el.style.top=clamp(y,inset+.066*s,h-s-inset)+'px'
  }
  placements.push(place)
  function move(x,y){
   reset.hidden=false
   placed={x:x/stage.clientWidth,y:y/stage.clientHeight}
   place()
   placed={x:el.offsetLeft/stage.clientWidth,y:el.offsetTop/stage.clientHeight}
  }
  const lift=()=>{el.style.zIndex=++level;reset.hidden=false}
  el.draggable=false
  el.ondragstart=e=>e.preventDefault()
  el.onpointerdown=e=>{
   if(e.button!==0||start)return
   e.preventDefault()
   el.setPointerCapture(e.pointerId)
   const rect=stage.getBoundingClientRect()
   start={x:e.clientX-el.offsetLeft,y:e.clientY-el.offsetTop,px:e.clientX,time:e.timeStamp,id:e.pointerId}
   lift()
   const half=el.offsetWidth/2
   const x=start.x-rect.left-half,y=start.y-rect.top-half
   motion.take(half+x*Math.cos(theta)+y*Math.sin(theta),half-x*Math.sin(theta)+y*Math.cos(theta))
  }
  el.onpointermove=e=>{
   if(!start||start.id!==e.pointerId)return
   motion.trail(e.clientX-start.px,e.timeStamp-start.time)
   start.px=e.clientX;start.time=e.timeStamp
   move(e.clientX-start.x,e.clientY-start.y)
  }
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
   if(!start||start.id!==e.pointerId)return
   start=null;motion.drop()
  }
  el.onkeydown=e=>{
   if(!e.key.startsWith('Arrow'))return
   e.preventDefault();lift()
   if(!e.repeat&&!start)motion.take(el.offsetWidth*.55,el.offsetHeight*.3)
   const d=e.shiftKey?36:12
   move(el.offsetLeft+d*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),el.offsetTop+d*((e.key==='ArrowDown')-(e.key==='ArrowUp')))
  }
  el.onkeyup=el.onblur=()=>{if(!start){motion.drop()}}
  el.onclick=e=>{if(e.detail===0)lift()}
 }
 arrange()
 document.querySelector('#restart').onclick=()=>{
  document.querySelector('.wing').focus({preventScroll:true})
  window.scrollTo({top:0,behavior:quietMotion.matches?'instant':'smooth'})
 }
})()
