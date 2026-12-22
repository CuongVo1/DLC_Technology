// Persist model identifiers rather than catalog positions, and validate before restoring.
const slots=[
 ['CPU',[0,8]],['Bo mạch chủ',[2]],['RAM',[3]],['Card đồ họa',[9,10,1]],
 ['SSD',[4]],['Nguồn',[5,12]],['Vỏ máy',[6,11]],['Tản nhiệt',[7]]
]
const planKey='dlc.builder.v1'
const emptyPlan=()=>slots.map(()=>null)
let current=emptyPlan(),plans=[null,null],previousPlan=null
function restorePlan(models){
 if(!Array.isArray(models))return emptyPlan()
 return slots.map(([,ids],i)=>ids.find(id=>items[id].model===models[i])??null)
}
try{
 const cached=JSON.parse(localStorage.getItem(planKey)||'{}')
 current=restorePlan(cached.current)
 plans=plans.map((_,i)=>{
  const saved=cached.plans?.[i]
  const loaded=restorePlan(saved?.parts||saved)
  return loaded.some(id=>id!==null)?{parts:loaded,name:typeof saved?.name==='string'&&saved.name.slice(0,48)||('Bản '+String.fromCharCode(65+i))}:null
 })
}catch{}
function persistPlans(message){
 const encode=plan=>plan?{name:plan.name,parts:plan.parts.map(id=>items[id]?.model??null)}:null
 try{
  localStorage.setItem(planKey,JSON.stringify({current:current.map(id=>items[id]?.model??null),plans:plans.map(encode)}))
 }catch{message='Bộ nhớ trình duyệt không khả dụng. Hãy tải danh sách trước khi rời trang.'}
 $('#plan-status').textContent=message
}
function reviewPlan(plan){
 const [cpu,board,ram,gpu,,psu,box,cooler]=plan
 const issues=[],checks=[]
 if(cpu!=null&&board!=null)checks.push('CPU Ryzen 7000 và bo mạch AM5.')
 if(board!=null&&ram!=null)checks.push('Cùng chuẩn DDR5. Cần đối chiếu mã RAM.')
 if(gpu!=null&&box!=null){
  const length=gpuLimits[gpu].lengthMm,max=caseLimits[box].gpuMm
  if(length>max)issues.push('Card dài '+length+' mm, vượt giới hạn vỏ máy '+(length-max)+' mm.')
  else checks.push('Chiều dài card '+length+' mm trong giới hạn '+max+' mm.')
 }
 if(gpu!=null&&psu!=null){
  const watts=powerRatings[psu],min=gpuLimits[gpu].recommendedWatts
  if(watts<min)issues.push('Nguồn '+watts+' W thấp hơn mức '+min+' W hãng GPU khuyến nghị.')
  else checks.push('Nguồn đạt mức '+min+' W hãng GPU khuyến nghị.')
 }
 if(cooler!=null&&box!=null){
  const max=caseLimits[box].radiatorMm
  if(max<360)issues.push('Két nước 360 mm vượt mức '+max+' mm của vỏ máy.')
  else checks.push('Vỏ máy có vị trí cho két nước 360 mm.')
 }
 if(cpu!=null&&gpu==null)checks.push('CPU có đồ họa tích hợp. Có thể bỏ qua card rời nếu phù hợp nhu cầu.')
 const missing=slots.filter((_,i)=>plan[i]==null&&i!==3).map(([label])=>label)
 return {issues,checks,missing}
}
function planIds(plan){return plan.filter(id=>id!==null)}
function planTitle(i){
 const span=document.createElement('span')
 span.textContent=planLabel(i)
 return span.innerHTML
}
function planLabel(i){return plans[i]?.name||('Bản '+String.fromCharCode(65+i))}
function renderSlot(i){
 const [label,ids]=slots[i],id=current[i],p=items[id]
 return `<div class="slot">
  <div class="slot-img">${p&&id!==0&&id!==8?img(id):symbol(['cpu','settings-2','cpu','monitor','settings-2','settings-2','pc-case','wrench'][i])}</div>
  <label>${label}${i===3?' · tùy chọn':''}
   <select onchange="pickPart(${i},this.value)" id="slot-${i}">
    <option value="">${i===3?'Không chọn card rời':'Chưa chọn'}</option>
    ${ids.map(n=>`<option value="${n}" ${id===n?'selected':''}>${items[n].brand} ${items[n].name}</option>`).join('')}
   </select>
  </label>
  ${p?`<button class="part-info" onclick="preview(${id})" aria-label="Xem thông số ${p.name}">Chi tiết</button>`:''}
 </div>`
}
function drawPlan(){
 $('#slots').innerHTML=slots.map((_,i)=>renderSlot(i)).join('')
 const ids=planIds(current),count=ids.length
 $('.builder-mark').textContent=count+' / '+slots.length
 const {issues,checks,missing}=reviewPlan(current)
 $('#assessment').innerHTML=`<div class="progress-label"><h3>PC của bạn</h3><span>${count} / 8</span></div>
 <progress aria-label="Số linh kiện đã chọn" max="8" value="${count}"></progress>
 <p>${!count?'Chọn linh kiện hoặc bắt đầu từ một cấu hình tham khảo.':missing.length?'Chưa chọn: '+missing.join(', '):'Đã chọn đủ các nhóm chính.'}</p>
 ${issues.length?'<div class="conflict"><strong>Cần xem lại</strong><ul><li>'+issues.join('</li><li>')+'</li></ul></div>':''}
 ${checks.length?'<ul><li>'+checks.join('</li><li>')+'</li></ul>':''}
 <small>Kiểm tra sơ bộ. Cần xác nhận BIOS, đầu cấp điện, kích thước thực tế và tải toàn hệ thống trước khi lắp.</small>`
 $('#saved-plans').innerHTML=plans.map((plan,i)=>plan?`<div class="saved-plan"><button onclick="recallPlan(${i})">${planTitle(i)} · ${planIds(plan.parts).length} món</button><button onclick="renamePlan(${i})">Đổi tên</button><button onclick="duplicatePlan(${i})">Nhân bản</button><button onclick="deletePlan(${i})">Xóa</button></div>`:'').join('')
 const cost=ids.reduce((sum,id)=>sum+(items[id].price||0),0)
 if(count)$('#assessment').insertAdjacentHTML('beforeend',`<details class="build-summary"><summary>Chi tiết cấu hình (${count})</summary>${ids.map(id=>`<div>${img(id)}<span>${items[id].brand} ${items[id].name}<small>${items[id].specs} · ${money(items[id].price)}</small></span></div>`).join('')||'<p>Chưa có linh kiện được chọn.</p>'}<p>Tổng ước tính: ${cost?money(cost):'Chưa có giá xác minh'}</p></details>`)
 $('#compare').disabled=!plans.every(Boolean)
 $('#compare').textContent=plans.every(Boolean)?'So sánh A và B':'Lưu A và B để so sánh'
 $('#to-cart').disabled=!count||issues.length>0
 $('#to-cart').textContent=issues.length?'Chỉnh cấu hình trước khi thêm':'Thêm vào giỏ'
 $('#export-plan').disabled=!count
 $('#reset-plan').disabled=!count
 document.querySelectorAll('.save-row button').forEach(b=>b.disabled=!count)
 $('#undo-plan').hidden=!previousPlan
}
function setPlan(next,message){
 previousPlan=current
 current=next
 drawPlan()
 persistPlans(message)
}
function pickPart(i,value){
 const next=current.slice()
 next[i]=value===''?null:Number(value)
 setPlan(next,'')
 $('#slot-'+i).focus({preventScroll:true})
}
function useBuild(i){
 mountSection('builder')
 const chosen=selectedParts[i]
 setPlan(slots.map(([,ids])=>ids.find(n=>chosen.has(n))??null),'Đã nhập các món đã chọn từ mẫu '+builds[i].label+'.')
 $('#builder').scrollIntoView()
}
function savePlan(i){
 plans[i]={parts:current.slice(),name:plans[i]?.name||('Bản '+String.fromCharCode(65+i))}
 drawPlan()
 persistPlans('Đã lưu '+planLabel(i)+' trên thiết bị này.')
}
function recallPlan(i){
 setPlan(plans[i].parts.slice(),'Đã mở '+planLabel(i)+'.')
}
function renamePlan(i){const name=prompt('Tên cấu hình',planLabel(i));if(!name?.trim())return;plans[i].name=name.trim().slice(0,48);drawPlan();persistPlans('Đã đổi tên cấu hình.')}
function duplicatePlan(i){const target=plans.findIndex((p,n)=>!p&&n!==i);if(target<0){alert('Hai vị trí lưu đang có cấu hình. Xóa một bản trước khi nhân bản.');return}plans[target]={parts:plans[i].parts.slice(),name:planLabel(i)+' (bản sao)'};drawPlan();persistPlans('Đã nhân bản cấu hình.')}
function deletePlan(i){if(!confirm('Xóa '+planLabel(i)+' khỏi thiết bị này?'))return;plans[i]=null;drawPlan();persistPlans('Đã xóa cấu hình đã lưu.')}
$('#compare').onclick=()=>{
 const cell=id=>id==null?'Chưa chọn':items[id].brand+' '+items[id].name+' · '+items[id].specs+' · '+money(items[id].price)
 const warnings=plans.map(saved=>{
  const {issues,missing}=reviewPlan(saved.parts)
  if(missing.length)issues.push('Còn thiếu: '+missing.join(', ')+'.')
  return issues.join(' ')||'Chưa phát hiện xung đột trong các mục đã kiểm tra.'
 })
 show('So sánh cấu hình',`<p>Các dòng có nền xanh là những linh kiện khác nhau.</p>
  <table><thead><tr><th>Nhóm</th><th>${planTitle(0)}</th><th>${planTitle(1)}</th></tr></thead><tbody>
  ${slots.map(([label],i)=>`<tr class="${plans[0].parts[i]!==plans[1].parts[i]?'different':''}"><th scope="row">${label}</th><td>${cell(plans[0].parts[i])}</td><td>${cell(plans[1].parts[i])}</td></tr>`).join('')}
  <tr><th scope="row">Lưu ý</th><td>${warnings[0]}</td><td>${warnings[1]}</td></tr></tbody></table>
  <div class="actions">${plans.map((_,i)=>`<button class="secondary" onclick="recallPlan(${i});modal.close()">Dùng ${planTitle(i)}</button>`).join('')}</div>`)
}
$('#reset-plan').onclick=()=>setPlan(emptyPlan(),'Đã bỏ lựa chọn. Hai bản lưu được giữ nguyên.')
$('#undo-plan').onclick=()=>{
 current=previousPlan
 previousPlan=null
 drawPlan()
 persistPlans('Đã hoàn tác.')
}
$('#to-cart').onclick=()=>{
 if(reviewPlan(current).issues.length)return
 for(const id of planIds(current))cart[id]=(cart[id]||0)+1
 syncCart()
 basket()
}
$('#export-plan').onclick=()=>{
 const {issues,checks,missing}=reviewPlan(current)
 const parts=planIds(current).map(id=>productLines([id])[0]+'\nGiá: '+money(items[id].price)+'\n'+items[id].url)
 downloadText(['DLC Technology · Cấu hình tham khảo',...parts,'Chưa chọn nhóm chính: '+(missing.join(', ')||'Không'),'Kiểm tra sơ bộ',...issues,...checks,'Giá, tồn kho và tương thích cần xác nhận.'].join('\n\n'),'DLC-cau-hinh.txt')
}
