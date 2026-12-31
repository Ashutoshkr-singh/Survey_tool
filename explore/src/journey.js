// Original Amur travel illustration. Paint at resize, composite independent layers in motion.
(()=>{
const hero=document.querySelector('.journey'), stage=hero.querySelector('.panorama')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let W,H,ratio,c,seed,train,sky,town,bridge,leaves,plane,grain,track,wind
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const pick=a=>a[Math.floor(rand()*a.length)]
function layer(w=W+160,h=H,x=-80,y=0){
 const el=document.createElement('canvas')
 el.width=Math.ceil(w*ratio);el.height=Math.ceil(h*ratio);el.style.transformOrigin='0 0'
 Object.assign(el.style,{width:100*w/W+'%',height:100*h/H+'%',left:100*x/W+'%',top:100*y/H+'%'})
 c=el.getContext('2d');c.scale(el.width/w,el.height/h);stage.append(el);return el
}
function box(x,y,w,h,color,r=0){
 c.fillStyle=color
 if(!r){c.fillRect(x,y,w,h);return}
 c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function dot(x,y,r,color,h=r){c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fill()}
function path(d,color,stroke=0){
 const p=new Path2D(d)
 if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.stroke(p)}
 else{c.fillStyle=color;c.fill(p)}
}
function line(x,y,u,v,color,w=1){path('M'+x+' '+y+'L'+u+' '+v,color,w)}
function at(x,y,k,draw){c.save();c.translate(x,y);c.scale(k,k);draw();c.restore()}
function cloud(x,y,k){
 at(x,y,k,()=>{
  for(let i=0;i<135;i++){
   const u=rand()*330-165,r=13+rand()*24
   const v=(1-(u/170)**2)*(30+Math.sin(u/25)*18+15*rand())
   dot(u,-v,r*1.35,'#fffbeb38',r*.78)
  }
  for(let i=0;i<90;i++)dot(rand()*390-180,rand()*25-10,rand()*74,'#fdf6e524',rand()*5)
 })
}
// Alternate narrow gables, tiled attic roofs and arcades along the river.
function riverside(x,y,w,h,scene){
 if(scene===0){
  // Narrow machiya frontages with tiled eaves and timber screens.
  const wood=pick(['#754739','#694139','#8e5541']),wall=pick(['#ffe3bb','#efbe97','#df9572'])
  const levels=h>87?3:2,step=h/levels
  at(x,y-h,1,()=>{
   box(0,0,w,h,wall)
   for(let i=0;i<levels;i++){
    const b=i*step
    box(4,b+7,w-8,step-11,wood)
    for(let j=6;j<w-6;j+=5)box(j,b+9,3,step-15,rand()<.18?'#f6c383':'#47465a')
    box(3,b+step*.58,w-6,1.5,wood)
    const lift=i===0?16:5
    path(`M-5 ${b-3} Q0 ${b} 6 ${b-lift} H${w-6} Q${w} ${b} ${w+5} ${b-3} L${w+2} ${b+2} H-2Z`,'#38445b')
    for(let j=7;j<w-5;j+=4)line(j,b-lift,j-1,b-1,'#64798b',1)
    box(-2,b+2,w+4,2,wood)
   }
   if(rand()<.55){
    box(4,h-step+4,9,14,'#e96145',4)
    box(5,h-step+5,7,2,wood)
    box(7,h-step+8,2,6,'#ffb36c')
   }
  })
  return
 }
 const top=y-h,paint=pick(['#eaa078','#edc596','#eedac0','#c46953','#ffdda3','#dea88e','#f6d2aa'])
 const roof=pick(['#5b5363','#8e4941','#b35842','#425875','#556477'])
 const gable=rand()<.37,s=rand()<.5?-1:1
 const floors=Math.max(2,Math.floor(h/22)),cols=Math.floor(w/14)
 at(x,top,1,()=>{
  box(0,0,w,h,paint)
  box(w*.81,0,w*.19,h,'#54284d28')
  const ridge=gable?32+rand()*13:15+rand()*11
  const bevel=gable?w/2:w*.15
  const pitch='M-2 0 L'+bevel+' '+(-ridge)+' H'+(w-bevel)+' L'+(w+2)+' 0'
  path(pitch+'Z',gable?paint:roof)
  path(pitch,roof,gable?3:1.6)
  if(gable){
   if(scene===2){
    box(0,-3,w,4,'#693f39')
    for(const sign of [-1,1])line(w/2,-ridge+4,w/2+sign*w*.27,-2,'#693f39',3)
   }
   dot(w/2,-15,5,'#fff0cf')
   dot(w/2,-15,3.5,'#48435b')
   line(w/2,-19,w/2,-11,'#edcfac',.8)
   box(w/2-1,-ridge-4,2,6,roof)
  }else{
   for(let k=0;k<32;k++){
    const v=rand()*ridge
    box(bevel+rand()*(w-2*bevel),-v,2+rand()*3,1,'#ffcec430')
   }
   for(let u=11;u<w-6;u+=18){
    box(u-4,-10,8,10,'#d7c0ab')
    box(u-2,-8,4,7,'#425276')
    path('M'+(u-6)+' -10l6 -5 6 5Z','#353958')
   }
   const chimney=rand()*(w-24)+12
   box(chimney,-ridge-8,5,11,'#a95740');box(chimney-1,-ridge-10,7,3,roof)
   if(rand()<.43){
    line(w*.39,-ridge,w*.39,-ridge-22,'#535978')
    line(w*.39-7,-ridge-17,w*.39+9,-ridge-17,'#535978')
   }
  }
  box(-2,-1,w+4,3,'#fff0d4')
  path('M0 2h'+w+'v3l-4 2H0Z','#64364e45')
  for(let k=0;k<floors;k++){
   const v=10+k*20
   const balcony=rand()<.33||scene===2
   for(let a=0;a<cols;a++){
    const u=(a+.5)*w/cols-3.6
    const glass=pick(['#454664','#516382','#393954','#67667e'])
    box(u-1.4,v-1,10,14,'#ffedcc',1)
    box(u,v,7,12,glass,1)
    box(u+.5,v+1,6,3,'#d1e7e955')
    box(u+3,v,1,12,'#e6cdb4')
    box(u-2,v+11,11,2,'#fff0ce')
    if(rand()<.35)box(u+(s<0?-3:7),v,3,11,'#447071')
    if(rand()<.24){box(u,v+9,7,2,'#934247');dot(u+2,v+9,2,'#487366');dot(u+4,v+8,1.4,'#f0796a')}
   }
   if(balcony){
    line(2,v+8,w-2,v+8,'#5d465a',1)
    for(let u=3;u<w-2;u+=3)box(u,v+8,.9,6,'#544057')
    box(0,v+14,w,1.7,'#4d455e');box(0,v+16,w,2.6,'#59304b44')
   }
  }
  box(1,3,1.6,h-5,'#59334f50')
  for(let j=0;j<70;j++)box(rand()*w,rand()*h,rand()*3,.9,'#6b365121')
 })
}
function trees(x,y,r,pink=false){
 const shade=pink?['#934c64','#bb6379','#ea898c','#ffafa8','#ffd7bd']:['#19384a','#204957','#306765','#53897b','#95b679']
 const lean=(rand()-.5)*r*.55
 line(x,y,x+lean,y-r*1.78,'#483848',r*.09)
 for(let j=0;j<9;j++){
  const a=j*.78
  const u=x+lean+Math.cos(a)*r*.54,v=y-r*(1.62+Math.sin(a)*.64)
  line(x+lean*.34,y-r*.7,u,v,'#493948',r*.033)
  for(let i=0;i<16;i++){
   const angle=rand()*6.28,d=Math.sqrt(rand())*r*.46
   const X=u+Math.cos(angle)*d,Y=v+Math.sin(angle)*d
   const t=Math.min(4,Math.max(0,Math.floor(1.4+rand()*1.4-(Y-v)*4/r+(x-X)*.65/r)))
   const radius=r*(.08+rand()*.23)
   dot(X,Y,radius,shade[t],radius*.76)
   for(let z=0;z<4;z++){
    const dx=(rand()-.5)*radius*2,dy=(rand()-.8)*radius
    dot(X+dx,Y+dy,rand()*radius*.4,shade[Math.min(t+1,4)],radius*.13)
   }
  }
 }
}
function block(x,y,w,h,far){
 const color=pick(far?['#889bbb','#a1b2cb','#bbc1ce','#9cabc7']:['#ffdcad','#f1a57c','#ffe8c1','#d37a63','#d89a80','#f6c594'])
 const top=y-h
 box(x,top,w,h,color);box(x+w*.72,top,w*.28,h,'#41315940')
 box(x+w*.14,top-5,w*.4,5,color)
 if(!far){
  path('M'+(x-2)+' '+top+'l8 -12h'+(w-14)+'l8 12Z',pick(['#374466','#a14e43','#435975']))
  box(x-2,top,w+4,3,'#fff0cf')
  box(x+w*.7,top-19,6,15,'#b56859')
 }
 const step=far?6:13
 for(let v=top+7;v<y-3;v+=step*1.46){
  for(let u=x+4;u<x+w-5;u+=step){
   box(u,v,step*.51,step*.79,rand()<.15?'#fff1c1':far?'#697e9f70':'#434568',1)
   if(!far){box(u-1,v+step*.74,step*.72,2,'#fff0ca');box(u+3,v,1,10,'#f5d9bb')}
  }
 }
}
function tower(){
 const red='#ce5542'
 for(const sign of [-1,1]){
  const side=(i)=>sign*(4+Math.pow(i/18,3)*58+i*.65)
  for(let i=0;i<18;i++){
   const x=side(i),u=side(i+1),v=i*12,color=i%6<2?'#ffefdf':red
   line(x,v,u,v+12,color,3.4);line(x*.67,v,u*.67,v+12,color,2)
   line(x,v,u*.67,v+12,red,1.6);line(x*.67,v,u,v+12,red,1.2)
   line(-x,v,x,v,red,1.4)
  }
 }
 box(-2,-57,4,65,red);for(let j=-48;j<0;j+=14)box(-2,j,4,6,'#fff')
 box(-10,14,20,10,red);box(-9,16,18,4,'#714356')
 box(-31,123,62,17,red);box(-32,124,64,3,'#fff1be');box(-30,128,60,8,'#614159')
 for(let i=-27;i<30;i+=5)box(i,128,1,8,'#f8d5b3')
}
function landmark(i){
 const k=W<900?.73:1
 const el=layer();c.translate(80,0)
 const clay='#b86551',shade='#774557',stone='#ffe1ab',roof='#346379'
 if(i===0){
  at(W*.21,591,W<900?.54:1,()=>{
   path('M-375 39Q-152 3 -36 -125L29 -125Q119 -19 358 40Z','#8399c1')
   path('M-36 -125L29 -125L98 -61L54 -79L68 -56L19 -96L7 -71L-3 -93L-55 -64L-40 -88L-110 -58Z','#fff2de')
   path('M-13 -112L-26 -53L-228 13Z','#a4b7d3')
  })
  at(W*.85,W<900?489:435,W<900?.72:1.1,tower)
 }else{
  if(i===2||i===1)at(W*.22,590,k,()=>{
   path('M-450 41L-157 -69L-96 -40L-19 -121L45 -61L97 -104L211 13L363 -33V87H-450Z','#768db2')
   path('M-94 -41L-19 -121L45 -61L97 -104L155 -45L97 -72L72 -44L25 -34L-18 -92L-35 -62L-49 -73Z','#fff5e5')
  })
  at(W*.84,624,k,()=>{
   if(i===1){
    box(-84,-119,159,121,clay);path('M-90 -119L-49 -181H43L80 -119Z',shade)
    for(const x of [-65,21]){
     box(x,-195,44,196,clay);box(x+31,-195,13,196,shade)
     dot(x+22,-204,21,roof,23);box(x-2,-200,48,6,stone)
     line(x+22,-223,x+22,-245,shade,2);dot(x+22,-245,3,stone)
     for(let j=0;j<3;j++)box(x+5+j*9,-185,5,26,shade,3)
     dot(x+18,-135,12,stone);line(x+18,-135,x+18,-144,shade,2);line(x+18,-135,x+25,-133,shade,2)
     for(let y=-106;y<0;y+=26)box(x,y,43,2,stone)
    }
   }else{
    const swiss=i===2
    if(!swiss)box(-169,-89,252,92,stone)
    for(const x of swiss?[0]:[-97,0]){
     at(x,0,x?.78:1,()=>{
      box(-40,-147,80,150,swiss?'#bc8b74':stone);box(5,-147,35,150,'#935b56')
      path('M-52 -143L-2 -234L52 -143Z',swiss?clay:roof)
      path('M-2 -234L52 -143H9Z','#2529554d')
      line(-2,-234,-2,-257,shade,2)
      path('M-1 -257L35 -249L-1 -242Z','#ee6857')
      for(let y=-123;y<0;y+=29)for(let x=-26;x<33;x+=21)box(x,y,7,16,shade,3)
     })
    }
   }
  })
 }
 return el
}
let hills,landmarks=[],streets=[]
// Passengers move inside their own windows. No drag or pointer capture.
let cabin,riders=[],hover=null,rideRAF=0
function passenger(r){
 const {x,style,face,coat,hair,side,level}=r
 c.save()
 c.translate(x,42);c.beginPath();c.roundRect(0,0,25,19,3);c.clip()
 c.translate(12.5,9+level*17+r.height)
 c.scale(side,1);c.rotate(r.tilt+level*.15)
 // Shoulder slope, collar and neck, then the profile in three-quarter view.
 path('M-10 12 Q-9 7 -6 6 L-2 4 L2 4 L6 6 Q8 7 9 12Z',coat)
 path('M-2 1L1 2L1.7 5L-.5 6L-2 4Z',face)
 path('M-1 -4Q3.2 -4 3.3 -1L4.2 .55L3.35 .85Q3.4 3.5 1.9 3.25L-.6 2.9Q-4 1 -3 -2Z',face)
 path('M-3 2Q-5 -1 -3 -3Q-.3 -6 3 -3.2L3.5 -1.8L1 -2.6Q.6 -.7 -1 -.65L-1.6 2.8Z',hair)
 dot(-1.25,.65,.7,face,1)
 line(1.6,-.2,2.5,-.3,hair,.4)
 if(style===0||style===4){
  path('M-3 -2Q-4 2 -5.4 6Q-3 7 -1 6L-.9 -1Z',hair)
  if(style===4)dot(-3.5,-3,2.1,hair)
 }
 if(style===1){
  path('M-4 -2Q-2 -7 2 -4L3 -2.7L6 -2.1L-4 -1Z','#c97543')
  path('M-2 2L-.4 3.8Q3 5 3 1.9L1.5 2.6Z',hair)
 }
 if(style===2){
  path('M-4 0Q-5 -5 .4 -5Q3 -5 4 -2.4', '#f6d688',.8)
  dot(-2,.7,1.35,'#e9a33d',1.9)
 }
 if(style===3){
  for(let j=0;j<6;j++)dot(-3+Math.sin(j*.55)*1.7+j*.88,-1.3-3*Math.sin(j*.63),1.5,hair)
  line(-.8,-.4,3.6,-.7,hair,.42)
  box(1.3,-.9,2,1.6,'#383452',.6)
 }
 path('M-4 5L-.5 7L2 4.9L.2 8Z','#ffffff55')
 if(style%2){line(4,8,7,6,face,1.1);line(7,7,8.4,3.1,'#242344',1.6)}
 c.restore()
}
function refreshPeople(dt=16){
 if(!cabin)return
 const ctx=cabin.getContext('2d')
 let hit=null
 if(hover){
  const box=cabin.getBoundingClientRect()
  const x=(hover.x-box.x)*2450/box.width,y=(hover.y-box.y)*102/box.height
  if(y>=41&&y<=62)hit=riders.find(r=>x>=r.x-1&&x<r.x+26)
 }
 let still=false
 const prev=c;c=ctx
 for(const r of riders){
  const target=hit===r?1:0
  if(target===r.level&&!r.redraw)continue
  r.level+=(target-r.level)*(1-Math.exp(-dt/(target?55:120)))
  if(Math.abs(target-r.level)<.005)r.level=target
  else still=true
  r.redraw=false
  ctx.clearRect(r.x-1,40,27,23)
  if(r.level<1)passenger(r)
  line(r.x+11,43,r.x+4,59,'#ffffff40',3)
  line(r.x+16,43,r.x+9,59,'#ffffff30',1)
 }
 c=prev

 if(still&&(paused||reduced.matches)&&!rideRAF){
  rideRAF=requestAnimationFrame(()=>{rideRAF=0;refreshPeople(reduced.matches?1200:16)})
 }
}
function look(e){
 hover=e&&e.pointerType!=='touch'?{x:e.clientX,y:e.clientY}:null
 if(paused||reduced.matches)refreshPeople(reduced.matches?1200:16)
}
hero.addEventListener('pointermove',look,{passive:true})
hero.addEventListener('pointerleave',()=>look(null))
window.addEventListener('blur',()=>look(null))

function paint(){
 riders=[]
 const w=hero.clientWidth,h=hero.clientHeight;if(!w||!h)return
 W=1440;H=900;ratio=Math.min(1.5,Math.max(1,w/1440*devicePixelRatio))
 const narrow=w/h<1
 if(narrow){W=Math.max(360,900*w/h);ratio=Math.min(devicePixelRatio,1.5)}
 else if(w/h<1.6)W=900*w/h
 seed=739;stage.replaceChildren()
 sky=layer(W+420,H,-210);c.translate(210,0)
 dot(W*.79,narrow?441:345,narrow?55:83,'#fff2bb')
 cloud(66,252,.82);cloud(W*.9,378,.96);cloud(W*.12,479,.79);cloud(W*.94,194,.42);cloud(W*.39,566,.63)
 for(let i=0;i<(narrow?0:13);i++){
  const x=i<8?W*.08+rand()*56:W*.83+rand()*60,y=i<8?305+rand()*53:239+rand()*28
  at(x,y,.4+rand()*.68,()=>path('M-9 -3Q-3 -3 0 1Q4 -4 10 -4Q4 -2 0 4Q-4 0 -9 -3','#3a4972'))
 }
 plane=layer(152,68,0,155)
 path('M5 14L20 13L42 29L78 26L52 4L66 4L105 25Q142 22 143 31Q138 38 107 38L65 61L51 61L78 38L19 37L5 14','#fefcf3')
 path('M5 14L20 13L42 29L16 32Z','#403ca1')
 path('M18 33L140 30Q133 37 105 37L20 37Z','#596799')
 for(let x=49;x<124;x+=6)dot(x,30,1.4,'#323659')
 town=layer();c.translate(80,0)
 for(let j=0;j<3;j++){
  const color=['#b4bdd5','#94abc9','#768fb4'][j]
  let d='M-100 770'
  for(let x=-100;x<W+120;x+=12)d+='L'+x+' '+(565+j*35+17*Math.sin(x/80+j)+13*Math.cos(x/41)+rand()*7)
  path(d+'V780Z',color)
 }
 hills=town
 landmarks=[0,1,2].map(i=>{
  const el=landmark(i);el.style.opacity=i===destinations[index][2]?'1':'0';return el
 })
 const streetSeed=seed
 let afterStreets
 streets=[0,1,2].map(scene=>{
  seed=streetSeed
  const el=layer(W+880,248,-100,470);c.translate(100,-470)
  for(let x=-100;x<W+780;){const d=15+rand()*32;block(x,679,d,41+rand()*52,true);x+=d}
  for(let x=-100;x<W+780;){const d=42+rand()*45;riverside(x,706,d,51+rand()*60,scene);x+=d}
  if(scene===1)afterStreets=seed
  el.style.opacity=scene===destinations[index][2]?'1':'0'
  el.style.transition='opacity .76s ease'
  return el
 })
 seed=afterStreets
 town=layer(W+880,H,-100);c.translate(100,0)
 for(let x=-100;x<W+780;x+=16)trees(x,735,13+rand()*27,rand()<.26)
 box(-100,712,W+880,190,'#678caf')
 for(let j=0;j<2500;j++)box(rand()*(W+880)-100,715+rand()*185,rand()*47,rand()*3,pick(['#fff2c631','#182f602b','#a4dee648']))
 // The viaduct and catenary use complete repeat periods to prevent seams.
 track=layer(W+680,164,-100,740);c.translate(100,-740)
 for(let x=-145;x<W+600;x+=157){
  at(x,751,1,()=>{
   path('M0 0H157V145H140V83C140 7 17 7 17 83V145H0Z','#293758')
   path('M0 0H157V145H150V83C150 -8 7 -8 7 83V145H0Z','#485781')
   box(-12,100,42,8,'#323c57')
   path('M11 85Q11 26 78 24Q146 26 146 85','#b597885c',2)
   box(-8,110,36,47,'#353f60')
   for(let i=0;i<7;i++)box(-8,110+i*6,36,1,'#eab67744')
  })
 }
 box(-100,744,W+680,16,'#273450');box(-100,744,W+680,3,'#fed6ab')
 // Separate railcar sheet uses a higher pixel density for the close pass.
 const native=ratio
 ratio=Math.max(2,ratio)
 train=layer(2450,102,0,644)
 const enamel=c.createLinearGradient(0,24,0,90)
 ;['#fffef0','#faedcf','#e4d7c4','#9396b1'].forEach((v,i)=>enamel.addColorStop([0,.21,.74,1][i],v))
 const reflection=c.createLinearGradient(0,42,0,62)
 reflection.addColorStop(0,'#364767');reflection.addColorStop(.56,'#7c97bb');reflection.addColorStop(1,'#c6bfc2')
 for(let j=0;j<9;j++)at(j*265,0,1,()=>{
  if(j){
   box(-9,31,14,54,'#383348',2)
   for(let a=-7;a<5;a+=3)box(a,33,1,50,'#878298')
  }
  box(12,77,245,19,'#303353',5)
  for(const a of [28,43,217,232]){dot(a,93,6,'#1f2448');dot(a,93,2,'#778198')}
  box(0,24,262,65,enamel,9);box(15,20,119,5,'#828da1',3)
  box(0,39,262,29,'#35385c');box(0,72,262,12,'#4b48a1');box(0,69,262,3,'#f2b630')
  for(let i=5;i<252;i+=32){
   box(i,42,25,19,reflection,4);box(i+2,43,20,1.4,'#ffedc8')
   if(i!==37&&i!==197&&i+j*265<2340&&rand()<.8){
    riders.push({x:j*265+i,level:0,redraw:true,style:Math.floor(rand()*5),
     face:pick(['#e8b18c','#ae725e','#f5c5a2','#966051','#c48561']),
     coat:pick(['#403659','#3d6571','#ae5351','#355183','#bd7437','#32324f']),
     hair:pick(['#2e293c','#473044','#393451','#754235']),
     side:rand()<.5?-1:1,height:rand()*2,tilt:rand()*.4-.18})
   }else{line(i+11,43,i+4,59,'#ffffff40',4);line(i+15,43,i+8,59,'#ffffff30',1)}
  }
  for(let i of [34,194]){
   box(i,33,29,54,'#f2ae35',3);box(i+3,40,23,23,'#3d4160',3);box(i+14,33,1,54,'#805657')
   box(i+3,36,23,1,'#f7dfad');box(i+11,66,1,6,'#825844');box(i+17,66,1,6,'#825844')
  }
 })
 at(2384,0,1,()=>{
  path('M-38 24Q-9 23 5 33L58 74Q66 87 46 89H-38Z','#fff3d7')
  path('M-3 33Q9 32 45 66H21Z','#303553');path('M4 38L16 43L37 62L26 60Z','#7586aa');box(-24,41,18,21,reflection,3)
  path('M-38 72L53 77L57 83H-38Z','#504dc0')
  box(36,69,12,4,'#ffcf49',2)
  dot(46,71,8,'#fff4b557',4)
  line(34,74,56,78,'#dc9538',1.5)
 })
 cabin=layer(2450,102,0,644);refreshPeople()
 ratio=native
 bridge=layer(W+760,200,-110,550);c.translate(110,-550)
 for(let x=-110;x<W+1140;x+=19)box(x,727,2,21,'#293653')
 box(-110,727,W+1250,2,'#39415e')
 for(let x=-140;x<W+1050;x+=380){
  box(x,568,5,184,'#39415e');box(x-8,568,52,4,'#39415e')
  path('M'+x+' 588q190 39 380 0M'+x+' 576q190 22 380 0','#383d60',1.3)
  line(x,600,x+34,570,'#39415e',2)
 }
 leaves=layer(W+1680,340,-100,560);c.translate(100,-560)
 for(let i=0;i<63;i++){
  const x=rand()*1440-110
  const r=25+rand()*24+Math.pow(Math.min(1.05,Math.abs(x/1440-.5)*2),4)*46
  const cherry=rand()<.29,save=seed
  trees(x,965,r,cherry)
  seed=save;trees(x+1440,965,r,cherry)
  const endSeed=seed
  if(x>1190){seed=save;trees(x-1440,965,r,cherry)}
  if(x<160){seed=save;trees(x+2880,965,r,cherry)}
  seed=endSeed
 }
 // Fine spring petals, carried by the wind at different speeds.
 wind=[]
 for(let i=0;i<15;i++){
  const petal=layer(16,14,0,0);petal.style.transform='translateX(-50px)'
  path('M1 7Q7 -1 15 2Q13 12 2 9Z',pick(['#ffdaa6','#fff0d9','#ffb1ab']))
  wind.push({petal,phase:rand(),speed:32+rand()*60,y:rand()*248,theta:rand()*7})
 }
 grain=layer(256/ratio,256/ratio,0,0)
 const pix=c.createImageData(256,256)
 for(let i=0;i<pix.data.length;i+=4){
  pix.data[i]=pix.data[i+1]=pix.data[i+2]=rand()*255;pix.data[i+3]=46
 }
 c.putImageData(pix,0,0)
 stage.style.backgroundImage='url('+grain.toDataURL()+')';grain.remove()
 stage.style.setProperty('--paper',stage.style.backgroundImage);stage.style.backgroundImage=''
}
const tag=hero.querySelector('.destination'), pause=hero.querySelector('.pause')
// Survey Q9 measured recognition, not intent. See 01 Research / 05 University evidence.
const destinations=[
 ['Germany','#ffdb58',1,'<path fill="#202031" d="M0 0h30v7H0z"/><path fill="#dc3344" d="M0 7h30v7H0z"/><path fill="#ffb414" d="M0 14h30v7H0z"/>'],
 ['Japan','#ffc9b4',0,'<rect width="30" height="21" fill="white"/><circle cx="15" cy="10.5" r="6.3" fill="#c71f44"/>'],
 ['Switzerland','#e2d5ff',2,'<path fill="#ed3041" d="M0 0h21v21H0z"/><path fill="#fff" d="M8.25 3.75h4.5v4.5h4.5v4.5h-4.5v4.5h-4.5v-4.5h-4.5v-4.5h4.5z"/>']
]
let index=0,elapsed=0,last=0,active=false,paused=false,raf=0,scroll=0
const metrics=document.createElement('canvas').getContext('2d')
function sizeTag(){
 const item=tag.lastElementChild,label=item?.querySelector('.country')
 if(!label||!item.offsetWidth)return
 const style=getComputedStyle(label)
 metrics.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily
 // Use the cap and base lines so a descender in Germany doesn't lift the flag.
 const m=metrics.measureText('H')
 const baseline=label.querySelector('i').offsetTop
 const correction=label.offsetHeight/2-baseline+m.actualBoundingBoxAscent/2
 label.style.transform='translateY('+correction+'px)'
 tag.style.width=item.offsetWidth+1+'px'
}
const countryResize=new ResizeObserver(sizeTag)
function place(i,animate=true){
 const [label,tint,scene,flag]=destinations[i],old=tag.lastElementChild
 landmarks.forEach((el,j)=>{
  el.style.transition='opacity .76s ease, translate .85s var(--spring)'
  el.style.opacity=j===scene?'1':'0';el.style.translate=j===scene?'0 0':'0 7%'
 })
 streets.forEach((el,j)=>el.style.opacity=j===scene?'1':'0')
 hero.dataset.stop=i
 countryResize.disconnect()
 const item=document.createElement('span')
 old.setAttribute('aria-hidden','true')
 item.className='place'
 const width=scene===2?21:30
 item.innerHTML='<svg aria-hidden="true" viewBox="0 0 '+width+' 21" style="aspect-ratio:'+width+'/21">'+flag+'</svg><span class="country"><i></i>'+label+'</span>'
 if(!animate)old.remove()
 tag.append(item);tag.style.backgroundColor=tint;sizeTag()
 countryResize.observe(item)
 if(!animate)return
 const opts={duration:640,easing:'cubic-bezier(.65,0,.2,1)',fill:'both'}
 old.animate([{transform:'translateY(0)'},{transform:'translateY(-104%)'}],opts).onfinish=()=>old.remove()
 item.animate([{transform:'translateY(104%)'},{transform:'translateY(0)'}],opts)
}
function shift(el,x){el.style.transform='translate3d('+x/W*hero.clientWidth+'px,0,0)'}

const journey=hero.parentElement,headline=hero.querySelector('.invitation')
function frame(now){
 const dt=last?Math.min(60,now-last):0
 last=now;elapsed+=dt
 const t=elapsed*.001
 const next=Math.floor(t/2.5)%destinations.length
 if(next!==index&&scrollY<8){index=next;place(index)}
 const rect=journey.getBoundingClientRect(),h=hero.clientHeight
 const progress=Math.max(0,Math.min(1,-rect.top/Math.max(1,h*.9)))
 const smooth=dt?1-Math.exp(-dt/75):1
 scroll+=(progress-scroll)*smooth
 const z=scroll*scroll*(3-2*scroll)
 hero.style.setProperty('--approach',String(z*.29))
 const dx=hero.clientWidth/W, dy=h/H
 function move(el,x,k=1,y=0,anchor=0){
   el.style.transform='translate3d('+((x+anchor*(1-k))*dx)+'px,'+(y*dy)+'px,0) scale('+k+')'
 }
 move(sky,Math.sin(t*.074)*88-72*z)
 move(plane,((W*.61+t*39)%(W+220))-155,1,-z*55-14)
 move(hills,-51*z)
 for(const el of landmarks)if(el.style.opacity==='1'||el.getAnimations().length)move(el,-68*z,1+.16*z,-84*z,(W/2+80))
 // The camera follows the train. The near parapet passes faster than the skyline.
 const road=300*z+16*Math.sin(t*.16)
 const zoom=1+.32*z
 for(const el of streets)move(el,-road+Math.sin(t*.17)*12,zoom,274*(1-zoom)-48*z,100)
 move(town,-road+Math.sin(t*.17)*12,zoom,744*(1-zoom)-48*z,100)
 const close=1.24+z*(W<680?.48:.85)
 // Rail speed belongs to the camera path, never to the pointer.
 const travel=64*t+435*z
 const nose=W*(.62+.18*z-.23*Math.exp(-t*.63)+.043*Math.sin(t*.42))
 move(track,-(travel%157)*zoom,zoom,4*(1-zoom)-48*z,100)
 move(train,nose-2450*close,close,100*(1-close)-48*z)
 cabin.style.transform=train.style.transform
 refreshPeople(dt)
 move(bridge,-(travel%380)*(1+.48*z),1+.48*z,194*(1-(1+.48*z))-48*z,110)
 move(leaves,-((t*92+590*z)%1440)*(1+.16*z),1+.16*z,-54*z,100)
 for(const {petal,phase,speed,y,theta} of wind){
  const x=W+16-((phase*(W+32)+t*speed+z*410)%(W+32))
  const a=theta+t*1.4
  petal.style.transform='translate3d('+x*dx+'px,'+((579+y+Math.sin(a)*26-50*z)*dy)+'px,0) rotate('+a+'rad) scale('+(speed/132)+','+(.46*Math.cos(a))+')'
 }
 headline.style.transform='translate(-50%,calc(-50% - '+(z*7)+'svh)) scale('+(1-z*.16)+')'
 raf=requestAnimationFrame(frame)
}
function run(){
 cancelAnimationFrame(raf);last=0
 if(!sky||!active||paused||reduced.matches||document.hidden)return
 raf=requestAnimationFrame(frame)
}
function init(){
 if(!hero.clientWidth)return
 if(stage.dataset.size===hero.clientWidth+'x'+hero.clientHeight)return
 stage.dataset.size=hero.clientWidth+'x'+hero.clientHeight
 paint();sizeTag()
 shift(train,W*.39-2450);cabin.style.transform=train.style.transform;shift(plane,W*.6)
 run()
}
place(0,false)
document.fonts.ready.then(sizeTag)
let resize
new ResizeObserver(()=>{clearTimeout(resize);resize=setTimeout(init,80)}).observe(hero)
new IntersectionObserver(([e])=>{active=e.isIntersecting;if(active&&!sky)init();run()}).observe(hero)
pause.onclick=()=>{
 paused=!paused
 hero.classList.toggle("motion-paused",paused)
 for(const a of [...tag.getAnimations({subtree:true}),...[...landmarks,...streets].flatMap(el=>el.getAnimations())]){
  if(a.playState==='running'&&paused)a.pause()
  else if(a.playState==='paused'&&!paused)a.play()
 }
 pause.setAttribute('aria-label',(paused?'Play':'Pause')+' animation')
 pause.querySelector('path').setAttribute('d',paused?'M6 4l13 8-13 8Z':'M8 5v14M16 5v14')
 run()
}
hero.querySelector('.descend').onclick=()=>{
 const finder=document.getElementById('finder')
 document.getElementById('find').focus({preventScroll:true})
 window.scrollTo({top:finder.getBoundingClientRect().top+scrollY,behavior:reduced.matches?'instant':'smooth'})
}
document.addEventListener('visibilitychange',run)
reduced.addEventListener('change',()=>{
 // Leave the current camera in place when the viewer disables motion.
 run()
 if(reduced.matches){
  for(const animation of tag.getAnimations({subtree:true}))animation.finish()
  for(const el of [...landmarks,...streets])for(const animation of el.getAnimations())animation.finish()
 }
})
})()
