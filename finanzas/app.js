const $$=n=>n.toLocaleString('es-MX',{style:'currency',currency:'MXN',minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});
const OUT=['Comida','Transporte','Casa','Escuela','Salud','Gym','Ropa','Salidas','Suscripciones','Servicios','Tarjeta','Deudas','Otros'];
const IN=['Sueldo','Beca','Negocio','Familia','Venta','Deudas','Otros'];
// Icono y color de cada categoría
const CI={Comida:['#e0662f','M5 3v6a2.500 2.500 0 005 0V3M7.500 12v9M17 21V3c-3 2-4 6-4 10h4'],Transporte:['#2f6fe0','M4 16v-4l2-6h12l2 6v4zM4 12h16M7 16v3M17 16v3'],Casa:['#8a5a3c','M4 11l8-7 8 7v9H4zM10 20v-6h4v6'],Escuela:['#7a4fd0','M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5'],Salud:['#d23b5e','M12 20C5 15 3 11 3 8a4.500 4.500 0 019-1 4.500 4.500 0 019 1c0 3-2 7-9 12z'],Gym:['#0b8f8a','M7 6v12M17 6v12M3 9v6M21 9v6M7 12h10'],Ropa:['#c0489c','M8 4l-5 4 3 4 2-1v9h8v-9l2 1 3-4-5-4c-1 3-7 3-8 0z'],Salidas:['#c98a00','M5 4h14l-7 8zM12 12v8M8 20h8'],Suscripciones:['#5a55d6','M4 5h16v11H4zM10 8l5 2.500-5 2.500zM8 20h8'],Servicios:['#0d86b8','M13 3L5 14h6l-1 7 8-11h-6z'],Tarjeta:['#3d5a80','M3 6h18v12H3zM3 10h18M7 15h4'],Deudas:['#a3472f','M4 8h13l-3-4M20 16H7l3 4'],Otros:['#66736c','M5 12h.01M12 12h.01M19 12h.01'],Sueldo:['#0b7d56','M4 8h16v11H4zM9 8V5h6v3M4 13h16'],Beca:['#7a4fd0','M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5'],Negocio:['#0d86b8','M4 10h16v10H4zM3 10l2-6h14l2 6M10 20v-5h4v5'],Familia:['#d23b5e','M9 10a3 3 0 100-6 3 3 0 000 6zM3 20c0-8 12-8 12 0M17 11a2.500 2.500 0 100-5M18 14c2 1 3 3 3 6'],Venta:['#c98a00','M4 4h8l8 8-8 8-8-8zM8 8h.01']};
const svg=c=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${(CI[c]||CI.Otros)[1]}"/></svg>`;
const ico=c=>`<span class="ic" style="--c:${(CI[c]||CI.Otros)[0]}">${svg(c)}</span>`;
const byUse=(l,t)=>{const n={};all('movs').forEach(m=>{if(m.type===t)n[m.cat]=(n[m.cat]||0)+1});return[...l].sort((a,b)=>(n[b]||0)-(n[a]||0)).map(c=>[c,c,svg(c)])};
const KIND=[['tarjeta','Tarjeta'],['suscripcion','Suscripción'],['servicio','Servicio'],['otro','Otro']];
const FREQ=[['mensual','Cada mes'],['semanal','Cada semana'],['quincenal','Cada 14 días'],['anual','Cada año'],['una','Una sola vez']];
const lab=(l,k)=>(l.find(x=>x[0]===k)||['',k])[1];
const sum=a=>Math.round(a.reduce((s,x)=>s+x.amt,0)*100)/100;
const month=()=>ui.month||today().slice(0,7);
const inMonth=m=>all('movs').filter(x=>x.date.startsWith(m));
const paid=id=>sum(all('movs').filter(x=>x.debtId===id));
const left=d=>Math.max(0,Math.round((d.total-paid(d.id))*100)/100);
function step(date,freq,day){ // siguiente vencimiento, respetando el día original en meses cortos
  if(freq==='semanal')return addDays(date,7);if(freq==='quincenal')return addDays(date,14);
  const d=D(date),n=freq==='anual'?12:1,y=d.getFullYear(),m=d.getMonth()+n,max=new Date(y,m+1,0).getDate();
  return iso(new Date(y,m,Math.min(day||d.getDate(),max)))}
const due=()=>[...all('pays').filter(p=>!p.done).map(p=>({c:'pays',...p})),
  ...all('debts').filter(d=>d.next&&left(d)>0).map(d=>({...d,c:'debts',kind:'deuda',freq:'mensual',amt:Math.min(d.fee||0,left(d))}))].sort((a,b)=>a.next.localeCompare(b.next));
const when=s=>{const n=diff(s,today());return n<0?`<span class="late">Venció hace ${-n} ${n===-1?'día':'días'}</span>`:n===0?'<span class="late">Vence hoy</span>':n===1?'<span class="late">Vence mañana</span>':n<=7?`En ${n} días, ${fdate(s)}`:cap(fdate(s,{weekday:'short',day:'numeric',month:'short'}))};
const dueRow=p=>`<div class="li"><span class="cal ${diff(p.next,today())<=1?'hot':''}"><b>${D(p.next).getDate()}</b>${fdate(p.next,{month:'short'})}</span><button class="t" data-act="form" data-key="${p.c==='pays'?'pay':'debt'}" data-id="${esc(p.id)}"><b>${esc(p.name)}</b><span class="sub">${when(p.next)}${p.cut?`<br>Corte el ${esc(p.cut)}`:''}</span></button><span class="rt"><span class="num">${p.amt?$$(p.amt):'Por definir'}</span><button class="btn alt sm" data-act="form" data-key="${p.c==='pays'?'doPay':'abono'}" data-id="${esc(p.id)}" data-arg="due" aria-label="Registrar pago de ${esc(p.name)}">${p.dir==='deben'?'Cobrar':'Pagar'}</button></span></div>`;
const movRow=m=>`<button class="li t" data-act="form" data-key="mov" data-id="${esc(m.id)}">${ico(m.cat)}<span style="flex:1"><b>${esc(m.note||m.cat)}</b><span class="sub">${m.note?esc(m.cat):fdate(m.date)}${m.skip?' · no suma a gastos':''}</span></span><span class="num ${m.type==='in'?'in':''}">${m.type==='in'?'+':'−'}${$$(m.amt)}</span></button>`;
const movDays=l=>{const g={};l.forEach(m=>(g[m.date]=g[m.date]||[]).push(m));return Object.entries(g).map(([d,a])=>{const n=sum(a.filter(m=>m.type==='in'))-sum(a.filter(m=>m.type==='out'&&!m.skip));return `<div class="day"><span>${d===today()?'Hoy':d===addDays(today(),-1)?'Ayer':cap(fdate(d,{weekday:'long',day:'numeric',month:'short'}))}</span><span class="num">${n>0?'+':n<0?'−':''}${$$(Math.abs(n))}</span></div>${a.map(movRow).join('')}`}).join('')};
// Lo que más repites, para registrarlo con un toque
const often=()=>{const g={};all('movs').forEach(m=>{if(m.debtId||m.payId||m.skip)return;const k=[m.type,m.cat,strip(m.note),m.amt].join('|');(g[k]=g[k]||{n:0,m}).n++});return Object.values(g).filter(x=>x.n>1).sort((a,b)=>b.n-a.n).slice(0,8).map(x=>x.m)};
acts.again=d=>{const m=S.movs[d.id],o={id:uid(),type:m.type,amt:m.amt,cat:m.cat,note:m.note,date:today()};if(put('movs',o)){view();toast(`${m.note||m.cat}: ${$$(m.amt)} registrado hoy`,()=>drop('movs',o.id))}};
// Saldo del mes día por día, con lo que falta por pagar punteado
function flow(l,ds,now){if(!l.length)return'';const[y,m]=month().split('-').map(Number),n=new Date(y,m,0).getDate(),T=now?D(today()).getDate():n,v=[];let a=0;
  for(let d=1;d<=n;d++){const k=month()+'-'+pad(d);l.filter(x=>x.date===k).forEach(x=>{if(x.type==='in')a+=x.amt;else if(!x.skip)a-=x.amt});v.push(a)}
  const real=v.slice(0,T),pr=[real[T-1]],pays=[];let b=real[T-1];
  for(let d=T;d<=n;d++){const k=month()+'-'+pad(d),q=now?ds.filter(p=>!p.skip&&p.dir!=='deben'&&(d===T?p.next<=k:p.next===k)):[];q.forEach(p=>b-=p.amt);b+=d>T?v[d-1]-v[d-2]:0;if(q.length)pays.push([d,b]);if(d===T)pr[0]=b;else pr.push(b)}
  const V=[0,...real,...pr],hi=Math.max(...V),lo=Math.min(...V),X=d=>8+(d-1)/(n-1)*324,Y=w=>hi===lo?60:14+(hi-w)/(hi-lo)*86,L=real.map((w,i)=>`${i?'H'+X(i+1).toFixed(1)+'V':'M'+X(1)+' '}${Y(w).toFixed(1)}`).join('');
  return `<svg class="flow" viewBox="0 0 340 128" role="img" aria-label="Saldo del mes: ${$$(real[T-1])}${now?`, y ${$$(b)} a fin de mes con los pagos pendientes`:''}"><path d="${L}V${Y(0)}H${X(1)}Z" fill="#ffffff" opacity=".16"/><path d="M8 ${Y(0)}H332" stroke="#fff" opacity=".25"/><path d="${L}" fill="none" stroke="#ffffff" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${now&&T<n?`<path d="M${X(T)} ${Y(real[T-1])}${pr.map((w,i)=>`H${X(T+i).toFixed(1)}V${Y(w).toFixed(1)}`).join('')}" fill="none" stroke="#c5c9bd" stroke-width="2" stroke-dasharray="3 5"/>`:''}${pays.map(([d,w])=>`<circle cx="${X(d)}" cy="${Y(w)}" r="4" fill="#0b0c0a" stroke="#fff" stroke-width="2"/>`).join('')}<circle cx="${X(T)}" cy="${Y(real[T-1])}" r="5" fill="#ffffff"/>${T>4?'<text x="8" y="124">1</text>':''}${T<n-3?`<text x="332" y="124" text-anchor="end">${n}</text>`:''}<text x="${Math.min(318,Math.max(20,X(T)))}" y="124" text-anchor="middle" style="fill:#fff;font-weight:700">${now?'hoy':n}</text></svg>`}
const empty=(t,b)=>`<div class="empty"><p>${t}</p>${b||''}</div>`;
const fb=(k,t,arg,c='btn sm')=>`<button class="${c}" data-act="form" data-key="${k}" ${arg?`data-arg="${arg}"`:''}>${t}</button>`;
const monthNav=()=>{const[y,m]=month().split('-').map(Number);return `<div class="nav2"><button data-act="mon" data-n="-1" aria-label="Mes anterior">‹</button><span>${cap(new Date(y,m-1,1).toLocaleDateString('es-MX',{month:'short',year:'numeric'}))}</span><button data-act="mon" data-n="1" aria-label="Mes siguiente">›</button></div>`};
acts.mon=d=>{const[y,m]=month().split('-').map(Number);ui.month=iso(new Date(y,m-1+ +d.n,1)).slice(0,7);if(ui.month===today().slice(0,7))delete ui.month;view()};
const hero=(t,nav,body)=>`<header class="hero"><div class="wrap"><div class="top"><h1>${t}</h1>${themeBtn()}</div>${nav||''}${body}</div></header>`;

const V={
resumen(){const l=inMonth(month()),i=sum(l.filter(x=>x.type==='in')),outs=l.filter(x=>x.type==='out'&&!x.skip),o=sum(outs),now=month()===today().slice(0,7);
  const end=month()+'-31',ds=due(),pen=sum(ds.filter(p=>p.next<=end&&!p.skip&&p.dir!=='deben'));
  const cats=Object.entries(outs.reduce((a,x)=>(a[x.cat]=(a[x.cat]||0)+x.amt,a),{})).sort((a,b)=>b[1]-a[1]);
  const soon=ds.filter(p=>diff(p.next,today())<=30);
  const of=often();
  return hero('Mis finanzas',monthNav(),`<div class="cols blk"><div><p>${now?'Te queda este mes':'Balance del mes'}</p><p class="big">${$$(i-o)}</p>${now&&pen?`<p>${$$(i-o-pen)} al cubrir tus pagos pendientes</p>`:''}</div>${flow(l,ds,now)}</div><div class="kpis">${kpi('Ingresos',$$(i),`${l.filter(x=>x.type==='in').length} en el mes`)}${kpi('Gastos',$$(o),`${outs.length} en el mes`)}${kpi('Por pagar',now?$$(pen):'–',now?'Lo que falta este mes':'Solo del mes actual')}${kpi('Ahorro',i?Math.round((i-o)/i*100)+'%':'–','De lo que ganaste')}</div><div class="row">${fb('mov','Gasto','out','btn')}${fb('mov','Ingreso','in','btn alt')}${fb('quick','Varios a la vez','','btn alt')}</div>`)+
  `<main class="wrap two">${of.length?`<section class="full"><div class="hd"><h2>Repetir con un toque</h2></div><div class="scr">${of.map(m=>`<button class="chip" data-act="again" data-id="${esc(m.id)}">${svg(m.cat)}${esc(m.note||m.cat)} <span class="num">${m.type==='in'?'+':''}${$$(m.amt)}</span></button>`).join('')}</div></section>`:''}<section><div class="hd"><h2>Próximos 30 días</h2>${fb('pay','Agregar','','btn alt sm')}</div>${timeline(soon)}${soon.map(dueRow).join('')||empty('Agrega tu tarjeta y tus suscripciones con su fecha límite, y aquí verás qué vence primero.')}</section>
  <section><h2>En qué se fue</h2>${cats.length?`<div class="mix">${cats.map(([c,v])=>`<i style="--c:${(CI[c]||CI.Otros)[0]};flex:${v}"></i>`).join('')}</div>`:''}${cats.map(([c,v])=>`<div class="cat">${ico(c)}<div><div class="top"><span>${esc(c)}</span><span class="num">${$$(v)}</span></div><div class="bar"><i style="--c:${(CI[c]||CI.Otros)[0]};width:${v/o*100}%"></i></div></div><span class="sub num" style="width:38px;text-align:end">${Math.round(v/o*100)}%</span></div>`).join('')||empty('Sin gastos registrados en este mes.')}</section>
  ${l.length?`<section class="full"><div class="hd"><h2>Últimos movimientos</h2><button class="btn alt sm" data-act="tab" data-id="movs">Ver todos</button></div>${movDays([...l].sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id)).slice(0,6))}</section>`:''}</main>`},
reportes,
movs(){return hero('Historial',monthNav(),`<div class="row" style="margin-top:14px">${fb('mov','Gasto','out','btn')}${fb('mov','Ingreso','in','btn alt')}${fb('quick','Varios a la vez','','btn alt')}</div>`)+
  `<main class="wrap"><section><input id="q" type="search" aria-label="Buscar movimientos" placeholder="Buscar por nota o categoría" value="${esc(ui.q)}"><div id="ml" style="margin-top:12px">${movList()}</div></section></main>`},
pagos(){const ds=due().filter(p=>p.c==='pays'),f={mensual:1,semanal:52/12,quincenal:26/12,anual:1/12,una:0},subs=ds.filter(p=>p.kind==='suscripcion').reduce((s,p)=>s+p.amt*f[p.freq],0),old=all('pays').filter(p=>p.done);
  return hero('Pagos y suscripciones','',`<p style="margin-top:16px">Tus suscripciones cuestan al mes</p><p class="big">${$$(Math.round(subs))}</p><div class="row" style="margin-top:16px">${fb('pay','Agregar pago','','btn')}</div>`)+
  `<main class="wrap two">${KIND.map(([k,n])=>{const g=ds.filter(p=>p.kind===k);return g.length?`<section><h2 style="margin-bottom:8px">${{tarjeta:'Tarjetas',suscripcion:'Suscripciones',servicio:'Servicios',otro:'Otros'}[k]}</h2>${g.map(dueRow).join('')}</section>`:''}).join('')||empty('Aquí van las fechas que no se te pueden pasar: tarjeta de crédito, Netflix, celular, seguro del carro.',fb('pay','Agregar el primero'))}${old.length?`<section class="full"><h3>Ya pagados</h3>${old.map(p=>`<button class="li t" style="width:100%" data-act="form" data-key="pay" data-id="${esc(p.id)}">${esc(p.name)}</button>`).join('')}</section>`:''}</main>`},
deudas(){const ds=all('debts').sort((a,b)=>left(b)-left(a)),me=ds.filter(d=>d.dir!=='deben'),them=ds.filter(d=>d.dir==='deben'),tot=a=>Math.round(a.reduce((s,d)=>s+left(d),0)*100)/100;
  const row=d=>{const L=left(d),p=d.total?Math.min(100,(d.total-L)/d.total*100):100;return `<div class="debt"><div class="top"><button class="t" style="text-align:start;padding:0" data-act="form" data-key="debt" data-id="${esc(d.id)}"><b>${esc(d.name)}</b><span class="sub">${L?`${$$(d.total-L)} de ${$$(d.total)} ${d.dir==='deben'?'cobrado':'pagado'}`:'Saldada'}${d.next&&L?' · '+when(d.next):''}</span></button><span class="num">${$$(L)}</span></div><div class="bar"><i style="width:${p}%"></i></div>${L?`<div><button class="btn alt sm" data-act="form" data-key="abono" data-id="${esc(d.id)}">Registrar abono</button></div>`:''}</div>`};
  return hero('Deudas','',`<p style="margin-top:16px">Debes en total</p><p class="big">${$$(tot(me))}</p>${them.length?`<p>Te deben ${$$(tot(them))}</p>`:''}<div class="row" style="margin-top:16px">${fb('debt','Agregar deuda','','btn')}</div>`)+
  `<main class="wrap two">${ds.length?`${me.length?`<section><h2>Lo que debo</h2>${me.map(row).join('')}</section>`:''}${them.length?`<section><h2>Lo que me deben</h2>${them.map(row).join('')}</section>`:''}`:empty('Anota cuánto debes y ve cómo baja con cada abono. También puedes anotar lo que te deben a ti.')}</main>`}
};
function movList(){const q=(ui.q||'').toLowerCase(),l=(q?all('movs').filter(m=>`${m.note} ${m.cat}`.toLowerCase().includes(q)):inMonth(month())).sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id));
  return movDays(l.slice(0,300))||empty(q?'Nada coincide con tu búsqueda.':'Sin movimientos en este mes.')}
document.addEventListener('input',e=>{if(e.target.id==='q'){ui.q=e.target.value;$('#ml').innerHTML=movList()}});

forms.mov=(id,type)=>{const m=S.movs[id];return{title:m?'Editar movimiento':type==='in'?'Nuevo ingreso':'Nuevo gasto',
  focus:m?'':'amt',val:m?{...m,co:m.cat,ci:m.cat}:{type:type||'out',date:today()},
  fields:[{n:'type',l:'Tipo',t:'pick',o:[['out','Gasto'],['in','Ingreso']]},{n:'amt',l:'Cantidad',t:'money',p:'0.00'},{n:'co',l:'Categoría (si no eliges, la deduzco de la nota)',t:'pick',o:byUse(OUT,'out'),if:v=>v.type==='out'},{n:'ci',l:'Categoría (si no eliges, la deduzco de la nota)',t:'pick',o:byUse(IN,'in'),if:v=>v.type==='in'},{n:'note',l:'Nota (opcional)',p:'Tacos con amigos'},{n:'date',l:'Fecha',t:'date'}],
  save(v){const amt=num(v.amt);if(amt<=0)return'Escribe una cantidad mayor a cero.';if(!v.date)return'Elige una fecha.';
    const o={...(m||{}),id:m?m.id:uid(),type:v.type,amt,cat:(v.type==='in'?v.ci:v.co)||((v.type==='in'?INR:RULES).find(q=>q[1].test(strip(v.note)))||['Otros'])[0],date:v.date,note:v.note};
    if(!put('movs',o))return false;toast('Guardado')},
  del:m&&(()=>remove('movs',id,'Movimiento eliminado'))}};
forms.pay=id=>{const p=S.pays[id];return{title:p?'Editar pago':'Nuevo pago',val:p?{...p,cut:p.cut||'',amt:p.amt||''}:{kind:'tarjeta',freq:'mensual',next:today(),skip:true},
  fields:[{n:'kind',l:'Tipo',t:'pick',o:KIND},{n:'name',l:'Nombre',p:'Tarjeta de crédito, Spotify…'},{n:'amt',l:'Cantidad',t:'money',p:'0.00',h:'Si cambia cada mes, pon un aproximado o déjala vacía.'},{n:'next',l:'Próxima fecha límite de pago',t:'date'},{n:'freq',l:'Se repite',t:'select',o:FREQ},{n:'cut',l:'Día de corte (opcional)',t:'money',p:'15',if:v=>v.kind==='tarjeta'},{n:'skip',l:'Ya registro mis compras con esta tarjeta como gastos. Así el pago no se cuenta dos veces.',t:'check',if:v=>v.kind==='tarjeta'}],
  save(v){if(!v.name)return'Ponle un nombre.';if(!v.next)return'Elige la fecha límite.';const c=num(v.cut);if(v.kind==='tarjeta'&&v.cut&&(c<1||c>31))return'El día de corte va del 1 al 31.';
    const o={id:p?p.id:uid(),name:v.name,kind:v.kind,amt:Math.max(0,num(v.amt)),next:v.next,freq:v.freq,day:p&&p.next===v.next?p.day:D(v.next).getDate(),cut:v.kind==='tarjeta'?c||0:0,skip:v.kind==='tarjeta'&&v.skip,done:!!(p&&p.done&&p.next===v.next)};
    if(!put('pays',o))return false;toast('Guardado')},
  del:p&&(()=>remove('pays',id,'Pago eliminado'))}};
const CAT={tarjeta:'Tarjeta',suscripcion:'Suscripciones',servicio:'Servicios',otro:'Otros'};
forms.doPay=id=>{const p=S.pays[id];return{title:'Pagar '+p.name,ok:'Marcar como pagado',val:{amt:p.amt||'',date:today()},
  fields:[{n:'amt',l:'Cuánto pagaste',t:'money',p:'0.00'},{n:'date',l:'Fecha',t:'date'}],
  save(v){const amt=num(v.amt);if(amt<=0)return'Escribe cuánto pagaste.';if(!v.date)return'Elige una fecha.';
    const m={id:uid(),type:'out',amt,cat:CAT[p.kind],date:v.date,note:p.name,skip:!!p.skip,payId:p.id};
    if(!put('movs',m))return false;const n=p.freq==='una'?{...p,done:true}:{...p,next:step(p.next,p.freq,p.day)};put('pays',n);
    toast(n.done?'Pagado':`Pagado. El siguiente es el ${fdate(n.next)}`,()=>{drop('movs',m.id);put('pays',p)})}}};
forms.debt=id=>{const d=S.debts[id];return{title:d?'Editar deuda':'Nueva deuda',val:d?{...d,fee:d.fee||''}:{dir:'debo'},
  fields:[{n:'dir',l:'Tipo',t:'pick',o:[['debo','Yo debo'],['deben','Me deben']]},{n:'name',l:'A quién o de qué',p:'Préstamo, laptop, un amigo…'},{n:'total',l:'Cantidad total',t:'money',p:'0.00',h:'Lo que falta hoy por pagar. Los abonos se restan solos.'},{n:'fee',l:'Abono mensual (opcional)',t:'money',p:'0.00'},{n:'next',l:'Próxima fecha de pago (opcional)',t:'date'}],
  save(v){if(!v.name)return'Escribe a quién o de qué es.';if(num(v.total)<=0)return'Escribe la cantidad total.';
    const o={id:d?d.id:uid(),dir:v.dir,name:v.name,total:num(v.total),fee:Math.max(0,num(v.fee)),next:v.next,day:v.next?(d&&d.next===v.next?d.day:D(v.next).getDate()):0};
    if(!put('debts',o))return false;toast('Guardado')},
  del:d&&(()=>remove('debts',id,'Deuda eliminada'))}};
forms.abono=(id,arg)=>{const d=S.debts[id],L=left(d);return{title:'Abono: '+d.name,ok:'Registrar abono',val:{amt:Math.min(d.fee||0,L)||'',date:today(),adv:arg==='due'},
  fields:[{n:'amt',l:`Cantidad (faltan ${$$(L)})`,t:'money',p:'0.00'},{n:'date',l:'Fecha',t:'date'},...(d.next?[{n:'adv',l:`Cubre el pago del ${fdate(d.next)}`,t:'check'}]:[])],
  save(v){const amt=num(v.amt);if(amt<=0)return'Escribe la cantidad.';if(amt>L)return`Solo faltan ${$$(L)}.`;if(!v.date)return'Elige una fecha.';
    const m={id:uid(),type:d.dir==='deben'?'in':'out',amt,cat:'Deudas',date:v.date,note:d.name,debtId:d.id};if(!put('movs',m))return false;
    if(v.adv)put('debts',{...d,next:step(d.next,'mensual',d.day)});
    toast(amt===L?'Deuda saldada':'Abono registrado',()=>{drop('movs',m.id);if(v.adv)put('debts',d)})}}};
start('finanzas',['movs','pays','debts','cfg'],()=>{$('#app').innerHTML=V[tab]();if(tab==='reportes')drawRep()},'resumen');
