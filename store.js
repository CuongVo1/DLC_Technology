// Lucide SVG subset, bundled in index.html. See LICENSE-lucide.txt.
const symbol=name=>'<svg class="icon" aria-hidden="true"><use href="#ic-'+name+'"/></svg>'
const services=[
 ["Tư vấn cấu hình PC", "Tư vấn và lựa chọn cấu hình máy tính phù hợp với nhu cầu sử dụng và ngân sách.", "PC chơi game|Máy trạm và máy thiết kế đồ họa|Máy văn phòng và giải pháp doanh nghiệp", "headset"],
 ["Lắp ráp PC theo yêu cầu", "Xây dựng và lắp ráp máy tính theo cấu hình riêng, tối ưu hiệu năng và khả năng nâng cấp.", "Tư vấn cấu hình|Kiểm tra tương thích linh kiện|Lắp ráp và kiểm tra hệ thống", "pc-case"],
 ["Nâng cấp máy tính", "Nâng cấp CPU, GPU, RAM, SSD và các linh kiện để cải thiện hiệu suất.", "Đánh giá GPU và CPU|Kiểm tra khả năng mở rộng RAM và SSD|Tối ưu hiệu năng sau nâng cấp", "settings-2"],
 ["Sửa chữa máy tính", "Kiểm tra, chẩn đoán và khắc phục sự cố phần cứng, phần mềm.", "Ghi nhận triệu chứng|Kiểm tra phần cứng và phần mềm|Khắc phục lỗi và chạy thử", "wrench"],
 ["Vệ sinh và bảo trì PC", "Vệ sinh linh kiện, kiểm tra hệ thống tản nhiệt và bảo dưỡng máy tính định kỳ.", "Vệ sinh quạt và bộ lọc|Kiểm tra nhiệt độ|Kiểm tra hệ thống tản nhiệt", "settings-2"],
 ["Tư vấn linh kiện", "Hỗ trợ lựa chọn, thay thế và kiểm tra tính tương thích giữa các linh kiện.", "Kiểm tra linh kiện hiện có|Đối chiếu thông số|Đề xuất phương án thay thế", "headset"]
]
function renderServices(){
 $('.service-list').innerHTML=services.map(([name,desc,list,icon],i)=>`
  <details name="services" id="service-${i}"><summary>
   ${symbol(icon)}
   <span>${name}<small>${desc}</small></span><span aria-hidden="true">+</span>
  </summary><ul><li>${list.split('|').join('</li><li>')}</li></ul>
  <button class="link" onclick="advice(null,${i})">Soạn yêu cầu dịch vụ</button></details>`).join('')
}
function detail(i){
 mountSection('offers')
 const el=$('#service-'+i)
 el.open=true
 el.querySelector('summary').focus()
 el.scrollIntoView({block:'center'})
}
const money=n=>n==null?'Liên hệ báo giá':n.toLocaleString('vi-VN')+'₫'
const img=id=>'<img class="loading-photo" loading="lazy" decoding="async" alt="'+items[id].name+'" src="'+items[id].image+'">'
document.addEventListener('load',e=>{
 if(e.target.matches?.('.loading-photo'))e.target.classList.remove('loading-photo')
},true)
document.addEventListener('error',e=>{
 if(e.target.matches?.('.brand-set img')){
  showBrandName(e.target)
  return
 }
 if(e.target.matches?.('main img:not(#photo):not(#tower img),dialog img')){
  const note=document.createElement('small')
  note.className='placeholder'
  note.textContent='Chưa có ảnh · '+e.target.alt
  e.target.replaceWith(note)
 }
},true)
function card(id){
 const p=items[id]
 return `<article class="product">
  <button class="product-detail" onclick="preview(${id})">
  <span class="product-photo">${img(id)}</span>
  <span class="type">${p.category}</span>
  <strong>${p.brand} ${p.name}</strong>
  <span class="specs">${p.specs}</span>
  <span class="product-link">Xem chi tiết <span aria-hidden="true">→</span></span>
  </button>
  <button class="add-part" onclick="selectCatalogPart(${id})" aria-label="Chọn ${p.name} cho PC">＋ Chọn cho PC</button>
 </article>`
}
function selectCatalogPart(id){
 const slot=slots.findIndex(([,ids])=>ids.includes(id))
 if(slot<0||current[slot]!=null&&current[slot]!==id){
  preview(id)
  return
 }
 applyCatalogPart(slot,id)
}
function applyCatalogPart(slot,id){
 mountSection('builder')
 if(current[slot]!==id){
  const next=current.slice()
  next[slot]=id
  setPlan(next,'Đã chọn '+items[id].name+'.')
 }
 if(modal.open)modal.close()
 const field=$('#slot-'+slot)
 field.focus({preventScroll:true})
 field.scrollIntoView({block:'center'})
}
function renderCategories(){
 const form=$('.catalog-tools'), query=$('#catalog-query')
 const category=$('#catalog-category'), sort=$('#catalog-sort')
 for(const name of new Set(items.map(p=>p.category))) category.add(new Option(name,name))
 const grid=$('#catalog-results'), more=$('#catalog-more')
 let found=[], shown=0, lastY=window.scrollY
 function appendBatch(){
  const batch=found.slice(shown,shown+4)
  grid.insertAdjacentHTML('beforeend',batch.map(card).join(''))
  shown+=batch.length
  more.hidden=shown===found.length
  $('#catalog-count').textContent=more.hidden?found.length+' linh kiện':shown+' / '+found.length+' linh kiện'
 }
 more.onclick=appendBatch
 window.addEventListener('scroll',()=>{
  const down=window.scrollY>lastY
  lastY=window.scrollY
  if(!down||more.hidden)return
  const bottom=grid.getBoundingClientRect().bottom
  if(bottom>76&&bottom<=window.innerHeight*.75)appendBatch()
 },{passive:true})
 function render(){
  found=matches(query.value)
   .filter(i=>!category.value||items[i].category===category.value)
   .sort((a,b)=>items[a][sort.value].localeCompare(items[b][sort.value],'vi',{numeric:true}))
  shown=0
  grid.innerHTML=found.length?'':
   '<p>Chưa tìm thấy linh kiện phù hợp. Hãy thử từ khóa khác hoặc đặt lại bộ lọc.</p>'
  appendBatch()
 }
 form.onsubmit=e=>e.preventDefault()
 form.onreset=()=>setTimeout(render,0)
 query.oninput=category.onchange=sort.onchange=render
 render()
}
// MSI GeForce RTX 5090 32G SUPRIM SOC only. These two limits cannot establish compatibility.
function fitHint(length,power){
 const {lengthMm, recommendedWatts} = gpuLimits[1]
 const missing=[]
 if(length<lengthMm)missing.push('Khoang lắp card ngắn hơn '+(lengthMm-length)+' mm so với chiều dài card.')
 if(power<recommendedWatts)missing.push('Nguồn thấp hơn '+(recommendedWatts-power)+' W so với mức MSI khuyến nghị.')
 return (missing.join(' ')||'Đủ chiều dài và đạt mức công suất khuyến nghị.')+' Cần kiểm tra thêm chiều cao, độ dày, không gian đi dây, đầu cấp điện 16 chân và tải toàn hệ thống.'
}
function addFitCheck(){
 const form=document.createElement('form')
 form.className='fit'
 form.innerHTML=`<h3>Card có vừa máy bạn?</h3>
  <small>Xem thông số vỏ máy và bộ nguồn, sau đó nhập hai giá trị dưới đây.</small>
  <div><label>Chiều dài GPU tối đa (mm)<input type="number" min="1" required inputmode="numeric" placeholder="mm"></label>
  <label>Công suất nguồn (W)<input type="number" min="1" required inputmode="numeric" placeholder="W"></label></div>
  <button class="secondary">Kiểm tra hai thông số</button><output></output>`
 const [length,power]=form.querySelectorAll('input')
 const result=form.querySelector('output')
 form.oninput=()=>result.textContent=''
 form.onsubmit=e=>{
  e.preventDefault()
  result.textContent=fitHint(length.valueAsNumber,power.valueAsNumber)
 }
 panel.append(form)
}
function checkGPU(){
 preview(1)
 $('#title').after($('.fit'))
 modal.scrollTop=0
}
function preview(id,query){
 const p=items[id]
 show(p.brand+' '+p.name,img(id)+`<h3>${p.specs}</h3><small>Mã sản phẩm · ${p.model}</small><p>${p.description}</p><a href="${p.url}" target="_blank" rel="noopener">Thông tin từ ${p.brand}</a><p>${money(p.price)}</p><button class="cta" onclick="change(${id},1)">Thêm vào giỏ</button>`)
 const slot=slots.findIndex(([,ids])=>ids.includes(id))
 if(slot>=0){
  const previous=current[slot]
  const action=document.createElement('button')
  action.className='secondary use-part'
  action.textContent=previous===id?'Xem cấu hình đang chọn':previous==null?'Thêm vào cấu hình tự lắp':'Thay '+items[previous].name+' trong cấu hình'
  action.onclick=()=>applyCatalogPart(slot,id)
  panel.append(action)
 }
 if(id===1)addFitCheck()
 if(typeof query==='string'){
  panel.insertAdjacentHTML('afterbegin','<button id="back" class="link">Trở lại kết quả tìm kiếm</button>')
  $('#back').onclick=()=>catalog(query,id)
  $('#back').focus()
 }
}
function searchKey(text){
 return text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll('đ','d').replace(/[^a-z0-9]+/g,' ').trim()
}
function matches(query){
 const terms=searchKey(query).split(' ')
 return items.map(p=>searchKey([p.category,p.brand,p.model,p.name,p.specs].join(" "))).flatMap((entry,i)=>terms.every(word=>entry.includes(word))?[i]:[])
}
$('#search').onclick=()=>catalog()
function catalog(query='',previous){
 show('Tìm linh kiện',`<input type="search" aria-label="Tìm linh kiện" placeholder="Bo mạch chủ, RTX, Kingston…">
 <small id="count" role="status"></small><div id="results"></div>`)
 const field=$('dialog input')
 field.value=query
 field.oninput=()=>{
  const ids=matches(field.value)
  $('#count').textContent=ids.length?ids.length+' linh kiện · Giá và tình trạng hàng cần xác nhận.':'Không có kết quả. Thử tên hãng hoặc mã sản phẩm.'
  $('#results').innerHTML=ids.map(i=>{
   const p=items[i]
   return `<button class="result" data-item="${i}">${img(i)}<span>${p.category}<small>${p.brand} ${p.name}</small></span></button>`
  }).join('')
 }
 $('#results').onclick=e=>{
  const row=e.target.closest('[data-item]')
  if(row)preview(Number(row.dataset.item),field.value)
 }
 field.oninput()
 const last=panel.querySelector('[data-item="'+previous+'"]')
 if(last)last.focus()
 else field.focus()
}
function showBrandName(image){
 image.hidden=true
 image.nextElementSibling.hidden=false
}
function initBrands(){
 const track=$('#brand-track'),control=$('#brand-motion')
 const copy=track.firstElementChild.cloneNode(true)
 copy.setAttribute('aria-hidden','true')
 copy.querySelectorAll('button').forEach(button=>button.tabIndex=-1)
 track.append(copy)
 track.querySelectorAll('img').forEach(image=>{
  if(image.complete&&!image.naturalWidth)showBrandName(image)
 })
 track.onclick=event=>{
  const button=event.target.closest('[data-query]')
  if(button)catalog(button.dataset.query)
 }
 const update=()=>{
  control.hidden=motion.matches
  track.classList.toggle('running',!motion.matches)
 }
 control.onclick=()=>{
  const paused=track.classList.toggle('paused')
  control.title=paused?'Tiếp tục chạy dải logo':'Tạm dừng dải logo'
  control.setAttribute('aria-label',control.title)
  control.querySelector('path').setAttribute('d',paused?'M7 4l12 8-12 8z':'M8 5v14M16 5v14')
 }
 control.title=control.getAttribute('aria-label')
 motion.addEventListener('change',update)
 update()
}
