// Captura rápida: convierte líneas de texto en gastos, ingresos, pagos y deudas.
const MES='ene(?:ro)?|feb(?:rero)?|mar(?:zo)?|abr(?:il)?|may(?:o)?|jun(?:io)?|jul(?:io)?|ago(?:sto)?|sep(?:t|tiembre)?|oct(?:ubre)?|nov(?:iembre)?|dic(?:iembre)?',ME=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'],DN=['domingo','lunes','martes','miercoles','jueves','viernes','sabado'];
const RULES=[['Suscripciones',/netflix|spotify|disney|hbo|\bmax\b|icloud|youtube|prime|claude|chatgpt|xbox|playstation|crunchyroll|vix|paramount|apple/],['Servicios',/\bluz\b|cfe|\bagua\b|\bgas\b|internet|telmex|izzi|totalplay|megacable|telcel|movistar|at&t|recarga|seguro|tenencia/],['Transporte',/uber|didi|gasolina|camion|metro|taxi|estacionamiento|caseta|peaje|pemex|oxxo gas|petro/],['Gym',/\bgym\b|gimnasio|proteina|creatina|smart ?fit/],['Escuela',/colegiatura|escuela|tecmilenio|libro|copias|papeleria|curso|inscripcion/],['Salud',/farmacia|doctor|medic|dentista|consulta|similares|guadalajara/],['Ropa',/ropa|tenis|zapatos|playera|camisa|pantalon|zara|shein|nike|adidas/],['Salidas',/cine|cinepolis|cinemex|antro|\bbar\b|cerveza|concierto|boleto|fiesta/],['Casa',/renta|super\b|heb|h-e-b|soriana|walmart|bodega|mueble|limpieza/],['Comida',/taco|comida|cena|desayuno|almuerzo|lonche|cafe|starbucks|pizza|hamburguesa|sushi|torta|oxxo|7.?eleven|restaurante|rappi|snack|refresco|carne|pollo/],['Tarjeta',/tarjeta/]];
const INR=[['Beca',/\bbeca\b/],['Sueldo',/sueldo|nomina|quincena|salario|me pagaron/],['Venta',/\bventas?\b|vendi/],['Familia',/me dio|me dieron|domingo de/],['Otros',/ingreso|deposito|recibi|reembolso|transferencia recibida/]];
const CARD=/tarjeta|bbva|banamex|santander|banorte|hsbc|\bnu\b|amex|american express|scotiabank|liverpool|hey banco|\bstori\b|plata card|klar/;
const nextDay=n=>{const t=D(today());for(let i=0;i<3;i++){const y=t.getFullYear(),m=t.getMonth()+i,d=new Date(y,m,Math.min(n,new Date(y,m+1,0).getDate()));if(iso(d)>=today())return iso(d)}};
function parseLine(txt){
  const L=new Line(txt.replace(/[\t;|"]/g,' ')),orig=L.k;let m,date=today(),day=0,rec=false;
  const mk=(y,mo,d)=>{y=y?+y:0;if(y&&y<100)y+=2000;const Y=y||D(today()).getFullYear();if(mo<1||mo>12||d<1||d>new Date(Y,mo,0).getDate())return null;let s=iso(new Date(Y,mo-1,d));if(!y&&s>today())s=iso(new Date(Y-1,mo-1,d));return s};
  if(m=L.cut(/\b(20\d\d)-(\d\d?)-(\d\d?)\b/))date=mk(m[1],+m[2],+m[3]);
  else if(m=L.cut(/\b(\d\d?)[\/](\d\d?)(?:[\/](\d{4}|\d\d))?\b/))date=mk(m[3],+m[2],+m[1]);
  else if(m=L.cut(new RegExp(`(?:\\bel )?\\b(\\d\\d?)(?: de | |-)(${MES})\\b\\.?(?:(?: del? |-| )(20\\d\\d|\\d\\d(?=\\s)))?`)))date=mk(m[3],ME.indexOf(m[2].slice(0,3))+1,+m[1]);
  else if(m=L.cut(/(?:\bel )?\b(hoy|ayer|antier|anteayer)\b/))date=addDays(today(),{hoy:0,ayer:-1}[m[1]]??-2);
  else if(m=L.cut(new RegExp(`(?:\\bel )?\\b(${DN.join('|')})\\b(?! de)`))){const w=DN.indexOf(m[1]);date=addDays(today(),-((D(today()).getDay()-w+7)%7))}
  if(!date)return{err:'La fecha no existe'};
  if(m=L.cut(/(?:\bvence )?(?:\bel |\bcada |\blos )?\bdias? (\d\d?)\b(?: de cada mes)?|\bcada (\d\d?)\b|\b(?:vence )?el (\d\d?) de cada mes\b/)){rec=true;day=+(m[1]||m[2]||m[3])}
  if(L.cut(/\b(mensual(?:es)?|cada mes|al mes)\b/))rec=true;
  const deben=L.cut(/\bme deben?\b/),debo=!deben&&L.cut(/\b(?:le |les )?debo\b/);
  L.t=L.t.replace(/(?<!\d),|,(?!\d{3}(?!\d))/g,' ');
  let amt=0,sg='';
  if(m=L.cut(/([+-]?)\s?\$?\s?(\d+(?:\.\d+)?)\s?(?:k|mil)\b/)){amt=+m[2]*1000;sg=m[1]}
  else{const c=[...L.k.matchAll(/([+-]?)\s?(\$?)\s?(?<![\w.,])(\d[\d,]*(?:\.\d+)?)(?![\w])/g)].map(q=>({q,v:+q[3].replace(/,/g,''),dec:/\.\d/.test(q[3])})).filter(q=>q.v>0);
    const p=c.find(q=>q.q[2])||c.find(q=>q.dec)||c.sort((a,b)=>b.v-a.v)[0];
    if(p){amt=p.v;sg=p.q[1];L.t=L.t.slice(0,p.q.index)+' '+L.t.slice(p.q.index+p.q[0].length);L.t=L.t.replace(/[+-]?\$?\s?\b[\d,]*\d\.\d\d\b/g,' ')}}
  L.cut(/^\s*(?:gaste|gasto|pague|pago de|compre)\b/);
  const name=L.name(),k=strip(name);
  if(!amt)return{err:'Falta la cantidad'};amt=Math.round(amt*100)/100;
  if(deben||debo)return name?{c:'debts',o:{dir:deben?'deben':'debo',name,total:amt,fee:0,next:day?nextDay(day):'',day}}:{err:'Falta a quién'};
  if(rec){if(day<1||day>31)return{err:'Falta el día, por ejemplo: día 15'};if(!name)return{err:'Falta el nombre'};
    const kind=CARD.test(orig)?'tarjeta':RULES[0][1].test(k)||/\bgym\b|smart ?fit|suscripcion/.test(k)?'suscripcion':RULES[1][1].test(k)||/renta/.test(k)?'servicio':'otro';
    return{c:'pays',o:{name,kind,amt,next:nextDay(day),freq:'mensual',day,cut:0,skip:kind==='tarjeta',done:false}}}
  const inr=INR.find(r=>r[1].test(orig)),type=sg==='+'||inr&&sg!=='-'?'in':'out';
  const seen=k&&all('movs').filter(x=>x.type===type&&strip(x.note)===k).pop(),cat=seen?seen.cat:type==='in'?(inr?inr[0]:'Otros'):(RULES.find(r=>r[1].test(k))||['Otros'])[0];
  return{c:'movs',o:{type,amt,cat,note:name,date},dup:all('movs').some(x=>x.type===type&&x.amt===amt&&x.date===date&&strip(x.note)===k)}
}
let qo={};
function parseAll(t){const n={};return t.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,500).map(x=>{n[x]=(n[x]||0)+1;const key=x+'#'+n[x],r={key,x,...parseLine(x)},v=qo[key]||{};
  if(r.c==='movs'){if(v.type&&v.type!==r.o.type){r.o.type=v.type;r.o.cat='Otros'}if(v.cat)r.o.cat=v.cat}r.on=!r.err&&(v.on??!r.dup);return r})}
function preview(v){const l=parseAll(v.txt),n=l.filter(r=>r.on).length;$('#frm .row .btn').textContent=n?`Guardar ${n}`:'Guardar';
  $('#qp').innerHTML=l.map((r,i)=>r.err?`<div class="q"><span></span><span><b>${esc(r.x)}</b><span class="late">${r.err}</span></span></div>`:`<div class="q ${r.on?'':'off'}"><input type="checkbox" data-q="on" data-i="${i}" aria-label="Incluir ${esc(r.o.note||r.o.name||r.o.cat)}" ${r.on?'checked':''}><span><b>${esc(r.o.note||r.o.name||r.o.cat)}</b><span class="sub">${r.c==='movs'?`${fdate(r.o.date)}${r.dup?' · ya estaba registrado':''}`:r.c==='pays'?`${lab(KIND,r.o.kind)}, cada día ${r.o.day}`:r.o.dir==='deben'?'Te deben':'Debes'}</span></span>${r.c==='movs'?`<button type="button" class="btn alt sm num ${r.o.type==='in'?'in':''}" data-act="qflip" data-i="${i}" aria-label="Cambiar entre gasto e ingreso">${r.o.type==='in'?'+':'−'}${$$(r.o.amt)}</button><select data-q="cat" data-i="${i}" aria-label="Categoría">${(r.o.type==='in'?IN:OUT).map(c=>`<option ${c===r.o.cat?'selected':''}>${c}</option>`).join('')}</select>`:`<span class="num">${$$(r.o.amt||r.o.total)}</span>`}</div>`).join('')}
const ov=(i,o)=>{const r=parseAll($('#f_txt').value)[i];qo[r.key]={...qo[r.key],...o};preview(gather())};
acts.qflip=d=>{const r=parseAll($('#f_txt').value)[d.i];ov(d.i,{type:r.o.type==='in'?'out':'in',cat:''})};
document.addEventListener('change',async e=>{const t=e.target;if(t.dataset.q)ov(t.dataset.i,t.dataset.q==='on'?{on:t.checked}:{cat:t.value});
  if(t.id==='qfile'&&t.files[0]){const x=await t.files[0].text();t.value='';$('#f_txt').value=($('#f_txt').value+'\n'+x).trim();preview(gather())}});
forms.quick=()=>{qo={};return{title:'Captura rápida',focus:'txt',fields:[{n:'txt',l:'Una cosa por línea',t:'quick',p:'250 tacos\nayer 600 gasolina\n+8000 sueldo\nNetflix 139 día 5\nBBVA 2500 día 15\ndebo 500 a Luis',
  x:'<p class="sub" style="margin-top:8px">Escribe, pega o dicta con el micrófono del teclado. Una cosa por línea.</p><label class="chip" style="margin-top:8px;font-size:15px">Abrir archivo CSV del banco<input type="file" id="qfile" accept=".csv,.txt,text/csv,text/plain" style="position:absolute;opacity:0;width:1px;height:1px;min-height:0;padding:0"></label>'}],live:preview,
  save(v){const l=parseAll(v.txt).filter(r=>r.on);if(!l.length)return'Escribe al menos una línea con su cantidad.';const done=[];
    for(const[i,r]of l.entries()){const o={...r.o,id:uid()+pad(i)};if(!put(r.c,o))return false;done.push([r.c,o.id])}
    toast(`${l.length} ${l.length===1?'registro guardado':'registros guardados'}`,()=>done.forEach(([c,i])=>drop(c,i)))}}};
