;(()=>{
 const slides=[
  [64,'Theyyam · Kannur, Kerala','theyyam.webp',66],
  [65,'Rann Utsav · Dhordo, Gujarat','hero-3.webp',72],
  [30,'Nehru Trophy · Alappuzha, Kerala','hero-1.webp',72],
  [180,'Holi · Vrindavan, Uttar Pradesh','hero-0.webp',73],
  [22,'Hemis Festival · Ladakh','hero-4.webp',75],
  [41,'Dev Deepawali · Varanasi','hero-2.webp',71]
 ]
 const stage=$('.backdrop'),caption=$('#featured')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let paused=reduced.matches,visible=true,active=0,timer,prepared,hover=false
 const enabled=()=>!paused&&!document.hidden&&visible&&!hover&&!modal.open
 function prepare(index){
  const image=new Image()
  image.alt=''
  image.style.setProperty('--focus',slides[index][3]+'%')
  image.src=slides[index][2]
  const entry={image,index,ready:false}
  image.decode().then(()=>entry.ready=true).catch(()=>entry.failed=true)
  return entry
 }
 function tick(){
  if(!enabled())return
  if(prepared.failed){
   let next=(prepared.index+1)%slides.length
   if(next===active)next=(next+1)%slides.length
   prepared=prepare(next)
   return
  }
  if(!prepared.ready)return
  const previous=stage.firstElementChild
  const {image,index}=prepared
  active=index
  image.className='enter'
  stage.append(image)
  caption.textContent=slides[active][1]
  caption.setAttribute('aria-label','Explore '+caption.textContent)
  setTimeout(()=>previous.remove(),1150)
  prepared=prepare((active+1)%slides.length)
 }
 function sync(){
  clearInterval(timer)
  if(enabled()){
   prepared??=prepare((active+1)%slides.length)
   timer=setInterval(tick,10000)
  }
 }
 caption.onclick=()=>openEvent(events.find(e=>Number(e.id)===slides[active][0]))
 caption.onmouseenter=()=>{hover=matchMedia("(hover: hover)").matches;sync()}
 caption.onfocus=()=>{hover=caption.matches(":focus-visible");sync()}
 caption.onmouseleave=caption.onblur=()=>{hover=false;sync()}
 document.addEventListener('visibilitychange',sync)
 reduced.addEventListener('change',()=>{paused=reduced.matches;sync()})
 new MutationObserver(sync).observe(modal,{attributes:true,attributeFilter:['open']})
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(stage)
 sync()
})()
