const visitSpots={
 66:'Kisama Heritage Village',67:'Konark Sun Temple',6:'Surajkund Mela Ground',4:'Spituk Monastery',9:'Kala Ghoda',12:'Lammual Ground',14:'Latasil Playground',15:'Thekkinkadu Maidan',16:'Golden Temple',17:'Gangaur Ghat',20:'Mahabodhi Temple',21:'Government Botanical Garden',22:'Hemis Monastery',23:'Kamakhya Temple',25:'Grand Road',27:'Chaturdasha Temple',28:'Mysore Palace',30:'Punnamada Lake',37:'Dhalpur Ground',41:'Dashashwamedh Ghat',53:'Indira Gandhi Memorial Tulip Garden',54:'Zakir Hussain Rose Garden',60:'Dharmaraya Swamy Temple',62:'Bull Temple Road'
}
const visitBases={65:'Bhuj',66:'Kohima',67:'Puri',4:'Leh',22:'Leh',27:'Agartala',34:'Tura',39:'Ajmer',61:'Hosapete',71:'Tirupati'}
const shrine={place:'Parassinikadavu Sri Muthappan Temple, Kannur, Kerala',source:'https://www.keralatourism.org/temples/kannur/parassinikadavu-muthappan'}
const tripLink=(label,url)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+' ↗</a>'
function routeLink(from,to,mode){
 const params=new URLSearchParams({api:1,destination:to,travelmode:mode})
 if(from)params.set('origin',from)
 return 'https://www.google.com/maps/dir/?'+params
}
function startTrip(e){
 const key='utsav.visit.'+e.id,host=$('#detail'),scroll=host.scrollTop
 const original=document.createDocumentFragment()
 while(host.firstChild)original.append(host.firstChild)
 const arrows=modal.onkeydown
 modal.onkeydown=null

 let saved={}
 try{saved=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
 const plan={origin:'',mode:'',...saved}
 const back=()=>{host.replaceChildren(original);const bookmark=$('#detail .body button:last-child');bookmark.innerHTML=mark(e)+(saves.includes(e.id)?'Remove from saved':'Save festival');modal.onkeydown=arrows;host.scrollTop=scroll;$('#planTrip').focus({preventScroll:true})}
 function ask(){
 host.innerHTML=`<div id="trip"><button id="tripBack">← Festival details</button>
 <h3 id="eventTitle">Plan your visit</h3><small>${e.name} · ${e.city}</small>
 ${e.id==100?attendGuide(e):''}<form id="journey">
 <label>1. Starting city<select id="cityPick" required><option value="">Choose a city</option></select></label>
 <input hidden id="customCity" maxlength="100" aria-label="Other city" placeholder="Enter your city" pattern=".*\\S.*">
 <label>2. Mode of transport<select id="transport" required><option value="">Choose how to travel</option></select></label>
 <label>3. Number of days<input id="lengthTrip" type="number" required min="1" max="366" step="1" inputmode="numeric" placeholder="Including travel days"></label>
 <fieldset><legend>4. When do you want to start?</legend>
 <div class="switch"><button type="button" id="exact">Start date</button><button type="button" id="flex">Tentative month</button></div>
 <input hidden type="hidden" id="departure"><input hidden type="hidden" id="tentative">
 <small id="dateWindow"></small><button type="button" id="dateSuggestion"></button>
 <div id="visitPicker"></div><small id="dateKey"></small>
 <p role="alert" id="dateReason"></p><small id="monthHint" aria-live="polite"></small></fieldset>
 <button class="tripStart" type="submit">Create itinerary <span>→</span></button>
 </form></div>`
 $('#tripBack').onclick=back
 const pick=$('#cityPick'),custom=$('#customCity'),mode=$('#transport'),date=$('#departure'),flex=$('#tentative')
 const cities=[...new Set([...events.map(x=>x.city),...'Agra|Ahmedabad|Ajmer|Amritsar|Aurangabad|Bengaluru|Bhopal|Bhubaneswar|Bhuj|Chennai|Chandigarh|Coimbatore|Dehradun|Delhi|Dharamshala|Gurugram|Guwahati|Hubballi|Hyderabad|Indore|Jaipur|Jammu|Kochi|Kohima|Kolkata|Kozhikode|Leh|Lucknow|Ludhiana|Madurai|Mangaluru|Mumbai|Mysuru|Nagpur|Nashik|Noida|Panaji|Patna|Pune|Raipur|Ranchi|Shimla|Siliguri|Surat|Thiruvananthapuram|Thrissur|Tirupati|Udaipur|Vadodara|Vijayawada|Visakhapatnam'.split('|')])].sort()
 for(const c of cities)pick.add(new Option(c,c))
 pick.add(new Option('Other city','other'))
 pick.value=plan.origin?(cities.includes(plan.origin)?plan.origin:'other'):''
 if(pick.value==='other')custom.value=plan.origin
 pick.onchange=()=>{custom.hidden=custom.disabled=pick.value!=='other';custom.required=!custom.hidden}
 pick.onchange()
 for(const [v,label] of Object.entries(ways))mode.add(new Option(label,v))
 mode.value=ways[plan.mode]?plan.mode:''
 const checkDates=setupVisitPicker(e,plan)
 $('#journey').onsubmit=ev=>{
 ev.preventDefault()
 if(!checkDates())return
 const start=date.value,monthStart=flex.value,days=Number($('#lengthTrip').value)
 const inputs={origin:custom.disabled?pick.value:custom.value.trim(),mode:mode.value,start,monthStart,days}
 if(Object.keys(inputs).some(k=>inputs[k]!==plan[k])){delete plan.confirmed;delete plan.legs}
 Object.assign(plan,inputs)
 build();host.scrollTop=0;$('#editTrip').focus({preventScroll:true})
 }
 host.scrollTop=0;$('#tripBack').focus({preventScroll:true})
 }

 function build(){
  try{localStorage.setItem(key,JSON.stringify(plan))}catch{}
  host.innerHTML=tripHTML(e,plan)
  wireConnections(host,plan,build)
  $('#tripBack').onclick=back
  $('#editTrip').onclick=ask
  if($('#ownDate'))$('#ownDate').onchange=ev=>{if(ev.target.value&&ev.target.validity.valid){plan.confirmed=ev.target.value;build();host.scrollTop=0}}
  if($('#shiftTrip'))$('#shiftTrip').onclick=()=>{
   plan.start=$('#shiftTrip').dataset.start;plan.monthStart='';delete plan.legs;build();host.scrollTop=0;$('#editTrip').focus()
  }
 }
 ask()
}
const ways={driving:'Own vehicle',rail:'Train',road:'Bus',air:'Flight',mix:'Mix · choose each leg'}
const isoToday=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(new Date())
const plusDay=(d,n)=>new Date(Date.parse(d+'T00:00Z')+86400000*n).toISOString().slice(0,10)
const fromCode=v=>String(v).replace(/^(....)(..)(..)$/, '$1-$2-$3')
const nice=(d,weekday=false)=>new Date(d+'T00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',...(weekday?{weekday:'short'}:{year:'numeric'}),timeZone:'UTC'})
const dateRange=(a,b)=>nice(a)+(a===b?'':' – '+nice(b))
const escTrip=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function upcomingMonths(today,saved){
 const start=today.slice(0,7)
 const values=Array.from({length:60},(_,i)=>new Date(Date.UTC(+start.slice(0,4),+start.slice(5)-1+i,1)).toISOString().slice(0,7))
 if(/^\d{4}-(0[1-9]|1[0-2])$/.test(saved)&&saved>values.at(-1))values.push(saved)
 const format=new Intl.DateTimeFormat('en-IN',{month:'long',year:'numeric',timeZone:'UTC'})
 return values.map(key=>[key,format.format(new Date(key+'-01T00:00Z'))])
}
function tripDates(e,p){
 const daily=e.id==64,n=p.days,flex=!!p.monthStart
 const first=flex?[isoToday,p.monthStart+'-01'].sort().pop():p.start
 const last=flex?first.slice(0,7)+'-'+new Date(Date.UTC(+first.slice(0,4),+first.slice(5,7),0)).getUTCDate():first
 const windows=[]
 if(!daily)for(let y=+first.slice(0,4)-1;y<=+last.slice(0,4)+2;y++){
  const [a,b,label,url]=datesFor(e,y)
  if(a&&!windows.some(w=>w.a===fromCode(a)))windows.push({a:fromCode(a),b:fromCode(b),label,url,estimate:/usual|approx/i.test(label)})
 }
 if(!daily&&p.confirmed&&!windows.some(w=>w.b>=first&&w.a<=plusDay(last,n-1)))windows.unshift({a:p.confirmed,b:p.confirmed,label:'Your date'})
 const hit=windows.find(w=>w.a<=last&&w.b>=first)||windows.find(w=>w.a<=plusDay(last,n-1)&&w.b>=first)
 const next=windows.find(w=>w.b>=first)
 const ref=hit||next||windows.find(w=>w.b.slice(0,4)===first.slice(0,4))
 const ideal=w=>[isoToday,plusDay(w.a,n>=3?-1:0)].sort().pop()
 const preferred=e.id==46&&p.monthStart==="2026-12"?"2026-12-"+(n>=4?"30":"31"):hit?ideal(hit):first
 const start=flex&&hit?[first,preferred,last].sort()[1]:first
 const end=plusDay(start,n-1)
 const days=Array.from({length:n},(_,i)=>plusDay(start,i))
 const candidates=days.filter(d=>daily||hit&&d>=hit.a&&d<=hit.b)
 const target=candidates.find(d=>d!==start&&d!==end)||candidates[0]
 const season=days.some(d=>{const m=+d.slice(5,7);return e.a<=e.b?m>=e.a&&m<=e.b:m>=e.a||m<=e.b})
 const shift=ref&&ref.b>=isoToday&&(!hit||n>=3&&(target===start||target===end))&&ideal(ref)!==start?ideal(ref):null
 return {start,end,days,target,hit,ref,shift,daily,season,flex}
}
const nearbyStops={
 Kannur:['St Angelo’s Fort','Payyambalam Beach','Arakkal Museum','Muzhappilangad Beach'],
 Jaipur:['Hawa Mahal','City Palace','Amer Fort','Jal Mahal','Albert Hall Museum'],
 Vrindavan:['Prem Mandir','Keshi Ghat','ISKCON Vrindavan'],
 Mathura:['Vishram Ghat','Government Museum Mathura','Prem Mandir, Vrindavan'],
 Ahmedabad:['Sabarmati Riverfront','Adalaj Stepwell','Sidi Saiyyed Mosque'],
 Bhuj:['Aina Mahal','Prag Mahal','Hamirsar Lake'],
 Kochi:['Fort Kochi Beach','Mattancherry Palace','Jew Town'],
 Mangaluru:['Sultan Battery','Panambur Beach','Kadri Manjunath Temple'],
 Mysuru:['Devaraja Market','St Philomena’s Cathedral','Karanji Lake'],
 Varanasi:['Assi Ghat','Ramnagar Fort','Sarnath'],
 Thrissur:['Swaraj Round','Shakthan Thampuran Palace'],
 Kolkata:['Victoria Memorial','Prinsep Ghat','Kumartuli'],
 Leh:['Leh Main Bazaar','Leh Palace','Shanti Stupa'],
 Udaipur:['Lake Pichola','City Palace','Saheliyon Ki Bari'],
 Puri:['Puri Beach','Raghurajpur craft village'],
 Kohima:['Kohima War Cemetery','Nagaland State Museum'],
 Chennai:['Marina Beach','Kapaleeshwarar Temple','Government Museum Egmore'],
 Mumbai:['Gateway of India','Marine Drive','Colaba Causeway'],
 Bengaluru:['Lalbagh Botanical Garden','Cubbon Park','KR Market'],
 Delhi:['Lodhi Garden','Humayun’s Tomb','India Gate']
}
const stopImages={
 "St Angelo’s Fort, Kannur": 20,
 "Payyambalam Beach, Kannur": 21,
 "Arakkal Museum, Kannur": 22,
 "Muzhappilangad Beach, Kannur": 23,
 "Hawa Mahal, Jaipur": 24,
 "City Palace, Jaipur": 25,
 "Amer Fort, Jaipur": 26,
 "Jal Mahal, Jaipur": 27,
 "Albert Hall Museum, Jaipur": 28,
 "Prem Mandir, Vrindavan": 29,
 "Keshi Ghat, Vrindavan": 30,
 "ISKCON Vrindavan, Vrindavan": 31,
 "Vishram Ghat, Mathura": 32,
 "Government Museum Mathura, Mathura": 33,
 "Prem Mandir, Vrindavan, Mathura": 34,
 "Sabarmati Riverfront, Ahmedabad": 35,
 "Adalaj Stepwell, Ahmedabad": 36,
 "Sidi Saiyyed Mosque, Ahmedabad": 37,
 "Aina Mahal, Bhuj": 38,
 "Prag Mahal, Bhuj": 39,
 "Hamirsar Lake, Bhuj": 40,
 "Fort Kochi Beach, Kochi": 41,
 "Mattancherry Palace, Kochi": 42,
 "Jew Town, Kochi": 43,
 "Sultan Battery, Mangaluru": 44,
 "Panambur Beach, Mangaluru": 45,
 "Kadri Manjunath Temple, Mangaluru": 46,
 "Devaraja Market, Mysuru": 47,
 "St Philomena’s Cathedral, Mysuru": 48,
 "Karanji Lake, Mysuru": 49,
 "Assi Ghat, Varanasi": 50,
 "Ramnagar Fort, Varanasi": 51,
 "Sarnath, Varanasi": 52,
 "Swaraj Round, Thrissur": 53,
 "Shakthan Thampuran Palace, Thrissur": 54,
 "Victoria Memorial, Kolkata": 55,
 "Prinsep Ghat, Kolkata": 56,
 "Kumartuli, Kolkata": 57,
 "Leh Main Bazaar, Leh": 58,
 "Leh Palace, Leh": 59,
 "Shanti Stupa, Leh": 60,
 "Lake Pichola, Udaipur": 61,
 "City Palace, Udaipur": 62,
 "Saheliyon Ki Bari, Udaipur": 63,
 "Puri Beach, Puri": 64,
 "Raghurajpur craft village, Puri": 65,
 "Kohima War Cemetery, Kohima": 66,
 "Nagaland State Museum, Kohima": 67,
 "Marina Beach, Chennai": 68,
 "Kapaleeshwarar Temple, Chennai": 69,
 "Government Museum Egmore, Chennai": 70,
 "Gateway of India, Mumbai": 71,
 "Marine Drive, Mumbai": 72,
 "Colaba Causeway, Mumbai": 73,
 "Lalbagh Botanical Garden, Bengaluru": 74,
 "Cubbon Park, Bengaluru": 75,
 "KR Market, Bengaluru": 76,
 "Lodhi Garden, Delhi": 77,
 "Humayun’s Tomb, Delhi": 78,
 "India Gate, Delhi": 79
}
const highlights={
 '46/2026-12-31':'Join the New Year’s Eve programme in Fort Kochi. Arrange your return before staying for midnight.',
 '46/2027-01-01':'Follow the Cochin Carnival rally. Check the published route before choosing a viewing spot.',
 '180/2027-03-22':'Join street Holi in Vrindavan in the morning. Temple flower celebrations follow a separate calendar.'
}
function tripHTML(e,p){
 let {start,end,days,target,hit,ref,shift,daily,season,flex}=tripDates(e,p)
 const [,where,view]=field[e.id],base=daily?'Kannur':visitBases[e.id]||e.city
 const venue=e.id==100?'Host-confirmed shrine':daily?shrine.place:({1:'Hotel Clarks Amer, Jaipur',65:'Dhordo, Kutch',46:'Fort Kochi',180:'Vrindavan'}[e.id]||[visitSpots[e.id]||where,e.city,e.state].join(', '))
 const home=escTrip(p.origin),local=p.origin.toLowerCase()===base.toLowerCase(),n=days.length
 const scheduled=!local&&p.mode!=='driving'&&e.id!=68&&(e.id!=56||['air','mix'].includes(p.mode))
 const outbound=scheduled&&connection(p,base,'out',start),inbound=scheduled&&connection(p,base,'back',end)
 const arrival=outbound?.arrival||start
 if(base==='Bhuj'&&outbound.mode==='road'&&arrival>start&&target===arrival&&days.includes(plusDay(arrival,1))&&hit&&plusDay(arrival,1)<=hit.b)target=plusDay(arrival,1)
 const missed=target&&arrival>target
 if(missed)target=days.find(d=>d>=arrival&&(daily||hit&&d>=hit.a&&d<=hit.b))
 const clash=arrival>end||arrival===end&&outbound?.selected&&inbound?.selected&&(outbound.selected||outbound.proposed)[2]>=inbound.selected[1]
 const source=daily?shrine.source:ref?.url||links[e.id]
 const map=(label,q)=>tripLink(label,'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q+', India'))
 const stops=[...(nearbyStops[base]||nearbyStops[e.city]||[])]
 const status=daily?'Daily worship · Confirm ritual time':hit?(hit.estimate?'Tentative dates':hit.label)+' · '+dateRange(hit.a,hit.b):ref?'Outside listed dates · '+dateRange(ref.a,ref.b):'Dates pending · '+(season?'Within the usual season':'Outside the usual season')
 const title=daily?'Muthappan Theyyam':e.name
 let html='<div id="trip"><button id="tripBack">← Festival details</button><div class="tripHero"><img alt="" src="gallery/'+e.id+'-0.webp"><div><small>'+n+'D / '+(n-1)+'N · '+ways[p.mode]+'</small><h3 id="eventTitle">'+title+'</h3><div>'+(local?base:home+' → '+base)+'</div></div></div><div class="tripDates"><b>'+(flex?'Suggested · ':'')+dateRange(start,end)+'</b><button id="editTrip">Edit trip</button></div>'
 html+='<div class="match '+(target&&!hit?.estimate?'ok':'')+'"><b>'+status+'</b>'
 if(!target&&!missed)html+='<p>'+(ref?'Your trip misses the listed dates.':'No published date for this trip. Confirm with the organiser before booking.')+' This plan covers local visits only.</p>'
 if(daily)html+='<p>Parassinikadavu · Village festivals have separate dates.</p>'
 if(target&&!local&&(target===start||target===end))html+='<p>'+(n===1?'Allow for both journeys. Consider staying overnight.':target===start?'Arrive before the programme or travel the previous day.':'Choose a departure after the programme.')+'</p>'
 if(!ref&&!daily)html+='<label>Already confirmed with the organiser?<input id="ownDate" type="date" min="'+start+'" max="'+end+'" aria-label="Confirmed festival date"></label>'
 if(shift)html+='<button id="shiftTrip" data-start="'+shift+'">Use '+dateRange(shift,plusDay(shift,n-1))+' →</button>'
 html+='</div>'+attendGuide(e,dateRange(start,end),+start.slice(0,4))+'<h4>What to expect</h4><p>'+e.what+'</p>'
 if(!scheduled&&p.mode!=='driving')html+='<p class="callout">'+(local?'Local visit · No intercity journey needed.':'Island access requires a separate transfer. Check the visitor information below.')+'</p>'
 if(scheduled){
 html+='<h4>Travel options</h4><div class="connections" data-base="'+escTrip(base)+'"><small>IST · Day cards show an option until you choose a service. Confirm the number, date and seats with the operator.</small>'+outbound.html+inbound.html
 if(e.id==65){
 if(outbound.mode==='road'&&p.origin==='Agra')html+='<p>The outbound bus arrives the following evening. Reserve another day for Dhordo. Confirm the operator and times before booking.</p>'
 html+='<p>Bhuj → Dhordo · Arrange an onward pickup and a return transfer to Bhuj.</p>'+tripLink('Bhuj to Dhordo',routeLink('Bhuj, Gujarat','Dhordo, Kutch, Gujarat','driving'))
 if(p.origin==='Agra'&&(outbound.mode==='air'||inbound.mode==='air'))html+='<p>Allow a separate road journey between Agra and Delhi airport. For an evening landing, consider staying in Delhi.</p>'+tripLink('Airport transfer',routeLink('Agra','Indira Gandhi International Airport, Delhi','driving'))
 if(outbound.proposed?.[5]&&days.length<3)html+='<p class="callout">Allow at least three days for travel and a full festival day. The return train reaches Agra the day after leaving Bhuj.</p>'
 }
 if(clash)html+='<p class="callout">Your return starts before you arrive. Change one of the services.</p>'
 if(missed&&!target)html+='<p class="callout">This arrival misses the event. Choose an earlier service or change your dates.</p>'
 if(target===arrival&&outbound.selected)html+='<p class="callout">You arrive at '+(outbound.selected||outbound.proposed)[2]+'. Allow time to reach the venue before the event.</p>'
 if(target===end&&inbound.selected)html+='<p class="callout">Leave time to reach your '+inbound.selected[1]+' departure.</p>'
 if(inbound.arrival>end)html+='<small>Return arrival · '+nice(inbound.arrival)+' at '+(inbound.selected||inbound.proposed)[2]+' IST</small>'
 html+='</div>'
 }
 function leg(out){
  if(scheduled){
   const c=out?outbound:inbound
   return item(out?'Outbound':'Return',escTrip(c.route),(c.selected?(c.reference&&c.selected[3]!=='Your service'?'Recheck timetable · ':'')+c.summary:c.preview)+(c.transfer?'<br>Separate transfer · '+escTrip(c.transfer):''),(c.selected?c.ticket:c.actions)+'<a href="#leg-'+(out?'out':'back')+'">'+(c.selected?'Change':'Choose')+' service</a>')
  }
  const a=out?p.origin:base,b=out?base:p.origin
  let label=({driving:'Drive',rail:'Train',air:'Flight & transfer',mix:'Travel connections',road:'Bus or cab'})[p.mode]
  const island=[56,68].includes(+e.id)
  if(island)label='Island transfer · Check access and connections'
  const url=island?links[e.id]:p.mode==='air'?'https://www.google.com/travel/flights?q='+encodeURIComponent('Flights from '+a+' to '+b+' on '+(out?start:end)):p.mode==='rail'?'https://www.irctc.co.in/nget/train-search':routeLink(a+', India',b+', India',p.mode==='driving'||p.mode==='road'?'driving':'transit')
  return item(out?'Outbound':'Return',escTrip(a)+' → '+escTrip(b),label,tripLink(island?'Visitor info':p.mode==='air'?'Find flights':p.mode==='rail'?'IRCTC':'Route',url))
 }
 function item(label,name,desc,link=''){return '<div class="activity"><small>'+label+'</small><strong>'+name+'</strong>'+(desc?'<p>'+desc+'</p>':'')+link+'</div>'}
 html+='<h4>Day-by-day itinerary</h4>'
 let visits=0,free=0
 for(const [i,d] of days.entries()){
  const first=i===0,last=i===n-1,feature=d>=arrival&&(d===target||highlights[e.id+'/'+d]&&hit&&d>=hit.a&&d<=hit.b)
  const extra=!feature&&hit&&!hit.estimate&&hit.a<=d&&hit.b>=d&&!first&&!last&&visits<3&&d>target
  let content='',heading='',scene=null,alt=''
  if(first&&!local)content+=leg(true)
  if(!first&&d===arrival)content+=item('Arrival',base,(outbound.selected||outbound.proposed)[2]+' IST'+(outbound.selected?'':' · Suggested connection'))
  if(d<arrival){
   heading='Travel to '+base
   if(!first)content+=item('In transit','Arrive '+nice(arrival,true),(outbound.selected||outbound.proposed)[2]+' IST')
  }else if(feature||extra){
   const desc=highlights[e.id+'/'+d]||(daily?'Confirm the ritual time with the shrine. Allow for the 20 km journey from Kannur and arrive before worship begins.':visits===0?(e.id==100?'Meet your host at the agreed time. Keep your return driver available overnight.':visitorAdvice[e.id]):visits===1?view:e.tip)
   heading=extra?'More of '+title:title
   content+=item(daily?'Worship':hit.estimate?'If confirmed':'Festival',daily?'Parassinikadavu Sri Muthappan Temple':venue,desc,e.id==100?'':map('Directions',venue))
   if(e.id!=100&&!extra&&(!first||local)&&(!last||local)&&!daily&&view&&view!==desc&&!(days[i+1]<=hit?.b&&i+1<n-1))content+=item('Photography',where,view)
   visits++
  }else if(!local&&first){
   heading='Arrive in '+base
   if(!last)content+=item('Stay','Check in at '+base,target===days[1]&&e.id==100?'Confirm the pickup point and your late return with the driver.':target===days[1]?'Arrange tomorrow’s transfer to '+venue+'.':'Leave time for your transfer and check-in.',map('Find stays','hotels in '+base))
  }else if(!local&&last)heading='Return to '+home
  else heading='Explore '+base
  if(d>=arrival&&(!feature&&!extra&&(!first||local||n<=2)&&(!last||local||n===1))||daily&&feature&&!last){
   const place=stops.shift()
   const idea=['Local markets','Regional food','Historic landmarks','Arts and crafts','Parks and gardens','Walking tours','Local museums'][free++]
   if(place||idea){
    const spot=place||idea+' in '+base
    if(!feature){
     scene=place?stopImages[place+', '+(nearbyStops[base]?base:e.city)]:9+free
     alt=spot
    }
    content+=item(feature?'After worship':first&&!local?'If time allows':'Sightseeing',spot,'',map(place?'View on map':'Explore nearby',place?place+', '+base:spot))
    if(!feature)heading=spot
   }else{heading='Free day in '+base;content+=item('At leisure','Choose a local outing','',map('Nearby attractions','things to do in '+base))}
  }
  if(first&&!local&&!last&&feature)content+=item('Overnight','Stay in '+base,'',map('Find stays','hotels in '+base))
  if(last&&!local)content+=leg(false)
  let src
  if(feature||extra){
   const index=visits%5
   src='gallery/'+e.id+'-'+index+'.webp'
   alt=scenes[e.id][index+1]||e.name
  }else{
   if(scene==null){
    const returning=last&&!first&&d>=arrival
    const mode=(returning?inbound:outbound)?.mode||p.mode
    const travel=!local&&(first||last||d<arrival)
    scene=travel?([56,68].includes(+e.id)?18:({rail:0,road:2,air:4,driving:6,mix:8})[mode]) + Number(returning&&mode!=="road"):17
    alt=travel?([56,68].includes(+e.id)?'Island transfer':ways[mode]+' journey'):'At leisure'
   }
   src='days/'+scene+'.webp'
  }
  const picture='<figure class="dayPic"><img loading="lazy" decoding="async" src="'+src+'" alt="'+escTrip(alt)+'"><figcaption>AI illustration</figcaption></figure>'
  html+='<details class="tripDay" '+(n<=5||first||feature||last?'open':'')+'><summary><span>Day '+(i+1)+'</span><div><small>'+nice(d,true)+'</small><b>'+heading+'</b></div></summary>'+picture+content+'</details>'
 }
 return html+'</div>'
}
