/* ============================================================
   APEX STUDIO — app: state, UI, interactions, export
   ============================================================ */

const DEFAULTS = {
  model:'falcon-gt', paint:'sapphire', finish:'gloss', wheelDesign:'split5', wheelSize:20,
  spoiler:'none', splitter:'stock', skirts:'stock', diffuser:'stock',
  ride:'stock', camber:'zero', tint:'t30', stripes:'none', roof:'body', caliper:'red', glow:'off',
  induction:'na', intake:'stock', exhaust:'stock', headers:'stock', intercooler:'stock', cams:'stock',
  tune:'stock', fuel:'pump', ecu:'stock', battery:'stock', alternator:'stock', ignition:'stock',
  tires:'sport', brakes:'stock', suspension:'stock', weight:'stock', drivetrain:'stock',
  seats:'sport', dash:'leather', steering:'flat', screen:'wide', material:'leather', icolor:'black', ambient:'off'
};

const ICONS = {
  paint:'M12 3a9 9 0 100 18h1.5a2.5 2.5 0 002.5-2.5c0-.8-.4-1.3-.4-2 0-.8.7-1.5 1.5-1.5H19a3 3 0 003-3A9 9 0 0012 3z',
  wheel:'M12 3a9 9 0 100 18 9 9 0 000-18zm0 3.2v5.4m0 0l4.6 2.7M12 11.6L7.4 14.3M12 12v6',
  aero:'M3 15h13l5-3M3 11h10l4-3M3 19h7',
  stance:'M4 16h16M7 16V9m10 7V9M4 20h16M9 6l3-3 3 3',
  glass:'M4 6h16v9H4zM4 15l3 4h10l3-4',
  engine:'M6 9h3V6h6v3h3v7h-3v3H9v-3H6zM12 12v3',
  power:'M13 2L4 14h6l-1 8 9-12h-6z',
  electric:'M13 2L5 13h5l-1 9 8-11h-5z',
  chassis:'M12 4v16M5 8h14M5 16h14M8 4l8 16',
  seat:'M7 4h10v9H7zM5 13h14v7H5zM7 20v-4h10v4'
};
function icon(name, cls){ return `<svg viewBox="0 0 24 24" class="${cls||''}" aria-hidden="true"><path d="${ICONS[name]||ICONS.paint}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`; }

const state = {...DEFAULTS};
let currentCat = 'paint';
let view = 'exterior';
let airflowOn = true;
let prevSim = null;

const $ = s => document.querySelector(s);
const model = () => MODELS.find(m=>m.id===state.model) || MODELS[0];
const simOf = () => computeSim(model(), state);

/* ---------- URL state ---------- */
function encodeState(){
  const raw = JSON.stringify({m:state.model, s:state});
  return btoa(unescape(encodeURIComponent(raw))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function decodeState(h){
  try{
    const raw = decodeURIComponent(escape(atob(h.replace(/-/g,'+').replace(/_/g,'/'))));
    const o = JSON.parse(raw);
    if(o.m && MODELS.some(m=>m.id===o.m)) state.model = o.m;
    if(o.s) Object.keys(DEFAULTS).forEach(k=>{ if(o.s[k]!==undefined) state[k]=o.s[k]; });
  }catch(e){}
}

/* ---------- render ---------- */
function renderRail(){
  $('#rail').innerHTML = CATEGORIES.map(c=>{
    const changed = c.groups.some(g=> String(state[g.stateKey]) !== String(DEFAULTS[g.stateKey]));
    return `<button class="rail-item ${c.id===currentCat?'active':''} ${changed?'changed':''}" data-cat="${c.id}">
      ${icon(c.icon)}<span>${c.label}</span><i class="dot"></i></button>`;
  }).join('');
}

function effectPills(o){
  const p=[];
  const hp = (o.hpFlat||0) + (o.hpPct||0), tq = (o.tqFlat||0)+(o.tqPct||0);
  if(hp) p.push(`<span class="pill ${hp>0?'up':'down'}">${hp>0?'+':''}${hp}${o.hpPct?'%':' hp'}</span>`);
  if(tq) p.push(`<span class="pill ${tq>0?'up':'down'}">${tq>0?'+':''}${tq}${o.tqPct?'%':' nm'}</span>`);
  if(o.wt) p.push(`<span class="pill ${o.wt>0?'down':'up'}">${o.wt>0?'+':''}${o.wt} kg</span>`);
  if(o.airflow) p.push(`<span class="pill up">+${o.airflow}% air</span>`);
  if(o.df) p.push(`<span class="pill up">+${o.df} df</span>`);
  if(o.grip) p.push(`<span class="pill ${o.grip>0?'up':'down'}">${o.grip>0?'+':''}${o.grip}% grip</span>`);
  if(o.drag) p.push(`<span class="pill ${o.drag>0?'down':'up'}">${o.drag>0?'+':''}${o.drag.toFixed(3)} Cd</span>`);
  if(o.elec) p.push(`<span class="pill up">+${o.elec}% elec</span>`);
  if(o.accel && o.accel<1) p.push(`<span class="pill up">launch</span>`);
  return p.join('');
}

function swatch(o, kind){
  if(kind==='swatch') return `<span class="opt-swatch" style="background:linear-gradient(145deg,${lighten(o.hex,.28)},${o.hex} 55%,${darken(o.hex,.4)})"></span>`;
  if(kind==='wheel') return `<span class="opt-swatch wheel" style="background:linear-gradient(145deg,#2b313a,#0d1014)"></span>`;
  return `<span class="opt-swatch icon">${icon(currentCatIcon())}</span>`;
}
function currentCatIcon(){ return (CATEGORIES.find(c=>c.id===currentCat)||{}).icon || 'paint'; }

function renderPanel(){
  const cat = CATEGORIES.find(c=>c.id===currentCat);
  $('#catTitle').textContent = cat.title;
  $('#catSub').textContent = cat.sub;
  const total = cat.groups.reduce((n,g)=>n+g.options.length,0);
  $('#catCount').textContent = total + ' options';
  $('#options').innerHTML = cat.groups.map(g=>{
    const opts = g.options.map(o=>{
      const sel = String(state[g.stateKey]) === String(o.id);
      if(g.kind==='size'){
        return `<button class="size-chip ${sel?'on':''}" data-slot="${g.stateKey}" data-id="${o.id}">${o.name}</button>`;
      }
      return `<button class="opt ${sel?'selected':''}" data-slot="${g.stateKey}" data-id="${o.id}">
        ${swatch(o, g.kind)}
        <span class="opt-body">
          <span class="opt-name">${o.name}</span>
          <span class="opt-desc">${o.desc}</span>
          <span class="opt-meta">${effectPills(o)}</span>
        </span>
        <span class="opt-price ${o.price?'paid':''}">${o.price? '$'+fmt(o.price):'—'}</span>
      </button>`;
    }).join('');
    return `<div class="group"><h3 class="group-title">${g.title}</h3>
      <div class="${g.kind==='size'?'size-row':'opt-list'}">${opts}</div></div>`;
  }).join('');
}

function renderStage(){
  const m = model(), sim = simOf();
  let svg;
  if(view==='interior'){ svg = buildInterior(m, state); }
  else {
    svg = buildCar(m, state);
    if(airflowOn) svg = svg.replace('</svg>', airflowSVG(sim.airflow) + '</svg>');
  }
  const stage = $('#carStage');
  stage.classList.toggle('interior', view==='interior');
  stage.innerHTML = svg;

  const paint = PALETTE.find(p=>p.id===state.paint) || PALETTE[0];
  document.documentElement.style.setProperty('--paint-glow', hex2rgb(paint.hex).join(','));
  $('#carGlow').style.background = `radial-gradient(closest-side, rgba(${hex2rgb(paint.hex).join(',')},.42), transparent 75%)`;

  $('#modelBtnName').textContent = m.maker + ' ' + m.name;
  $('#segTag').textContent = m.segment;
  $('#driveTag').textContent = m.drive;
  $('#engineTag').textContent = m.eng.label;
  $('#plateName').textContent = $('#buildName').value || 'My build';
  $('#airBtn').style.display = view==='exterior' ? '' : 'none';
}

function renderGauges(){
  const sim = simOf();
  $('#gauges').innerHTML = buildGauges(model(), state, sim, prevSim);
  prevSim = sim;
}

function renderAll(){ renderRail(); renderPanel(); renderStage(); renderGauges(); saveHash(); }

function saveHash(){
  history.replaceState(null,'', '#'+encodeState());
}

/* ---------- toast ---------- */
let toastT;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(()=>t.classList.remove('show'), 2200);
}

/* ---------- model modal ---------- */
function renderModal(){
  const grid = $('#modelGrid');
  grid.innerHTML = MODELS.map(m=>{
    const st = {...DEFAULTS, model:m.id, paint:m.paint, finish:'metallic'};
    const thumb = buildCar(m, st).replace('viewBox="0 0 1000 470"','viewBox="120 120 800 300"');
    return `<button class="model-card ${m.id===state.model?'on':''}" data-model="${m.id}">
      ${thumb}
      <div class="model-card-body">
        <div class="model-card-name">${m.maker} ${m.name}</div>
        <div class="model-card-seg">${m.segment} · ${m.drive}</div>
        <div class="model-card-spec"><span><b>${m.eng.hp}</b> hp</span><span><b>${m.eng.tq}</b> nm</span><span><b>${m.weight}</b> kg</span></div>
      </div>
    </button>`;
  }).join('');
  grid.querySelectorAll('.model-card').forEach(c=>c.addEventListener('click',()=>{
    const m = MODELS.find(x=>x.id===c.dataset.model);
    state.model = m.id; state.paint = m.paint;
    $('#modelModal').hidden = true;
    renderAll();
    toast(m.maker + ' ' + m.name + ' loaded');
  }));
}

/* ---------- actions ---------- */
function setOption(slot, id){
  if(slot==='wheelSize') id = Number(id);
  state[slot] = id;
  renderRail(); renderStage(); renderGauges(); saveHash();
  const cat = CATEGORIES.find(c=>c.groups.some(g=>g.stateKey===slot));
  if(cat && cat.id===currentCat) renderPanel();
}

function randomize(){
  CATEGORIES.forEach(c=>c.groups.forEach(g=>{
    const o = g.options[Math.floor(Math.random()*g.options.length)];
    state[g.stateKey] = g.kind==='size' ? Number(o.id) : o.id;
  }));
  renderAll(); toast('Random build loaded');
}

function reset(){
  const keepModel = state.model;
  Object.assign(state, DEFAULTS, {model:keepModel});
  renderAll(); toast('Build reset');
}

function toggleView(){
  view = view==='exterior' ? 'interior' : 'exterior';
  document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('on', b.dataset.view===view));
  renderStage();
}

/* ---------- export ---------- */
function exportPNG(){
  const m = model(), sim = simOf();
  const svgEl = $('#carStage').querySelector('svg');
  const clone = svgEl.cloneNode(true);
  const af = clone.querySelector('.airflow'); if(af) af.remove();
  clone.setAttribute('width','1500'); clone.setAttribute('height','705');
  const data = new XMLSerializer().serializeToString(clone);
  const img = new Image();
  img.onload = () => {
    const W=1600, H=1000, c=$('#exportCanvas'); c.width=W; c.height=H;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0,0,W,H);
    g.addColorStop(0,'#0d1015'); g.addColorStop(.5,'#080a0d'); g.addColorStop(1,'#101319');
    x.fillStyle=g; x.fillRect(0,0,W,H);
    const rg = x.createRadialGradient(W/2,340,60,W/2,340,760);
    rg.addColorStop(0,`rgba(${hex2rgb((PALETTE.find(p=>p.id===state.paint)||PALETTE[0]).hex).join(',')},0.22)`);
    rg.addColorStop(1,'rgba(0,0,0,0)');
    x.fillStyle=rg; x.fillRect(0,0,W,H);

    x.drawImage(img, 50, 60, 1500, 705);

    x.fillStyle='#5e6673'; x.font='600 15px "Segoe UI",system-ui,sans-serif';
    x.fillText('APEX STUDIO', 70, 46);
    x.fillStyle='#eceef2'; x.font='700 40px "Segoe UI",system-ui,sans-serif';
    x.fillText($('#buildName').value || 'My build', 70, 830);
    x.fillStyle='#8b93a0'; x.font='600 17px "Segoe UI",system-ui,sans-serif';
    x.fillText(`${m.maker} ${m.name}  ·  ${m.segment}  ·  ${m.drive}  ·  ${m.eng.label}`, 70, 862);

    const stats = [
      ['POWER', Math.round(sim.hp)+' hp'],
      ['TORQUE', Math.round(sim.tq)+' nm'],
      ['WEIGHT', Math.round(sim.weight)+' kg'],
      ['0-100', sim.accel.toFixed(1)+' s'],
      ['TOP SPEED', Math.round(sim.top)+' km/h'],
      ['DOWNFORCE', Math.round(sim.downforce)+' kg'],
      ['AIRFLOW', Math.round(sim.airflow)+' %'],
      ['BUILD', '$'+fmt(Math.round(sim.cost+m.price))]
    ];
    stats.forEach((s,i)=>{
      const cx = 70 + i*185;
      x.fillStyle='#5e6673'; x.font='600 11px "Segoe UI",system-ui,sans-serif';
      x.fillText(s[0], cx, 908);
      x.fillStyle='#eceef2'; x.font='700 21px ui-monospace,monospace';
      x.fillText(s[1], cx, 936);
    });
    x.fillStyle='#2a3038'; x.fillRect(70, 890, W-140, 1);
    x.fillStyle='#3c434c'; x.font='600 12px "Segoe UI",system-ui,sans-serif';
    x.fillText('apex-studio · build yours', W-260, 46);

    c.toBlob(b=>{
      const url = URL.createObjectURL(b);
      const a = document.createElement('a');
      a.href = url;
      a.download = (($('#buildName').value||'apex-build').replace(/[^\w\-]+/g,'-').toLowerCase()) + '.png';
      a.click();
      setTimeout(()=>URL.revokeObjectURL(url), 4000);
      toast('Image saved');
    }, 'image/png');
  };
  img.onerror = () => toast('Could not build the image');
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(data);
}

/* ---------- wiring ---------- */
document.addEventListener('click', e=>{
  const rail = e.target.closest('.rail-item');
  if(rail){ currentCat = rail.dataset.cat; renderRail(); renderPanel(); $('#options').scrollTop=0; return; }
  const opt = e.target.closest('[data-slot]');
  if(opt){ setOption(opt.dataset.slot, opt.dataset.id); return; }
});

$('#randomBtn').addEventListener('click', randomize);
$('#resetBtn').addEventListener('click', reset);
$('#saveBtn').addEventListener('click', exportPNG);
$('#shareBtn').addEventListener('click', async ()=>{
  const url = location.origin + location.pathname + location.search + '#' + encodeState();
  try{ await navigator.clipboard.writeText(url); toast('Build link copied'); }
  catch(err){ toast('Copy failed — use the address bar'); }
});
$('#airBtn').addEventListener('click', ()=>{
  airflowOn = !airflowOn;
  $('#airBtn').setAttribute('aria-pressed', String(airflowOn));
  renderStage();
});
$('#modelBtn').addEventListener('click', ()=>{ renderModal(); $('#modelModal').hidden = false; });
$('#modalClose').addEventListener('click', ()=>{ $('#modelModal').hidden = true; });
$('#modelModal').addEventListener('click', e=>{ if(e.target.id==='modelModal') $('#modelModal').hidden = true; });
$('#buildName').addEventListener('input', ()=>{ $('#plateName').textContent = $('#buildName').value || 'My build'; });

document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{
  view = b.dataset.view;
  document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('on', x===b));
  renderStage();
}));

document.addEventListener('keydown', e=>{
  if(e.target.tagName==='INPUT') return;
  if(e.key==='r'||e.key==='R') randomize();
  if(e.key==='i'||e.key==='I') toggleView();
  if(e.key==='Escape') $('#modelModal').hidden = true;
});

/* ---------- boot ---------- */
(function init(){
  if(location.hash.length>1) decodeState(location.hash.slice(1));
  prevSim = simOf();
  renderAll();
  document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('on', b.dataset.view===view));
})();
