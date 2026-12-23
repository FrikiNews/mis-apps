// Base compartida: fechas, guardado, formularios y navegación.
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today=()=>iso(new Date());
const D=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
const diff=(a,b)=>Math.round((D(a)-D(b))/864e5);
const fdate=(s,o={day:'numeric',month:'short'})=>D(s).toLocaleDateString('es-MX',o);
const cap=s=>s[0].toUpperCase()+s.slice(1);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const num=v=>{const n=parseFloat(String(v).replace(/[^\d.-]/g,''));return isFinite(n)?n:0};
const strip=s=>String(s??'').normalize('NFC').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
// Línea de texto a la que se le van recortando las partes reconocidas
class Line{constructor(t){this.t=t.normalize('NFC')}get k(){return strip(this.t)}
  cut(re){const m=re.exec(this.k);if(m)this.t=this.t.slice(0,m.index)+' '+this.t.slice(m.index+m[0].length);return m}
  name(){const t=this.t.replace(/[\s"]+/g,' ').replace(/^[\s,.:;*•\-–]+|[\s,:;\-–]+$/g,'').replace(/^(?:(?:de|en|a|al|por|para|pesos|mxn)\s+)+/i,'').replace(/\s+(?:pesos|mxn|de|en|el|a|las|la|los)$/i,'').trim();return t?cap(t):''}}
const DAYS=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'],WEEK=[1,2,3,4,5,6,0];

// ---- Guardado: todo vive en la base de datos local de este dispositivo (IndexedDB)
const S={},pend={};
let idb=null,mode='load',view=()=>{},tab='',ui={},COLS=[],APP='';
const all=c=>Object.values(S[c]);
function note(t){$('#note').hidden=!t;$('#note p').textContent=t||''}
function put(c,o){if(mode!=='ok'){toast(mode==='load'?'Tus datos aún están cargando':'No se puede guardar en este navegador');return false}
  S[c][o.id]=o;push(c,o.id);return true}
function drop(c,id){if(mode!=='ok')return false;delete S[c][id];push(c,id);return true}
const failed=()=>toast('No se pudo guardar el último cambio. Haz un respaldo y revisa el espacio de tu iPhone.');
function push(c,id){
  try{const t=idb.transaction('docs','readwrite'),v=S[c][id],k=c+'/'+id;
    v?t.objectStore('docs').put(JSON.parse(JSON.stringify(v)),k):t.objectStore('docs').delete(k);t.onabort=failed}
  catch(e){openDb().then(d=>{idb=d;push2(c,id)}).catch(failed)}
}
// iOS puede cerrar la base al dejar la app en segundo plano: se reabre y se intenta una vez más
function push2(c,id){try{const t=idb.transaction('docs','readwrite'),v=S[c][id],k=c+'/'+id;v?t.objectStore('docs').put(JSON.parse(JSON.stringify(v)),k):t.objectStore('docs').delete(k);t.onabort=failed}catch(e){failed()}}
const openDb=()=>new Promise((ok,no)=>{const r=indexedDB.open('app-'+APP,1);r.onupgradeneeded=()=>r.result.createObjectStore('docs');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const readAll=()=>new Promise((ok,no)=>{const o={};const r=idb.transaction('docs').objectStore('docs').openCursor();r.onerror=()=>no(r.error);r.onsuccess=()=>{const q=r.result;if(!q)return ok(o);o[q.key]=q.value;q.continue()}});
function paint(){const a=document.activeElement;if(a&&a.closest('#app')&&/INPUT|SELECT|TEXTAREA/.test(a.tagName))return;view()}
async function start(app,cols,render,first){
  APP=app;COLS=cols;tab=first;cols.forEach(c=>{S[c]={};pend[c]=0});
  view=()=>{render();if(tab===first)$('#app').insertAdjacentHTML('beforeend',backupBox());document.querySelectorAll('.tabs button').forEach(b=>b.dataset.id===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))};
  view();
  try{idb=await openDb();const o=await readAll();for(const k in o){const i=k.indexOf('/'),c=k.slice(0,i);if(S[c])S[c][k.slice(i+1)]=o[k]}
    mode='ok';view();navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{});
    if(IOS&&!navigator.standalone)note('Antes de registrar algo, toca Compartir y luego Agregar a inicio. Lo que guardes aquí en Safari no pasa al ícono.')}
  catch(e){mode='off';note('Este navegador no permite guardar datos. Si estás en modo privado, ábrela en una pestaña normal.')}
  if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
}
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)paint()});

// ---- Respaldo en archivo
const lastBk=()=>{try{return localStorage.getItem('respaldo-'+APP)}catch(e){return null}};
function backupBox(){const l=lastBk(),n=COLS.reduce((s,c)=>s+all(c).length,0),old=n>0&&(!l||diff(today(),l)>=14);
  return `<section class="wrap" style="padding-bottom:20px"><div class="empty" style="background:var(--card);border-radius:20px"><h2>Respaldo</h2><p>Tus datos solo están en este dispositivo. ${l?`Último respaldo: ${fdate(l,{day:'numeric',month:'long'})}.`:'Todavía no haces ningún respaldo.'}${old?' <b class="late">Te toca hacer uno.</b>':''}</p><div class="row"><button class="btn sm" data-act="bk">Guardar respaldo</button><label class="btn sm" style="cursor:pointer;background:var(--soft);color:var(--ink);display:grid;place-items:center;position:relative">Restaurar<input type="file" id="bkf" accept=".json,application/json" style="position:absolute;opacity:0;width:1px;height:1px;min-height:0;padding:0"></label></div></div></section>`}
async function saveBackup(){
  const data={};COLS.forEach(c=>data[c]=all(c));
  const f=new File([JSON.stringify({app:APP,v:1,fecha:today(),data})],`respaldo-${APP}-${today()}.json`,{type:'application/json'});
  try{
    if(IOS&&navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f]});
    else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
    try{localStorage.setItem('respaldo-'+APP,today())}catch(e){}
    view();toast('Respaldo creado');
  }catch(e){if(e.name!=='AbortError')toast('No se pudo crear el respaldo')}
}
function replaceAll(data){ // una sola transacción: o entra todo o no cambia nada
  return new Promise((ok,no)=>{const t=idb.transaction('docs','readwrite'),s=t.objectStore('docs');s.clear();
    for(const c of COLS)for(const o of data[c]||[])s.put(o,c+'/'+o.id);
    t.oncomplete=()=>{COLS.forEach(c=>{S[c]={};(data[c]||[]).forEach(o=>S[c][o.id]=o)});ok()};t.onabort=()=>no(t.error)})}
document.addEventListener('change',async e=>{if(e.target.id!=='bkf'||!e.target.files[0])return;
  const f=e.target.files[0];e.target.value='';let j;try{j=JSON.parse(await f.text())}catch(x){}
  if(!j||j.app!==APP||!j.data||!COLS.every(c=>!j.data[c]||Array.isArray(j.data[c])&&j.data[c].every(o=>o&&typeof o.id==='string')))return toast('Ese archivo no es un respaldo de esta app');
  if(mode!=='ok')return toast('No se puede guardar en este navegador');
  openForm('restore',null,j)});

// ---- Avisos
let tt,undoFn;
function toast(m,undo){clearTimeout(tt);undoFn=undo;const t=$('#toast');t.hidden=false;t.firstElementChild.textContent=m;t.lastElementChild.hidden=!undo;tt=setTimeout(()=>t.hidden=true,undo?7000:3500)}

// ---- Formularios
const forms={};let cur=null;
forms.restore=(id,j)=>({title:'Restaurar respaldo',ok:'Reemplazar mis datos',val:{},fields:[{n:'y',l:`Entiendo que el respaldo del ${esc(j.fecha)} reemplaza todo lo que hay ahora en la app.`,t:'check'}],
  save(v){if(!v.y)return'Marca la casilla para continuar.';const old={};COLS.forEach(c=>old[c]=all(c));
    replaceAll(j.data).then(()=>{view();toast('Respaldo restaurado',()=>replaceAll(old).then(view))}).catch(failed)}});
function field(f,v){
  const id='f_'+f.n,x=v??f.d??'';
  if(f.t==='html')return `<div data-f="${f.n}">${f.html}</div>`;
  if(f.t==='quick')return `<div data-f="${f.n}"><textarea id="${id}" class="qt" aria-label="${f.l}" placeholder="${esc(f.p)}">${esc(x)}</textarea>${f.x||''}<div id="qp" aria-live="polite" style="margin-top:10px"></div></div>`;
  const opt=(o,s)=>{const[a,b,c]=Array.isArray(o)?o:[o,o];return s(a,b,c)};
  let h;
  if(f.t==='check')return `<label class="ck" data-f="${f.n}"><input type="checkbox" id="${id}" ${x?'checked':''}><span>${f.l}</span></label>`;
  if(f.t==='pick'||f.t==='days'){const o=f.t==='days'?WEEK.map(i=>[i,DAYS[i]]):f.o,ty=f.t==='days'?'checkbox':'radio';
    return `<div class="f" role="group" aria-label="${f.l}" data-f="${f.n}"><span>${f.l}</span><div class="chips">${o.map(q=>opt(q,(a,b,c)=>`<label><input type="${ty}" name="${id}" id="${id}_${a}" value="${esc(a)}" ${(f.t==='days'?(x||[]).includes(a):x===a)?'checked':''}>${c||''}${esc(b)}</label>`)).join('')}</div></div>`}
  if(f.t==='ex')return `<div class="f" data-f="${f.n}"><span>${f.l}</span><div class="x sub"><span>Nombre</span><span>Series</span><span>Reps</span></div><div id="${id}">${(x.length?x:[{}]).map(exRow).join('')}</div><button type="button" class="btn alt sm" data-act="exAdd">Agregar ejercicio</button></div>`;
  if(f.t==='select')h=`<select id="${id}">${f.o.map(q=>opt(q,(a,b)=>`<option value="${esc(a)}" ${a===x?'selected':''}>${esc(b)}</option>`)).join('')}</select>`;
  else if(f.t==='area')h=`<textarea id="${id}" placeholder="${esc(f.p||'')}">${esc(x)}</textarea>`;
  else{const m=f.t==='money';h=`<input id="${id}" type="${m?'text':f.t||'text'}" ${m?'inputmode="decimal"':''} autocomplete="off" placeholder="${esc(f.p||'')}" value="${esc(x)}">`}
  return `<label class="f" data-f="${f.n}"><span>${f.l}</span>${h}${f.h?`<small class="sub">${f.h}</small>`:''}</label>`;
}
const exRow=e=>`<div class="x"><input aria-label="Ejercicio" value="${esc(e.name)}" placeholder="Sentadilla"><input aria-label="Series" inputmode="numeric" value="${esc(e.sets??3)}"><input aria-label="Repeticiones" inputmode="numeric" value="${esc(e.reps??10)}"><button type="button" data-act="exDel" aria-label="Quitar ejercicio">✕</button></div>`;
function gather(){const o={};for(const f of cur.fields){const id='f_'+f.n;
  o[f.n]=f.t==='html'?'':f.t==='check'?$('#'+id).checked:f.t==='pick'?document.querySelector(`[name=${id}]:checked`)?.value??'':f.t==='days'?[...document.querySelectorAll(`[name=${id}]:checked`)].map(e=>+e.value):f.t==='ex'?[...$('#'+id).children].map(r=>{const i=r.querySelectorAll('input');return{name:i[0].value.trim(),sets:Math.min(20,Math.max(1,num(i[1].value)|0)),reps:Math.max(1,num(i[2].value)|0)}}).filter(e=>e.name):$('#'+id).value.trim()}
  return o}
function gate(){const v=gather();for(const f of cur.fields)if(f.if)document.querySelector(`#frm [data-f="${f.n}"]`).hidden=!f.if(v);if(cur.live)cur.live(v)}
function openForm(key,id,arg,vals){
  const s=forms[key](id,arg);cur={...s,key,id,arg};const v=vals||s.val||{};
  $('#frm').innerHTML=`<div class="top"><h2>${esc(s.title)}</h2><button type="button" data-act="close" aria-label="Cerrar" style="width:44px;font-size:20px">✕</button></div>${s.fields.map(f=>field(f,v[f.n])).join('')}<p class="err" role="alert" hidden></p><div class="row"><button class="btn">${esc(s.ok||'Guardar')}</button>${s.del?'<button type="button" class="del" data-act="formDel">Eliminar</button>':''}</div>`;
  gate();if(!$('#dlg').open)$('#dlg').showModal();$('#dlg').scrollTop=0;if(s.focus)$('#f_'+s.focus).focus();
}
$('#frm').addEventListener('input',()=>cur&&gate());
$('#frm').addEventListener('submit',e=>{e.preventDefault();const r=cur.save(gather());
  if(typeof r==='string'){const p=$('#frm .err');p.textContent=r;p.hidden=false;return}
  if(r===false)return;$('#dlg').close();view()});
$('#dlg').addEventListener('close',()=>cur=null);
$('#dlg').addEventListener('click',e=>{if(e.target===$('#dlg'))$('#dlg').close()});

// ---- Acciones por botón: data-act="nombre"
const acts={
  bk:saveBackup,tab:d=>{tab=d.id;view();scrollTo(0,0)},form:d=>openForm(d.key,d.id,d.arg),close:()=>$('#dlg').close(),
  formDel:()=>{const f=cur.del;$('#dlg').close();f();view()},
  exAdd:()=>$('#f_ex').insertAdjacentHTML('beforeend',exRow({})),exDel:(d,el)=>el.parentElement.remove(),
  undo:()=>{$('#toast').hidden=true;undoFn&&undoFn();view()}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&acts[b.dataset.act])acts[b.dataset.act](b.dataset,b)});
function remove(c,id,msg){const o=S[c][id];if(o&&drop(c,id))toast(msg,()=>put(c,o))}
