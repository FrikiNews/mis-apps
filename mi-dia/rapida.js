// Captura rápida: convierte líneas de texto en actividades, comidas, ejercicios y súper.
const DT='lun(?:es)?|mar(?:tes)?|mie(?:rcoles)?|jue(?:ves)?|vie(?:rnes)?|sab(?:ado)?s?|dom(?:ingo)?s?',DI=['dom','lun','mar','mie','jue','vie','sab'],ALL=[0,1,2,3,4,5,6];
const di=s=>DI.indexOf(s.slice(0,3)),span=(a,b)=>{const r=[];for(let i=a;;i=(i+1)%7){r.push(i);if(i===b)return r}};
function cutDays(L){let m;
  if(L.cut(/\b(?:todos los dias|diario|diariamente|l ?[-a] ?d)\b/))return ALL;
  if(L.cut(/\b(?:entre semana|l ?(?:-|a) ?v)\b/))return[1,2,3,4,5];
  if(L.cut(/\b(?:los )?fin(?:es)? de semana\b/))return[0,6];
  if(m=L.cut(new RegExp(`(?:\\bde )?\\b(${DT})\\s?(?:-|a|al)\\s?(${DT})\\b`)))return span(di(m[1]),di(m[2]));
  const r=[];while(m=L.cut(new RegExp(`(?:\\b(?:y|el|los) |, ?)?\\b(${DT})\\b`)))r.push(di(m[1]));return[...new Set(r)]}
function parseDay(txt){
  const ls=txt.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,300),out=[];let ctx=null,rut=null;const EX=/(\d\d?)\s?(?:x|×|series de)\s?(\d{1,3})\b/;
  ls.forEach((x,i)=>{const L=new Line(x);let m;
    if(m=L.cut(/^\s*(?:lista del )?super\s*:?\s+/)){L.t.split(',').map(s=>s.trim()).filter(Boolean).forEach(n=>out.push({t:'sup',name:cap(n)}));return}
    if(m=L.cut(EX)){const name=L.name();if(!name)return out.push({t:'err',name:x,why:'Falta el ejercicio'});if(!rut){rut={t:'rut',name:'Mi rutina',days:[],ex:[]};out.push(rut)}rut.ex.push({name,sets:Math.min(20,Math.max(1,+m[1])),reps:Math.max(1,+m[2])});return}
    let time='';
    if(m=L.cut(/(?:\ba las? )?\b(\d\d?)(?::(\d\d))?\s?(am|pm|a\.m\.|p\.m\.)/)){const h=+m[1]%12+(m[3][0]==='p'?12:0);time=pad(h)+':'+(m[2]||'00')}
    else if(m=L.cut(/(?:\ba las? )?\b(\d\d?):(\d\d)\b(?:\s?hrs?\b)?/))time=pad(m[1])+':'+m[2];
    if(time&&(+time.slice(0,2)>23||+time.slice(3)>59))return out.push({t:'err',name:x,why:'La hora no existe'});
    const nextEx=!time&&ls[i+1]&&EX.test(strip(ls[i+1])),days=cutDays(L);
    if(!time&&(m=L.cut(/^[\s:,]*(desayuno|almuerzo|comida|cena|snack|colacion)\b\s*:?/))){const slot={almuerzo:'Comida',colacion:'Snack'}[m[1]]||cap(m[1]),name=L.name();return out.push(name?{t:'meal',slot,name,days:days.length?days:ctx||ALL}:{t:'err',name:x,why:'Falta qué vas a comer'})}
    const name=L.name();
    if(nextEx){rut={t:'rut',name:name||'Mi rutina',days,ex:[]};return out.push(rut)}
    if(!name){if(days.length)ctx=days;else out.push({t:'err',name:x,why:'Falta el nombre'});return}
    out.push({t:'block',name,time,days:days.length?days:ALL})});
  return out}
const dl=d=>d.length===7?'todos los días':d.length?WEEK.filter(i=>d.includes(i)).map(i=>DAYS[i]).join(', '):'sin día fijo';
let qoff=new Set();
const same=(c,n,f=()=>true)=>all(c).find(o=>strip(o.name)===strip(n)&&f(o));
function previewDay(v){const l=parseDay(v.txt),n=l.filter((r,i)=>r.t!=='err'&&!qoff.has(i+r.name)).length;$('#frm .row .btn').textContent=n?`Guardar ${n}`:'Guardar';
  $('#qp').innerHTML=l.map((r,i)=>r.t==='err'?`<div class="q"><span></span><span><b>${esc(r.name)}</b><span class="late">${r.why}</span></span></div>`:`<label class="q ${qoff.has(i+r.name)?'off':''}"><input type="checkbox" data-qd="${esc(i+r.name)}" ${qoff.has(i+r.name)?'':'checked'}><span><b>${esc(r.name)}</b><span class="sub">${r.t==='block'?`${r.time?r.time+', ':''}${dl(r.days)}`:r.t==='meal'?`${r.slot}, ${dl(r.days)}`:r.t==='rut'?`${dl(r.days)}: ${r.ex.map(e=>`${esc(e.name)} ${e.sets}×${e.reps}`).join(', ')}`:''}</span></span><span class="sub">${{block:'Actividad',meal:'Comida',rut:'Rutina de gym',sup:'Súper'}[r.t]}</span></label>`).join('')}
document.addEventListener('change',e=>{const k=e.target.dataset.qd;if(k){e.target.checked?qoff.delete(k):qoff.add(k);previewDay(gather())}});
const EJ={dia:'6:30 Levantarme L-V\n7:00 Clases L-V\n15:00 Comer\n16:00 Tarea L-V\n18:00 Gym lun mie vie\n22:30 Dormir',comidas:'desayuno: huevo con frijoles\ncomida: pollo con arroz\ncena L-V: quesadillas\nsab dom cena: libre\nsúper: huevo, frijol, pollo, arroz, tortillas',gym:'Pecho y tríceps lun\nPress de banca 4x10\nPress inclinado 3x12\nFondos 3x10\nEspalda y bíceps mie\nDominadas 4x8\nRemo con barra 4x10\nCurl de bíceps 3x12\nPierna vie\nSentadilla 4x10\nPeso muerto rumano 4x10\nPrensa 3x12'};
acts.ej=d=>{$('#f_txt').value=EJ[d.id];qoff.clear();previewDay(gather())};
forms.quick=(id,arg)=>{qoff=new Set();const k=arg||({comidas:'comidas',gym:'gym'}[tab]||'dia');return{title:'Captura rápida',focus:'txt',fields:[{n:'txt',l:'Una cosa por línea',t:'quick',p:EJ[k],
  x:'<p class="sub" style="margin:8px 0">Escribe, pega o dicta con el micrófono del teclado. También puedes partir de un ejemplo y cambiarlo:</p><div class="chips"><button type="button" class="chip" data-act="ej" data-id="dia">Mi día</button><button type="button" class="chip" data-act="ej" data-id="comidas">Comidas</button><button type="button" class="chip" data-act="ej" data-id="gym">Gym</button></div>'}],live:previewDay,
  save(v){const l=parseDay(v.txt).filter((r,i)=>r.t!=='err'&&!qoff.has(i+r.name));if(!l.length)return'Escribe al menos una línea.';const old=new Map();
    const w=(c,o)=>{const q=c+'/'+o.id;if(!old.has(q))old.set(q,[c,o.id,S[c][o.id]]);return put(c,o)};
    for(const[i,r]of l.entries()){const id=uid()+pad(i);let ok=true;
      if(r.t==='block'){const e=same('blocks',r.name,o=>(o.time||'')===r.time);ok=w('blocks',{id:e?e.id:id,name:r.name,time:r.time,days:r.days})}
      else if(r.t==='meal')r.days.forEach(d=>ok=w('plan',{...(S.plan['d'+d]||{}),id:'d'+d,[r.slot]:r.name})&&ok);
      else if(r.t==='rut'){const e=same('rut',r.name);ok=w('rut',{id:e?e.id:id,name:r.name,days:r.days.length||!e?r.days:e.days,ex:r.ex})}
      else if(!same('super',r.name,o=>!o.done))ok=w('super',{id,name:r.name,done:false});
      if(!ok)return false}
    toast(`${l.length} ${l.length===1?'cosa guardada':'cosas guardadas'}`,()=>old.forEach(([c,i,o])=>o?put(c,o):drop(c,i)))}}};
