import * as T from 'https://unpkg.com/three@0.180.0/build/three.module.js'
const canvas=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.1,70)
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))
const hero=new T.Group(),mint='#ff611b',ink='#141a29',skin='#ae6242',hair='#10101a'
// The portrait sits above the ring canvas.
function mesh(parent,g,c,x,y,z,lit=true){
 const m=new T.Mesh(g,lit?new T.MeshStandardMaterial({color:c}):new T.MeshBasicMaterial({color:c}))
 parent.add(m);m.position.set(x,y,z);return m
}
function oval(x,y,z,a,b,c,color,angle=0){
 const m=mesh(hero,new T.SphereGeometry(1,32,22),color,x,y,z);m.scale.set(a,b,c);m.rotation.z=angle;return m
}
function hoop(parent,r,w,z,c){return mesh(parent,new T.TorusGeometry(r,w,8,160),c,0,0,z,false)}
const dark='#100f12',cloth='#242124'
function plate(x,y,z,w,h,d,angle,c=cloth,glow=false){
 const obj=mesh(hero,new T.BoxGeometry(w,h,d),c,x,y,z,!glow)
 obj.rotation.z=angle;return obj
}
// Tailored hood with a forward lip and folded shoulders
function shell(rows,color){
 const positions=[],indices=[],n=64
 rows.forEach(([y,w,d,z],j)=>{
 for(let i=0;i<n;i++){
 const a=i*Math.PI*2/n,k=j*n+i,l=j*n+(i+1)%n
 const fold=1+.018*Math.cos(9*a+j*.52)
 positions.push(w*Math.sin(a)*fold,y,z+d*Math.cos(a)*fold)
 if(j)indices.push(k-n,l-n,k,l-n,l,k)
 }})
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals()
 const obj=mesh(hero,geo,color,0,0,0);obj.material.side=T.DoubleSide;obj.material.flatShading=true
}
shell([[-3.8,1.27,.62,0],[-1.75,1.38,.71,0],[-.88,1.7,.76,0],[-.48,1.42,.68,0],[-.16,.74,.52,0],[.4,.48,.4,0]],dark)
shell([[-.38,1.05,.79,-.13],[.12,.99,.87,-.12],[.96,.86,.84,0],[1.42,.78,.79,.01],[1.8,.55,.64,.01],[1.98,.23,.32,0],[2.02,0,0,0]],cloth)
oval(0,.84,.48,.734,1.015,.56,'#030304')
for(const side of [-1,1]){
 oval(side*.73,.37,.53,.16,.89,.22,dark,side*.19)
 oval(side*1.56,-1.95,-.03,.5,1.38,.57,cloth,side*.2)
 plate(side*.76,-.34,.765,1.66,.38,.23,side*.53)
 plate(side*.79,-.49,.9,1.46,.032,.04,side*.53,mint,true)
 plate(side*.76,-1.64,.71,.32,2.4,.15,side*.16)
 for(let i=0;i<6;i++)plate(side*(.81-i*.045),-1.24-i*.25,.807,.34,.09,.07,side*.16,dark)
 plate(side*.32,.90,1.041,.58,.052,.04,side*.20,'#ff4b00',true)
 plate(side*.31,.91,1.07,.42,.018,.02,side*.20,'#fff0a2',true)
 for(let i=0;i<4;i++)plate(side*(.16+i*.067),.38+i*.032,1.01,.025,.22,.05,side*.34,cloth)
}
const visor=new T.PointLight(0xff3300,1.3,1.7);visor.position.set(0,.9,1.25);hero.add(visor)
plate(0,-1.72,.78,.045,1.9,.06,0)
const badge=hoop(hero,.17,.022,.93,mint);badge.position.y=-1.25
plate(0,-1.25,.94,.13,.13,.05,.785,mint,true)
const rings=[]
for(let j=0;j<2;j++){
 const g=new T.Group();scene.add(g);rings.push(g);g.position.set(0,.48,-1-j*.1)
 const r=2.67-j*.47
 for(const d of [0,.045,.28])hoop(g,r-d,d===0?.012:.004,0,j?'#ffac48':mint)
 const points=[]
 for(let i=0;i<180;i++){
 const a=i*Math.PI/90
 const point=(rad,t=a)=>new T.Vector3(Math.cos(t)*rad,Math.sin(t)*rad,0)
 points.push(point(r-.05),point(r-(i%5?.11:.23)))
 if(i%15===0){
 points.push(point(r-.28),point(r-.28,a+Math.PI*.667))
 const dot=hoop(g,.042,.011,.02,mint);dot.position.copy(point(r-.28))
 }
 }
 g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:mint,transparent:true,opacity:j?.35:.66})))
}
const stars=new T.BufferGeometry()
stars.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:5400},()=>Math.random()*10-5),3))
scene.add(new T.Points(stars,new T.PointsMaterial({color:mint,size:.017,transparent:true,opacity:.6})))
scene.add(new T.HemisphereLight(0xffffff,0x857198,1.4))
for(const [x,y,z,c,n] of [[3,4,5,0xffe5cd,.65],[-3,2,-2,0xff4400,6],[3,1,-2,0xff7521,5]]){
 const light=new T.DirectionalLight(c,n);light.position.set(x,y,z);scene.add(light)
}
let aim=0
window.addEventListener('pointermove',e=>aim=(e.clientX/innerWidth-.55)*.95)
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=9.5/Math.min(1,camera.aspect);camera.updateProjectionMatrix()
}
new ResizeObserver(resize).observe(canvas);resize()
const still=matchMedia('(prefers-reduced-motion: reduce)').matches
let start=performance.now()
const props=new T.Scene(),lens=new T.PerspectiveCamera(35,1,.1,20)
lens.position.z=5
props.add(new T.HemisphereLight(0xffefdc,0xb73511,2))
const keyLight=new T.DirectionalLight(0xff9955,4)
keyLight.position.set(2,3,4);props.add(keyLight)
const display=new T.WebGLRenderer({alpha:true,antialias:true})
display.setSize(200,200)
const toys=['Lock','Shield','Chip','Network globe'].map((name,i)=>{
 const group=new T.Group()
 props.add(group)
 const box=(x,y,z,w,h,d,c='#442b26')=>mesh(group,new T.BoxGeometry(w,h,d),c,x,y,z)
 if(i===0){
   hoop(group,.55,.12,0,'#ffb977').position.y=.36
   box(0,-.34,0,1.65,1.15,.6)
   hoop(group,.15,.065,.32,mint).position.y=-.21
   box(0,-.52,.32,.12,.36,.05,mint)
 }else if(i===1){
   const shape=new T.Shape()
   shape.moveTo(0,1);shape.lineTo(.84,.68);shape.quadraticCurveTo(.9,-.55,0,-1)
   shape.quadraticCurveTo(-.9,-.55,-.84,.68);shape.closePath()
   mesh(group,new T.ExtrudeGeometry(shape,{depth:.25,bevelSize:.07,bevelThickness:.06}),'#713722',0,0,-.13)
   box(-.23,-.06,.23,.45,.13,.07,mint).rotation.z=-.76
   box(.18,.07,.23,.83,.13,.07,mint).rotation.z=.88
 }else if(i===2){
   box(0,0,0,1.5,1.5,.4);box(0,0,.22,.94,.94,.12,mint);box(0,0,.31,.73,.73,.08)
   for(let a=-2;a<=2;a++)for(const b of [-.9,.9]){
     box(a*.27,b,0,.1,.36,.1,mint);box(b,a*.27,0,.36,.1,.1,mint)
   }
 }else{
   for(let a=0;a<5;a++)hoop(group,1,.024,0,mint).rotation.y=a*Math.PI/5
   for(const y of [-.55,0,.55]){const ring=hoop(group,Math.sqrt(1-y*y),.032,0,'#ffc085');ring.rotation.x=1.57;ring.position.y=y}
 }
 const btn=document.createElement('button'),pad=document.createElement('canvas')
 btn.className='toy toy'+i;btn.title=name+' · Drag or tap to spin';btn.setAttribute('aria-label',btn.title)
 pad.width=pad.height=200;btn.append(pad);canvas.parentElement.append(btn)
 let last,turn=0
 btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);last=e.clientX}
 btn.onpointermove=e=>{if(last!=null){turn+=(e.clientX-last)*.04;last=e.clientX}}
 btn.onlostpointercapture=()=>last=null
 btn.onclick=()=>turn+=Math.PI*2
 const ctx=pad.getContext('2d')
 group.visible=false
 return t=>{
   group.visible=true
   group.rotation.y+=(turn+.45*Math.sin(t+i+1)-group.rotation.y)*.11
   group.rotation.x=.22*Math.cos(t+i)
   group.rotation.z=i%2?-.21:.21
   display.render(props,lens);ctx.clearRect(0,0,200,200);ctx.drawImage(display.domElement,0,0)
   group.visible=false
 }
})
let lastDraw=-100
renderer.setAnimationLoop(now=>{
 const t=still?0:(now-start)/1000
 if(now-lastDraw>33&&scrollY<innerHeight){toys.forEach(draw=>draw(t));lastDraw=now}
 const scroll=still?0:scrollY/innerHeight
 camera.position.z=(9.5+Math.min(4,scroll*4)-3*Math.exp(-3*Math.max(0,t-1.45))*(still?0:1))/Math.min(1,camera.aspect)
 stars.rotation.z=t*.026+scroll*.23
 hero.position.x=Math.min(scroll,1)*1.2
 hero.rotation.y+=((still?0:aim*.55-.18+scroll*.68)-hero.rotation.y)*.06
 hero.position.y=Math.sin(t*1.6)*.06
 rings.forEach((g,i)=>{g.rotation.z=scroll*(i?-1:1)+t*(i?-.1:.065);g.rotation.y=Math.sin(t*.5)*.18+scroll*.52;g.scale.setScalar(still?1:1-.65*Math.exp(-4*t))})
 renderer.render(scene,camera)
})
