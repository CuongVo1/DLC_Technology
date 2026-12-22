// Static contour lines behind the actual GPU. No animation loop or image transformation.
$('#threads').innerHTML=Array.from({length:64},(_,i)=>{
 const t=i/63
 return `<path d="M-10 ${528+146*t} C260 ${154+570*t} 434 ${810-510*t} 680 ${268-126*t} S880 ${-40+490*t} 990 ${-125+248*t}"/>`
}).join('')
const art=$('#art'),photo=$('#photo'),stage=$('#stage')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
photo.onerror=()=>{
 photo.hidden=true
 if(stage.querySelector('canvas'))return
 stage.classList.add('missing')
 stage.insertAdjacentHTML('beforeend','<small id="notice">Không tải được ảnh sản phẩm.</small>')
}
// References are manufacturer families, never sellable DLC configurations.
const feature='https://storage-asset.msi.com/global/picture/image/feature/'
const systems=[
 {name:'MSI MEG Vision X AI 2nd',kind:'Chơi game',image:picture('17488338364024d92ddfa93bda744d78371611be25'),url:msi+'Desktop/MEG-Vision-X-AI-2nd/Specification',specs:['Intel Core Ultra 7 hoặc Ultra 9','Tùy chọn GeForce RTX 5070 Ti, 5080 hoặc 5090','4 khe bộ nhớ DDR5']},
 {name:'HP Z6 G5 A',kind:'Máy trạm',image:'https://www.hp.com/content/dam/sites/worldwide/personal-computers/commercial/workstations/z6-a/wt-2062025/port-front.png',url:'https://www.hp.com/us-en/workstations/z6-a.html',specs:['AMD Ryzen Threadripper PRO 9000 WX','Tùy chọn CPU tối đa 96 nhân','Dành cho kết xuất 3D và sản xuất ảo']},
 {name:'MSI Creator P100X 12th',kind:'Sáng tạo',image:feature+'desktop/P100X-12th/kv.jpg',url:msi+'Content-Creation-PC/Creator-P100X-12th/Specification',specs:['CPU đến Intel Core i7-12700K','GPU đến GeForce RTX 3090','2 khe DDR5, tối đa 64 GB']},
 {name:'MSI PRO DP21 13M',kind:'Văn phòng',image:feature+'Business-Desktop/PRO_DP21_11M/msi-pro-dp21-kv.jpg',url:msi+'Business-Productivity-PC/PRO-DP21-13M/Specification',specs:['Tùy chọn Intel Core i3, i5 hoặc i7 thế hệ 13','2 khe DDR4 SO-DIMM, tối đa 64 GB','Ảnh minh họa dòng DP21 trên trang MSI']}
]
function systemDetail(i){
 const pc=systems[i]
 show(pc.name,`<img src="${pc.image}" alt="${pc.name}"><h3>${pc.kind}</h3>
  <ul>${pc.specs.map(s=>'<li>'+s+'</li>').join('')}</ul>
  <p>Tùy chọn thay đổi theo phiên bản. Đây là mẫu tham khảo của hãng, không phải cấu hình lắp sẵn của DLC.</p>
  <a target="_blank" rel="noopener" href="${pc.url}">Xem thông số của hãng</a>
  <button class="cta" onclick="modal.close();useBuild(${i})">Tùy chỉnh cấu hình cùng nhu cầu</button>`)
}
function renderShowroom(){
 $('#showroom').innerHTML=systems.map((pc,i)=>`
  <button onclick="systemDetail(${i})"><img class="loading-photo" loading="lazy" decoding="async" src="${pc.image}" alt="${pc.name}">
  <small>${pc.kind}</small><strong>${pc.name}</strong><span>Xem thông số</span></button>`).join('')
}
function heroView(gpu){
 $('#tower').hidden=gpu
 $('#gpu-view').hidden=!gpu
 if(gpu&&!photo.hasAttribute('src'))photo.src=items[1].image
 document.querySelectorAll('.hero-switch button').forEach((el,i)=>el.setAttribute('aria-pressed',Boolean(i)===gpu))
}
$('#tower img').onerror=function(){
 this.hidden=true
 $('#tower').classList.add('no-photo')
 $('#tower').insertAdjacentHTML('afterbegin','<span>Không tải được ảnh từ MSI</span>')
 heroView(true)
}
$('#tower img').src=systems[0].image

// Set #art[data-model] to the verified MSI asset URL, e.g. the data-expected-model path.
// Serve the site over HTTP(S) so GLTFLoader can fetch the model and its textures.
async function loadGPU(url){
 const status=$('#model-status')
 status.textContent='Đang tải mô hình 3D…'
 let renderer,controls,resize,visibility,frame,environment,model
 function fallback(){
  cancelAnimationFrame(frame)
  visibility?.disconnect()
  resize?.disconnect()
  controls?.dispose()
  model?.traverse(node=>{
   node.geometry?.dispose()
   for(const material of [node.material].flat()){
    if(!material)continue
    for(const value of Object.values(material))if(value?.isTexture)value.dispose()
    material.dispose()
   }
  })
  environment?.dispose()
  renderer?.domElement.remove()
  renderer?.dispose()
  status.textContent='Không tải được mô hình 3D.'
  if(photo.naturalWidth)photo.hidden=false
  else if(photo.complete&&!$('#notice'))photo.onerror()
 }
 try{
  const [THREE,{OrbitControls},{GLTFLoader},{RoomEnvironment}]=await Promise.all([
   import('three'),import('three/addons/controls/OrbitControls.js'),
   import('three/addons/loaders/GLTFLoader.js'),import('three/addons/environments/RoomEnvironment.js')
  ])
  model=(await new GLTFLoader().loadAsync(url)).scene
  const bounds=new THREE.Box3().setFromObject(model)
  const sphere=bounds.getBoundingSphere(new THREE.Sphere())
  if(!Number.isFinite(sphere.radius)||sphere.radius<=0)throw Error('Invalid bounds')
  const scene=new THREE.Scene(),pivot=new THREE.Group()
  model.position.sub(sphere.center)
  pivot.add(model)
  pivot.scale.setScalar(1/sphere.radius)
  scene.add(pivot)
  const camera=new THREE.PerspectiveCamera(35,1,.01,100)
  camera.position.set(.45,.24,1).normalize()
  renderer=new THREE.WebGLRenderer({alpha:true,antialias:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.toneMapping=THREE.ACESFilmicToneMapping
  const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment()
  environment=pmrem.fromScene(room,.04)
  scene.environment=environment.texture
  room.dispose()
  pmrem.dispose()
  const rim=new THREE.DirectionalLight(0x65ffc0,2)
  rim.position.set(-3,2,-2)
  scene.add(rim)
  const canvas=renderer.domElement
  canvas.setAttribute('aria-label',items[1].name)
  controls=new OrbitControls(camera,canvas)
  controls.enablePan=false
  controls.enableDamping=!motion.matches
  controls.dampingFactor=.09
  controls.zoomSpeed=.6
  controls.autoRotateSpeed=.45
  let fit=0,visible=true,idleAt=0,dragging=false,last=0
  function layout(){
   const w=stage.clientWidth,h=stage.clientHeight
   if(!w||!h)return
   renderer.setSize(w,h,false)
   camera.aspect=w/h
   const zoom=fit?camera.position.length()/fit:1
   fit=1.04/Math.sin(Math.atan(Math.tan(camera.fov*Math.PI/360)*Math.min(1,camera.aspect)))
   camera.position.setLength(fit*zoom)
   camera.far=fit*10
   camera.updateProjectionMatrix()
   controls.minDistance=fit*.55
   controls.maxDistance=fit*1.6
   controls.update()
   renderer.render(scene,camera)
  }
  function render(time){
   if(!visible)return
   controls.enableDamping=!motion.matches
   controls.autoRotate=!motion.matches&&!dragging&&time>idleAt
   const changed=controls.update(Math.min(.05,(time-last)/1000))
   last=time
   if(changed)renderer.render(scene,camera)
   if(!motion.matches)frame=requestAnimationFrame(render)
  }
  controls.addEventListener('change',()=>{
   if(visible&&motion.matches)renderer.render(scene,camera)
  })
  function resume(){
   cancelAnimationFrame(frame)
   if(visible)frame=requestAnimationFrame(render)
  }
  controls.addEventListener('start',()=>{dragging=true;controls.autoRotate=false})
  controls.addEventListener('end',()=>{dragging=false;idleAt=performance.now()+3500})
  layout()
  canvas.addEventListener('webglcontextlost',fallback,{once:true})
  stage.classList.remove('missing')
  $('#notice')?.remove()
  stage.append(canvas)
  photo.hidden=true
  status.textContent='Kéo để xoay 360° · Cuộn hoặc chụm hai ngón để thu phóng'
  resize=new ResizeObserver(layout)
  resize.observe(stage)
  visibility=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting
   resume()
  })
  motion.addEventListener('change',resume)
  canvas.addEventListener('webglcontextlost',()=>motion.removeEventListener('change',resume),{once:true})
  visibility.observe(stage)
 }catch(error){
  console.warn('Không thể hiển thị GPU 3D',error)
  fallback()
 }
}
if(art.dataset.model&&typeof IntersectionObserver==='function'){
 const lazy=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return
  lazy.disconnect()
  loadGPU(art.dataset.model)
 })
 lazy.observe($('#gpu-view'))
}
// Each span of cable follows the same shallow quadratic curve as its bulbs.
const garland=$('.garland')
const holidayToggle=$('#snow')
function hangLights(){
 const sections=Math.max(1,Math.round(garland.clientWidth/390))
 if(sections===garland.childElementCount)return
 garland.innerHTML=Array.from({length:sections},(_,section)=>{
  const bulbs=Array.from({length:8},(_,index)=>{
   const x=(index+.5)/8
   const y=2+4*x*(1-x)*16
   const phase=(index*3+section*5)%8
   return `<span class="bulb" style="left:${x*100}%;top:${y}px;--tilt:${(x-.5)*28}deg;--phase:-${phase*.74}s"></span>`
  }).join('')
  return `<div><svg viewBox="0 0 400 20" preserveAspectRatio="none"><path d="M0 2 Q200 34 400 2"/></svg>${bulbs}</div>`
 }).join('')
}
function holiday(enabled){
 document.querySelectorAll('.hero i').forEach(dot=>dot.remove())
 holidayToggle.setAttribute('aria-pressed',enabled)
 holidayToggle.title=enabled?'Tắt trang trí Giáng sinh':'Bật trang trí Giáng sinh'
 garland.hidden=!enabled
 $('.greeting').hidden=!enabled
 $('.copy .eyebrow').hidden=enabled
 if(!enabled)return
 hangLights()
 if(motion.matches)return
 for(let j=0;j<Math.min(32,innerWidth/36);j++){
 const dot=document.createElement('i'),size=Math.random()**3*4+1
 dot.style.cssText='width:'+size+'px;height:'+size+'px;left:'+Math.random()*100+'%;opacity:'+Math.random()*.42+';animation-duration:'+(17+Math.random()*17)+'s;animation-delay:'+(-Math.random()*32)+'s'
 $('.hero').append(dot)
 }
}
holiday(false)
if(typeof ResizeObserver==='function'){
 new ResizeObserver(()=>{if(!garland.hidden)hangLights()}).observe(garland)
}
motion.onchange=()=>holiday(!garland.hidden)
holidayToggle.onclick=()=>holiday(garland.hidden)
