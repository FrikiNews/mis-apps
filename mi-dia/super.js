// Arma la lista del súper con las comidas planeadas. Lo que corriges de un platillo se recuerda.
const PLATO=[[/\bquesadillas?\b/,'Tortillas, Queso'],[/\b(?:tacos?|flautas|burritos?)\b/,'Tortillas, Cebolla, Cilantro, Limón'],[/\btostadas?\b/,'Tostadas, Lechuga, Crema'],[/\bchilaquiles\b/,'Tortillas, Salsa, Queso, Crema'],[/\benchiladas?\b/,'Tortillas, Salsa, Queso, Crema'],[/\bmolletes?\b/,'Pan, Frijoles, Queso'],[/\b(?:sandwich(?:es)?|sandwiches|tortas?)\b/,'Pan, Tomate, Lechuga, Mayonesa'],[/\bhamburguesas?\b/,'Pan para hamburguesa, Carne molida, Queso, Tomate, Lechuga'],[/\bhot ?dogs?\b/,'Pan para hot dog, Salchichas'],[/\bensaladas?\b/,'Lechuga, Tomate, Pepino'],[/\b(?:espagueti|spaghetti|pasta)s?\b/,'Pasta, Puré de tomate'],[/\b(?:licuados?|batidos?)\b/,'Leche'],[/\bcereal\b/,'Cereal, Leche'],[/\bavena\b/,'Avena, Leche'],[/\bhot ?cakes?\b/,'Harina para hot cakes, Huevo, Leche'],[/\bcaldo\b/,'Zanahoria, Papa, Calabacita'],[/\bceviche\b/,'Limón, Tomate, Cebolla, Tostadas'],[/\bpicadillo\b/,'Carne molida, Papa, Zanahoria, Puré de tomate'],[/\bsushi\b/,'Arroz, Alga nori, Pepino'],[/\bpizza\b/,'Pizza'],[/\ba la mexicana\b/,'Tomate, Cebolla, Chile'],[/\bomelet(?:te)?s?\b/,'Huevo'],[/\bguacamole\b/,'Aguacate, Tomate, Cebolla, Limón']];
const NADA=/^(?:libre|sobras|recalentado|fuera|nada|ayuno|lo que sea)$|\bcomer fuera\b|\brestaurante\b/;
const ikey=n=>strip(n).trim().replace(/s$/,'').replace(/e$/,'');
const items=t=>{const m=new Map();t.split(',').map(x=>x.trim()).filter(Boolean).forEach(x=>{const k=ikey(x);if(!m.has(k))m.set(k,cap(x))});return[...m.values()]};
function ingr(dish){
  const saved=S.platos[ 'p-'+strip(dish)];if(saved&&saved.ing)return saved.ing.join(', ');
  const out=[];
  dish.split(/,|\+|;|\n|\s+(?:con|y|e)\s+/i).forEach(p=>{const L=new Line(p);
    if(NADA.test(L.k.trim()))return;
    for(const[re,l]of PLATO)if(L.cut(re))out.push(...l.split(', '));
    L.cut(/\b(?:a la plancha|al horno|al vapor|a la parrilla|al gusto|asad[oa]s?|hervid[oa]s?|cocid[oa]s?|frit[oa]s?|guisad[oa]s?|revuelt[oa]s?|estrellad[oa]s?|empanizad[oa]s?|desebrad[oa]s?|picad[oa]s?)\b/);
    L.cut(/^\s*(?:\d+(?:[.,/]\d+)?\s*(?:g|gr|gramos|kg|ml|l|pzas?|piezas?|tazas?|latas?|rebanadas?)?|una?s?|media|poco|algo)\s+(?:de\s+)?(?:tazas? de |latas? de |rebanadas? de |plato de |vaso de )?/);
    const n=L.name().replace(/^(?:de|del)\s+/i,'');if(n)out.push(cap(n))});
  return items(out.join(', ')).join(', ')}
let sg=null;
function dishes(scope){const t=wd(today()),ds=scope==='resto'?span(t,0):WEEK,m=new Map();
  ds.forEach(d=>{const p=S.plan['d'+d]||{};SLOT.forEach(s=>{const n=(p[s]||'').trim();if(!n)return;const k=strip(n);if(!m.has(k))m.set(k,{k,n,times:0,days:new Set()});const x=m.get(k);x.times++;x.days.add(d)})});return[...m.values()]}
function gather2(){const m=new Map();sg.l.forEach(x=>items(sg.ed[x.k]??ingr(x.n)).forEach(i=>{const k=ikey(i);if(!m.has(k))m.set(k,{k,name:i,n:0});m.get(k).n+=x.times}));
  return[...m.values()].sort((a,b)=>b.n-a.n||a.name.localeCompare(b.name)).map(r=>{const e=all('super').filter(x=>ikey(x.name)===r.k).sort((a,b)=>a.done-b.done)[0];return{...r,e,on:sg.sel[r.k]??!(e&&e.done)}})}
function liveSuper(v){if(v.scope!==sg.scope||!$('#sgd').childElementCount){sg.scope=v.scope;sg.l=dishes(v.scope);
    $('#sgd').innerHTML=sg.l.map((x,i)=>`<label class="f" style="margin-bottom:12px"><span>${esc(x.n)} <span class="sub" style="font-weight:400">${dl([...x.days])}</span></span><input id="sg${i}" data-sg="${esc(x.k)}" autocomplete="off" placeholder="Sin ingredientes" value="${esc(sg.ed[x.k]??ingr(x.n))}"></label>`).join('')||'<p class="sub">No hay comidas planeadas en esos días.</p>'}
  const l=gather2(),n=l.filter(r=>r.on).length;$('#frm>.row .btn').textContent=n?`Poner ${n} en mi lista`:'Poner en mi lista';
  $('#sgl').innerHTML=l.map(r=>`<label class="q ${r.on?'':'off'}"><input type="checkbox" data-sgk="${esc(r.k)}" ${r.on?'checked':''}><span><b>${esc(r.name)}</b>${r.e?`<span class="sub">${r.e.done?'Ya lo compraste':'Ya está en tu lista'}</span>`:''}</span><span class="sub">${r.n} ${r.n===1?'comida':'comidas'}</span></label>`).join('')}
document.addEventListener('input',e=>{const d=e.target.dataset;if(d.sg!==undefined&&sg)sg.ed[d.sg]=e.target.value;if(d.sgk!==undefined&&sg)sg.sel[d.sgk]=e.target.checked},true);
forms.superGen=()=>{sg={ed:{},sel:{},l:[]};return{title:'Súper con mis comidas',val:{scope:'semana'},live:liveSuper,fields:[
  {n:'scope',l:'Qué días',t:'pick',o:[['semana','Toda la semana'],['resto','De hoy al domingo']]},
  {n:'d',t:'html',html:'<div><h3 style="margin-bottom:4px">Ingredientes</h3><p class="sub" style="margin-bottom:12px">Corrige lo que haga falta, separado por comas. La próxima vez lo recuerdo.</p><div id="sgd"></div></div>'},
  {n:'l',t:'html',html:'<div><h3>Tu lista</h3><p class="sub" style="margin-bottom:6px">Desmarca lo que ya tienes en casa.</p><div id="sgl"></div></div>'}],
  save(){const l=gather2().filter(r=>r.on);if(!l.length)return'No hay nada marcado para tu lista.';const old=[];
    for(const[c,o]of[...sg.l.filter(x=>sg.ed[x.k]!==undefined).map(x=>['platos',{...(S.platos['p-'+x.k]||{}),id:'p-'+x.k,name:x.n,ing:items(sg.ed[x.k])}]),...l.map((r,i)=>['super',r.e?{...r.e,done:false,n:r.n}:{id:uid()+pad(i),name:r.name,done:false,n:r.n}])]){old.push([c,o.id,S[c][o.id]]);if(!put(c,o))return false}
    toast(`${l.length} ${l.length===1?'producto':'productos'} en tu lista`,()=>old.forEach(([c,i,o])=>o?put(c,o):drop(c,i)))}}};
acts.superGen=()=>all('plan').some(p=>SLOT.some(s=>p[s]))?openForm('superGen'):toast('Primero planea tus comidas de la semana');
