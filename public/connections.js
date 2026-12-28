function serviceInfo(mode,s,from,to,date){
 const [name,dep,arr,detail]=s,custom=s.length===5&&detail==='Your service'
 if(s[5]){
  const {first,second,changeDay,transfer}=s[5]
  const nextDate=plusDay(date,changeDay)
  const line=(row,day)=>'<b>'+row[0]+' · '+nice(day,true)+'</b><br>'+row[3]+' · '+row[1]+' → '+row[2]+(row[2]<row[1]?' (+1 day)':'')
  const body=line(first,date)+'<p>'+detail+'<br>'+transfer+'</p>'+line(second,nextDate)
  const number=name.replaceAll('Train ','')
  return {label:name,number,actions:'<div class="railChange">'+body+'<p>Book both trains separately. Allow for delays.</p></div><div class="ticketLinks"><button type="button" data-copy="'+number+'">Copy numbers</button>'+tripLink('Check on IRCTC','https://www.irctc.co.in/nget/train-search')+'</div>'}
 }
 const busCode=!custom&&name==='KSRTC'?({'Bengaluru Kannur 22:00':'2310BNGKNR','Kannur Bengaluru 21:30':'2130KNRBNG'})[from+' '+to+' '+dep]:null
 const air=mode==='air',rail=mode==='rail'
 const number=custom?'':air?name:rail?name.replace('Train ',''):busCode||''
 const airline=name.startsWith('6E ')?'IndiGo':'Air India'
 const label=custom?name:air?airline+' · '+name:busCode?'Kerala KSRTC · '+busCode:name
 const provider=rail?'IRCTC':air&&!custom?airline:air?'Google Flights':busCode?'Kerala KSRTC':'redBus'
 const query=[label,detail,from,'to',to,nice(date),dep].join(' ')
 const search=(air?'https://www.google.com/travel/flights?q=':'https://www.google.com/search?q=')+encodeURIComponent(query)
 const booking=rail?'https://www.irctc.co.in/nget/train-search':air?custom?search:airline==='IndiGo'?'https://www.goindigo.in/':'https://www.airindia.com/':busCode?'https://www.onlineksrtcswift.com/':['Agra Bhuj','Bhuj Agra'].includes(from+' '+to)?'https://www.redbus.in/bus-tickets/'+from.toLowerCase()+'-to-'+to.toLowerCase():'https://www.redbus.in/'
 const copy=number||label+' · '+dep
 const actions='<div class="ticketLinks"><button type="button" data-copy="'+escTrip(copy)+'">Copy '+(number?'number':'service')+'</button>'+tripLink('Check on '+provider,booking)+(search!==booking?tripLink('Search '+nice(date),search):'')+'</div>'
 return {label:escTrip(label),actions,number}
}
const transportNames={rail:'Train',road:'Bus',air:'Flight'}
const gateways={
 air:{Vrindavan:'Delhi',Mathura:'Delhi',Barsana:'Delhi',Agra:'Delhi',Faridabad:'Delhi',Udupi:'Mangaluru',Puri:'Bhubaneswar',Kohima:'Guwahati',Shillong:'Guwahati',Gangtok:'Bagdogra',Ooty:'Coimbatore',Thrissur:'Kochi',Alappuzha:'Kochi',Chengannur:'Kochi',Mavelikara:'Kochi',Puducherry:'Chennai',Tiruvannamalai:'Chennai',Ajmer:'Jaipur',BodhGaya:'Patna','Bodh Gaya':'Patna',Sonepur:'Patna',Rajgir:'Patna',Chandannagar:'Kolkata',Bolpur:'Kolkata',Santiniketan:'Kolkata',Prayagraj:'Varanasi','Sri Vijaya Puram':'Port Blair',Kolhapur:'Pune',Mehsana:'Ahmedabad',Jagiroad:'Guwahati',Pathanamthitta:'Kochi',Villupuram:'Chennai'},
 rail:{Vrindavan:'Mathura',Barsana:'Mathura',Ooty:'Coimbatore',Madikeri:'Mysuru',Siolim:'Goa','Divar Island':'Goa',Villupuram:'Chennai'},
 road:{Vrindavan:'Mathura',Barsana:'Mathura',Siolim:'Goa','Divar Island':'Goa'}
}
const canonical=x=>({'Fort Kochi':'Kochi','Old Delhi':'Delhi','New Delhi':'Delhi','Port Blair':'Port Blair',Hubballi:'Hubli',Siolim:'Goa','Divar Island':'Goa',Bangalore:'Bengaluru',Mangalore:'Mangaluru',Mysore:'Mysuru',Hosapete:'Hospet',Panaji:'Goa',Margao:'Goa',Madgaon:'Goa',Cochin:'Kochi'}[x]||x)
function routeFor(origin,base,mode,id){
 const hub=x=>gateways[mode]?.[canonical(x)]||canonical(x)
 const a=id==='out'?origin:base,b=id==='out'?base:origin
 let from=hub(a),to=hub(b)
 if(mode==='air'&&serviceTable.air[canonical(a)+' '+canonical(b)]){from=canonical(a);to=canonical(b)}
 if(from===to){from=a;to=b}
 const route=from+' → '+to
 const list=(serviceTable[mode][from+' '+to]||[]).filter(s=>mode!=='air'||/^(6E|AI) /.test(s[0])).sort((a,b)=>a[1].localeCompare(b[1]))
 if(!list.length&&mode==='rail')list.push(...throughAhmedabad(from,to))
 const transfer=[from!==a&&a+' → '+from,to!==b&&to+' → '+b].filter(Boolean).join(' · ')
 return {from,to,route,list,transfer}
}
function connection(p,base,id,date){
 const saved=p.legs?.[id]||{}
 const candidates=Object.keys(transportNames).filter(m=>routeFor(p.origin,base,m,id).list.length)
 const mode=(Object.hasOwn(transportNames,saved.mode)&&saved.mode)|| (p.mode==='mix'?candidates[0]||'rail':p.mode)
 const {from,to,route,list,transfer}=routeFor(p.origin,base,mode,id)
 const key=JSON.stringify([from,to,date,mode])
 const reference=date>'2027-03-27'
 const selected=key===saved.key&&(saved.service?.[3]==='Your service'||list.some(s=>JSON.stringify(s)===JSON.stringify(saved.service)))?saved.service:null
 const arrive=s=>plusDay(date,s[4]??Number(s[2]<s[1]))
 const info=s=>serviceInfo(mode,s,from,to,date)
 const summary=s=>info(s).label+' · '+s[1]+' → '+s[2]+' · '+nice(arrive(s),true)
 const query=transportNames[mode]+' from '+from+' to '+to+' India on '+nice(date)
 const url=(mode==='air'?'https://www.google.com/travel/flights?q=':'https://www.google.com/search?q=')+encodeURIComponent(query+(mode==='rail'?' train timings ixigo':mode==='road'?' bus timings redBus':''))
 const label=id==='out'?'Outbound':'Return'
 let html='<details class="connection" id="leg-'+id+'" data-date="'+date+'" '+(selected?'':'open')+'><summary><small>'+label+' · '+nice(date,true)+'</small><b>'+escTrip(route)+'</b><span>'+(selected?summary(selected):'Choose '+(p.mode==='mix'?'transport':transportNames[mode].toLowerCase()))+'</span></summary>'
 if(transfer)html+='<small>Separate transfer · '+escTrip(transfer)+'</small>'
 if(base==='Bhuj'||p.mode==='mix'||!list.length||p.mode!==mode||mode==='road')html+='<div class="switch">'+Object.entries(transportNames).map(([m,t])=>'<button data-mode="'+m+'" aria-pressed="'+(mode===m)+'">'+t+'</button>').join('')+'</div>'
 if(selected)html+=info(selected).actions
 if(list.length){
 html+=(reference?'<p class="callout">Earlier timetable only. Check this date before using a number.</p>':'')+'<small>'+(mode==='rail'?'ixigo · Daily timetable':mode==='road'?(base==='Bhuj'?'redBus · Estimated arrival':'12Go / Kbuses · Sample services'):'FlightMapper · Daily timetable')+' · Verify for '+nice(date)+'</small>'
 for(const [i,s] of list.entries()){
 const active=JSON.stringify(s)===JSON.stringify(selected)
 html+='<button data-choice="'+i+'" aria-pressed="'+active+'" class="service"><span><b>'+info(s).label+'</b><small>'+escTrip(s[3])+(mode==='road'&&!info(s).number?' · No service ID listed':'')+'</small></span><span><b>'+s[1]+' → '+s[2]+'</b><small>'+nice(date,true)+' → '+nice(arrive(s),true)+'</small></span></button>'
 }
 }else html+='<small>No verified '+transportNames[mode].toLowerCase()+' number for this route. '+(candidates.length?'Try '+candidates.map(m=>transportNames[m]).join(' or ')+'.':'Check the dated search below.')+'</small>'
 html+=tripLink('Search '+(mode==='road'?'buses':transportNames[mode].toLowerCase()+'s')+' · '+nice(date),url)
 html+='<details class="customService"><summary>Add your own service</summary><form><input aria-label="Service name" placeholder="Operator or service number" maxlength="55" name="operator" required><div class="pair"><label>Depart · '+nice(date,true)+'<input type="time" name="dep" required></label><label>Arrive<input type="time" name="arr" required></label></div><label>Arrival date<input name="day" type="date" min="'+date+'" max="'+plusDay(date,7)+'" value="'+date+'" required></label><button class="tripStart">Use these times</button></form></details>'
 if(selected)html+='<button data-clear>Clear selection</button>'
 const example=list.find(s=>info(s).number)||list[0]
 const alt=candidates.filter(m=>m!==mode).map(m=>{const r=routeFor(p.origin,base,m,id);const service=r.list.find(x=>serviceInfo(m,x,r.from,r.to,date).number);return service?'<br>Alternative · '+transportNames[m]+' · '+serviceInfo(m,service,r.from,r.to,date).label+' · '+escTrip(r.route)+(reference?' (earlier timetable)':''):''}).filter(Boolean)[0]||''
 const preview=example?(reference?'Earlier timetable · ':info(example).number?'Option · ':'Operator · ')+summary(example)+'<br>'+escTrip(example[3])+(mode==='road'&&!info(example).number?' · Service ID unavailable'+alt:''):'No verified '+transportNames[mode].toLowerCase()+' number for this route.'+alt
 const actions=example?info(example).actions:tripLink('Search '+nice(date),url)
 return {preview,actions,transfer,reference,html:html+'</details>',mode,key,list,selected,arrival:selected?arrive(selected):example?.[4]!=null?arrive(example):date,proposed:example,ticket:selected?info(selected).actions:'',summary:selected?summary(selected)+'<br>'+escTrip(selected[3]):'',date,route}
}
function wireConnections(host,p,build){
 for(const button of host.querySelectorAll('[data-copy]'))button.onclick=async()=>{
  const old=button.textContent
  try{await navigator.clipboard.writeText(button.dataset.copy);button.textContent='Copied';setTimeout(()=>button.textContent=old,1800)}
  catch{const input=document.createElement('input');input.readOnly=true;input.value=button.dataset.copy;button.replaceWith(input);input.select()}
 }
 for(const id of ['out','back']){
 const node=host.querySelector('#leg-'+id)
 if(!node)continue
 const c=connection(p,node.closest('.connections').dataset.base,id,node.dataset.date)
 host.querySelectorAll('a[href="#leg-'+id+'"]').forEach(a=>a.onclick=ev=>{ev.preventDefault();node.open=true;node.scrollIntoView({block:'start'})})
 function choose(service,mode=c.mode){
  p.legs??={}
  p.legs[id]={key:c.key,mode,service}
  const top=host.scrollTop
  build()
  host.scrollTop=top
  host.querySelector('#leg-'+id+' summary').focus({preventScroll:true});host.querySelector('#leg-'+id).scrollIntoView({block:'nearest'})
 }
 node.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>choose(null,b.dataset.mode))
 node.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>choose(c.list[b.dataset.choice]))
 if(node.querySelector('[data-clear]'))node.querySelector('[data-clear]').onclick=()=>choose(null)
 const form=node.querySelector('form')
 form.oninput=()=>form.elements.arr.setCustomValidity('')
 form.onsubmit=ev=>{
  ev.preventDefault()
  const {dep,arr,day,operator}=form.elements
  if(day.value===c.date&&arr.value<=dep.value){
   arr.setCustomValidity('Choose a later arrival time or the following date.');arr.reportValidity();return
  }
  choose([operator.value,dep.value,arr.value,'Your service',(Date.parse(day.value)-Date.parse(c.date))/86400000])
 }
 }
}
