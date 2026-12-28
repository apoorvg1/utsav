const [currentYear,currentMonth,currentDay]=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(new Date()).split('-').map(Number)
let planning=false,year=currentYear,chosen=0
const annual={44:[1225],67:[1201,1205],24:[624],55:[714]}
const spans=[
[45,20261215,20270101,'https://musicacademymadras.in/','Music Academy concerts · one venue'],
[4,20270105,20270106,"https://reachladakh.com/fairs-and-festivals/festival-dates",null],
[22,20270713,20270714,"https://reachladakh.com/fairs-and-festivals/festival-dates",null],
[8,20270207,20270207,"https://dundulraptenling.org/calendar/losar","Tibetan New Year"],
[15,20270417,20270417,"https://www.keralatourism.org/festivalcalendar/",null],
[17,20270409,20270411,"https://www.tourism.rajasthan.gov.in/content/dam/rajasthan-tourism/english/pdf/FairsandFestivals.pdf#page=1",null],
[31,20270804,20270805,"https://www.tourism.rajasthan.gov.in/content/dam/rajasthan-tourism/english/pdf/FairsandFestivals.pdf#page=1",null],
[39,20271106,20271114,"https://www.tourism.rajasthan.gov.in/content/dam/rajasthan-tourism/english/pdf/FairsandFestivals.pdf#page=1",null],
[41,20271113,20271113,"https://www.drikpanchang.com/diwali/dev-diwali/dev-deepawali-date-time.html?geoname-id=1253405&year=2027","Main observance"],
[14,20270415,20270415,"https://gad.assam.gov.in/sites/default/files/public_utility/Holiday%20List%202027%20Assam.pdf#page=3","Bohag Bihu · New Year’s Day"],
[18,20270401,20270402,"https://tourism.nagaland.gov.in/event-calendar/","Tourism calendar"],
[19,20270502,20270502,"https://tourism.nagaland.gov.in/event-calendar/","Main observance"],
[66,20271201,20271210,"https://www.incredibleindia.gov.in/en/nagaland/dimapur/journey-through-dimapurs-festivities","Annual dates"],
[30,20270814,20270814,"https://www.keralatourism.org/event/nehru-trophy-boat-race/433//","Usual second Saturday · verify"],
[38,20270930,20271008,"https://www.drikpanchang.com/navratri/ashwin-shardiya-navratri-dates.html?geoname-id=1279233&year=2027","Navratri period · check local garba nights"],

[65,20261101,20270307,"https://gujarattourism.com/"],[56,20261227,20261231],[66,20261201,20261210],
[46,20261212,20270101,'https://cochincarnival.org/programs'],
[63,20261214,20261219,'https://www.tansensamaroh.com/'],
[1,20270114,20270118,"https://www.jaipurliteraturefestival.org/"],[2,20270110,20270115,'https://ikf.gujarattourism.com/Venues.aspx'],
[9,20270130,20270207],[6,20270201,20270214,'https://indian.handicrafts.gov.in/en/events/view/Njc3'],
[7,20270220,20270226,'https://www.mptourism.com/khajuraho-dance-festival.htm']]
const observances={0:[114,115],3:[113,114],16:[414,414],20:[501,520],25:[716,705],29:[826,912],32:[914,904],35:[1019,1007],28:[1020,1009],37:[1020,1009],40:[1115,1104],69:[828,817]}
function datesFor(e,tripYear=year){
 const year=tripYear,y=year*10000,id=e.id
 if(annual[id]){const [a,b=a]=annual[id];return [y+a,y+b,'Annual date']}
 const day=observances[id]?.[year-2026]
 if(day)return [y+day,y+day,({35:'Durga Ashtami',28:'Vijayadashami',37:'Opening day',29:'Thiruvonam'})[id]||'Main observance','https://www.drikpanchang.com/calendars/indian/indiancalendar.html?year='+year]
 let r=spans.find(([i,a,b])=>i==id&&a<=y+1231&&b>y)
 return r?[r[1],r[2],r[4]||'Festival dates',r[3]]:[]
}
function inMonth(e){let [a,b]=datesFor(e),base=year*10000+month*100;return a<=base+31&&b>base}
function fmtDay(n){return n%100+' '+short(Math.floor(n/100)%100)+' '+Math.floor(n/10000)}
function calendarEvent(e){
 let [a,b,kind,url]=datesFor(e)
 return {...e,calendarYear:year,date:a?fmtDay(a)+(a===b?'':' – '+fmtDay(b))+' · '+kind+'. Check local timings.':short(e.a)+(e.b===e.a?'':' – '+short(e.b))+' · Seasonal',dateLink:url}
}
function drawCalendar(arr){
 const host=$('#planner'),base=year*10000+month*100,days=new Date(year,month,0).getDate(),offset=(new Date(year,month-1,1).getDay()+6)%7
 const floating=arr.filter(e=>!inMonth(e)),dated=arr.filter(inMonth)
 const byDay=Array.from({length:days+1},(_,d)=>dated.filter(e=>{let [a,b]=datesFor(e);return a<=base+d&&b>=base+d}))
 let today=year===currentYear&&month===currentMonth?currentDay:0
 if(!chosen)chosen=today||byDay.findIndex((a,i)=>i&&a.length)
 if(chosen<1||chosen>days)chosen=1
 $('#heading').textContent=months[month]+' '+year
 const card=e=>'<button class="agendaItem" data-id="'+e.id+'"><img alt="" src="'+e.img+'"><span>'+e.name+'<small>'+e.city+(pos?' · '+dist(e)+' km':'')+'</small><small>'+(datesFor(e)[2]||'Seasonal')+'</small></span>›</button>'
 const cells=byDay.slice(1).map((items,i)=>{
 let d=i+1
 return '<button class="cell '+(d===today?'today':'')+'" aria-pressed="'+(chosen===d)+'" data-day="'+d+'" aria-label="'+fmtDay(base+d)+', '+(items.map(e=>e.name).join(', ')||'No dated events')+'"><b>'+d+'</b>'+items.slice(0,2).map(e=>'<span class="tag c'+(Number(e.id)%5)+'">'+e.name+'</span>').join('')+(items.length>2?'<small>+'+(items.length-2)+' more</small>':'')+(items.length?'<span class="eventCount">'+items.length+'</span>':'')+'</button>'
 }).join('')
 host.innerHTML='<div class="calbar"><button aria-label="Previous month" id="prev">‹</button><button id="today">Today</button><button aria-label="Next month" id="next">›</button><small>'+(only?'Saved · ':'')+dated.length+' dated · '+floating.length+' seasonal</small></div><div class="layout"><section><div class="week">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>'<span>'+x+'</span>').join('')+'</div><div class="days">'+'<div></div>'.repeat(offset)+cells+'<div></div>'.repeat((7-(offset+days)%7)%7)+'</div><p class="hint">Select a day to see its events. Single dates may mark the main observance only.</p></section><aside><h3>'+new Date(year,month-1,chosen).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short'})+'</h3>'+(byDay[chosen].map(card).join('')||'<p class="hint">No dated events for this day'+(arr.length?'':' with these filters')+'.</p>')+(floating.length?'<h4>Dates to be confirmed</h4><p class="hint">Usually held in '+months[month]+'. Check the local programme.</p>'+floating.map(card).join(''):'')+'</aside></div>'
 host.onclick=ev=>{
 const target=ev.target.closest('button');if(!target)return
 const {day,id}=target.dataset
 if(id)return openEvent(calendarEvent(arr.find(e=>e.id===id)))
 if(day)chosen=+day
 else if(target.id==='today'){year=currentYear;month=currentMonth;chosen=currentDay}
 else{const next=new Date(year,month-1+(target.id==='prev'?-1:1),1);year=next.getFullYear();month=next.getMonth()+1;chosen=0}
 render()
 if(day)$('#planner [aria-pressed=true]').focus({preventScroll:true})
 }
}

function detailDates(e){
 const today=currentYear*10000+currentMonth*100+currentDay
 const fixed=e.calendarYear
 let record=datesFor(e,fixed||currentYear)
 if(!fixed&&(!record.length||record[1]<today)){
   const next=datesFor(e,currentYear+1)
   if(next.length)record=next
 }
 const [a,b,label,source]=record
 const day=n=>new Date(Date.UTC(Math.floor(n/10000),Math.floor(n/100)%100-1,n%100)).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
 const text=e.id==125?'Selected new moons only':a?day(a)+(b===a?'':' – '+day(b)):months[e.a]+(e.a===e.b?'':' – '+months[e.b])
 const kind=a?label+(b<today?' · Past edition':a<=today?' · Today falls within these dates':''):'Typical season · Exact dates pending'
 const ref=source||({65:'https://gujarattourism.com/fair-and-festival.html',66:'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2344557',67:'https://odishatourism.gov.in/en/konark-festival'})[e.id]||links[e.id]
 let extra=a&&b<today&&!fixed?'<p>Next edition dates pending.</p>':''
 if(e.id==64){
 extra='<p>Dates vary by shrine. Parassinikadavu holds daily worship. Confirm the ritual time before visiting.</p>'
 if((!fixed||fixed===2026)&&today<=20261227)extra+='<a target="_blank" rel="noopener" href="https://www.keralatourism.org/theyyamcalendar/temple.php?id=38">Aanacheri Kottam · 26–27 Dec 2026 (approx.) ↗</a>'
 }
 const html='<section id="eventDates">'+cal+'<div><strong>'+text+'</strong><small>'+kind+'</small>'+extra+'</div></section>'
 return {text,kind,html}
}

const rajDates='https://www.tourism.rajasthan.gov.in/content/dam/rajasthan-tourism/english/pdf/FairsandFestivals.pdf#page=1'
const klDates='https://www.keralatourism.org/festivalcalendar/'
const ladDates='https://reachladakh.com/fairs-and-festivals/festival-dates'
spans.push([116,20270222,20270222,klDates],[117,20270313,20270313,klDates],[176,20270421,20270421,klDates],
[132,20270218,20270220,rajDates],[133,20270109,20270110,rajDates],[134,20270212,20270215,rajDates],[136,20270216,20270220,rajDates],[138,20271113,20271115,rajDates],
[149,20270112,20270122],[155,20270115,20270306],[162,20270204,20270205,ladDates],[163,20270219,20270220,ladDates],[177,20270701,20270702,ladDates],
[167,20270702,20270705,null,'Usual dates · confirm locally'],[173,20270708,20270708,null,'Annual observance'],[178,20271009,20271009,'https://www.drikpanchang.com/calendars/indian/indiancalendar.html?year=2027','Vijayadashami · verify puja times'])

spans.push([180,20270322,20270322,'https://www.drikpanchang.com/festivals/holi/festivals-holika-dahan-timings.html?geoname-id=1253079&year=2027','Rangwali Holi · street celebration'])

const andalurUrl='https://www.keralatourism.org/ktadmin/img/file_upload/lowres/digital-event-calendar-2026-27-0c8f278c72.pdf#page=89'
spans.push([108,20270123,20270123,'https://www.mangaloretoday.com/main/Kambala-2026-27-season-schedule-announced-Mysuru-to-host-inaugural-event.html','Moodbidri race day'],
[11,20270322,20270326,'https://egazettemanipur.mn.gov.in/OPENFILE1.aspx?ID=243%2FEG%2F2026-27%2F27-10-2026+%28E.G.%29+&etype=SPECIAL#page=2','Usual five days · confirm sports fixtures'])
