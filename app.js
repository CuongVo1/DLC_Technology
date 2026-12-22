// Keep section anchors in the HTML. Build interactive content once, on approach.
const pendingSections=new Map([
 ['brands',initBrands],
 ['solutions',renderSolutions],['systems',renderShowroom],
 ['builder',drawPlan],['categories',renderCategories],
 ['contact',null],['offers',renderServices],['process',null],
 ['knowledge',renderStories],['faq',null]
])
let preloadObserver
function mountSection(id){
 if(!pendingSections.has(id))return
 const render=pendingSections.get(id)
 const section=document.getElementById(id)
 pendingSections.delete(id)
 preloadObserver?.unobserve(section)
 const template=section.querySelector(':scope > template')
 if(template)template.replaceWith(template.content)
 render?.()
 section.removeAttribute('data-pending')
}
function prepareAnchor(hash){
 const id=hash.slice(1)
 if(id.startsWith('service-'))mountSection('offers')
 if(id==='about')mountSection('contact')
 const target=document.getElementById(id)
 if(target)mountSection(target.closest('.block')?.id)
}
function mountRemaining(){
 for(const id of pendingSections.keys())mountSection(id)
}
function initSections(){
 if(typeof IntersectionObserver!=='function'){
  mountRemaining()
  return
 }
 preloadObserver=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting)mountSection(entry.target.id)
 },{rootMargin:'64px 0px'})
 for(const id of pendingSections.keys()){
  const section=document.getElementById(id)
  section.dataset.pending=''
  preloadObserver.observe(section)
 }
 // Animation never gates access to content, even if the observer fires late.
 const reveal=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting)continue
   mountSection(target.id)
   reveal.unobserve(target)
   if(!motion.matches&&!target.contains(document.activeElement))target.classList.add('entered')
  }
 })
 document.querySelectorAll('main > .block').forEach(section=>reveal.observe(section))
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]')
  if(link)prepareAnchor(link.hash)
 },true)
 document.addEventListener('focusin',event=>{
  const section=event.target.closest('.block')
  if(section)mountSection(section.id)
 })
 // Prepare the next group of controls before keyboard focus crosses sections.
 document.addEventListener('keydown',event=>{
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='f')mountRemaining()
  if(event.key!=='Tab'||modal.open)return
  const blocks=[...document.querySelectorAll('main > section,footer')]
  const index=blocks.indexOf(document.activeElement.closest('section,footer'))
  const next=blocks[index+(event.shiftKey?-1:1)]
  if(next)mountSection(next.id)
 })
 addEventListener('hashchange',()=>prepareAnchor(location.hash))
 addEventListener('beforeprint',mountRemaining)
 prepareAnchor(location.hash)
}
initSections()
if(location.hash==='#popular')$('#solutions').scrollIntoView()

highlight()
addEventListener('load',highlight)
