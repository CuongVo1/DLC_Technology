const builds=[
 {
  title:'PC chơi game',label:'Chơi game',usage:'Chơi game và thể thao điện tử',icon:'gamepad-2',parts:[0,9,3,4],
  heading:'PC chơi game',
  description:'Chọn card đồ họa theo tựa game, độ phân giải màn hình và tốc độ khung hình bạn muốn.',
  fact:'Riot công bố ba mốc 30, 60 và 144 FPS cho VALORANT. Các mốc này không phải kết quả đo của cấu hình mẫu.',
  source:'Yêu cầu hệ thống của Riot Games',url:'https://support-valorant.riotgames.com/hc/en-us/articles/360044136134-Minimum-Recommended-PC-Specs'
 },
 {
  title:'Máy trạm kết xuất bằng CPU',label:'Máy trạm',usage:'Kết xuất 3D bằng CPU',icon:'pc-case',parts:[8,3,4],
  heading:'Máy\u00a0trạm kết\u00a0xuất bằng\u00a0CPU',
  description:'Nếu phần mềm kết xuất bằng GPU, hãy kiểm tra yêu cầu về card đồ họa, bộ nhớ và trình điều khiển trước khi chọn máy.',
  fact:'Ryzen 9 7950X có 16 nhân, 32 luồng và đồ họa Radeon tích hợp. Danh sách mẫu này chưa gồm card đồ họa rời.',
  source:'Thông số Ryzen 9 7950X của AMD',url:items[8].url
 },
 {
  title:'PC dựng phim',label:'Sáng tạo',usage:'Dựng phim 4K',icon:'clapperboard',parts:[8,10,3,4],
  heading:'Dựng\u00a0phim 4K với\u00a0Premiere',
  description:'Chọn bộ nhớ theo độ phân giải của dự án. Khi tính dung lượng SSD, hãy tính cả video gốc, bộ nhớ đệm và các bản xuất.',
  fact:'Adobe khuyến nghị từ 32 GB RAM cho video 4K trở lên trên Windows. Card đồ họa trong danh sách là một lựa chọn tham khảo.',
  source:'Yêu cầu hệ thống của Adobe Premiere',url:'https://helpx.adobe.com/premiere/desktop/get-started/technical-requirements/adobe-premiere-pro-technical-requirements.html'
 },
 {
  title:'PC văn phòng',label:'Văn phòng',usage:'Tài liệu, bảng tính và họp trực tuyến',icon:'monitor',parts:[0,3,4],
  heading:'PC văn\u00a0phòng',
  description:'Bạn có thể dùng đồ họa tích hợp để soạn tài liệu, duyệt web và họp trực tuyến. Hãy chọn bo mạch chủ có cổng xuất hình phù hợp với màn hình.',
  fact:'Ryzen 5 7600 có 6 nhân, 12 luồng và đồ họa AMD Radeon tích hợp. Bộ nhớ 32 GB trong ví dụ là tùy chọn, không phải yêu cầu tối thiểu.',
  source:'Thông số Ryzen 5 7600 của AMD',url:items[0].url
 }
]
const buildParts=builds.map(build=>build.parts)
const selectedParts=buildParts.map(ids=>new Set(ids))
restoreCart()
function togglePart(i,id,checked){
 if(checked)selectedParts[i].add(id)
 else selectedParts[i].delete(id)
 updateSelection(i)
}
function updateSelection(i){
 const count=selectedParts[i].size
 $('#selection-count').textContent=count+' / '+buildParts[i].length+' linh kiện đã chọn'
 $('#add-parts').disabled=!count
 $('#customize').disabled=!count
 $('#add-parts').textContent=count?'Thêm '+count+' linh kiện vào giỏ':'Chọn linh kiện để thêm'
}
function addBuild(i){
 for(const id of selectedParts[i])cart[id]=(cart[id]||0)+1
 syncCart()
 basket()
}
function renderSolutions(){
 $('.chooser').innerHTML=builds.map(({label,usage,icon},i)=>
  `<button aria-controls="popular" onclick="chooseBuild(${i})">
   ${symbol(icon)}<span>${label}<small>${usage}</small></span>
  </button>`
 ).join('')
 chooseBuild(0)
}
function chooseBuild(i){
 const {heading,description,fact,url,source,icon,parts}=builds[i]
 document.querySelectorAll('.chooser button').forEach((b,n)=>b.setAttribute('aria-pressed',n===i))
 $('#popular').innerHTML=`
  <div class="build-intro">
   <div class="use-icon">${symbol(icon)}</div><h3>${heading}</h3><p>${description}</p>
   <div class="source-note"><p>${fact}</p><a href="${url}" target="_blank" rel="noopener">${symbol('book-open')}${source}</a></div>
  </div>
  <div class="spec"><small id="selection-count"></small>
  <fieldset><legend>Linh kiện tham khảo</legend>
  ${parts.map(id=>{
   const p=items[id]
   return `<div class="option">
    <label><input type="checkbox" aria-label="Chọn ${p.name}" ${selectedParts[i].has(id)?'checked':''} onchange="togglePart(${i},${id},this.checked)">
    <span>${p.category.split(' (')[0]}</span></label>
    <button onclick="preview(${id})">${id===0||id===8?symbol('cpu'):img(id)}
     <span>${p.brand} ${p.name}<small>${p.specs}</small></span>
    </button></div>`
  }).join('')}</fieldset>
  <small>Đây là danh sách linh kiện rời, chưa gồm bo mạch chủ, nguồn, vỏ và tản nhiệt. Cần kiểm tra tương thích trước khi lắp.</small>
  <div class="actions"><button class="cta" id="add-parts" onclick="addBuild(${i})"></button>
  <button id="customize" class="secondary" onclick="useBuild(${i})">Tùy chỉnh cấu hình</button>
  <button class="link" onclick="advice(${i})">Tư vấn cấu hình</button></div></div>`
 updateSelection(i)
}
function draftText({request,usage,budget,notes,name,phone,buildIndex,includeCart}){
 const lines=['DLC Technology · Bản nháp chưa gửi',request]
 if(usage)lines.push('Nhu cầu: '+usage)
 if(budget)lines.push('Ngân sách: '+money(Number(budget)))
 if(Number.isInteger(buildIndex)&&usage===builds[buildIndex].usage){
  const {title}=builds[buildIndex]
  const ids=buildParts[buildIndex].filter(id=>selectedParts[buildIndex].has(id))
  lines.push('Cấu hình tham khảo: '+title,...productLines(ids))
 }
 if(includeCart)lines.push('Linh kiện cần báo giá:',...Object.entries(cart).map(([id,n])=>n+' × '+productLines([id])[0]))
 if(notes)lines.push('Chi tiết: '+notes)
 if(name)lines.push('Họ tên: '+name)
 if(phone)lines.push('Điện thoại: '+phone)
 return lines.join('\n')
}
function productLines(ids){
 return ids.map(id=>{
  const p=items[id]
  return p.brand+' '+p.name+' · '+p.specs+(p.model!==p.name?' · '+p.model:'')
 })
}
function advice(buildIndex,serviceIndex,fromCart=false){
 const service=services[serviceIndex]
 const repair=serviceIndex===3||serviceIndex===4,upgrade=serviceIndex===2
 const request=fromCart?'Báo giá linh kiện':service?.[0]||'Tư vấn cấu hình'
 const specific=repair||upgrade
 const description=repair?'Hiện tượng lỗi hoặc hạng mục cần bảo trì':upgrade?'Cấu hình hiện tại và mục tiêu nâng cấp':'Phần mềm, trò chơi hoặc yêu cầu khác'
 const selected=builds[buildIndex]
 show(request,`<p class="disclosure">Bản dùng thử chỉ tạo tệp trên thiết bị của bạn. DLC chưa nhận yêu cầu qua trang này.</p>
 <form>
 ${selected?'<p id="selection">Mẫu đã chọn · '+selected.title+' · '+selectedParts[buildIndex].size+' linh kiện</p>':''}
 <label>Nhu cầu${specific||fromCart?' (không bắt buộc)':''}<select ${specific||fromCart?'':'required'}><option value="">Chọn mục đích sử dụng</option>${builds.map(b=>'<option>'+b.usage+'</option>').join('')}<option>Khác</option></select></label>
 <label>${description}${specific?'':' (không bắt buộc)'}<textarea rows="3" maxlength="1000" ${specific?'required':''}></textarea></label>
 <label>Ngân sách dự kiến (₫, không bắt buộc)<input type="number" min="1" max="999999999999" inputmode="numeric"></label>
 ${Object.keys(cart).length?'<label class="check"><input type="checkbox"> Kèm linh kiện trong giỏ ('+$('#bag b').textContent+')</label>':''}
 <details><summary>Thêm thông tin liên hệ (không bắt buộc)</summary>
 <label>Họ và tên<input type="text" minlength="2" maxlength="80" autocomplete="name"></label>
 <label>Số điện thoại<input type="tel" autocomplete="tel" placeholder="Ví dụ: 09xx xxx xxx"></label></details>
 <button class="cta">Xem lại yêu cầu</button></form>
 <div id="draft" hidden><output></output><button class="cta" id="copy-draft">Sao chép yêu cầu</button> <button class="secondary" id="save">Tải bản nháp (.txt)</button><small id="copy-status" role="status"></small></div>`)
 const form=$('dialog form'),out=$('#draft output'),draft=$('#draft')
 const usage=form.querySelector('select'),notes=form.querySelector('textarea'),budget=form.querySelector('input[type=number]')
 const name=form.querySelector('input[type=text]'),phone=form.querySelector('input[type=tel]'),include=form.querySelector('input[type=checkbox]')
 if(include)include.checked=fromCart
 if(selected)usage.value=selected.usage
 form.oninput=()=>{
  $('#copy-status').textContent=''
  draft.hidden=true
  out.textContent=''
  if(selected)$('#selection').hidden=usage.value!==selected.usage
  name.setCustomValidity(!name.value||/^\p{L}[\p{L}\p{M} .’'-]+$/u.test(name.value.trim())?'':'Vui lòng nhập họ tên hợp lệ.')
  phone.setCustomValidity(!phone.value||/^(0|\+84)\d{9,10}$/.test(phone.value.replace(/[ .-]/g,''))?'':'Nhập số điện thoại bắt đầu bằng 0 hoặc +84.')
  notes.setCustomValidity(notes.value&&!notes.value.trim()?'Vui lòng nhập nội dung.':'')
  if(fromCart&&include)include.setCustomValidity(include.checked||notes.value.trim()?'':'Chọn linh kiện trong giỏ hoặc mô tả linh kiện cần báo giá.')
 }
 form.addEventListener('invalid',e=>{
  const group=e.target.closest('details')
  if(group)group.open=true
 },true)
 form.onsubmit=e=>{
  e.preventDefault()
  form.oninput()
  if(!form.reportValidity())return
  out.textContent=draftText({request,buildIndex,usage:usage.value,notes:notes.value.trim(),budget:budget.value,name:name.value.trim(),phone:phone.value.trim(),includeCart:include?.checked})
  draft.hidden=false
  $('#copy-draft').focus()
 }
 $('#copy-draft').onclick=async()=>{
  const status=$('#copy-status')
  try{
   await navigator.clipboard.writeText(out.textContent)
   status.textContent='Đã sao chép. Bạn có thể dán nội dung vào tin nhắn.'
  }catch{
   const range=document.createRange()
   range.selectNodeContents(out)
   const selection=getSelection()
   selection.removeAllRanges()
   selection.addRange(range)
   status.textContent='Hãy sao chép nội dung đã chọn hoặc tải bản nháp.'
  }
 }
 $('#save').onclick=()=>downloadText(out.textContent,'DLC-yeu-cau.txt')
 if(fromCart){
  const back=document.createElement('button')
  back.className='link'
  back.textContent='Trở lại giỏ hàng'
  back.onclick=()=>basket()
  panel.prepend(back)
 }
}
$('#policy').onclick=()=>show('Thông tin bảo hành','<p>DLC chưa công bố điều khoản bảo hành trên trang này. Chọn linh kiện để tra cứu thông tin từ nhà sản xuất.</p>'+items.map(p=>'<a class="warranty" href="'+p.url+'" target="_blank" rel="noopener">'+p.brand+' '+p.name+'</a>').join(''))
const posts=[
 [6,'Hướng dẫn lắp PC','Chọn vỏ máy thế nào cho vừa?','Đối chiếu kích thước bo mạch, chiều dài GPU và chiều cao tản CPU với thông số vỏ máy. Nếu lắp két nước phía trước, hãy tính cả khoảng trống dành cho quạt.'],
 [3,'Kiến thức phần cứng','Đọc thông số RAM DDR5','Bộ 2 × 16 GB có tổng dung lượng 32 GB. Khi chọn RAM, hãy đối chiếu mã bộ nhớ với danh sách tương thích của bo mạch và kiểm tra số khe còn trống.'],
 [0,'So sánh CPU và GPU','Nên ưu tiên linh kiện nào?','Mở dự án thường dùng và theo dõi mức tải CPU, GPU. Kiểm tra phần mềm có dùng GPU để kết xuất hay không trước khi quyết định ngân sách.'],
 [4,'Nâng cấp PC','Chuẩn bị trước khi đổi SSD','Kiểm tra loại khe M.2 và giao tiếp ổ được hỗ trợ. Sao lưu dữ liệu và thử mở bản sao trước khi tháo ổ cũ.'],
 [1,'Tin công nghệ','GeForce RTX 5090 SUPRIM SOC','MSI trang bị 32 GB bộ nhớ đồ họa trên phiên bản này. Xem kích thước và khuyến nghị về nguồn trên trang hãng trước khi nâng cấp.']
]
function renderStories(){
 $('.stories').innerHTML=posts.map(([id,type,title,body])=>
  `<details name="stories"><summary><small>${type}</small><span>${title}</span><span aria-hidden="true">+</span></summary>
  <div class="story">${img(id)}<p>${body}</p><a class="link" href="${items[id].url}" target="_blank" rel="noopener">${items[id].name}</a></div></details>`
 ).join('')
}
