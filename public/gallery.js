function galleryMarkup(e){
 const photos=scenes[e.id].slice(1)
 return `<section class="gallery ${photos.length===1?'single':''}" aria-label="${e.name} illustrations" aria-roledescription="carousel">
 <div class="stage">
 <div class="strip" tabindex="0" aria-label="Use left and right arrows to browse images">
 ${photos.map((caption,i)=>`<img src="gallery/${e.id}-${i}.webp" alt="${caption}" draggable="false">`).join('')}
 </div>
 <button class="prevPic" aria-label="Previous image">‹</button>
 <button class="nextPic" aria-label="Next image">›</button>
 <span class="credit">AI recreation</span>
 <span class="counter">1 / ${photos.length}</span>
 </div>
 <div class="legend"><span aria-live="polite">${photos[0]}</span><div class="dots">${photos.map((title,i)=>`<button aria-label="Image ${i+1} of ${photos.length}" aria-pressed="${i===0}"><img src="gallery/${e.id}-${i}.webp" alt=""></button>`).join('')}</div></div>
 </section>`
}
function setupGallery(e){
 if(scenes[e.id].length===2){modal.onkeydown=null;return}
 const track=$('.strip'),dots=[...document.querySelectorAll('.dots button')],captions=scenes[e.id].slice(1)
 let index=0
 function show(i){
  index=(i+captions.length)%captions.length
  $('.counter').textContent=(index+1)+' / '+captions.length
  $('.legend span').textContent=captions[index]
  dots.forEach((d,n)=>d.setAttribute('aria-pressed',n===index))
 }
 function go(i){
  show(i)
  track.scrollTo({left:index*track.clientWidth,behavior:"instant"})
 }
 dots.forEach((d,i)=>d.onclick=()=>go(i))
 $('.prevPic').onclick=()=>go(index-1)
 $('.nextPic').onclick=()=>go(index+1)
 track.onscroll=()=>{if(track.clientWidth&&track.isConnected){let i=Math.round(track.scrollLeft/track.clientWidth);if(i!==index)show(i)}}
 modal.onkeydown=ev=>{
  if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){
   ev.preventDefault();go(index+(ev.key==='ArrowRight'?1:-1))
  }
 }
}
