// Mapa: cada burbuja abre su propio mapa mental, y lo que agregas ahí es lo mismo que ves en el resto de la app.
const EXR=/(\d\d?)\s?(?:x|×|series de)\s?(\d{1,3})\b/;
const copy=o=>JSON.parse(JSON.stringify(o));
const byId=(a,b)=>a.id.localeCompare(b.id);
const one=t=>{const r=parseDay(t)[0];return r&&r.t==='err'?(toast(r.why),null):r};
const T={
  rutina:{name:'Rutina',ic:'lista',go:'hoy',ph:'7am Clases L-V',top:'Agregar actividad',
    br:()=>all('blocks').filter(b=>!b.date||b.date>=today()).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99')).map(b=>({id:b.id,name:b.name,sub:[b.time,b.date?fdate(b.date):b.days.length===7?'diario':dl(b.days)].filter(Boolean).join(' · ')})),
    add(t){const r=one(t);if(!r)return;if(r.t!=='block')return toast('Escribe una actividad, por ejemplo: 7am Clases L-V');return['blocks',{id:uid(),name:r.name,time:r.time,days:r.days,...(r.date?{date:r.date}:{})}]},
    tap:b=>openForm('block',b)},
  gym:{name:'Gym',ic:'gym',go:'gym',ph:'Pierna lun jue',top:'Agregar rutina',phc:'Sentadilla 4x10',
    br:()=>all('rut').sort(byId).map(r=>({id:r.id,name:r.name,sub:r.days.length?dl(r.days):'',plus:1,ch:r.ex.map((e,i)=>({id:String(i),name:e.name,sub:`${e.sets}×${e.reps}`}))})),
    add(t){const L=new Line(t);if(EXR.test(L.k))return toast('Primero agrega la rutina, y luego toca su + para el ejercicio');const days=cutDays(L),name=L.name();if(!name)return toast('Falta el nombre de la rutina');return['rut',{id:uid(),name,days,ex:[]}]},
    addc(b,t){const L=new Line(t),m=L.cut(EXR),name=L.name();if(!name)return toast('Falta el ejercicio');const r=copy(S.rut[b]);r.ex.push({name,sets:m?Math.min(20,Math.max(1,+m[1])):3,reps:m?Math.max(1,+m[2]):10});return['rut',r]},
    tap:(b,c)=>c===undefined?openForm('rut',b):openForm('mex',b+'|'+c)},
  comidas:{name:'Comidas',ic:'plato',go:'comidas',ph:'cena: quesadillas',top:'Agregar a todos los días',phc:'comida: pollo con arroz',first:()=>String(wd(today())),
    br:()=>WEEK.map(d=>({id:String(d),name:DAYS[d],plus:1,pick:1,ch:SLOT.filter(s=>(S.plan['d'+d]||{})[s]).map(s=>({id:s,name:S.plan['d'+d][s],sub:s}))})),
    slot(t){const L=new Line(t),m=L.cut(/^\s*(desayuno|almuerzo|comida|cena|snack|colacion)\b\s*:?/);return[m&&({almuerzo:'Comida',colacion:'Snack'}[m[1]]||cap(m[1])),L.name()]},
    add(t){const[s,n]=this.slot(t);if(!s||!n)return toast('Escribe cuál comida es, por ejemplo: cena: tacos');return WEEK.map(d=>['plan',{...(S.plan['d'+d]||{}),id:'d'+d,[s]:n}])},
    addc(b,t){let[s,n]=this.slot(t);const p=S.plan['d'+b]||{};s=s||SLOT.find(x=>!p[x]);if(!n)return toast('Falta qué vas a comer');if(!s)return toast('Ese día ya está lleno. Toca una comida para cambiarla');return['plan',{...p,id:'d'+b,[s]:n}]},
    tap:(b,c)=>openForm('meal',c,b)},
  super:{name:'Súper',ic:'bolsa',go:'comidas',ph:'huevo, pollo, arroz',top:'Agregar productos',
    br:()=>all('super').sort((a,b)=>a.done-b.done||byId(a,b)).map(x=>({id:x.id,name:x.name,done:x.done})),
    add:t=>t.split(',').map(x=>x.trim()).filter(Boolean).map((n,i)=>['super',{id:uid()+pad(i),name:cap(n),done:false}]),
    tap:b=>openForm('sup',b)},
  habitos:{name:'Hábitos',ic:'ciclo',go:'hoy',ph:'',phc:'Leer 10 páginas',first:()=>'habits',
    br:()=>[['habits','Hábitos',x=>`${run(x.id)} d`],['streaks','Rachas',x=>`${Math.max(0,diff(today(),x.since))} días`]].map(([id,name,f])=>({id,name,plus:1,pick:1,ch:all(id).sort(byId).map(x=>({id:x.id,name:x.name,sub:f(x)}))})),
    addc:(b,t)=>[b,{id:uid(),name:cap(t),...(b==='streaks'?{since:today()}:{})}],
    tap:(b,c)=>openForm(b==='habits'?'habit':'streak',c)},
  metas:{name:'Metas',ic:'meta',ph:'',phc:'Ahorrar 20 mil',first:()=>ui.area||AREAS[0],
    br:()=>AREAS.map(a=>({id:a,name:a,plus:1,pick:1,ch:all('goals').filter(g=>g.area===a).sort((x,y)=>x.done-y.done||byId(x,y)).map(g=>({id:g.id,name:g.name,done:g.done}))})),
    addc:(b,t)=>['goals',{id:uid(),name:cap(t),area:b,done:false}],
    tap:(b,c)=>openForm('goal',c)}
};
PI.gym='M7 6v12M17 6v12M3 9v6M21 9v6M7 12h10';PI.bolsa='M5 8h14l-1 12H6zM9 8V6a3 3 0 016 0v2';PI.idea='M9 18h6M10 21h4M12 3a6 6 0 00-4 10c1 1 1 2 1 3h6c0-1 0-2 1-3a6 6 0 00-4-10z';
// Temas propios: ramas dentro de ramas, hasta 3 niveles
const walk=(l,id)=>{for(const n of l){if(n.id===id)return[l,n];const r=walk(n.ch||[],id);if(r)return r}};
const own=m=>({name:m.name,ic:'idea',ph:'Una idea',top:'Agregar rama',phc:'Una idea más',mine:m.id,
  br:()=>{const f=(l,k)=>l.map(n=>({id:n.id,name:n.t,plus:k<2,ch:f(n.ch||[],k+1)}));return f(S.maps[m.id].nodes,0)},
  add:t=>['maps',{...S.maps[m.id],nodes:[...S.maps[m.id].nodes,{id:uid(),t:cap(t),ch:[]}]}],
  addc(b,t){const o=copy(S.maps[m.id]);walk(o.nodes,b)[1].ch.push({id:uid(),t:cap(t),ch:[]});return['maps',o]},
  tap:(b,c)=>openForm('node',m.id+'|'+(c??b))});
const topic=k=>T[k]||(S.maps[k]&&own(S.maps[k]));
const topics=()=>[...Object.keys(T),...all('maps').sort(byId).map(m=>m.id)];
const count=l=>l.reduce((n,b)=>n+(b.pick?0:1)+count(b.ch||[]),0);
const mic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${PI[k]}"/></svg>`;

function rootMap(){const ks=topics(),n=ks.length+(all('maps').length<5?1:0),R=126,r=Math.min(41,R*Math.sin(Math.PI/n)-4),pos=i=>{const a=i/n*Math.PI*2-Math.PI/2;return[+(170+R*Math.cos(a)).toFixed(1),+(170+R*Math.sin(a)).toFixed(1)]},mx=r>36?11:9;
  const two=s=>{const o=[''];s.split(' ').forEach(w=>{const l=o.length-1;if(!o[l])o[l]=w;else if((o[l]+' '+w).length<=mx)o[l]+=' '+w;else o.push(w)});return o.slice(0,2).map((x,i)=>x.length>mx||(i===1&&o.length>2)?x.slice(0,mx-1)+'…':x)};
  const nm=cfg().mapName||'Mi vida',c=two(nm);
  return `<section class="orb w2"><svg viewBox="0 -12 340 352" role="group" aria-label="Mapa de ${esc(nm)}"><defs><radialGradient id="sun"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#ffd9bd"/></radialGradient><radialGradient id="halo"><stop offset="0" stop-color="#ff9a55" stop-opacity=".75"/><stop offset="1" stop-color="#ff9a55" stop-opacity="0"/></radialGradient></defs>
  ${Array.from({length:n},(_,i)=>{const[x,y]=pos(i);return`<path d="M170 170L${x} ${y}" stroke="#ffd9bd" stroke-opacity=".6" stroke-dasharray="4 4"/>`}).join('')}<circle cx="170" cy="170" r="86" fill="url(#halo)"/>
  <g role="button" tabindex="0" class="ct" data-act="form" data-key="mapName" aria-label="${esc(nm)}, cambiar nombre"><circle cx="170" cy="170" r="46" fill="url(#sun)"/>${c.map((l,i)=>`<text class="c1" x="170" y="${177+(i-(c.length-1)/2)*21}">${esc(l)}</text>`).join('')}</g>
  ${ks.map((k,i)=>{const t=topic(k),[x,y]=pos(i),q=count(t.br()),w=two(t.name);return`<g class="nd" role="button" tabindex="0" data-act="mopen" data-id="${esc(k)}" aria-label="${esc(t.name)}, ${q}"><circle cx="${x}" cy="${y}" r="${r}"/><circle class="dot" cx="${x}" cy="${y-r}" r="11"/><svg x="${x-7}" y="${y-r-7}" width="14" height="14" viewBox="0 0 24 24"><path d="${PI[t.ic]}" fill="none" stroke="#3a1505" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/></svg>${w.map((l,j)=>`<text x="${x}" y="${y+3+(j-(w.length-1)/2)*14}">${esc(l)}</text>`).join('')}<text class="c2" x="${x}" y="${y+18+(w.length-1)*6}">${q||'Empezar'}</text></g>`}).join('')}
  ${n>ks.length?(()=>{const[x,y]=pos(n-1);return`<g class="nd new" role="button" tabindex="0" data-act="form" data-key="topic" aria-label="Agregar un tema"><circle cx="${x}" cy="${y}" r="${r}"/><text x="${x}" y="${y+2}" style="font-size:26px">+</text><text class="c2" x="${x}" y="${y+19}">Tema</text></g>`})():''}</svg><p class="sub" style="text-align:center;padding:0 10px 10px">Toca una burbuja para abrirla y meter cosas. Toca el centro para cambiarle el nombre.</p></section>`}

function mapaView(){const k=ui.map,t=k&&topic(k);if(!t){delete ui.map;return `<header class="hero"><div class="wrap"><div class="top"><h1>Mapa</h1></div></div></header><main class="wrap bento">${rootMap()}${heat()}</main>`}
  return `<header class="hero"><div class="wrap"><div class="top"><button class="tod" style="padding:0" data-act="mback">‹ Mapa</button>${t.go?`<button class="tod" data-act="tab" data-id="${t.go}">Abrir ${{hoy:'Hoy',gym:'Gym',comidas:'Comidas'}[t.go]}</button>`:t.mine?`<button class="tod" data-act="form" data-key="topic" data-id="${esc(k)}">Editar tema</button>`:''}</div><div class="scr mchips">${topics().map(x=>`<button class="chip" aria-pressed="${x===k}" data-act="mopen" data-id="${esc(x)}">${mic(topic(x).ic)}${esc(topic(x).name)}</button>`).join('')}</div>
  <div class="madd"><p class="sub" id="mto"></p><div class="ask"><input id="madd" autocomplete="off" enterkeyhint="done" aria-label="Agregar al mapa"><button class="btn" data-act="mgo" aria-label="Agregar">+</button></div></div></div></header>
  <main class="wrap bento"><section class="w2 mm"><div id="mapbox"></div></section>${k==='metas'?wheelView():''}</main>`}
function drawMap(anim){const x=$('#mapbox');if(!x)return;const t=topic(ui.map),B=t.br(),find=l=>{for(const b of l){if(b.id===ui.mp)return b;const r=find(b.ch||[]);if(r)return r}},P=(t.addc&&ui.mp!==undefined&&find(B))||null;
  if(!P)ui.mp=undefined;if(!P&&t.first){ui.mp=t.first();return drawMap(anim)}
  $('#mto').innerHTML=P?`Agregar en <b>${esc(P.name)}</b>${t.add?` <button data-act="mtop">${esc(t.top)}</button>`:''}`:esc(t.top);$('#madd').placeholder=P?t.phc:t.ph;
  const node=(b,k,root)=>`<div class="nb" data-k="${k}"><div class="nl"><button class="pill k${k} ${b.done?'done':''} ${ui.mp===b.id?'sel':''}" data-act="${b.pick?'mplus':'mtap'}" data-b="${esc(k?root:b.id)}" ${k?`data-c="${esc(b.id)}"`:''} data-id="${esc(b.id)}"><b>${esc(b.name)}</b>${b.sub?`<small>${esc(b.sub)}</small>`:''}</button>${b.plus?`<button class="pl" data-act="mplus" data-id="${esc(b.id)}" aria-label="Agregar en ${esc(b.name)}">+</button>`:''}</div>${(b.ch||[]).length?`<div class="kids">${b.ch.map(c=>node(c,k+1,root||b.id)).join('')}</div>`:''}</div>`;
  const cols=[[],[]],w=[0,0];B.forEach(b=>{const i=w[0]<=w[1]?0:1;cols[i].push(node(b,0));w[i]+=1.300+count(b.ch||[])});
  x.className=anim?'in':'';x.innerHTML=`<svg class="wires" aria-hidden="true"></svg><button class="hub" data-act="mback" aria-label="Volver al mapa">${mic(t.ic)}<b style="font-size:${Math.min(23,Math.floor(210/Math.max(...t.name.split(' ').map(w=>w.length))))}px">${esc(t.name)}</b></button>${B.length?`<div class="cols2"><div class="L">${cols[0].join('')}</div><div class="Rr">${cols[1].join('')}</div></div>`:`<p class="sub" style="text-align:center;padding:26px 10px 10px">Está vacío. Escribe arriba, por ejemplo: <b>${esc(t.ph)}</b></p>`}`;wires()}
function wires(){const x=$('#mapbox'),s=x&&x.querySelector('.wires');if(!s)return;const o=x.getBoundingClientRect(),z=o.width/x.offsetWidth||1,R=e=>{const r=e.getBoundingClientRect();return{l:(r.left-o.left)/z,r:(r.right-o.left)/z,t:(r.top-o.top)/z,b:(r.bottom-o.top)/z}},h=R(x.querySelector('.hub')),cx=(h.l+h.r)/2;let d='',e='';
  s.setAttribute('width',x.offsetWidth);s.setAttribute('height',x.offsetHeight);
  x.querySelectorAll('.nb').forEach(n=>{const p=R(n.querySelector('.pill')),y=(p.t+p.b)/2,left=!!n.closest('.L');
    if(n.dataset.k==='0'){const px=left?p.r:p.l;d+=`M${cx} ${h.b-4}C${cx} ${Math.min(y,h.b+50)} ${cx} ${y} ${px} ${y}`}
    else{const q=R(n.parentElement.closest('.nb').querySelector('.pill')),ax=left?q.r-15:q.l+15,px=left?p.r:p.l;e+=`M${ax} ${q.b}V${y-9}Q${ax} ${y} ${px} ${y}`}});
  s.innerHTML=`<path d="${d}"/><path class="e" d="${e}"/>`}
addEventListener('resize',wires);if(document.fonts)document.fonts.ready.then(()=>wires());

function wheelView(){const W=cfg().wheel||{},s=ui.area||AREAS[0],set=AREAS.filter(a=>W[a]),low=[...set].sort((a,b)=>W[a]-W[b])[0],poly=AREAS.map((a,i)=>at(i,(W[a]||0)*10,130).join()).join(' ');
  return `<section class="w2">${lb('red','Rueda de vida')}<svg viewBox="-72 0 404 262" class="rad" role="img" aria-label="${set.map(a=>a+' '+W[a]).join(', ')||'Sin calificar'}">${[33,66,100].map(r=>`<polygon points="${AREAS.map((_,i)=>at(i,r,130).join()).join(' ')}" fill="none" stroke="#fff" stroke-opacity=".16"/>`).join('')}${set.length?`<polygon points="${poly}" fill="#ff8a3d" fill-opacity=".45" stroke="#fff3ea" stroke-width="2" stroke-linejoin="round"/>`:''}${AREAS.map((a,i)=>{const[x,y]=at(i,117,130),c=i%4===0?'middle':i<4?'start':'end';return`<text x="${x}" y="${+y+4}" text-anchor="${c}">${a} ${W[a]||''}</text>`}).join('')}</svg><label class="f"><span class="top"><span>¿Cómo va ${s} hoy?</span><span class="big2" id="wv">${W[s]||'–'}</span></span><input type="range" id="wr" min="1" max="10" step="1" value="${W[s]||5}" aria-label="Calificación de ${s}, del 1 al 10"></label><p class="sub">${low&&set.length===AREAS.length?`Lo más bajo es ${low}. Empieza por ahí.`:'Toca un área en el mapa de arriba para calificarla.'}</p></section>`}

const mput=l=>{l=Array.isArray(l[0])?l:[l];const old=[];for(const[c,o]of l){old.push([c,o.id,S[c][o.id]]);if(!put(c,o))return null}return()=>old.forEach(([c,i,o])=>o?put(c,o):drop(c,i))};
Object.assign(acts,{
  mopen:d=>{ui.map=d.id;ui.mp=undefined;view();drawMap(true);scrollTo(0,0)},
  mback:()=>{delete ui.map;view();scrollTo(0,0)},
  mplus:d=>{ui.mp=d.id;if(ui.map==='metas'){ui.area=d.id;view()}drawMap();$('#madd').focus()},
  mtop:()=>{const t=topic(ui.map),f=t.first;t.first=null;ui.mp=undefined;drawMap();t.first=f;$('#madd').focus()},
  mtap:d=>topic(ui.map).tap(d.b,d.c),
  mgo:()=>{const i=$('#madd'),v=i.value.trim(),t=topic(ui.map);i.focus();if(!v)return;const l=ui.mp!==undefined&&t.addc?t.addc(ui.mp,v):t.add?t.add(v):null;if(!l||!l.length)return;const undo=mput(l);if(!undo)return;i.value='';const top=ui.mp===undefined,f=t.first;if(top)t.first=null;drawMap();t.first=f;toast('Agregado',()=>{undo();view()})}
});
document.addEventListener('keydown',e=>{if(e.target.id==='madd'&&e.key==='Enter'){e.preventDefault();acts.mgo()}else if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('g[role=button]')){e.preventDefault();const d=e.target.dataset;acts[d.act](d)}});

forms.mapName=()=>({title:'Nombre del mapa',focus:'n',val:{n:cfg().mapName||'Mi vida'},fields:[{n:'n',l:'Nombre'}],save(v){if(!v.n)return'Escribe un nombre.';return put('cfg',{...cfg(),mapName:v.n.slice(0,24)})?undefined:false}});
forms.topic=id=>{const m=S.maps[id];return{title:m?'Editar tema':'Nuevo tema',focus:m?'':'n',val:m?{n:m.name}:{},fields:[{n:'n',l:'Nombre',p:'Transportista, viajes, negocio…'}],save(v){if(!v.n)return'Escribe un nombre.';const o=m?{...m,name:v.n}:{id:'m'+uid(),name:v.n,nodes:[]};if(!put('maps',o))return false;ui.map=o.id;ui.mp=undefined},del:m&&(()=>{delete ui.map;remove('maps',id,'Tema eliminado')})}};
forms.node=key=>{const[m,id]=key.split('|'),o=S.maps[m],n=walk(o.nodes,id)[1];return{title:'Editar rama',val:{n:n.t},fields:[{n:'n',l:'Texto'}],save(v){if(!v.n)return'Escribe algo.';const c=copy(o);walk(c.nodes,id)[1].t=v.n;return put('maps',c)?undefined:false},del:()=>{const c=copy(o),[l,x]=walk(c.nodes,id);l.splice(l.indexOf(x),1);if(put('maps',c))toast('Rama eliminada',()=>put('maps',o))}}};
forms.mex=key=>{const[r,i]=key.split('|'),o=S.rut[r],e=o.ex[i];return{title:'Editar ejercicio',val:e,fields:[{n:'name',l:'Ejercicio'},{n:'sets',l:'Series',t:'money'},{n:'reps',l:'Repeticiones',t:'money'}],save(v){if(!v.name)return'Escribe el ejercicio.';const c=copy(o);c.ex[i]={name:v.name,sets:Math.min(20,Math.max(1,num(v.sets)|0)),reps:Math.max(1,num(v.reps)|0)};return put('rut',c)?undefined:false},del:()=>{const c=copy(o);c.ex.splice(i,1);if(put('rut',c))toast('Ejercicio eliminado',()=>put('rut',o))}}};
