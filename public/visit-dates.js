function visitRules(e,today=isoToday){
 const monthsOpen=upcomingMonths(today).map(([m])=>m)
 const lastMonth=monthsOpen.at(-1)
 const windows=[]
 for(let y=+today.slice(0,4);y<=+lastMonth.slice(0,4)+1;y++){
  const [a,b,label]=datesFor(e,y)
  if(a&&fromCode(b)>=today&&!windows.some(w=>w.a===fromCode(a)))windows.push({a:fromCode(a),b:fromCode(b),label})
 }
 const daily=e.id==64
 const seasonal=!daily&&!windows.length
 const inSeason=m=>e.a<=e.b?m>=e.a&&m<=e.b:m>=e.a||m<=e.b
 const onDay=d=>windows.find(w=>w.a<=d&&d<=w.b)
 const valid=(d,n)=>{
  if(d<today||d.slice(0,7)>lastMonth)return false
  if(daily)return true
  if(seasonal)return inSeason(+d.slice(5,7))
  const end=plusDay(d,n-1)
  return windows.some(w=>w.a<=end&&w.b>=d)
 }
 const monthOK=(m,n)=>{
  if(m<today.slice(0,7)||m>lastMonth)return false
  if(daily||seasonal)return daily||inSeason(+m.slice(5))
  const end=plusDay(monthShift(m,1)+'-01',n-2)
  return windows.some(w=>w.a<=end&&w.b>=m+'-01')
 }
 const best=n=>{
  if(seasonal){
   const m=monthsOpen.find(m=>monthOK(m,n))
   return m===today.slice(0,7)?today:m+'-01'
  }
  if(daily)return today
  const w=windows.find(w=>e.calendarYear&&w.a.slice(0,4)==e.calendarYear)||windows[0]
  const desired=e.id==46&&w.b==='2027-01-01'?(n>=4?'2026-12-30':'2026-12-31'):plusDay(w.a,n>=3?-1:0)
  return desired<today?today:desired
 }
 return {windows,valid,monthOK,best,daily,seasonal,onDay,lastMonth}
}
function monthShift(m,n){
 return new Date(Date.UTC(+m.slice(0,4),+m.slice(5)-1+n,1)).toISOString().slice(0,7)
}
function setupVisitPicker(e,plan){
 const rules=visitRules(e),duration=$('#lengthTrip'),panel=$('#visitPicker'),message=$('#dateReason'),hint=$('#monthHint')
 const startField=$('#departure'),monthField=$('#tentative')
 duration.value=plan.days||''
 const count=()=>Number.isInteger(+duration.value)&&+duration.value>0&&+duration.value<=366?+duration.value:1
 let loose=!!plan.monthStart,manual=false
 let chosenDay=plan.start||'',chosenMonth=plan.monthStart||''
 let page=''
 const key=()=>loose?chosenMonth:chosenDay
 const valid=()=>loose?rules.monthOK(chosenMonth,count()):rules.valid(chosenDay,count())
 manual=!!key()&&valid()
 const first=isoToday.slice(0,7)
 const title=m=>new Date(m+'-01T00:00Z').toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'})
 const season=months[e.a]+(e.a===e.b?'':' – '+months[e.b])
 function describe(w){
  return rules.daily?'Daily worship at Parassinikadavu · Confirm the time':rules.seasonal?'Usual season · '+season+'. Exact dates pending.':w.label+' · '+dateRange(w.a,w.b)
 }
 function explain(value){
  if(value<(loose?first:isoToday))return 'That date has passed. Choose today or a later date.'
  if(value.slice(0,7)>rules.lastMonth)return 'Choose a date within the next five years.'
  if(rules.seasonal)return e.name+' usually takes place in '+season+'. Exact dates are pending.'
  const w=rules.windows.find(w=>w.b>=value)||rules.windows.at(-1)
  return 'This '+(loose?'month':'departure')+' would miss '+e.name+'. '+describe(w)+'. Choose a highlighted date or change the trip length.'
 }
 function paint(){
  const n=count(),best=rules.best(n)
  const active=key(),year=page.slice(0,4)
  const step=loose?12:1
  const canMove=dir=>loose?+year+dir>=+first.slice(0,4)&&+year+dir<=+rules.lastMonth.slice(0,4):monthShift(page,dir)>=first&&monthShift(page,dir)<=rules.lastMonth
  const nav=(dir,label)=>'<button type="button" data-move="'+dir*step+'" aria-label="'+label+' '+(loose?'year':'month')+'" '+(canMove(dir)?'':'disabled')+'>'+(dir<0?'‹':'›')+'</button>'
  let html='<div class="visitNav">'+nav(-1,'Previous')+'<b>'+(loose?year:title(page))+'</b>'+nav(1,'Next')+'</div><div class="visitGrid '+(loose?'byMonth':'')+'">'
  if(!loose){
   html+=['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>'<small>'+x+'</small>').join('')
   html+='<span></span>'.repeat((new Date(page+'-01T00:00Z').getUTCDay()+6)%7)
  }
  const total=loose?12:+plusDay(monthShift(page,1)+'-01',-1).slice(-2)
  for(let i=1;i<=total;i++){
   const value=(loose?year:page)+'-'+String(i).padStart(2,'0')
   const ok=loose?rules.monthOK(value,n):rules.valid(value,n)
   const festival=ok&&!loose&&rules.onDay(value)
   html+='<button type="button" data-day="'+value+'" aria-disabled="'+!ok+'" aria-pressed="'+(value===active)+'" aria-label="'+(loose?title(value):nice(value))+(festival?', festival day':'')+'" class="'+(festival?'festivalDay':'')+'">'+(loose?short(i):i)+'</button>'
  }
  panel.innerHTML=html+'</div>'
  startField.value=loose?'':chosenDay
  monthField.value=loose?chosenMonth:''
  const trip=tripDates(e,{start:startField.value,monthStart:monthField.value,days:n})
  const window=trip.hit||rules.windows[0]
  $('#dateSuggestion').textContent=(loose?'Suggested month · '+title(best.slice(0,7)):'Suggested start · '+nice(best))
  $('#dateWindow').textContent=describe(window)
  hint.textContent=(duration.value?'Your trip · '+dateRange(trip.start,trip.end):'Start · '+nice(trip.start))+(trip.target&&!rules.daily?' · Festival visit '+nice(trip.target):'')
  $('#dateKey').textContent=rules.seasonal?'Available dates are provisional.':rules.daily?'Choose any upcoming day.':'Dots mark festival days. Earlier starts are available if your trip includes a festival day.'
 }
 function refresh(){
  message.textContent=''
  if(!manual||!valid()){
   if(manual)message.textContent='Your previous choice no longer overlaps the festival. A new start is suggested.'
   manual=false
   chosenDay=rules.best(count())
   chosenMonth=chosenDay.slice(0,7)
  }
  page=key().slice(0,7)
  paint()
 }
 function change(flag){
  if(flag!==loose){
   if(flag)chosenMonth=chosenDay.slice(0,7)
   else if(chosenDay.slice(0,7)!==chosenMonth)chosenDay=tripDates(e,{monthStart:chosenMonth,days:count()}).start
  }
  loose=flag
  $('#exact').setAttribute('aria-pressed',!flag)
  $('#flex').setAttribute('aria-pressed',flag)
  refresh()
 }
 panel.onclick=ev=>{
  const button=ev.target.closest('button')
  if(!button||button.disabled)return
  if(button.dataset.move){
   page=monthShift(page,+button.dataset.move)
   message.textContent=''
   paint()
   panel.querySelector('[data-move="'+button.dataset.move+'"]').focus({preventScroll:true})
   return
  }
  const value=button.dataset.day
  if(!(loose?rules.monthOK(value,count()):rules.valid(value,count()))){message.textContent=explain(value);return}
  if(loose)chosenMonth=value
  else chosenDay=value
  manual=true
  refresh()
  panel.querySelector('[data-day="'+value+'"]').focus({preventScroll:true})
 }
 $('#dateSuggestion').onclick=()=>{manual=false;refresh()}
 $('#exact').onclick=()=>change(false)
 $('#flex').onclick=()=>change(true)
 duration.oninput=refresh
 change(loose)
 return ()=>{if(!valid()){message.textContent=explain(key());return false}return true}
}
