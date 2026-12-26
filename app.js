'use strict';
const $=s=>document.querySelector(s), main=$('main'), dialog=$('dialog');
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('pp:'+k))??d}catch{return d}};
function save(k,v){try{localStorage.setItem('pp:'+k,JSON.stringify(v))}catch{}}
const initial={id:'pl-Polish-Trains_33605',name:'Warszawa Centralna',lat:52.22884,lon:21.003275};
let station=read('station',initial),stars=read('stars',[]),pairs=read('pairs',[]),from=station,to={id:'pl-Polish-Trains_80416',name:'Kraków Główny',lat:50.06842,lon:19.947678};
let lang=read('lang','en'),tab=0,revision=0,board=[],operator='',actual=true,delayedOnly=read('delayedOnly',false),map,refresh,details=0,viaTime='';
const words=[
'Табло|Tablica|Board','Карта|Mapa|Map','Планер|Planer|Planner','Сохранено|Zapisane|Saved','Настройки|Ustawienia|Settings',
'Отправления|Odjazdy|Departures','Станция или город|Stacja lub miasto|Station or city','Все|Wszystkie|All','По факту|Faktyczny|Actual','По расписанию|Rozkład|Scheduled','Платф.|Peron|Platform','Вовремя|Punktualnie|On time','Отменён|Odwołany|Cancelled','Нет данных|Brak danych|No data','Неизвестно|Nieznana przyczyna opóźnienia|Unknown','мин|min|min','Обновить|Odśwież|Refresh','Избранное|Ulubione|Favourite','Поиск…|Szukam…|Searching…','Откуда|Skąd|From','Куда|Dokąd|To','Найти маршрут|Szukaj połączeń|Find trips','Пересадки|Przesiadki|Transfers','Сохранить маршрут|Zapisz trasę|Save route','Станции|Stacje|Stations','Маршруты|Trasy|Routes','Язык|Język|Language','Цвет акцента|Kolor akcentu|Accent colour','Закрыть|Zamknij|Close','Поделиться|Udostępnij|Share','Короткая пересадка|Krótka przesiadka|Short transfer','Пешком|Pieszo|Walk','Удалить|Usuń|Remove','Нет связи. Повторите позже.|Brak połączenia. Spróbuj później.|Offline. Try later.','Время на этом устройстве|Czas urządzenia|Device time','По расписанию · средняя скорость участка|Według rozkładu · średnia na odcinku|Timetable · section average','км/ч|km/h|km/h','Позиции по расписанию|Pozycje wg rozkładu|Timetable positions','Нет доступа к геопозиции|Brak lokalizacji|Location unavailable','Моя позиция|Moja pozycja|My location','Выберите станцию из списка|Wybierz stację z listy|Select a station from the list','Нет отправлений|Brak odjazdów|No departures','Активные рейсы|Aktywne kursy|Active trips','Остановки|Przystanki|Stops','Время Варшавы|Czas warszawski|Warsaw time','Добавлено|Zapisano|Saved','Нет рейсов в этой области|Brak kursów w tym obszarze|No trips in this area','Показать на карте|Pokaż na mapie|Show on map','Расписание|Rozkład|Scheduled','Сеть недоступна, показан кэш|Brak sieci, dane z pamięci|Offline, showing cached data','Дата и время|Data i godzina|Date and time','Ближайшая станция не выбрана|Nie wybrano stacji|No station selected'];
const t=i=>words[i].split('|')[['ru','pl','en'].indexOf(lang)];
const esc=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const paths=['M5 15V6Q5 3 12 3T19 6V15Q19 18 12 18T5 15ZM5 11H19M8 18L5 21M16 18L19 21M9 14H9.2M15 14H15.2','M3 5L9 3L15 6L21 3V19L15 21L9 18L3 21ZM9 3V18M15 6V21','M6 8V17Q6 21 9 21T12 17V7Q12 3 15 3T18 7V16M6 8A2 2 0 1 1 6 4A2 2 0 1 1 6 8M18 20A2 2 0 1 1 18 16A2 2 0 1 1 18 20','M6 21V5Q6 3 8 3H16Q18 3 18 5V21L12 17Z','M3 6H8M12 6H21M3 18H13M17 18H21M12 6A2 2 0 1 1 8 6A2 2 0 1 1 12 6M17 18A2 2 0 1 1 13 18A2 2 0 1 1 17 18','M20 5V11H14M20 11A8 8 0 1 0 19 16','M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21','M6 6L18 18M6 18L18 6','M3 11L21 3L13 21L10 14Z'];
const icon=i=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>';
const btn=(i,n,id,on=false)=>'<button aria-label="'+t(n)+'" class="glass round '+(on?'active':'')+'" id="'+id+'">'+icon(i)+'</button>';
const time=x=>x?new Date(x).toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Warsaw'}):'—';
const iso=d=>new Date(d).toISOString().slice(0,19)+'Z';
const rail=/^(RAIL|REGIONAL_RAIL|REGIONAL_FAST_RAIL|HIGHSPEED_RAIL|LONG_DISTANCE|SUBURBAN|NIGHT_RAIL)$/;
async function api(endpoint,params){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),16000);
 try{const r=await fetch('https://api.transitous.org/api/'+endpoint+'?'+new URLSearchParams(params),{signal:ctrl.signal,cache:'no-store',credentials:'omit'});
 if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(timer)}
}
function search(id,value,n,select){
 const field=$('#'+id),out=field.nextElementSibling;field.value=value?.name||'';let seq=0,tid;
 field.onfocus=()=>field.select();
 field.oninput=()=>{clearTimeout(tid);const q=field.value.trim(),s=++seq;out.innerHTML='';if(n!==6)select(null);if(q.length<2)return;
 tid=setTimeout(async()=>{out.textContent=t(18);try{
 const data=await api('v1/geocode',{text:q,type:'STOP'});if(s!==seq)return;
 const list=data.filter((x,i,a)=>x.id&&x.type==='STOP'&&a.findIndex(y=>y.id===x.id)===i).slice(0,7);
 out.innerHTML=list.map(x=>'<button type="button" class="wide">'+esc(x.name)+'</button>').join('')||t(13);
 Array.from(out.children).forEach((el,i)=>el.onclick=()=>{seq++;out.innerHTML='';const {name,id,lat,lon}=list[i];field.value=name;select({name,id,lat,lon})})
 }catch{if(s===seq)out.textContent=t(33)}},300)};
 field.onkeydown=e=>{if(e.key==='Escape'){seq++;out.innerHTML='';field.blur()}};
}
const field=(id,n)=>'<div class="search">'+icon(6)+'<input autocomplete="off" type="search" aria-label="'+t(n)+'" placeholder="'+t(n)+'" class="glass" id="'+id+'"><div class="results"></div></div>';
const carrier=x=>/PKP Intercity/i.test(x.agencyName)?'PKP Intercity':x.agencyName||x.agencyId||'—';
const number=x=>x.displayName||x.routeShortName||x.tripShortName||'—';
const platform=p=>p?.track?.split(' t.')[0]||p?.scheduledTrack?.split(' t.')[0]||'—';
function trainCard(x,i){
 const p=x.place,d=Math.round((Date.parse(p.departure)-Date.parse(p.scheduledDeparture))/60000),cancel=x.cancelled||x.tripCancelled||p.cancelled;
 const status=cancel?t(12):d>0?'+'+d+' '+t(15):d<0?d+' '+t(15):x.realTime?t(11):t(48);
 const tone=cancel?'bad':d>0?'late':'';
 return '<button class="card train" data-index="'+i+'"><div><div class="time '+tone+'">'+time(p.departure)+'</div>'+(d?'<del>'+time(p.scheduledDeparture)+'</del>':'')+'</div><div><h2>'+esc(x.headsign||x.tripTo?.name)+'</h2><small>'+esc(number(x))+' · '+esc(carrier(x))+'</small><span class="badge '+tone+'">'+status+'</span>'+(d>0&&!cancel?'<small>'+esc(x.delayReason||t(14))+'</small>':'')+'</div><div class="platform">'+t(10)+'<b>'+esc(platform(p))+'</b></div></button>'
}
function showBoard(){
 const ops=[...new Set(board.map(carrier))];if(!ops.includes(operator))operator='';
 $('#filters').innerHTML='<div class="strip">'+[8,9].map(n=>'<button class="'+(actual===(n===8)?'active':'')+'" data-sort="'+n+'">'+t(n)+'</button>').join('')+'</div>'+(ops.length>1?'<div class="strip">'+['',...ops].map(o=>'<button class="'+(operator===o?'active':'')+'" data-op="'+esc(o)+'">'+esc(o||t(7))+'</button>').join('')+'</div>':'');
 $('#filters').insertAdjacentHTML('beforeend','<div class="strip"><button aria-pressed="'+delayedOnly+'" data-delayed="1" class="'+(delayedOnly?'active':'')+'">'+label('delayed')+'</button></div>');
 $('#filters').onclick=e=>{const d=e.target.dataset;if(d.sort)actual=d.sort==='8';else if('op'in d)operator=d.op;else if(d.delayed){delayedOnly=!delayedOnly;save('delayedOnly',delayedOnly)}else return;showBoard()};
 const order=x=>Date.parse(actual?x.place.departure:x.place.scheduledDeparture||x.place.departure);
 const rows=board.filter(x=>(!operator||carrier(x)===operator)&&(!delayedOnly||Date.parse(x.place.departure)>Date.parse(x.place.scheduledDeparture))).sort((a,b)=>order(a)-order(b));
 $('#list').innerHTML='<div class="stats"><h2>'+t(5)+' · '+rows.length+'</h2><small>'+t(44)+'</small></div>'+(rows.map(trainCard).join('')||'<p class="note">'+t(41)+'</p>');
 if(rows.length){
 const summary=document.createElement('details');summary.className='card pulse';
 const counts=new Map();
 for(const x of rows)counts.set(carrier(x),(counts.get(carrier(x))||0)+1);
 summary.innerHTML='<summary>'+label('radar')+' · '+counts.size+'</summary>'+[...counts].sort((a,b)=>b[1]-a[1]).map(([op,n])=>'<button data-carrier="'+esc(op)+'">'+esc(op)+' <b>'+n+'</b><progress value="'+n+'" max="'+rows.length+'"></progress></button>').join('');
 summary.onclick=e=>{const b=e.target.closest('button');if(b){operator=b.dataset.carrier;showBoard()}};
 $('#list').querySelector('.stats').after(summary)
 }
 $('#list').onclick=e=>{const b=e.target.closest('[data-index]');if(b)trip(rows[b.dataset.index])}
}
function selectStation(x){station=x;operator='';save('station',x);go(0)}
function home(){
 const fav=stars.some(s=>s.id===station.id);
 main.innerHTML='<header><div class="grow"><div class="kicker">Portal 4u</div><h1>'+esc(station.name)+'</h1></div>'+btn(5,16,'refresh')+btn(3,17,'star',fav)+'</header><small id="source" role="status">'+t(18)+'</small>'+field('station',6)+'<div id="filters"></div><div id="list"></div>';
 search('station',null,6,selectStation);
 $('#star').onclick=()=>{stars=fav?stars.filter(x=>x.id!==station.id):[station,...stars];save('stars',stars);go(0)};
 let seq=0;const rev=revision;
 async function update(){
 const s=++seq,key='board:'+station.id,old=read(key,null);let data,live=true;
 $('#refresh').disabled=true;
 try{const r=await api('v1/stoptimes',{stopId:station.id,n:80,time:iso(Date.now()),arriveBy:false});
 data={date:Date.now(),rows:r.stopTimes.filter(x=>rail.test(x.mode)&&x.place?.departure&&x.place.pickupType!=='NOT_ALLOWED')};
 if(data.rows.length)save(key,data)
 }catch{data=old;live=false}
 if(rev!==revision||s!==seq)return;
 $('#refresh').disabled=false;
 $('#source').innerHTML=data?'<span class="badge '+(live?'':'late')+'">● '+(live?'LIVE':'CACHE')+'</span> &nbsp;'+(live?'':t(49)+' · '+new Date(data.date).toLocaleDateString()+' ')+time(data.date):'OFFLINE · '+t(33);
 board=data?.rows||[];showBoard()
 }
 $('#refresh').onclick=update;update();refresh=setInterval(()=>{if(!document.hidden)update()},60000)
}
async function trip(x,speed=null){
 const id=++details,title=number(x);
 dialog.innerHTML='<div class="row"><h2 class="grow">'+esc(title)+'</h2>'+btn(7,28,'close')+'</div><div id="body">'+t(18)+'</div>';dialog.showModal();dialog.scrollTop=0;$('#close').onclick=()=>dialog.close();
 try{
 const r=await api('v6/trip',{tripId:x.tripId}),leg=r.legs.find(z=>z.tripId===x.tripId)||r.legs[0];
 if(id!==details)return;
 const stops=[leg.from,...(leg.intermediateStops||[]),leg.to],route=leg.from.name+' → '+leg.to.name;
 $('#body').innerHTML='<small>'+esc(leg.agencyName)+'</small><p>'+esc(route)+'</p>'+(speed?'<div class="card"><h2 style="color:var(--a)">≈ '+speed+' '+t(36)+'</h2><small>'+t(35)+'</small></div>':'')+'<button class="cta" id="share">'+t(29)+'</button><h2>'+t(43)+'</h2>'+stops.map(p=>{const d=p.departure||p.arrival;return '<div class="stop '+(Date.parse(d)<Date.now()?'past':'')+'"><time>'+time(d)+'</time>'+esc(p.name)+' <small>'+esc(platform(p))+'</small></div>'}).join('');
 $('#share').onclick=async()=>{const text=title+' · '+route+' · '+time(leg.from.departure)+'–'+time(leg.to.arrival);try{if(navigator.share)await navigator.share({text});else prompt(t(29),text)}catch{}}
 }catch{if(id===details)$('#body').textContent=t(33)}
}
const localNow=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16);
function planner(run=false){
 main.innerHTML='<h1>'+t(2)+'</h1><p class="note">'+t(19)+'</p>'+field('from',19)+'<p class="note">'+t(20)+'</p>'+field('to',20)+'<p class="note">'+t(50)+' · '+t(34)+'</p><input type="datetime-local" id="when"><button class="cta" id="plan">'+t(21)+'</button><button class="wide" id="savepair">'+t(23)+'</button><div id="routes"></div>';
 const out=$('#routes'),rev=revision;let seq=0;
 const changed=()=>{seq++;out.innerHTML='';$('#savepair').textContent=t(23)};
 search('from',from,19,x=>{from=x;changed()});search('to',to,20,x=>{to=x;changed()});
 $('#when').value=viaTime||localNow();$('#when').onchange=e=>{viaTime=e.target.value;changed()};
 $('#savepair').onclick=()=>{if(!from||!to){out.textContent=t(40);return}
 pairs=[[from,to],...pairs.filter(([a,b])=>a.id!==from.id||b.id!==to.id)];save('pairs',pairs);$('#savepair').textContent='✓ '+t(45)};
 async function find(){
 if(!from||!to){out.textContent=t(40);return}
 const request=++seq;out.textContent=t(18);
 try{const data=await api('v6/plan',{fromPlace:from.id,toPlace:to.id,time:iso($('#when').value||Date.now()),transitModes:'RAIL'});
 if(rev!==revision||request!==seq)return;
 out.innerHTML=data.itineraries.map(i=>{
 let prev=null;
 return '<section class="card"><h2>'+time(i.startTime)+' → '+time(i.endTime)+'</h2><small>'+Math.round(i.duration/60)+' '+t(15)+' · '+t(22)+': '+i.transfers+'</small>'+i.legs.map(l=>{
 const gap=prev?(Date.parse(l.startTime)-Date.parse(prev))/60000:null;
 const train=rail.test(l.mode);if(train)prev=l.endTime;
 return (train&&gap!==null&&gap<5?'<b class="late">'+t(30)+' · '+gap+' '+t(15)+'</b>':'')+'<div class="stop">'+esc(train?number(l):t(31))+' · '+time(l.startTime)+'–'+time(l.endTime)+'<small>'+esc(l.from.name)+' → '+esc(l.to.name)+'</small>'+(train?'<small>'+esc(carrier(l))+' · '+t(10)+' '+esc(platform(l.from))+'</small>':'')+'</div>'
 }).join('')+'</section>'}).join('')||t(13)
 }catch{if(request===seq)out.textContent=t(33)}
 }
 $('#plan').onclick=find;if(run)find()
}
function saved(){
 main.innerHTML='<h1>'+t(3)+'</h1>'+[stars,pairs].map((a,j)=>'<div class="stats"><h2>'+t(24+j)+'</h2></div>'+(a.map((x,i)=>'<div class="row card" style="display:flex"><button class="grow wide" data-open="'+j+':'+i+'">'+esc(j?x[0].name+' → '+x[1].name:x.name)+'</button><button aria-label="'+t(32)+'" data-remove="'+j+':'+i+'">'+icon(7)+'</button></div>').join('')||'<small>'+t(13)+'</small>')).join('');
 main.onclick=e=>{const d=e.target.closest('button')?.dataset;if(!d)return;const [j,i]=(d.open||d.remove).split(':').map(Number);
 if(d.remove){(j?pairs:stars).splice(i,1);save(j?'pairs':'stars',j?pairs:stars);saved()}
 else if(j){[from,to]=pairs[i];viaTime='';go(2,true)}else selectStation(stars[i])}
}
const accents=['#63deff','#65edc5','#c6a9ff','#88afff','#ffca68','#ff9ec5'];
const palettes={Crystal:['#0b1017','#4788dc'],Obsidian:['#030507','#37414c'],Opal:['#161423','#cf79b8'],Glacier:['#081526','#398bd9'],Emerald:['#051816','#16bb86'],Cherry:['#190a14','#d52c52'],Nebula:['#100a22','#7750f3'],Sunset:['#1b1018','#ff852f']};
const appearanceWords={
 export:{en:'Export settings',pl:'Eksportuj ustawienia',ru:'Экспорт настроек'},
 import:{en:'Import settings',pl:'Importuj ustawienia',ru:'Импорт настроек'},
 invalid:{en:'Invalid settings file',pl:'Nieprawidłowy plik ustawień',ru:'Неверный файл настроек'},
 theme:{ru:'Тема',pl:'Motyw',en:'Theme'},
 radar:{ru:'Радар отправлений',pl:'Radar odjazdów',en:'Departure radar'},
 other:{ru:'Другие',pl:'Pozostałe',en:'Other'},
 motion:{ru:'Анимации интерфейса',pl:'Animacje interfejsu',en:'Interface animations'},
 glass:{ru:'Стеклянные блики',pl:'Refleksy szkła',en:'Glass highlights'},
 delayed:{ru:'Только с опозданием',pl:'Tylko opóźnione',en:'Delayed only'}
};
const label=k=>appearanceWords[k][lang];
function applyAppearance(){
 const [base,glow]=palettes[read('theme','Crystal')]||palettes.Crystal;
 document.documentElement.style.setProperty('--base',base);
 document.documentElement.style.setProperty('--glow',glow);
 document.querySelector('meta[name=theme-color]').content=base;
 document.documentElement.classList.toggle('quiet-motion',!read('motion',true));
 document.documentElement.classList.toggle('quiet-glass',!read('glass',true));
}
applyAppearance();
function settings(){
 main.innerHTML='<h1>'+t(4)+'</h1><div class="card"><label>'+t(26)+'<select id="lang"><option value="ru">Русский</option><option value="pl">Polski</option><option value="en">English</option></select></label></div><div class="card">'+t(27)+'<div class="colors">'+accents.map((a,i)=>'<button aria-label="'+t(27)+' '+(i+1)+'" class="dot '+(a===read('accent',accents[1])?'chosen':'')+'" style="background:'+a+'"></button>').join('')+'</div></div><p class="note">Portal 4u · Web 3.0<br><a href="https://transitous.org/sources/">Transitous / MOTIS</a> · <a href="https://openfreemap.org/">OpenFreeMap</a></p>';
 const controls=document.createElement('section');controls.className='card preferences';
 controls.innerHTML=['motion','glass'].map(k=>'<label>'+label(k)+'<input type="checkbox" data-pref="'+k+'" '+(read(k,true)?'checked':'')+'></label>').join('');

 main.querySelector('.note').before(controls);
 const menu=document.createElement('section');menu.className='card';
 menu.innerHTML='<h2>'+label('theme')+'</h2><div class="themes">'+Object.entries(palettes).map(([name,[base,glow]])=>'<button data-palette="'+name+'" style="--swatch:'+glow+'" aria-pressed="'+(read('theme','Crystal')===name)+'">'+name+'</button>').join('')+'</div>';
 controls.before(menu);
 const backup=document.createElement('section');backup.className='card';
 backup.innerHTML='<button id="backup">'+label('export')+'</button> <button id="restore">'+label('import')+'</button><input id="file" type="file" accept=".json,application/json" hidden><small role="status"></small>';
 controls.after(backup);
 $('#backup').onclick=()=>{
 const link=document.createElement('a');
 const data={version:1,lang,theme:read('theme','Crystal'),accent:read('accent',accents[1]),motion:read('motion',true),glass:read('glass',true),delayedOnly};
 link.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
 link.download='Portal-4u.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 };
 $('#restore').onclick=()=>$('#file').click();
 $('#file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
 if(file.size>4096)throw Error();
 const data=JSON.parse(await file.text());
 if(data.version!==1||!['en','pl','ru'].includes(data.lang)||!Object.keys(palettes).includes(data.theme)||!accents.includes(data.accent)||!['motion','glass','delayedOnly'].every(k=>typeof data[k]==='boolean'))throw Error();
 if(!backup.isConnected)return;
 for(const k of ['lang','theme','accent','motion','glass','delayedOnly'])save(k,data[k]);
 lang=data.lang;delayedOnly=data.delayedOnly;applyAppearance();go(4)
 }catch{backup.querySelector('small').textContent=label('invalid');e.target.value=''}
 };
 menu.onclick=e=>{const key=e.target.dataset.palette;if(!key)return;save('theme',key);applyAppearance();menu.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===e.target)))};
 controls.onchange=e=>{const k=e.target.dataset.pref;if(!k)return;save(k,e.target.checked);applyAppearance()};
 $('#lang').value=lang;$('#lang').onchange=e=>{lang=e.target.value;save('lang',lang);go(4)};
 document.querySelectorAll('.dot').forEach((el,i)=>el.onclick=()=>{save('accent',accents[i]);go(4)})
}
function decode(s){
 let i=0,x=0,y=0,path=[];
 function num(){let r=0,b,n=0;do{if(i>=s.length||n>30)throw Error();b=s.charCodeAt(i++)-63;r|=(b&31)<<n;n+=5}while(b>=32);return r&1?~(r>>1):r>>1}
 while(i<s.length){y+=num();x+=num();path.push([x/1e5,y/1e5])}return path
}
function locate(seg,now){
 const start=Date.parse(seg.departure),span=Date.parse(seg.arrival)-start;
 if(!(span>0&&now>=start&&now<start+span))return;
 const dist=seg.lengths,km=seg.km;if(!km)return;
 let rem=km*(now-start)/span;
 for(let i=0;i<dist.length;i++){
 const a=seg.path[i],b=seg.path[i+1],d=dist[i];
 if(d&&rem<=d)return {point:a.map((v,j)=>v+(b[j]-v)*rem/d),speed:Math.round(km*3600000/span),angle:Math.atan2(a[1]-b[1],(b[0]-a[0])*Math.cos(a[1]*Math.PI/180))};
 rem-=d
 }
}
const railColors={KM:'#34de94',SKM:'#ff565f',IC:'#509aff'};
function railInk(id){
 const code=/_PLK_(KM|SKM|IC)_/.exec(id)?.[1];
 return railColors[code]||'#f4f7ff'
}
async function liveMap(){
 const rev=revision;
 main.innerHTML='<div id="map"></div><div class="maptools"><div>'+btn(8,39,'locate')+btn(5,16,'renew')+'</div><small class="glass" id="info">'+t(18)+'</small></div>';
 let segments=[];const info=$('#info');
 let company='';
 const chips=document.createElement('div');chips.className='strip map-filter glass';
 main.append(chips);
 function drawFilters(){
 chips.innerHTML=['','IC','KM','SKM','other'].map(k=>'<button data-company="'+k+'" aria-pressed="'+(k===company)+'" class="'+(k===company?'active':'')+'">'+(k==='other'?label('other'):k||t(7))+'</button>').join('')
 }
 drawFilters();
 const visibleSegments=()=>company?segments.filter(s=>(/_PLK_(IC|KM|SKM)_/.exec(s.trips[0].tripId)?.[1]||'other')===company):segments;
 try{
 if(!window.maplibregl)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='./vendor/maplibre-gl.js';s.onload=ok;s.onerror=no;document.head.append(s)});
 if(rev!==revision)return;
 const m=map=new maplibregl.Map({container:'map',style:new URL('map-dark.json',location.href).href,center:[station.lon??21,station.lat??52.23],zoom:10.7,minZoom:5,maxPitch:0});
 let pos,seq=0,timer,focus='',markers=[];
 chips.onclick=e=>{if(!('company' in e.target.dataset))return;company=e.target.dataset.company;drawFilters();lines();paint();info.textContent=t(37)+' · '+markers.length};
 const canvas=document.createElement('canvas');canvas.style='position:absolute;inset:0;pointer-events:none;width:100%;height:100%';$('#map').append(canvas);
 function paint(){
 const d=Math.min(devicePixelRatio,2),w=canvas.clientWidth,h=canvas.clientHeight;
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 const c=canvas.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);markers=[];
 const now=Date.now();
 for(const seg of visibleSegments()){
 const loc=locate(seg,now);if(!loc)continue;
 const {x,y}=m.project(loc.point);if(x<-20||y<-20||x>w+20||y>h+20)continue;
 markers.push({x,y,seg,loc});c.save();c.translate(x,y);c.rotate(loc.angle-m.getBearing()*Math.PI/180);
 if(focus===seg.trips[0].tripId){c.strokeStyle='white';c.lineWidth=2;c.beginPath();c.arc(0,0,18,0,7);c.stroke()}
 c.fillStyle=railInk(seg.trips[0].tripId);c.strokeStyle='#111c29';c.lineWidth=1.5;
 for(let i=0;i<3;i++){c.beginPath();c.roundRect(i*9-14,-5,10,10,i===2?5:2);c.fill();c.stroke()}c.restore()
 }
 }
 function lines(){m.getSource('rail')?.setData({type:'FeatureCollection',features:visibleSegments().map(s=>({type:'Feature',properties:{chosen:!!s.trips.find(x=>x.tripId===focus)},geometry:{type:'LineString',coordinates:s.path}}))})}
 async function fetchArea(){
 if(rev!==revision)return;
 const id=++seq,b=m.getBounds(),now=Date.now();info.textContent=t(18);
 try{const a=await api('v6/map/trips',{min:b.getSouth()+','+b.getEast(),max:b.getNorth()+','+b.getWest(),zoom:Math.min(8,m.getZoom()),startTime:iso(now-600000),endTime:iso(now+600000),precision:5});
 if(id!==seq||rev!==revision)return;
 segments=a.filter(s=>rail.test(s.mode)&&s.trips?.length&&s.polyline).map(s=>{
 const path=decode(s.polyline),lengths=path.slice(1).map(([x,y],i)=>111.195*Math.hypot((x-path[i][0])*Math.cos(y*Math.PI/180),y-path[i][1]));
 return {...s,path,lengths,km:lengths.reduce((x,y)=>x+y,0)}
 });lines();paint();info.textContent=markers.length?t(37)+' · '+markers.length:t(46)
 }catch{if(id===seq)info.textContent=t(33)}
 }
 m.on('load',()=>{m.addSource('rail',{type:'geojson',data:{type:'FeatureCollection',features:[]}});m.addLayer({id:'lines',type:'line',source:'rail',paint:{'line-color':'#34d399','line-opacity':['case',['get','chosen'],1,.52],'line-width':['case',['get','chosen'],5,1.8]}});fetchArea()});
 m.on('move',paint);m.on('moveend',()=>{clearTimeout(timer);timer=setTimeout(fetchArea,420)});
 m.on('click',e=>{const hit=markers.map(p=>({...p,dist:Math.hypot(p.x-e.point.x,p.y-e.point.y)})).sort((a,b)=>a.dist-b.dist)[0];
 if(!hit||hit.dist>23)return;const x=hit.seg.trips[0];focus=x.tripId;lines();paint();m.easeTo({center:hit.loc.point,offset:[0,-canvas.clientHeight*.2]});trip(x,hit.loc.speed<=600?hit.loc.speed:null)});
 $('#renew').onclick=fetchArea;
 $('#locate').onclick=()=>navigator.geolocation?.getCurrentPosition(p=>{if(rev!==revision)return;const xy=[p.coords.longitude,p.coords.latitude];pos?.remove();pos=new maplibregl.Marker().setLngLat(xy).addTo(m);m.flyTo({center:xy,zoom:13})},()=>info.textContent=t(38),{timeout:14000});
 let count=0;refresh=setInterval(()=>{if(!document.hidden){paint();if(++count%12===0)fetchArea()}},5000);
 }catch{info.textContent=t(33)}
}
function go(i,run=false){
 revision++;tab=i;clearInterval(refresh);map?.remove();map=null;main.onclick=null;window.scrollTo(0,0);
 document.documentElement.lang=lang;document.documentElement.style.setProperty('--a',read('accent',accents[1]));
 $('nav').innerHTML=[0,1,2,3,4].map(n=>'<button class="'+(n===i?'active':'')+'" data-tab="'+n+'">'+icon(n)+t(n)+'</button>').join('');
 [home,liveMap,planner,saved,settings][i](run)
}
$('nav').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.tab)};
dialog.onclose=()=>details++;
go(0);
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(console.warn);
