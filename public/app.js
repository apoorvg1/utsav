const $=x=>document.querySelector(x),grid=$('.grid'),modal=$('dialog'),months='All months January February March April May June July August September October November December'.split(/ (?=[A-Z])/),short=n=>months[n].slice(0,3)
const icon=(d,fill='none')=>'<svg viewBox="0 0 24 24" stroke="currentColor" fill="'+fill+'" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>',pin=icon('M20 10Q20 15 12 22Q4 15 4 10A8 8 0 1 1 20 10 M15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0'),book=b=>icon('M5 3H19V22L12 17L5 22Z',b?'currentColor':'none'),cal=icon('M3 5H21V21H3Z M7 3V7 M17 3V7 M3 10H21')
for(const [k,v] of Object.entries({saved:book(),search:icon('M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0 M15 15L21 21'),loc:pin,cat:icon('M3 7H9M13 7H21M3 17H13M17 17H21M9 5H13V9H9ZM13 15H17V19H13Z'),near:icon('M3 11L21 3L13 21L11 13Z'),tiles:icon('M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z'),list:icon('M3 5H5M9 5H21M3 12H5M9 12H21M3 19H5M9 19H21')}))$('#'+k).insertAdjacentHTML('afterbegin',v)
let events=(rows+'\n'+more).split('\n').map(r=>{let [id,name,city,state,coords,time,img,type,what,how,note,tip]=r.split('|'),[a,b=a]=time.split('-').map(Number),date=({65:'1 Nov 2026 – 7 Mar 2027',56:'27–31 Dec 2026',67:'1–5 Dec · Annual',66:'1–10 Dec · Usual',44:'25 Dec · Annual'})[id]||short(a)+(a==b?'':' – '+short(b))+' · Seasonal'
return {id,name,city,state,coords,a,b,img,type,what,how,note,tip,date}})
events.push(...fresh())
for(const event of events) scenes[event.id].push(...galleryViews[event.id])
const now=+new Date().toLocaleString('en-US',{timeZone:'Asia/Kolkata',month:'numeric'}),q=$('#q'),state=$('#state'),type=$('#type'),near=$('#near'),statusBox=$('#status')
let month=now,only=false,pos=null,saves=JSON.parse(localStorage.utsav||'[]'),pending=false
for(let s of [state,type]){for(let v of [...new Set(events.map(e=>e[s.id]))].sort())s.add(new Option(v,v));s.onchange=render}
function dist(e){let [a,b]=e.coords.split(',').map(Number),[x,y]=pos,r=Math.PI/180;return Math.round(12742*Math.asin(Math.sqrt(Math.sin((x-a)*r/2)**2+Math.cos(a*r)*Math.cos(x*r)*Math.sin((y-b)*r/2)**2)))}
function reset(saved=false,m=0){only=saved;month=planning?(m||month||now):m;chosen=0;if(m)year=currentYear;pos=null;pending=false;statusBox.textContent=q.value=state.value=type.value='';render()}
function mark(e){return book(saves.includes(e.id))}
function toggle(e){saves=saves.includes(e.id)?saves.filter(i=>i!==e.id):[...saves,e.id];localStorage.utsav=JSON.stringify(saves);render()}
function render(){
let arr=events.filter(e=>(!only||saves.includes(e.id))&&(!month||(planning&&datesFor(e).length?inMonth(e):(e.a<=e.b?month>=e.a&&month<=e.b:month>=e.a||month<=e.b)))&&(!state.value||state.value===e.state)&&(!type.value||type.value===e.type)&&(!pos||dist(e)<=150)&&matchesGuide(e))
if(pos)arr.sort((a,b)=>dist(a)-dist(b))
for(let [k,v] of Object.entries({calendar:planning,saved:only,explore:!only,near:!!pos,tiles:!planning&&!grid.classList.contains('list'),list:!planning&&grid.classList.contains('list')})){$('#'+k).classList.toggle('active',v);$('#'+k).setAttribute('aria-pressed',v)}
$('.months').innerHTML=months.map((m,i)=>'<button aria-pressed="'+(i===month)+'" class="'+(i===month?'active':'')+'">'+(i?short(i):m)+'</button>').join('')
$('.months').firstChild.hidden=planning;let bar=$('.months'),tab=$('.months .active');bar.scrollLeft+=tab.getBoundingClientRect().left-bar.getBoundingClientRect().left-bar.clientWidth/2+tab.clientWidth/2
$('#heading').innerHTML=(only?'Saved festivals':month?months[month]:'All festivals')+' <small>'+arr.length+' event'+(arr.length===1?'':'s')+'</small>'
$('#planner').hidden=!planning
grid.hidden=planning
if(planning){drawCalendar(arr);return}
grid.innerHTML=arr.map(e=>'<article><button><div class=photo><img loading="lazy" decoding="async" src="'+e.img+'" alt=""></div><div class=caption><span class=when>'+e.date+'</span><h3>'+e.name+'</h3><div class=place>'+pin+e.city+', '+e.state+(pos?' · '+dist(e)+' km':'')+'</div></div></button><button class=mark aria-label="Save '+e.name+'" aria-pressed="'+saves.includes(e.id)+'">'+mark(e)+'</button></article>').join('')||'<div class=empty>'+(only&&!saves.length?'Bookmark a festival to save it on this device.':'No listings match these filters.')+'<button>'+(month?'Try all months':'Explore all festivals')+' →</button></div>'
grid.querySelectorAll('article').forEach((el,i)=>{el.firstChild.onclick=()=>openEvent(arr[i]);el.lastChild.onclick=()=>toggle(arr[i])})
if(!arr.length)$('.empty button').onclick=()=>{if(month){month=0;render()}else reset()}
}
function openEvent(e){
const info=detailDates(e); e={...e,date:info.text+" · "+info.kind}
$('#detail').innerHTML=galleryMarkup(e)+'<div class=body><small>'+e.type+' · '+e.city+', '+e.state+'</small><h3 id=eventTitle>'+e.name+'</h3>'+attendanceHTML(e)+'<button>'+mark(e)+(saves.includes(e.id)?'Remove from saved':'Save festival')+'</button></div>'
setupGallery(e)
$('#eventTitle').insertAdjacentHTML('afterend',info.html)
$('#eventDates').insertAdjacentHTML('afterend','<button class="tripStart" id="planTrip">Plan your visit <span>→</span></button>')
$('#planTrip').onclick=()=>startTrip(e)
const save=$('#detail .body button:last-child')
save.onclick=()=>{toggle(e);save.innerHTML=mark(e)+(saves.includes(e.id)?'Remove from saved':'Save festival')}
if(!modal.open){modal.showModal();$('#detail').scrollTop=0}}
$('#close').onclick=()=>modal.close();modal.onclick=e=>{if(e.target===modal)modal.close()}
$('.months').onclick=e=>{if(e.target.tagName==='BUTTON'){chosen=0;month=[...e.currentTarget.children].indexOf(e.target);render()}}
$('#saved').onclick=()=>reset(true);$('#home').onclick=$('#explore').onclick=()=>reset(false,now)
q.oninput=()=>{if(q.value.trim()&&!planning)month=0;render()};$('#calendar').insertAdjacentHTML('afterbegin',cal);$('#calendar').onclick=()=>{if(!planning){planning=true;month=month||now;chosen=0;render()}}
for(let k of ['tiles','list'])$('#'+k).onclick=()=>{planning=false;grid.classList.toggle('list',k==='list');render()}
near.onclick=()=>{if(pos||pending){pending=false;pos=null;statusBox.textContent='';render();return}
pending=true;statusBox.textContent='Finding your location…';let fail=()=>{if(pending)statusBox.textContent='Location unavailable. Search for a city or choose a state.';pending=false}
if(!navigator.geolocation)return fail()
navigator.geolocation.getCurrentPosition(p=>{if(!pending)return;pending=false;pos=[p.coords.latitude,p.coords.longitude];state.value=q.value='';statusBox.textContent='Within 150 km · Straight-line distances to event towns';render()},fail,{timeout:9000})}
render()

const grip=$('#grip')
let drag=null
grip.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 grip.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,y:e.clientY}
 modal.style.transition='none'
}
grip.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 modal.style.transform='translateY('+Math.max(0,e.clientY-drag.y)+'px)'
}
function resetSheet(){
 drag=null
 modal.style.transition=''
 modal.style.transform=''
}
grip.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 if(e.clientY-drag.y>Math.min(90,modal.clientHeight*.18))modal.close()
 resetSheet()
}
grip.onlostpointercapture=grip.onpointercancel=modal.onclose=resetSheet
