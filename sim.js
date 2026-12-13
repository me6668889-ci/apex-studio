/* ============================================================
   APEX STUDIO — sim: turns a build into numbers + gauges
   ============================================================ */

const SLOT = {};
CATEGORIES.forEach(c=>c.groups.forEach(g=>{ SLOT[g.stateKey] = g.options; }));

const AREA = { coupe:1.90, muscle:2.10, super:1.85, sedan:2.05, suv:2.35, moto:0.60 };

function computeSim(model, state){
  let hpFlat=0, hpPct=0, tqFlat=0, tqPct=0, wt=0, airflow=0, grip=0, drag=0, df=0, cost=0, accelF=1, elec=0;
  const used = [];
  for(const key in SLOT){
    const opt = SLOT[key].find(o=>String(o.id)===String(state[key]));
    if(!opt) continue;
    used.push(opt);
    hpFlat += opt.hpFlat||0; hpPct += opt.hpPct||0;
    tqFlat += opt.tqFlat||0; tqPct += opt.tqPct||0;
    wt     += opt.wt||0;
    airflow+= opt.airflow||0;
    grip   += opt.grip||0;
    drag   += opt.drag||0;
    df     += opt.df||0;
    cost   += opt.price||0;
    elec   += opt.elec||0;
    if(opt.accel) accelF *= opt.accel;
  }
  const paint = PALETTE.find(p=>p.id===state.paint); if(paint) cost += paint.price;

  const hp    = Math.max(12, (model.eng.hp + hpFlat) * (1 + hpPct/100));
  const tq    = Math.max(20, (model.eng.tq + tqFlat) * (1 + tqPct/100));
  const weight= Math.max(70, model.weight + wt);
  const cd    = Math.max(0.18, model.cd + drag);
  const area  = AREA[model.shape] || 2;
  const downforce = Math.max(0, model.df + df);
  const gripF = 1 + grip/100;
  const p2w   = hp / (weight/1000);
  const accel = 1.06 * (weight/hp) * (1 - (grip/100)*0.33) * accelF;
  const top   = 32.7 * Math.cbrt(hp / (cd * area));
  const air   = 100 + airflow;

  return {
    hp, tq, weight, cd, area, downforce, grip, p2w,
    accel: Math.max(1.9, Math.min(24, accel)),
    top: Math.max(60, Math.min(430, top)),
    airflow: air, cost, elec: 100 + elec, used, redline: model.eng.redline, asp: model.eng.asp
  };
}

/* ---------- dyno curve ---------- */
function torqueShape(asp, x){
  switch(asp){
    case 'turbo':     return 0.42 + 0.58*Math.min(1, Math.pow(x/0.34, 0.75)) - 0.10*Math.pow(Math.max(0,x-0.72)/0.28, 1.6);
    case 'super':     return 0.58 + 0.42*Math.min(1, Math.pow(x/0.30, 0.8)) - 0.14*Math.pow(Math.max(0,x-0.62)/0.38, 1.5);
    case 'twinturbo': return 0.46 + 0.56*Math.min(1, Math.pow(x/0.30, 0.7)) - 0.08*Math.pow(Math.max(0,x-0.78)/0.22, 1.6);
    default:          return 0.50 + 0.50*Math.sin(Math.PI*Math.pow(x, 0.92)) * (x<0.94?1:0.86);
  }
}
function dynoSeries(sim){
  const N=42, tq=[], hp=[];
  for(let i=0;i<N;i++){
    const x = 0.08 + (i/(N-1))*0.92;
    const rpm = sim.redline * x;
    const t = sim.tq * torqueShape(sim.asp, x);
    tq.push({rpm, v:t});
    hp.push({rpm, v: t*rpm/7127});
  }
  return {tq, hp};
}
function dynoChart(sim, w, h){
  const {tq,hp} = dynoSeries(sim);
  const maxT = Math.max(...tq.map(p=>p.v))*1.06, maxH = Math.max(...hp.map(p=>p.v))*1.06;
  const x = p => 6 + (p.rpm/(sim.redline)) * (w-30);
  const yT = p => h-16 - (p.v/maxT)*(h-26);
  const yH = p => h-16 - (p.v/maxH)*(h-26);
  const line = (arr,fy) => arr.map((p,i)=>`${i?'L':'M'} ${x(p).toFixed(1)},${fy(p).toFixed(1)}`).join(' ');
  const grids = [0.25,0.5,0.75].map(f=>`<line class="grid" x1="6" y1="${(h-16)*(1-f)+8}" x2="${w-24}" y2="${(h-16)*(1-f)+8}"/>`).join('');
  const peakHp = hp.reduce((a,b)=>b.v>a.v?b:a);
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
    ${grids}
    <path class="axis" d="M 6,${h-16} L ${w-24},${h-16}"/>
    <path class="tqline" d="${line(tq,yT)}"/>
    <path class="hpline" d="${line(hp,yH)}"/>
    <circle cx="${x(peakHp)}" cy="${yH(peakHp)}" r="3.2" fill="#ff4d2e"/>
    <text class="lbl" x="${w-22}" y="${h-4}">${Math.round(sim.redline/1000)}k rpm</text>
    <text class="lbl" x="8" y="${h-4}">0</text>
    <text class="lbl" x="8" y="14" fill="#5f8bff">torque</text>
    <text class="lbl" x="60" y="14" fill="#ff4d2e">power</text>
  </svg>`;
}

/* ---------- gauges block ---------- */
function fmt(n, d){ return n.toLocaleString('en-US',{minimumFractionDigits:d||0, maximumFractionDigits:d||0}); }

function gaugeCard(id, title, value, unit, pct, delta){
  const R=30, C=2*Math.PI*R, off=C*(1-Math.min(1,pct));
  return `<div class="gauge-card" id="${id}">
    <div class="gauge-title"><span>${title}</span><span class="delta ${delta>0?'up':'down'} ${delta?'show':''}" id="${id}-delta">${delta>0?'+':''}${delta?Math.round(delta):''}</span></div>
    <div class="arc-wrap">
      <svg class="arc" viewBox="0 0 80 80">
        <circle class="arc-track" cx="40" cy="40" r="${R}"/>
        <circle class="arc-fill" cx="40" cy="40" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${off}" transform="rotate(135 40 40)" stroke-linecap="round"/>
      </svg>
      <div>
        <div class="gauge-big" id="${id}-val">${value}<span class="unit">${unit}</span></div>
      </div>
    </div>
  </div>`;
}

function buildGauges(model, state, sim, prev){
  const dHp = prev ? sim.hp-prev.hp : 0;
  const dTq = prev ? sim.tq-prev.tq : 0;
  const maxHp = 1600, maxTq = 1500;
  const tiles = [
    {k:'0-100 km/h', v:sim.accel.toFixed(1), u:'s', bar:1-(sim.accel-2)/10, d: prev? (sim.accel-prev.accel):0, inv:true},
    {k:'Top speed', v:Math.round(sim.top), u:'km/h', bar:sim.top/340, d: prev? (sim.top-prev.top):0},
    {k:'Weight', v:Math.round(sim.weight), u:'kg', bar:1-(sim.weight-120)/2400, d: prev? (sim.weight-prev.weight):0, inv:true},
    {k:'Power / weight', v:sim.p2w.toFixed(0), u:'hp/t', bar:sim.p2w/700, d: prev? (sim.p2w-prev.p2w):0},
    {k:'Downforce @200', v:Math.round(sim.downforce), u:'kg', bar:sim.downforce/220, d: prev? (sim.downforce-prev.downforce):0},
    {k:'Drag', v:sim.cd.toFixed(3), u:'Cd', bar:1-(sim.cd-0.2)/0.4, d: prev? (sim.cd-prev.cd):0, inv:true, dec:3},
    {k:'Airflow', v:Math.round(sim.airflow), u:'%', bar:sim.airflow/190, d: prev? (sim.airflow-prev.airflow):0},
    {k:'Build cost', v:'$'+fmt(Math.round(sim.cost+model.price)), u:'', bar:Math.min(1,(sim.cost+model.price)/420000), d:0}
  ];
  const tilesHTML = tiles.map(t=>`
    <div class="stat">
      <div class="stat-k">${t.k}</div>
      <div class="stat-v">${t.v}<small>${t.u}</small></div>
      <div class="stat-bar"><i style="width:${Math.max(3,Math.min(100,t.bar*100)).toFixed(1)}%"></i></div>
    </div>`).join('');

  return gaugeCard('gHp','Horsepower', Math.round(sim.hp), 'hp', sim.hp/maxHp, dHp)
       + gaugeCard('gTq','Torque', Math.round(sim.tq), 'nm', sim.tq/maxTq, dTq)
       + `<div class="gauge-card dyno">
            <div class="gauge-title"><span>Dyno · power & torque</span><span id="dynoRed">${fmt(sim.redline)} rpm</span></div>
            ${dynoChart(sim, 420, 96)}
          </div>
          <div class="stat-grid">${tilesHTML}</div>`;
}
