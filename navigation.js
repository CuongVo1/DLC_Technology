const $=s=>document.querySelector(s)
const labels={home:'Trang chủ',solutions:'Nhu cầu',systems:'Máy tính',categories:'Linh kiện',builder:'PC Builder',offers:'Dịch vụ',knowledge:'Kiến thức',contact:'Tư vấn'}
const links=()=>Object.entries(labels).map(([id,label])=>'<a href="#'+id+'">'+label+'</a>').join('')
$('nav').innerHTML=links()
function highlight(){
 let current='home'
 $('#back-top').hidden=scrollY<innerHeight
 for(const id of ['home','solutions','systems','categories','builder','contact','offers','knowledge'])if($('#'+id).getBoundingClientRect().top<=130)current=id
 if(scrollY>0&&scrollY+innerHeight>=document.documentElement.scrollHeight-2)current='knowledge'
 for(const a of document.querySelectorAll('nav a')){
  const active=a.hash==='#'+current
  if(active===a.classList.contains('active'))continue
  a.classList.toggle('active',active)
  if(active)a.setAttribute('aria-current','location')
  else a.removeAttribute('aria-current')
 }
}
addEventListener('resize',highlight)
addEventListener('scroll',highlight,{passive:true})
const modal=$('dialog'),panel=$('#panel')
function show(title,html){
 panel.innerHTML='<h2 id="title" tabindex="-1">'+title+'</h2>'+html
 if(!modal.open)modal.showModal()
 $('#title').focus()
 modal.scrollTop=0
}
$('#menu').onclick=()=>show('DLC Technology',links())
modal.onclose=()=>{if(!modal.open)panel.replaceChildren()}
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{
 const {left,right,top,bottom}=modal.getBoundingClientRect()
 const outside=e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom
 if(e.target.closest('a[href^="#"]')||(e.target===modal&&outside))modal.close()
}
