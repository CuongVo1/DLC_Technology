const cart={}
const storageKey='dlc.cart.v1'
let saved=true
function syncCart(){
 const size=Object.values(cart).reduce((a,b)=>a+b,0)
 $('#bag b').textContent=size
 $('#bag').setAttribute('aria-label','Giỏ hàng, '+size+' sản phẩm')
 try{
  const entries=Object.entries(cart).map(([i,n])=>[items[i].model,n])
  localStorage.setItem(storageKey,JSON.stringify(entries))
  saved=true
 }catch{saved=false}
}
function restoreCart(){
 try{
  const entries=JSON.parse(localStorage.getItem(storageKey)||'[]')
  if(Array.isArray(entries))for(const row of entries){
   if(!Array.isArray(row))continue
   const id=items.findIndex(p=>p.model===row[0])
   if(id>=0&&Number.isSafeInteger(row[1])&&row[1]>0)cart[id]=row[1]
  }
 }catch{saved=false}
 syncCart()
}
function change(id,n,keepFocus=false){
 if(!items[id])return
 const before=cart[id]||0
 const count=Math.max(0,before+n)
 if(!Number.isSafeInteger(count))return
 if(count)cart[id]=count
 else delete cart[id]
 syncCart()
 basket(keepFocus?id:null,n,!count&&before?{id,n:before}:null)
}
function cartSummary(){
 let total=0
 const rows=Object.entries(cart).map(([id,n])=>{
  const p=items[id],subtotal=p.price==null?null:p.price*n
  total=total==null||subtotal==null?null:total+subtotal
  return `<div class="cart-line">${img(id)}<div>
   <a href="${p.url}" target="_blank" rel="noopener">${p.brand} ${p.name}</a>
   <small>${p.specs}</small>
   <div class="quantity" role="group" aria-label="${p.name}">
    <button id="minus-${id}" aria-label="Giảm số lượng" onclick="change(${id},-1,true)">−</button>
    <span>${n}</span>
    <button id="plus-${id}" aria-label="Tăng số lượng" onclick="change(${id},1,true)">+</button>
    <button class="remove" onclick="change(${id},-${n},true)">Xóa</button>
   </div></div></div>`
 }).join('')
 return {rows,total}
}
function downloadText(text,file){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}))
 link.download=file
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
function exportCart(){
 const lines=Object.entries(cart).map(([id,n])=>n+' × '+productLines([id])[0]+'\n'+items[id].url)
 downloadText(['DLC Technology · Danh sách cần báo giá',...lines,'Tổng cộng: '+money(cartSummary().total)].join('\n\n'),'DLC-linh-kien.txt')
}
function basket(id=null,delta=0,deleted=null){
 const {rows,total}=cartSummary()
 const position=modal.scrollTop
 const undo=deleted?`<div class="notice">Đã xóa ${items[deleted.id].category} <button class="link" id="undo" onclick="change(${deleted.id},${deleted.n},true)">Hoàn tác</button></div>`:''
 const content=undo+(rows?`
  <small>${$('#bag b').textContent} sản phẩm · ${saved?'Đã lưu trên thiết bị này':'Chỉ lưu trong phiên này'}</small>
  ${rows}
  <div class="checkout">
   <strong>${total==null?'Giá và tình trạng hàng cần xác nhận':'Tổng cộng · '+money(total)}</strong>
   <button class="cta" onclick="advice(null,null,true)">Soạn yêu cầu báo giá</button>
   <button class="secondary" onclick="exportCart()">Tải danh sách linh kiện (.txt)</button>
   <button class="link" onclick="catalog()">+ Chọn thêm linh kiện</button>
  </div>`:`
  <div class="empty"><h3>Bắt đầu chọn linh kiện</h3><p>Thêm sản phẩm để lưu danh sách và chuẩn bị yêu cầu báo giá.</p>
  <a href="#solutions" class="cta">Chọn theo cấu hình</a></div>
  <h3>Chọn nhanh</h3>${[0,1,2,4].map(i=>`<button class="result" onclick="change(${i},1)">${img(i)}<span>${items[i].category}<small>${items[i].name}</small></span><span>＋</span></button>`).join('')}
  <button class="link" onclick="catalog()">Xem tất cả linh kiện</button>`)
 if(id===null){show('Giỏ hàng','<div id="basket">'+content+'</div>');return}
 $('#basket').innerHTML=content
 modal.scrollTop=position
 const control=document.getElementById((delta>0?'plus-':'minus-')+id)
 const next=control||$('#undo')||$('.quantity button')||$('#basket a')
 next.focus()
 $('#cart-update').textContent=items[id].name+(cart[id]?' · Số lượng '+cart[id]:' · Đã xóa khỏi giỏ')
}
$('#bag').onclick=()=>basket()
