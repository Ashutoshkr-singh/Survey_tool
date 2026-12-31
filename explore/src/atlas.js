const quietMotion=matchMedia('(prefers-reduced-motion: reduce)')
function pressCard(surface,card){
 let x=0,y=0,tx=0,ty=0,raf
 function step(){
  x+=(tx-x)*.12;y+=(ty-y)*.12
  if(Math.abs(x-tx)+Math.abs(y-ty)<.022){x=tx;y=ty;raf=0}
  else raf=requestAnimationFrame(step)
  card.style.transform=x||y?'perspective(1000px) rotateX('+x+'deg) rotateY('+y+'deg)':''
 }
 surface.onpointermove=e=>{
  if(e.pointerType==='touch'||quietMotion.matches)return
  const r=surface.getBoundingClientRect()
  tx=5-10*(e.clientY-r.top)/r.height
  ty=10*(e.clientX-r.left)/r.width-5
  if(!raf)raf=requestAnimationFrame(step)
 }
 surface.onpointerleave=surface.onpointercancel=()=>{tx=ty=0;if(!raf)raf=requestAnimationFrame(step)}
}
function renderPages(el,n,page,go){
 if(n<2)return
 el.hidden=false
 if(el.dataset.pages!==String(n)){
  el.dataset.pages=n
  el.innerHTML='<i></i>'
  for(let i=0;i<=n+1;i++){
   const b=document.createElement('button')
   if(i===0||i>n)b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+(i?'m9 18 6-6-6-6':'m15 18-6-6 6-6')+'"/></svg>'
   else b.textContent=i
   b.setAttribute('aria-label',i===0?'Previous page':i>n?'Next page':'Page '+i)
   el.append(b)
  }
 }
 const buttons=[...el.querySelectorAll('button')],pill=el.firstChild
 function track(){
  cancelAnimationFrame(el.motion)
  let frames=0
  function tick(){
   const active=el.querySelector('[aria-current=page]')
   if(el.hidden||!active)return
   const x=active.offsetLeft
   el.x=quietMotion.matches||el.x==null?x:el.x+.22*(x-el.x)
   pill.style.transform='translateX('+el.x+'px)'
   if(!quietMotion.matches&&(++frames<26||Math.abs(x-el.x)>.1))el.motion=requestAnimationFrame(tick)
  }
  tick()
 }
 function expand(open){
  clearTimeout(el.collapse)
  const set=()=>{el.classList.toggle('spread',open);track()}
  if(open)set();else el.collapse=setTimeout(set,220)
 }
 el.onpointerenter=e=>{if(e.pointerType==='mouse')expand(true)}
 el.onpointerleave=()=>{if(!el.querySelector(':focus-visible'))expand(false)}
 el.onfocusin=e=>{if(e.target.matches(':focus-visible'))expand(true)}
 el.onfocusout=e=>{if(!el.contains(e.relatedTarget)&&!el.matches(':hover'))expand(false)}
 buttons.forEach((b,i)=>{
  const dest=i===0?page-1:i>n?page+1:i
  b.disabled=dest<1||dest>n
  b.classList.toggle('far',i>1&&i<n&&Math.abs(page-i)>1)
  b.setAttribute('aria-current',i===page?'page':'false')
  b.onclick=()=>{
   if(dest===page||el.busy)return
   el.busy=true
   buttons[page].setAttribute('aria-current','false')
   buttons[dest].setAttribute('aria-current','page')
   track();expand(false)
   const handler=b.onclick
   const done=()=>{el.busy=false;if(!el.hidden&&el.firstChild===pill&&b.onclick===handler)go(dest)}
   if(quietMotion.matches)done();else setTimeout(done,275)
  }
 })
 track()
}
// Approximate city locations. Munich has two records at one destination.
const cityCoordinates={
 Tokyo:[35.68,139.69], Munich:[48.14,11.58], Singapore:[1.35,103.82],
 Riga:[56.95,24.11], Nantes:[47.22,-1.55], Bangi:[2.93,101.78],
 Cachan:[48.796,2.337], Nancy:[48.69,6.18], 'Los Baños':[14.17,121.24], Lucerne:[47.05,8.31]
}
const rad=Math.PI/180
function vector(lat,lon){
 const c=Math.cos(lat*rad)
 return [c*Math.sin(lon*rad),Math.sin(lat*rad),c*Math.cos(lon*rad)]
}
// Offline texture. Loading as a data URL also works from a local file preview.
let earthSource
function loadEarth(){
 if(!earthSource)earthSource=new Promise((resolve,reject)=>{
  if(location.protocol!=='file:'){
   const photo=new Image()
   photo.onload=()=>resolve(photo);photo.onerror=reject;photo.src='public/explore/earth.jpg'
   return
  }
  const script=document.createElement('script')
  script.src='src/blue-marble.js'
  script.onload=()=>{
   const img=new Image()
   img.onload=()=>resolve(img);img.onerror=reject
   img.src=window.amurEarth
  }
  script.onerror=reject;document.head.append(script)
 })
 return earthSource
}
// Orthographic sphere. Pins and texture share the same camera and radius.
function satellite(node,img){
 const gl=node.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:false})
 if(!gl)return null
 const program=gl.createProgram()
 function compile(type,src){
  const shader=gl.createShader(type)
  gl.shaderSource(shader,'#version 300 es\n'+src);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 compile(gl.VERTEX_SHADER,`void main(){
 vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
 gl_Position=vec4(p,0.,1.);
 }`)
 compile(gl.FRAGMENT_SHADER,`precision highp float;
 uniform sampler2D photo;
 uniform vec4 frame;
 uniform vec3 pose;
 out vec4 pixel;
 void main(){
 vec2 xy=(gl_FragCoord.xy-frame.xy)/frame.z;
 float d=length(xy);
 if(d>1.){pixel=vec4(0.);return;}
 float z=sqrt(max(0.,1.-dot(xy,xy)));
 float latitude=asin(clamp(pose.y*xy.y+pose.z*z,-1.,1.));
 float longitude=atan(xy.x,pose.y*z-pose.z*xy.y)+pose.x;
 vec2 uv=vec2(.5+longitude/6.2831853,.5-latitude/3.14159265);
 vec3 albedo=texture(photo,uv).rgb;
 float rim=pow(1.-z,2.2);
 vec3 rgb=albedo*(1.07-.14*xy.x+.1*xy.y)+vec3(.015,.026,.062);
 pixel=vec4(mix(rgb,vec3(.48,.78,1.),rim*.85),smoothstep(0.,1.4,(1.-d)*frame.z));
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const texture=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,texture)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img)
 gl.generateMipmap(gl.TEXTURE_2D)
 const frame=gl.getUniformLocation(program,'frame'),pose=gl.getUniformLocation(program,'pose')
 return {paint(x,y,r,lon,a,b){
  gl.viewport(0,0,node.width,node.height)
  gl.uniform4f(frame,x,node.height-y,r,0)
  gl.uniform3f(pose,lon,a,b);gl.drawArrays(gl.TRIANGLES,0,3)
 },dispose(){gl.deleteTexture(texture);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()}}
}
// Software renderer for browsers with graphics acceleration switched off.
function softwareEarth(node,img){
 const source=document.createElement('canvas')
 source.width=img.width;source.height=img.height
 const part=source.getContext('2d')
 part.drawImage(img,0,0)
 const pixels=new Uint32Array(part.getImageData(0,0,img.width,img.height).data.buffer)
 const ctx=node.getContext('2d')
 let last=''
 return {paint(x,y,r,lon,a,b,moving){
  const step=moving?3:1
  const key=[x,y,r,lon,a,b,step].join()
  if(last===key)return
  last=key
  const w=Math.ceil(node.width/step),h=Math.ceil(node.height/step)
  const out=ctx.createImageData(w,h),data=new Uint32Array(out.data.buffer)
  const u=img.width/(2*Math.PI),v=img.height/Math.PI
  for(let j=0;j<h;j++){
   const dy=(y-(j+.5)*step)/r,edge=1-dy*dy
   if(edge<0)continue
   const range=Math.sqrt(edge)*r
   for(let i=Math.max(0,Math.ceil((x-range)/step-.5));i<w&&(i+.5)*step<=x+range;i++){
    const dx=((i+.5)*step-x)/r,dz=Math.sqrt(Math.max(0,edge-dx*dx))
    const col=Math.floor((Math.atan2(dx,a*dz-b*dy)+lon)*u+img.width*1.5)&(img.width-1)
    const row=Math.min(img.height-1,Math.floor(img.height/2-Math.asin(Math.min(1,Math.max(-1,a*dy+b*dz)))*v))
    data[j*w+i]=pixels[row*img.width+col]
   }
  }
  ctx.clearRect(0,0,node.width,node.height)
  ctx.putImageData(out,0,0)
  if(step>1)ctx.drawImage(node,0,0,w,h,0,0,node.width,node.height)
 },dispose(){}}
}
let earthDots
function mountAtlas(root,rows,open){
 const atlas=document.createElement('div')
 atlas.className='atlas'
 atlas.innerHTML=`<div class="routes"></div>
 <div class="planet">
  <canvas class="earth" aria-hidden="true"></canvas><canvas class="overlay" aria-label="Rotate the globe with arrow keys or drag. Plus and minus to zoom." tabindex="0"></canvas>
  <div class="pins"></div>
  <div class="tools"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button><button aria-label="Reset globe" title="Reset globe">↺</button></div>
  <div class="routeInfo"><button class="peek"></button></div>
  <span class="origin">From IIT Roorkee · City locations</span>
 </div>`
 root.append(atlas)
 const q=s=>atlas.querySelector(s),box=q('.planet'),canvas=q('.overlay'),ctx=canvas.getContext('2d'),peek=q('.peek')
 if(!earthDots)earthDots=shoreRows.flatMap((row,i)=>{
  const lat=i-88,n=Math.round(360*Math.cos(lat*rad))
  return [...row].map(ch=>vector(lat,(ch.charCodeAt(0)-256)*360/n-180))
 })
 let earth=q('.earth'),renderer,disposed=false,ratio=1,locked=null
 loadEarth().then(img=>{
  if(disposed)return
  try{renderer=satellite(earth,img)}catch{}
  if(!renderer){
   const replacement=earth.cloneNode()
   earth.replaceWith(replacement);earth=replacement
   renderer=softwareEarth(earth,img)
  }
  box.classList.add('ready');resize()
 }).catch(()=>{if(!disposed)box.classList.add('outline')})
 const origin=vector(29.865,77.896)
 let lon=71,lat=30,zoom=1,toLon=lon,toLat=lat,toZoom=1,selected,frame=0,w,h,drag,started=0
 const routes=rows.map(r=>{
  const row=document.createElement('button'),pin=document.createElement('button')
  row.id='card'+r.id
  row.innerHTML='<img alt="" src="public/explore/'+r.id+'.webp"><span>'+r.name+'<small>'+r.location+'</small></span>'+icon('arrow')
  pin.setAttribute('aria-label',r.name+', '+r.city)
  pin.title=r.name
  pin.innerHTML='<i></i>'
  q('.routes').append(row);q('.pins').append(pin)
  const item={r,row,pin,v:vector(...cityCoordinates[r.city])}
  row.onpointermove=e=>{if(!locked&&!drag&&picker.hidden&&e.pointerType==='mouse'&&selected!==item)choose(item,true)}
  row.onfocus=()=>{if(!locked&&row.matches(':focus-visible'))choose(item,true)}
  row.title='Select route. Use the arrow to open the university.'
  row.querySelector('svg').setAttribute('data-open','')
  function lock(){
   picker.hidden=true
   locked=item;choose(item,true)
   item.row.scrollIntoView({block:'nearest',behavior:'instant'})
   toZoom=1.14
   if(matchMedia('(max-width:850px)').matches)box.scrollIntoView({block:'nearest',behavior:quietMotion.matches?'instant':'smooth'})
  }
  row.onclick=e=>{if(e.target.closest('[data-open]')||locked===item)open(r);else lock()}
  item.lock=lock
  pin.onpointermove=e=>{
   if(!locked&&!drag&&picker.hidden&&e.pointerType==='mouse'&&item!==selected)choose(item,false)
  }
  pin.onfocus=()=>{if(!locked&&pin.matches(':focus-visible'))choose(item,false)}
  pin.onclick=()=>pick(item)
  return item
 })
 const ordered=routes.slice().sort((a,b)=>a.r.id-b.r.id)
 const destination=document.createElement('span')
 destination.className='cityName'
 const recenter=document.createElement('button')
 recenter.className='recenter';recenter.textContent='Fit route'
 recenter.onclick=()=>choose(selected,true)
 const picker=document.createElement('div')
 picker.className='nearby';picker.hidden=true
 picker.setAttribute('role','group');picker.setAttribute('aria-label','Nearby universities')
 box.append(destination,recenter,picker)
 function pick(item){
  if(item.members.length===1){item.lock();return}
  toLon=lon;toLat=lat;toZoom=zoom
  picker.replaceChildren()
  const heading=document.createElement('div')
  heading.textContent='Choose a university'
  button(heading,'×',()=>{picker.hidden=true;item.pin.focus({preventScroll:true})}).setAttribute('aria-label','Close nearby universities')
  picker.append(heading)
  for(const a of item.members){
   const b=button(picker,'',()=>{
    picker.hidden=true;a.lock();peek.focus({preventScroll:true})
   })
   b.innerHTML='<strong>'+a.r.name+'</strong><small>'+a.r.location+'</small>'
   b.classList.toggle('active',selected===a)
  }
  picker.hidden=false;picker.scrollTop=0
  picker.querySelector('button').focus({preventScroll:true})
 }
 atlas.addEventListener('pointerdown',e=>{if(!picker.contains(e.target))picker.hidden=true})
 function choose(item,fly){
  destination.textContent=item.r.city

  if(selected!==item){
   selected=item;started=performance.now()
   for(const a of routes){
    a.row.classList.toggle('active',a===item)
    a.pin.classList.toggle('active',a===item)
   }
   const r=item.r
   peek.innerHTML='<img alt="" src="public/explore/'+r.id+'.webp"><span>'+r.name+'<small>'+r.city+' · Archived</small></span>'+icon('arrow')
   peek.onclick=()=>open(r)
  }
  box.classList.toggle('locked',!!locked)
  if(fly){
   const [cx,cy,cz]=item.v.map((v,i)=>v+origin[i])
   const target=Math.atan2(cx,cz)/rad
   toLon=lon+((target-lon)%360+540)%360-180
   toLat=Math.atan2(cy,Math.hypot(cx,cz))/rad;toZoom=1
  }else{
   toLon=lon;toLat=lat;toZoom=zoom
   const list=q('.routes')
   if(item.row.offsetTop<list.scrollTop||item.row.offsetTop+item.row.offsetHeight>list.scrollTop+list.clientHeight)
    list.scrollTo({top:item.row.offsetTop-list.clientHeight/2+40,behavior:quietMotion.matches?'instant':'smooth'})
  }
  request()
 }
 function request(){if(!frame)frame=requestAnimationFrame(paint)}
 function paint(now){
  frame=0
  const still=quietMotion.matches||Math.abs(toLon-lon)+Math.abs(toLat-lat)+Math.abs(toZoom-zoom)<.015
  const k=still?1:.105
  lon+=(toLon-lon)*k;lat+=(toLat-lat)*k;zoom+=(toZoom-zoom)*k
  const C=Math.cos(lon*rad),S=Math.sin(lon*rad),A=Math.cos(lat*rad),B=Math.sin(lat*rad)
  const R=Math.min(w*.46,h*.43)*zoom,X=w/2,Y=h*.465
  function project([x,y,z]){
   const d=x*S+z*C
   return [X+R*(x*C-z*S),Y-R*(y*A-d*B),d*A+y*B]
  }
  ctx.clearRect(0,0,w,h)
  if(renderer)renderer.paint(X*ratio,Y*ratio,R*ratio,lon*rad,A,B,!still)
  else{
  ctx.save()
  const sea=ctx.createRadialGradient(X-R*.35,Y-R*.42,R*.06,X,Y,R)
  sea.addColorStop(0,'#ffffff');sea.addColorStop(.85,'#e1e6ff');sea.addColorStop(1,'#c1cbf7')
  ctx.beginPath();ctx.arc(X,Y,R,0,Math.PI*2);ctx.fillStyle=sea
  ctx.shadowColor='#4b519338';ctx.shadowBlur=40;ctx.shadowOffsetY=12;ctx.fill()
  ctx.restore()
  ctx.fillStyle='#858fc8'
  const d=Math.max(1,R*.0098)
  for(const v of earthDots){
   const [x,y,z]=project(v)
   if(z>0)ctx.fillRect(x-d/2,y-d/2,d,d)
  }
  }
  // Use the same projection for the globe, route and marker centres.
  const [ox,oy,oz]=project(origin)
  const t=quietMotion.matches?1:Math.min(1,Math.max(0,(now-started)/620))
  const v=selected.v
  const angle=Math.acos(Math.max(-1,Math.min(1,origin.reduce((sum,x,i)=>sum+x*v[i],0))))
  const sin=Math.sin(angle)
  let pen=false,tip
  ctx.beginPath()
  for(let i=0;i<=80;i++){
   const p=i/80*t
   const a=Math.sin((1-p)*angle)/sin,b=Math.sin(p*angle)/sin
   const [x,y,front]=project(origin.map((value,j)=>a*value+b*v[j]))
   if(front<=0){pen=false;tip=null;continue}
   if(pen)ctx.lineTo(x,y);else ctx.moveTo(x,y)
   pen=true;tip=[x,y]
  }
  ctx.strokeStyle=renderer?'#171339a3':'#fff';ctx.lineWidth=4;ctx.stroke()
  ctx.strokeStyle=renderer?'#ffda69':'#4436ad';ctx.lineWidth=2.2;ctx.stroke()
  if(tip&&t<1){
   ctx.beginPath();ctx.arc(...tip,3.5,0,7);ctx.fillStyle='#fff';ctx.fill()
  }
  if(oz>0){
   ctx.beginPath();ctx.arc(ox,oy,5.5,0,7);ctx.fillStyle='#ffb62b';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()
  }
  // Never offset a city to avoid collisions. Give the selected location priority.
  const groups=[]
  for(const item of [selected,...ordered.filter(a=>a!==selected)]){
   const [x,y,z]=project(item.v)
   if(z<=0||x<10||y<10||x>w-10||y>h-10){item.pin.hidden=true;continue}
   const group=groups.find(g=>Math.hypot(g.x-x,g.y-y)<30)
   if(group){group.members.push(item);item.pin.hidden=true}
   else groups.push({x,y,members:[item]})
  }
  for(const {x,y,members} of groups){
   const head=members[0],pin=head.pin
   pin.hidden=false
   pin.style.transform='translate('+(x-13)+'px,'+(y-13)+'px)'
   const count=members.length
   const label=count>1?head.r.city+' and nearby · '+count+' universities':head.r.name+', '+head.r.city
   if(pin.title!==label){
    pin.title=label;pin.setAttribute('aria-label',label)
    pin.firstChild.textContent=count>1?count:''
    pin.classList.toggle('cluster',count>1)
   }
   head.members=members
  }
  const [dx,dy,dz]=project(selected.v)
  const visible=dz>0&&!selected.pin.hidden
  destination.hidden=!visible
  if(visible){
   destination.style.left=Math.min(w-destination.offsetWidth-6,Math.max(6,dx-destination.offsetWidth/2))+'px'
   destination.style.top=(dy<45?dy+17:dy-39)+'px'
  }
  recenter.hidden=visible&&oz>0&&ox>0&&oy>0&&ox<w&&oy<h
  if(!still||t<1)request()
 }
 function resize(){
  w=box.clientWidth;h=box.clientHeight
  ratio=Math.min(2,devicePixelRatio)
  canvas.width=w*ratio;canvas.height=h*ratio;ctx.scale(ratio,ratio)
  earth.width=canvas.width;earth.height=canvas.height
  request()
 }
 const observer=new ResizeObserver(resize)
 observer.observe(box)
 const limit=y=>Math.max(-82,Math.min(82,y))
 function scale(factor){toZoom=Math.min(3,Math.max(.7,toZoom*factor));request()}
 const tools=atlas.querySelectorAll('.tools button')
 tools[0].onclick=()=>scale(1.24)
 tools[1].onclick=()=>scale(1/1.24)
 tools[2].onclick=()=>{locked=null;choose(routes[0],true);toLon=71;toLat=30;toZoom=1;request()}
 const unlock=document.createElement('button')
 unlock.className='unlock';unlock.textContent='×';unlock.setAttribute('aria-label','Release route');unlock.title='Release route'
 unlock.onclick=()=>{locked=null;box.classList.remove('locked');toZoom=1;request()}
 q('.routeInfo').append(unlock)
 atlas.onkeydown=e=>{
  if(e.key!=='Escape')return
  if(!picker.hidden){picker.hidden=true;canvas.focus({preventScroll:true})}
  else if(locked)unlock.click()
 }
 canvas.ondblclick=()=>scale(1.4)
 canvas.addEventListener('wheel',e=>{
  if(!e.ctrlKey&&!e.metaKey)return
  e.preventDefault();scale(Math.exp(-e.deltaY*.006))
 },{passive:false})
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);toLon=lon;toLat=lat;drag={x:e.clientX,y:e.clientY,lon,lat}
 }
 canvas.onpointermove=e=>{
  if(!drag)return
  toLon=lon=drag.lon-(e.clientX-drag.x)*.29/zoom
  toLat=lat=limit(drag.lat+(e.clientY-drag.y)*.29/zoom)
  request()
 }
 canvas.onlostpointercapture=()=>drag=null
 canvas.onkeydown=e=>{
  if(!['ArrowUp','ArrowLeft','ArrowDown','ArrowRight','+','=','-'].includes(e.key))return
  e.preventDefault()
  if(e.key.length===1)scale(e.key==='-'?.8:1.25)
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight')toLon+=e.key==='ArrowLeft'?-12:12
  else toLat=limit(toLat+(e.key==='ArrowUp'?10:-10))
  request()
 }
 resize();choose(routes[0],true)
 return ()=>{disposed=true;renderer?.dispose();observer.disconnect();cancelAnimationFrame(frame)}
}
