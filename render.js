/* ============================================================
   APEX STUDIO — render: SVG car shapes, wheels, parts
   Canonical geometry: viewBox 0 0 1000 470, ground line at y=386,
   car centre x=520. Models scale the body slightly around the
   ground centre so each model keeps circular wheels.
   ============================================================ */

const GY = 386;      // ground
const CX = 520;      // centre

/* ---------- tiny colour helpers ---------- */
function hex2rgb(h){ h=h.replace('#',''); if(h.length===3) h=h.split('').map(c=>c+c).join('');
  return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]; }
function rgb2hex(r){ return '#'+r.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join(''); }
function mix(a,b,t){ const A=hex2rgb(a),B=hex2rgb(b); return rgb2hex(A.map((v,i)=>v+(B[i]-v)*t)); }
function lighten(c,t){ return mix(c,'#ffffff',t); }
function darken(c,t){ return mix(c,'#000000',t); }

/* ---------- shape library (canonical coordinates) ---------- */
function unit(dx,dy){ const l=Math.hypot(dx,dy)||1; return {x:dx/l, y:dy/l}; }
function fillet(pts, close){
  let d='';
  const n=pts.length;
  for(let i=0;i<n;i++){
    const p=pts[i], prev=pts[(i-1+n)%n], next=pts[(i+1)%n];
    const r=p.r||0;
    const first = i===0, last = i===n-1;
    if(!r || (first&&!close) || (last&&!close)){
      d += (i?'L':'M') + ` ${p.x},${p.y} `; continue;
    }
    const v1=unit(prev.x-p.x, prev.y-p.y), v2=unit(next.x-p.x, next.y-p.y);
    const a={x:p.x+v1.x*r, y:p.y+v1.y*r}, b={x:p.x+v2.x*r, y:p.y+v2.y*r};
    d += (i?'L':'M') + ` ${a.x.toFixed(1)},${a.y.toFixed(1)} Q ${p.x},${p.y} ${b.x.toFixed(1)},${b.y.toFixed(1)} `;
  }
  return d + (close?'Z':'');
}
function P(x,y,r){ return {x,y,r:r||0}; }

function makeShape(def){
  const {pts, glass, roof, rear, front, archR} = def;
  const fdx = Math.sqrt(Math.max(1, archR*archR - Math.pow(346-front.y,2)));
  const rdx = Math.sqrt(Math.max(1, archR*archR - Math.pow(346-rear.y,2)));
  const body = fillet(pts,false)
    + ` L ${(front.x+fdx).toFixed(1)},346 A ${archR},${archR} 0 1 0 ${(front.x-fdx).toFixed(1)},346`
    + ` L ${(rear.x+rdx).toFixed(1)},346 A ${archR},${archR} 0 1 0 ${(rear.x-rdx).toFixed(1)},346 Z`;
  return Object.assign({}, def, { body, glass:fillet(glass,true), roof:fillet(roof,true) });
}

const SHAPES = {
  coupe: () => makeShape({
    rear:{x:255,y:326,r:58}, front:{x:765,y:326,r:58}, archR:66,
    pts:[P(150,346,10),P(130,320,14),P(138,290,10),P(172,260,12),P(296,250,10),
         P(356,236,24),P(432,190,46),P(548,184,40),P(610,200,28),P(676,248,20),
         P(700,252,10),P(872,262,18),P(928,276,16),P(936,318,14),P(924,346,10)],
    glass:[P(362,236,18),P(440,196,26),P(548,190,24),P(602,204,22),P(664,244,16),P(470,250,10)],
    roof:[P(356,236,20),P(432,190,40),P(548,184,34),P(600,198,22),P(600,210,22),P(548,196,34),P(434,202,40),P(368,244,20)],
    lines:['M 176,286 C 340,270 620,270 896,282','M 470,250 L 468,318','M 536,192 L 532,250'],
    handle:{x:492,y:262,w:34,h:6},
    head:'M 878,268 C 896,269 910,274 918,283 L 888,282 C 878,277 874,272 878,268 Z',
    tail:'M 146,278 L 186,272 L 190,290 L 148,296 Z',
    intake:'M 856,316 L 926,320 C 932,326 932,338 928,342 L 860,340 Z',
    beltY:250, deck:{x:190,y:256}, nose:{x:914,y:322}, skirt:{x1:333,x2:687,y:346},
    doorY:250, badge:{x:600,y:300}
  }),

  muscle: () => makeShape({
    rear:{x:250,y:322,r:64}, front:{x:790,y:322,r:64}, archR:72,
    pts:[P(130,344,8),P(112,316,12),P(120,288,10),P(156,262,12),P(292,252,10),
         P(334,240,18),P(404,196,40),P(556,190,34),P(626,206,24),P(700,250,18),
         P(726,254,10),P(878,266,16),P(928,282,14),P(936,318,12),P(924,344,8)],
    glass:[P(342,240,20),P(412,202,26),P(556,196,24),P(618,210,22),P(690,246,16),P(470,252,10)],
    roof:[P(334,240,16),P(404,196,34),P(556,190,30),P(620,204,20),P(620,216,20),P(556,202,30),P(406,208,34),P(346,250,16)],
    lines:['M 160,300 C 340,286 640,286 900,298','M 520,252 L 516,320','M 556,196 L 552,252'],
    handle:{x:462,y:258,w:32,h:6},
    head:'M 872,272 C 892,274 908,280 916,290 L 884,288 C 872,282 868,276 872,272 Z',
    tail:'M 126,284 L 166,278 L 170,296 L 128,302 Z',
    intake:'M 850,318 L 922,322 C 930,330 930,340 926,342 L 854,340 Z',
    beltY:252, deck:{x:180,y:258}, nose:{x:910,y:322}, skirt:{x1:334,x2:706,y:344},
    doorY:252, badge:{x:600,y:300}
  }),

  super: () => makeShape({
    rear:{x:268,y:328,r:62}, front:{x:786,y:328,r:62}, archR:70,
    pts:[P(132,344,8),P(116,318,12),P(126,294,8),P(164,270,10),P(286,260,10),
         P(342,252,12),P(404,212,30),P(474,194,38),P(560,190,30),P(604,204,24),
         P(664,246,18),P(692,250,10),P(858,262,14),P(918,274,12),P(930,312,10),P(920,344,8)],
    glass:[P(414,214,18),P(478,200,24),P(556,196,22),P(600,208,18),P(652,242,14),P(470,248,10)],
    roof:[P(404,212,26),P(474,194,32),P(560,190,26),P(602,202,20),P(602,214,20),P(560,202,26),P(476,206,32),P(416,224,26)],
    lines:['M 176,290 C 340,272 620,270 894,284','M 470,248 L 468,316','M 556,196 L 552,248'],
    handle:{x:446,y:252,w:30,h:5},
    head:'M 866,268 C 888,270 904,276 914,286 L 880,284 C 868,278 862,272 866,268 Z',
    tail:'M 128,286 L 168,280 L 172,298 L 130,304 Z',
    intake:'M 862,318 L 924,322 C 930,330 930,340 926,344 L 866,342 Z',
    beltY:248, deck:{x:186,y:254}, nose:{x:908,y:320}, skirt:{x1:340,x2:714,y:344},
    doorY:248, badge:{x:600,y:296}
  }),

  sedan: () => makeShape({
    rear:{x:240,y:324,r:60}, front:{x:800,y:324,r:60}, archR:66,
    pts:[P(126,344,8),P(110,316,12),P(118,290,10),P(152,266,12),P(320,256,10),
         P(354,244,18),P(412,196,36),P(560,190,32),P(642,204,24),P(702,244,18),
         P(726,248,10),P(880,260,16),P(930,276,14),P(938,316,12),P(926,344,8)],
    glass:[P(364,244,18),P(420,202,26),P(560,196,24),P(634,208,20),P(694,242,16),P(470,250,10)],
    roof:[P(354,244,16),P(412,196,30),P(560,190,26),P(638,202,20),P(638,214,20),P(560,202,26),P(414,208,30),P(366,254,16)],
    lines:['M 150,300 C 340,288 640,288 906,298','M 512,196 L 512,250'],
    handle:{x:470,y:256,w:32,h:6},
    head:'M 884,272 C 902,274 918,280 926,290 L 892,288 C 882,282 880,276 884,272 Z',
    tail:'M 120,288 L 160,282 L 164,300 L 122,306 Z',
    intake:'M 852,320 L 926,324 C 932,330 932,340 928,344 L 856,342 Z',
    beltY:250, deck:{x:176,y:262}, nose:{x:912,y:324}, skirt:{x1:310,x2:730,y:344},
    doorY:250, badge:{x:610,y:300}
  }),

  suv: () => makeShape({
    rear:{x:240,y:316,r:70}, front:{x:800,y:316,r:70}, archR:78,
    pts:[P(122,342,8),P(106,312,12),P(114,284,10),P(146,258,12),P(300,246,10),
         P(334,232,18),P(372,168,26),P(600,164,22),P(676,178,18),P(730,236,16),
         P(754,240,10),P(878,252,14),P(926,268,12),P(934,308,10),P(922,342,8)],
    glass:[P(344,230,16),P(384,176,24),P(600,172,22),P(668,184,20),P(722,232,14),P(450,238,10)],
    roof:[P(334,232,16),P(372,168,22),P(600,164,18),P(672,178,14),P(672,190,14),P(600,176,18),P(374,180,22),P(346,242,16)],
    lines:['M 144,294 C 340,282 640,282 906,296','M 500,172 L 500,238','M 336,300 L 700,300'],
    handle:{x:452,y:250,w:34,h:7},
    head:'M 878,262 C 898,264 914,272 922,282 L 886,280 C 876,274 874,266 878,262 Z',
    tail:'M 116,282 L 156,276 L 160,296 L 118,302 Z',
    intake:'M 846,310 L 922,314 C 930,322 930,334 926,338 L 850,336 Z',
    beltY:238, deck:{x:170,y:250}, nose:{x:906,y:314}, skirt:{x1:320,x2:720,y:342},
    doorY:238, badge:{x:600,y:292}
  }),

  moto: () => ({ rear:{x:296,y:330,r:52}, front:{x:754,y:330,r:52}, archR:56, pts:[], glass:'', roof:'', lines:[], handle:{x:0,y:0,w:0,h:0}, head:'', tail:'', intake:'', beltY:270, deck:{x:330,y:252}, nose:{x:790,y:270}, skirt:{x1:360,x2:700,y:300}, doorY:270, badge:{x:560,y:300} })
};

/* ---------- wheels ---------- */
const RIM_ART = {
  split5: (()=>{ let s=''; for(let i=0;i<5;i++){ s+=`<g transform="rotate(${i*72})"><path d="M-2.4,-9 L-12,-37 L-5.5,-39 L1.6,-10 Z" fill="url(#rimMetal)"/><path d="M2.4,-9 L12,-37 L5.5,-39 L-1.6,-10 Z" fill="url(#rimMetal)"/></g>`; } return s; })(),
  turbine: (()=>{ let s=''; for(let i=0;i<11;i++){ s+=`<g transform="rotate(${i*32.7})"><path d="M-1.2,-10 C -7,-22 -13,-31 -14,-39 C -6,-36 3,-26 3,-12 Z" fill="url(#rimMetal)"/></g>`; } return s; })(),
  mesh: (()=>{ let s=''; for(let i=0;i<10;i++){ s+=`<g transform="rotate(${i*36})"><path d="M-1.1,-9 L-1.1,-38 L1.1,-38 L1.1,-9 Z" fill="url(#rimMetal)"/></g>`; } return s; })(),
  classic: (()=>{ let s=''; for(let i=0;i<5;i++){ s+=`<g transform="rotate(${i*72})"><path d="M-4.6,-9 L-11,-38 L-4,-40 L1.2,-9 Z" fill="url(#rimMetal)"/></g>`; } return s; })(),
  aero: (()=>{ let s=''; for(let i=0;i<6;i++){ s+=`<g transform="rotate(${i*60})"><rect x="-3.2" y="-38" width="6.4" height="13" rx="3" fill="#0c0f13" opacity=".85"/></g>`; } return s; })()
};

function wheelSVG(cx, cy, tireR, rimR, design, caliper, camberDeg, id){
  const cal = caliper;
  return `
  <g transform="translate(${cx},${cy}) rotate(${camberDeg||0})">
    <ellipse cx="0" cy="${tireR*0.92}" rx="${tireR*0.95}" ry="6" fill="#000" opacity=".55"/>
    <circle r="${tireR}" fill="url(#tireGrad)"/>
    <circle r="${tireR-2}" fill="none" stroke="#000" stroke-width="1.5" opacity=".6"/>
    <circle r="${tireR*0.74}" fill="#0d1014"/>
    <circle r="${rimR}" fill="url(#rimBarrel)"/>
    <circle r="${rimR*0.97}" fill="none" stroke="url(#rimLip)" stroke-width="${Math.max(1.6,rimR*0.055)}"/>
    <g>${RIM_ART[design] ? RIM_ART[design].replace(/rotate\(/g,'rotate(') : RIM_ART.split5}</g>
    <circle r="${rimR*0.19}" fill="#11151a" stroke="url(#rimLip)" stroke-width="${Math.max(1,rimR*0.04)}"/>
    <circle r="${rimR*0.07}" fill="#2a303a"/>
    <g transform="rotate(200)" opacity=".95">
      <path d="M ${rimR*0.34},-${rimR*0.42} a ${rimR*0.62},${rimR*0.62} 0 0 1 ${rimR*0.52},${rimR*0.30} l -${rimR*0.12},${rimR*0.10} a ${rimR*0.50},${rimR*0.50} 0 0 0 -${rimR*0.40},-${rimR*0.24} Z" fill="${cal}" stroke="#0a0c0f" stroke-width="1"/>
    </g>
    <g opacity=".35"><path d="M -${tireR*0.85},-${tireR*0.3} a ${tireR},${tireR} 0 0 1 ${tireR*0.55},-${tireR*0.62}" stroke="#fff" stroke-width="2" fill="none" opacity=".35"/></g>
  </g>`;
}


/* motorcycle: dedicated drawing (frame, forks, tank, seat, exhaust) */
function buildMoto(model, state){
  const paint = PALETTE.find(p=>p.id===state.paint) || PALETTE[0];
  const fin   = FINISHES.find(f=>f.id===state.finish) || FINISHES[0];
  const base  = paint.hex;
  const hi    = lighten(base, 0.55*fin.sat);
  const lo    = darken(base, 0.5);
  const tireR = model.geo.tireR || 52;
  const size  = state.wheelSize || 19;
  const rimR  = tireR * (0.50 + (size-18)*0.032);
  const cal   = {red:'#d32b1f',gold:'#d8a72c',blue:'#2f6fd0',carbon:'#3a4048'}[state.caliper] || '#d32b1f';
  const rx = 296, fx = 754, cy = GY - tireR;
  const glow = {off:null,warm:'#ffb257',ice:'#7fd4ff'}[state.glow];
  const fairing = state.diffuser !== 'stock' || state.skirts !== 'stock';
  const longTail = state.spoiler === 'gt';
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 130 900 300" preserveAspectRatio="xMidYMid meet">
  <defs>
    <linearGradient id="paintGrad" x1="0" y1="0" x2="0.2" y2="1">
      <stop offset="0%" stop-color="${hi}"/><stop offset="45%" stop-color="${base}"/><stop offset="100%" stop-color="${lo}"/>
    </linearGradient>
    <linearGradient id="metalGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#dfe5ec"/><stop offset="50%" stop-color="#8d95a1"/><stop offset="100%" stop-color="#3a414a"/>
    </linearGradient>
    <radialGradient id="tireGrad" cx="0.38" cy="0.32" r="0.75">
      <stop offset="0%" stop-color="#33383f"/><stop offset="60%" stop-color="#14171b"/><stop offset="100%" stop-color="#07080a"/>
    </radialGradient>
    <radialGradient id="rimBarrel" cx="0.4" cy="0.35" r="0.8">
      <stop offset="0%" stop-color="#2b313a"/><stop offset="70%" stop-color="#14181d"/><stop offset="100%" stop-color="#0a0c10"/>
    </radialGradient>
    <linearGradient id="rimMetal" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0%" stop-color="#cfd6e0"/><stop offset="40%" stop-color="#8b939f"/><stop offset="70%" stop-color="#4c545f"/><stop offset="100%" stop-color="#2a3038"/>
    </linearGradient>
    <linearGradient id="rimLip" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#eef2f7"/><stop offset="50%" stop-color="#8d95a1"/><stop offset="100%" stop-color="#3a414a"/>
    </linearGradient>
    <linearGradient id="rimLight" x1="0" y1="0" x2="0.2" y2="1">
      <stop offset="0%" stop-color="#fff" stop-opacity=".8"/><stop offset="60%" stop-color="#fff" stop-opacity=".15"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="shadowGrad" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0%" stop-color="#000" stop-opacity=".8"/><stop offset="100%" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
    <filter id="softGlow" x="-40%" y="-200%" width="180%" height="500%"><feGaussianBlur stdDeviation="8"/></filter>
  </defs>
  <ellipse cx="${(rx+fx)/2}" cy="${GY+2}" rx="${(fx-rx)*0.6}" ry="14" fill="url(#shadowGrad)"/>
  ${glow?`<ellipse cx="${(rx+fx)/2}" cy="${GY-6}" rx="${(fx-rx)*0.42}" ry="12" fill="${glow}" opacity=".5" filter="url(#softGlow)"/>`:''}
  ${wheelSVG(rx, cy, tireR, rimR, state.wheelDesign, cal, 0)}
  ${wheelSVG(fx, cy, tireR, rimR, state.wheelDesign, cal, 0)}
  <g stroke-linecap="round" stroke-linejoin="round">
    <path d="M ${rx+18},${cy-4} L 520,${cy-16}" stroke="#2b313a" stroke-width="12"/>
    <path d="M 512,${cy-24} L 528,${cy-64}" stroke="#3a414a" stroke-width="14"/>
    <path d="M 700,${cy-84} L ${fx-6},${cy+8}" stroke="url(#metalGrad)" stroke-width="11"/>
    <path d="M 716,${cy-84} L ${fx+8},${cy+10}" stroke="url(#metalGrad)" stroke-width="11"/>
    <path d="M 520,${cy-70} L 706,${cy-84}" stroke="#222831" stroke-width="13"/>
    <path d="M 560,${cy-70} L 700,${cy-80}" stroke="#151a20" stroke-width="7" opacity=".8"/>
    <path d="M 500,${cy-72} C 500,${cy-120} 560,${cy-132} 620,${cy-124} C 660,${cy-118} 690,${cy-104} 704,${cy-86}" fill="url(#paintGrad)" stroke="#0a0d11" stroke-width="1.5"/>
    <path d="M 500,${cy-72} C 500,${cy-120} 560,${cy-132} 620,${cy-124}" fill="none" stroke="url(#rimLight)" stroke-width="2"/>
    <path d="M 420,${cy-96} C 450,${cy-104} 484,${cy-104} 500,${cy-92} L 496,${cy-72} L 424,${cy-74} Z" fill="#12161c" stroke="#2a3038" stroke-width="1.5"/>
    <path d="M 350,${cy-88} C 380,${cy-98} 412,${cy-100} 430,${cy-94} L 424,${cy-74} L 356,${cy-70} Z" fill="${darken(base,.25)}" stroke="#0a0d11" stroke-width="1.2"/>
    <path d="M 356,${cy-70} L 424,${cy-74} L 430,${cy-52} L 360,${cy-50} Z" fill="#0d1116"/>
    ${longTail?`<path d="M 344,${cy-92} L 396,${cy-104} L 400,${cy-96} L 350,${cy-84} Z" fill="#14181f" stroke="#2a3038"/>`:''}
    <rect x="316" y="${cy-96}" width="30" height="12" rx="5" fill="#c0231b"/>
    <path d="M 620,${cy-120} C 660,${cy-116} 692,${cy-100} 706,${cy-84}" fill="none" stroke="#0a0d11" stroke-width="3"/>
    <path d="M 520,${cy-56} C 560,${cy-46} 600,${cy-30} 640,${cy-8}" fill="none" stroke="#c9ced6" stroke-width="10"/>
    <path d="M 520,${cy-56} C 560,${cy-46} 600,${cy-30} 640,${cy-8}" fill="none" stroke="#767d88" stroke-width="4" opacity=".8"/>
    <path d="M 700,${cy-86} C 716,${cy-96} 726,${cy-96} 734,${cy-88}" fill="none" stroke="#1a1f26" stroke-width="7"/>
    <circle cx="726" cy="${cy-92}" r="9" fill="#dbe6f3"/>
    <circle cx="726" cy="${cy-92}" r="5" fill="#ffffff"/>
    ${fairing?`<path d="M 686,${cy-104} C 706,${cy-120} 730,${cy-118} 742,${cy-100} L 730,${cy-62} L 700,${cy-64} Z" fill="url(#paintGrad)" opacity=".95" stroke="#0a0d11" stroke-width="1.2"/>`:''}
  </g>
</svg>`;
}

/* ---------- main car render ---------- */
function buildCar(model, state, o){
  o = o || {};
  if(model.shape === 'moto') return buildMoto(model, state);
  const sh = SHAPES[model.shape]();
  const paint = PALETTE.find(p=>p.id===state.paint) || PALETTE[0];
  const fin   = FINISHES.find(f=>f.id===state.finish) || FINISHES[0];
  const sx = model.geo.length || 1, sy = model.geo.height || 1;
  const tireR = model.geo.tireR || sh.rear.r;
  const size = state.wheelSize || 19;
  const rimR = tireR * (0.545 + (size-18)*0.032);
  const cal = {red:'#d32b1f',gold:'#d8a72c',blue:'#2f6fd0',carbon:'#3a4048'}[state.caliper] || '#d32b1f';
  const camber = {zero:0,two:-3.2,four:-6.2}[state.camber] || 0;
  const ride = {stock:0,sport:7,track:12,rally:-7}[state.ride] || 0;
  const tintA = {clear:0.16,t30:0.38,t15:0.58,t5:0.74}[state.tint] || 0.16;

  const base = paint.hex;
  const hi   = lighten(base, 0.55*fin.sat);
  const lo   = darken(base, 0.55);
  const deep = darken(base, 0.8);

  const tf = `translate(${CX},${GY}) scale(${sx},${sy}) translate(${-CX},${-GY})`;
  const bt = `${tf} translate(0,${ride})`;
  const rx = CX + (sh.rear.x-CX)*sx, ry = GY + (sh.rear.y-GY)*sy;
  const fx = CX + (sh.front.x-CX)*sx, fy = GY + (sh.front.y-GY)*sy;

  const isMoto = model.shape === 'moto';
  const spoiler = state.spoiler, splitter = state.splitter, skirts = state.skirts, diffuser = state.diffuser;

  const spoilerSVG = (()=>{
    if(isMoto){ return spoiler==='gt' ? `<path d="M 318,244 L 392,232 L 396,240 L 322,252 Z" fill="#12151a" stroke="#2a3038" stroke-width="1.5"/>` : ''; }
    const d = sh.deck;
    if(spoiler==='lip') return `<path d="M ${d.x-14},${d.y+4} L ${d.x+66},${d.y-6} L ${d.x+70},${d.y+2} L ${d.x-12},${d.y+12} Z" fill="url(#carbonTex)" stroke="#0b0d10" stroke-width="1"/>`;
    if(spoiler==='ducktail') return `<path d="M ${d.x-20},${d.y+2} C ${d.x+6},${d.y-24} ${d.x+44},${d.y-26} ${d.x+70},${d.y-8} L ${d.x+72},${d.y+2} C ${d.x+40},${d.y-8} ${d.x+6},${d.y-4} ${d.x-16},${d.y+12} Z" fill="url(#carbonTex)" stroke="#0b0d10" stroke-width="1"/>`;
    if(spoiler==='gt') return `<g>
      <path d="M ${d.x+18},${d.y-1} L ${d.x+24},${d.y-40} L ${d.x+33},${d.y-40} L ${d.x+30},${d.y+12} Z" fill="#1a1f26" stroke="#0b0d10"/>
      <path d="M ${d.x+62},${d.y+10} L ${d.x+66},${d.y-40} L ${d.x+75},${d.y-40} L ${d.x+74},${d.y+12} Z" fill="#1a1f26" stroke="#0b0d10"/>
      <path d="M ${d.x+8},${d.y-42} C ${d.x+34},${d.y-50} ${d.x+64},${d.y-50} ${d.x+92},${d.y-40} L ${d.x+90},${d.y-33} C ${d.x+62},${d.y-43} ${d.x+34},${d.y-43} ${d.x+10},${d.y-35} Z" fill="url(#carbonTex)" stroke="#0b0d10" stroke-width="1.2"/>
      <path d="M ${d.x+8},${d.y-42} L ${d.x+10},${d.y-35} L ${d.x+4},${d.y-34} L ${d.x+2},${d.y-41} Z" fill="#12161b" stroke="#0b0d10"/>
    </g>`;
    return '';
  })();

  const splitterSVG = (!isMoto && splitter!=='stock') ? `<path d="M 856,350 L 946,354 C 952,358 952,364 946,366 L 852,364 Z" fill="url(#carbonTex)" stroke="#0b0d10" stroke-width="1"/>` : '';
  const skirtsSVG = (!isMoto && skirts!=='stock') ? `<path d="M ${sh.skirt.x1},${sh.skirt.y-2} L ${sh.skirt.x2},${sh.skirt.y-2} L ${sh.skirt.x2-6},${sh.skirt.y+10} L ${sh.skirt.x1+6},${sh.skirt.y+10} Z" fill="${skirts==='carbon'?'url(#carbonTex)':'#15181d'}" stroke="#0b0d10" stroke-width="1"/>` : '';
  const diffuserSVG = (!isMoto && diffuser!=='stock') ? `<path d="M 150,352 L 330,352 L 336,362 L 152,360 Z" fill="#0d1014" stroke="#242a33"/><path d="M 190,352 L 196,360 M 230,352 L 236,360 M 270,352 L 276,360" stroke="#2a3038" stroke-width="2"/>` : '';

  const stripesSVG = (()=>{
    if(state.stripes==='none') return '';
    if(state.stripes==='dual') return `<g clip-path="url(#bodyClip)" opacity=".92"><rect x="0" y="286" width="1000" height="13" fill="#f2f4f7"/><rect x="0" y="306" width="1000" height="13" fill="#f2f4f7"/></g>`;
    if(state.stripes==='blade') return `<g clip-path="url(#bodyClip)"><path d="M 300,352 L 470,352 L 560,268 L 520,266 Z" fill="${hi}" opacity=".9"/><path d="M 306,352 L 322,352 L 526,268 L 512,268 Z" fill="#0e1116" opacity=".55"/></g>`;
    return `<g clip-path="url(#bodyClip)"><path d="M 0,0 L 620,0 L 300,470 L 0,470 Z" fill="${hi}" opacity=".55"/><path d="M 560,0 L 700,0 L 380,470 L 240,470 Z" fill="#0e1116" opacity=".45"/></g>`;
  })();

  const glowColor = {off:null,warm:'#ffb257',ice:'#7fd4ff'}[state.glow];
  const underglow = glowColor ? `<ellipse cx="${(rx+fx)/2}" cy="${GY-4}" rx="${Math.abs(fx-rx)*0.52}" ry="16" fill="${glowColor}" opacity=".55" filter="url(#softGlow)"/>` : '';
  const roofCarbon = (!isMoto && state.roof==='carbon' && sh.roof) ? `<path d="${sh.roof}" fill="url(#carbonTex)"/>` : '';

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="55 138 910 285" preserveAspectRatio="xMidYMid meet" ${o.attrs||''}>
  <defs>
    <linearGradient id="paintGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${hi}"/>
      <stop offset="18%" stop-color="${mix(base,'#ffffff',0.18*fin.sat)}"/>
      <stop offset="46%" stop-color="${base}"/>
      <stop offset="78%" stop-color="${lo}"/>
      <stop offset="100%" stop-color="${deep}"/>
    </linearGradient>
    <linearGradient id="paintSide" x1="0" y1="0" x2="1" y2="0.2">
      <stop offset="0%" stop-color="${darken(base,.35)}"/>
      <stop offset="40%" stop-color="${base}"/>
      <stop offset="100%" stop-color="${lighten(base,.25)}"/>
    </linearGradient>
    <linearGradient id="specGrad" x1="0" y1="0" x2="0.3" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="${0.55*fin.spec}"/>
      <stop offset="26%" stop-color="#ffffff" stop-opacity="${0.10*fin.spec}"/>
      <stop offset="52%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="72%" stop-color="#ffffff" stop-opacity="${0.16*fin.spec}"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="glassGrad" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0%" stop-color="#cfe4ff" stop-opacity="${0.34+tintA*0.3}"/>
      <stop offset="45%" stop-color="#16202c" stop-opacity="${tintA}"/>
      <stop offset="100%" stop-color="#0a1017" stop-opacity="${tintA*0.95}"/>
    </linearGradient>
    <linearGradient id="carbonTex" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#23272d"/><stop offset="45%" stop-color="#0e1114"/>
      <stop offset="55%" stop-color="#1b1f25"/><stop offset="100%" stop-color="#0a0c0f"/>
    </linearGradient>
    <pattern id="flakeTex" width="6" height="6" patternUnits="userSpaceOnUse">
      <circle cx="1" cy="1" r="0.6" fill="#ffffff"/><circle cx="4" cy="3.4" r="0.45" fill="#ffffff" opacity=".7"/>
    </pattern>
    <radialGradient id="tireGrad" cx="0.38" cy="0.32" r="0.75">
      <stop offset="0%" stop-color="#33383f"/><stop offset="60%" stop-color="#14171b"/><stop offset="100%" stop-color="#07080a"/>
    </radialGradient>
    <radialGradient id="rimBarrel" cx="0.4" cy="0.35" r="0.8">
      <stop offset="0%" stop-color="#2b313a"/><stop offset="70%" stop-color="#14181d"/><stop offset="100%" stop-color="#0a0c10"/>
    </radialGradient>
    <linearGradient id="rimMetal" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0%" stop-color="#cfd6e0"/><stop offset="40%" stop-color="#8b939f"/>
      <stop offset="70%" stop-color="#4c545f"/><stop offset="100%" stop-color="#2a3038"/>
    </linearGradient>
    <linearGradient id="rimLip" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#eef2f7"/><stop offset="50%" stop-color="#8d95a1"/><stop offset="100%" stop-color="#3a414a"/>
    </linearGradient>
    <radialGradient id="shadowGrad" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0%" stop-color="#000" stop-opacity=".85"/><stop offset="70%" stop-color="#000" stop-opacity=".35"/><stop offset="100%" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="reflFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fff" stop-opacity=".55"/><stop offset="60%" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="rimLight" x1="0" y1="0" x2="0.2" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity=".85"/>
      <stop offset="35%" stop-color="#ffffff" stop-opacity=".35"/>
      <stop offset="65%" stop-color="#ffffff" stop-opacity=".08"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="tailLight" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#8f120c"/><stop offset="35%" stop-color="#e02b1e"/><stop offset="100%" stop-color="#ff6a5c"/>
    </linearGradient>
    <linearGradient id="headLight" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="#cfe2f7"/><stop offset="100%" stop-color="#8fb4d6"/>
    </linearGradient>
    <linearGradient id="tailGlow" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#ff3b2f" stop-opacity=".9"/><stop offset="100%" stop-color="#ff3b2f" stop-opacity="0"/>
    </linearGradient>
    <filter id="softGlow" x="-40%" y="-200%" width="180%" height="500%"><feGaussianBlur stdDeviation="9"/></filter>
    <filter id="headGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>
    <clipPath id="bodyClip"><path d="${sh.body}"/></clipPath>
    <mask id="reflMask"><rect x="0" y="386" width="1000" height="84" fill="url(#reflFade)"/></mask>
  </defs>

  <ellipse cx="${(rx+fx)/2}" cy="${GY+3}" rx="${Math.abs(fx-rx)*0.62}" ry="20" fill="url(#shadowGrad)"/>
  ${underglow}
  <g transform="translate(0,${GY*2}) scale(1,-1)" opacity=".2" mask="url(#reflMask)">
    <g transform="${bt}"><path d="${sh.body}" fill="url(#paintGrad)"/></g>
  </g>

  <g transform="${tf}">
    ${wheelSVG(rx, ry, tireR, rimR, state.wheelDesign, cal, camber)}
    ${wheelSVG(fx, fy, tireR, rimR, state.wheelDesign, cal, camber)}
  </g>

  <g transform="${bt}">
    <path d="${sh.body}" fill="url(#paintGrad)"/>
    <path d="${sh.body}" fill="url(#paintSide)" opacity=".16"/>
    <path d="${sh.body}" fill="none" stroke="url(#rimLight)" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="${sh.body}" fill="none" stroke="#05070a" stroke-opacity=".45" stroke-width=".9"/>
    <g clip-path="url(#bodyClip)">
      <rect x="${sh.skirt.x1-60}" y="${sh.skirt.y-15}" width="${(sh.skirt.x2-sh.skirt.x1)+120}" height="30" fill="#04060a" opacity=".55"/>
      <circle cx="${sh.rear.x}" cy="${sh.rear.y}" r="${sh.archR-1}" fill="none" stroke="#04060a" stroke-width="9" opacity=".45"/>
      <circle cx="${sh.front.x}" cy="${sh.front.y}" r="${sh.archR-1}" fill="none" stroke="#04060a" stroke-width="9" opacity=".45"/>
      <circle cx="${sh.rear.x}" cy="${sh.rear.y}" r="${sh.archR+13}" fill="none" stroke="#ffffff" stroke-opacity=".14" stroke-width="2.2"/>
      <circle cx="${sh.front.x}" cy="${sh.front.y}" r="${sh.archR+13}" fill="none" stroke="#ffffff" stroke-opacity=".14" stroke-width="2.2"/>
    </g>
    ${roofCarbon}
    ${stripesSVG}
    <g clip-path="url(#bodyClip)">
      <path d="${sh.body}" fill="url(#specGrad)"/>
      ${fin.flake>0 ? `<path d="${sh.body}" fill="url(#flakeTex)" opacity="${0.16*fin.flake}"/>` : ''}
    </g>
    <path d="${sh.glass}" fill="url(#glassGrad)" stroke="#0a0d11" stroke-width="2"/>
    <path d="${sh.glass}" fill="none" stroke="#cfd8e4" stroke-opacity=".55" stroke-width="2.4"/>
    <path d="${sh.glass}" fill="none" stroke="#0a0d11" stroke-opacity=".55" stroke-width="1"/>
    ${!isMoto ? `<path d="M 534,${sh.beltY-58} L 528,${sh.beltY}" stroke="#0b0e12" stroke-width="7" opacity=".9"/>
    <path d="M ${sh.nose.x-220},${sh.beltY+2} C ${sh.nose.x-120},${sh.beltY+6} ${sh.nose.x-40},${sh.beltY+10} ${sh.nose.x-6},${sh.beltY+14}" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="1.6"/>
    <path d="M 196,${sh.beltY+4} L 192,${sh.skirt.y-6}" stroke="#000" stroke-opacity=".2" stroke-width="1.6"/>
    <ellipse cx="${sh.front.x-64}" cy="${sh.beltY+34}" rx="16" ry="5" fill="#0a0d11" opacity=".55"/>` : ''}
    ${sh.lines.map(d=>`<path d="${d}" fill="none" stroke="#ffffff" stroke-opacity=".10" stroke-width="1.6"/>`).join('')}
    ${!isMoto ? `<rect x="${sh.handle.x}" y="${sh.handle.y}" width="${sh.handle.w}" height="${sh.handle.h}" rx="3" fill="${lighten(base,.35)}" opacity=".9"/>` : ''}
    <g clip-path="url(#bodyClip)">
      <path d="${sh.tail}" fill="url(#tailLight)" stroke="#3a0a08" stroke-width="1.2"/>
      <path d="${sh.tail}" fill="#ff6a5c" opacity=".45" filter="url(#headGlow)"/>
      <path d="${sh.head}" fill="url(#headLight)" stroke="#2a3138" stroke-width="1.1"/>
      <path d="${sh.head}" fill="#ffffff" opacity=".65" filter="url(#headGlow)"/>
    </g>
    ${sh.intake ? `<path d="${sh.intake}" fill="#0a0c10"/>` : ''}
    ${!isMoto ? `<g clip-path="url(#bodyClip)">
      <path d="M ${sh.skirt.x1-70},${sh.skirt.y-26} L ${sh.skirt.x1-70},${sh.skirt.y} L ${sh.skirt.x2+70},${sh.skirt.y} L ${sh.skirt.x2+70},${sh.skirt.y-10} Z" fill="#0a0d11" opacity=".5"/>
      <path d="M ${sh.deck.x-30},${sh.deck.y+2} L ${sh.deck.x+90},${sh.deck.y-6}" stroke="#ffffff" stroke-opacity=".10" stroke-width="2"/>
    </g>
    <g opacity=".95">
      <rect x="140" y="${sh.skirt.y-30}" width="30" height="8" rx="4" fill="#20262e" stroke="#39414c" stroke-width="1"/>
      <rect x="140" y="${sh.skirt.y-18}" width="30" height="8" rx="4" fill="#20262e" stroke="#39414c" stroke-width="1"/>
    </g>` : ''}
    ${diffuserSVG}
    ${skirtsSVG}
    ${splitterSVG}
    ${spoilerSVG}
    ${isMoto ? motoExtra(model, state, sh) : ''}
  </g>
</svg>`;
}

/* motorcycle structure: forks, frame, engine, exhaust, bars */
function motoExtra(model, state, sh){
  return `
  <g stroke-linecap="round">
    <path d="M 752,300 L 774,236" stroke="#8d95a1" stroke-width="7" opacity=".9"/>
    <path d="M 736,306 L 758,240" stroke="#3a414a" stroke-width="5"/>
    <path d="M 620,272 C 660,258 690,252 716,252" stroke="#2a3038" stroke-width="9" fill="none"/>
    <path d="M 700,246 C 716,240 730,240 742,244" stroke="#0d1014" stroke-width="6" fill="none"/>
    <path d="M 330,318 L 520,304" stroke="#2b313a" stroke-width="10"/>
    <path d="M 430,300 L 500,296" stroke="#3a414a" stroke-width="6"/>
    <path d="M 500,290 L 604,286 L 604,330 L 520,336 Z" fill="#151a20" stroke="#2a3038" stroke-width="2"/>
    <path d="M 588,300 C 640,306 680,320 706,336" stroke="#c9ced6" stroke-width="9" fill="none"/>
    <path d="M 588,300 C 640,306 680,320 706,336" stroke="#6d747f" stroke-width="4" fill="none" opacity=".7"/>
  </g>`;
}

/* ---------- airflow overlay ---------- */
function airflowSVG(level){
  const n = 4;
  let out = '';
  for(let i=0;i<n;i++){
    const y = 150 + i*(150/(n-1||1));
    const lift = 34 - i*4;
    out += `<path class="flow" d="M -40,${y+18} C 180,${y+6} 320,${y-lift} 520,${y-lift-6} C 720,${y-lift-8} 860,${y-4} 1040,${y+10}"
      style="animation-duration:${(2.6 - level/140).toFixed(2)}s;animation-delay:-${(i*0.37).toFixed(2)}s" />`;
  }
  return `<g class="airflow" opacity="${0.16 + Math.min(level,240)/900}">${out}</g>`;
}

/* ---------- interior ---------- */
function buildInterior(model, state){
  const col  = INTERIOR.color.find(c=>c.id===state.icolor) || INTERIOR.color[0];
  const seat = INTERIOR.seats.find(s=>s.id===state.seats) || INTERIOR.seats[0];
  const dash = INTERIOR.dash.find(d=>d.id===state.dash) || INTERIOR.dash[0];
  const wheel= INTERIOR.steering.find(w=>w.id===state.steering) || INTERIOR.steering[0];
  const scr  = INTERIOR.screen.find(s=>s.id===state.screen) || INTERIOR.screen[0];
  const mat  = INTERIOR.material.find(m=>m.id===state.material) || INTERIOR.material[0];
  const amb  = {off:null,amber:'#ffb257',ice:'#8fd6ff',red:'#ff4a3d'}[state.ambient];

  const base = lighten(col.hex, 0.14), stitch = col.stitch;
  const dashFill = dash.id==='carbon' ? 'url(#carbonTex2)' :
                   dash.id==='alcantara' ? 'url(#alcTex)' :
                   dash.id==='leather' ? `url(#leatherTex)` : 'url(#plasticTex)';
  const seatFill = mat.id==='alcantara' ? 'url(#alcTex)' :
                   mat.id==='fabric' ? 'url(#fabricTex)' :
                   mat.id==='vegan' ? `url(#veganTex)` : 'url(#leatherTex)';

  const wheelSVG = (()=>{
    const cx=300, cy=395, r=118;
    const rimCol = wheel.id==='race' ? '#2a3038' : '#242a32';
    if(wheel.id==='yoke') return `<g><path d="M ${cx-104},${cy-58} L ${cx+104},${cy-58} L ${cx+96},${cy-18} L ${cx+52},${cy-24} L ${cx+44},${cy+46} L ${cx-44},${cy+46} L ${cx-52},${cy-24} L ${cx-96},${cy-18} Z" fill="${rimCol}" stroke="#2c333c" stroke-width="3"/><rect x="${cx-46}" y="${cy-12}" width="92" height="26" rx="13" fill="#0f1216"/></g>`;
    if(wheel.id==='flat') return `<g><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${rimCol}" stroke-width="20"/><path d="M ${cx-r+4},${cy+62} L ${cx+r-4},${cy+62} L ${cx+r-4},${cy+120} L ${cx-r+4},${cy+120} Z" fill="#0b0d10"/><rect x="${cx-r+2}" y="${cy+50}" width="${2*r-4}" height="18" fill="${rimCol}"/><circle cx="${cx}" cy="${cy}" r="34" fill="#141821" stroke="#2c333c" stroke-width="3"/></g>`;
    if(wheel.id==='race') return `<g><circle cx="${cx}" cy="${cy}" r="${r-16}" fill="none" stroke="${rimCol}" stroke-width="24"/><rect x="${cx-2.5}" y="${cy-r+6}" width="5" height="26" fill="#ff4d2e"/><circle cx="${cx}" cy="${cy}" r="30" fill="#10141a" stroke="#2c333c" stroke-width="3"/></g>`;
    return `<g><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${rimCol}" stroke-width="22"/><path d="M ${cx-r*0.7},${cy-r*0.7} A ${r},${r} 0 0 1 ${cx+r*0.7},${cy-r*0.7}" fill="none" stroke="#9aa3b1" stroke-opacity=".55" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="${r-12}" fill="none" stroke="${stitch}" stroke-opacity=".25" stroke-width="2"/><path d="M ${cx-r+6},${cy+2} L ${cx-34},${cy+2} M ${cx+34},${cy+2} L ${cx+r-6},${cy+2}" stroke="${rimCol}" stroke-width="20"/><path d="M ${cx-30},${cy+6} L ${cx-30},${cy+r-10} M ${cx+30},${cy+6} L ${cx+30},${cy+r-10}" stroke="${rimCol}" stroke-width="18"/><circle cx="${cx}" cy="${cy}" r="36" fill="#141821" stroke="#2c333c" stroke-width="3"/></g>`;
  })();

  const cluster = scr.id==='none'
    ? `<g><circle cx="250" cy="222" r="46" fill="#0a0d11" stroke="#2a313a" stroke-width="2"/><circle cx="350" cy="222" r="46" fill="#0a0d11" stroke="#2a313a" stroke-width="2"/><path d="M 250,222 L 268,196 M 350,222 L 366,200" stroke="#ff4d2e" stroke-width="3"/></g>`
    : `<g><rect x="196" y="186" width="212" height="74" rx="10" fill="#070a0f" stroke="#232a33"/><path d="M 214,238 l 16,-30 14,22 14,-44 14,52 14,-22 14,22" fill="none" stroke="#3ddc8a" stroke-width="2" opacity=".85"/><text x="330" y="212" font-family="monospace" font-size="13" fill="#e9edf3">${model.eng.hp} hp</text></g>`;

  const centre = (()=>{
    if(scr.id==='none') return `<rect x="470" y="196" width="150" height="60" rx="8" fill="#0c0f14" stroke="#222932"/><text x="492" y="230" font-family="monospace" font-size="11" fill="#4b525c">RADIO</text>`;
    if(scr.id==='small') return `<rect x="486" y="190" width="150" height="86" rx="10" fill="#05080c" stroke="#2a323c"/><rect x="494" y="198" width="134" height="70" rx="6" fill="#0a1a2a"/><text x="512" y="236" font-family="monospace" font-size="11" fill="#7fb6ff">8"</text>`;
    const wide = `<rect x="392" y="182" width="330" height="98" rx="12" fill="#05080c" stroke="#2a323c"/><rect x="400" y="190" width="314" height="82" rx="8" fill="url(#screenGrad)"/>`;
    return wide + (scr.id==='hud' ? `<g opacity=".9"><path d="M 150,120 L 330,120 L 300,168 L 190,168 Z" fill="#0e2a3f" opacity=".35"/><text x="196" y="150" font-family="monospace" font-size="14" fill="#8fd6ff">128</text></g>` : '');
  })();

  const seatInset = (()=>{
    const q = seat.id==='quilted' ? `<g stroke="${stitch}" stroke-opacity=".5" stroke-width="1"><path d="M 800,352 l 26,-18 M 806,364 l 26,-18 M 812,376 l 26,-18"/></g>` : '';
    const shell = seat.id==='shell' ? `<path d="M 786,300 C 786,262 812,244 852,244 C 892,244 916,266 916,300 L 906,376 L 796,376 Z" fill="url(#carbonTex2)" opacity=".9"/>` : '';
    const bolsters = seat.id==='sport' || seat.id==='shell'
      ? `<path d="M 792,318 C 792,272 816,250 852,250 C 888,250 912,272 912,318 L 902,360 L 802,360 Z" fill="${lighten(base,.1)}" stroke="${stitch}" stroke-width="1.6" stroke-opacity=".8"/>`
      : `<path d="M 796,318 C 796,282 820,262 852,262 C 884,262 908,282 908,318 L 900,362 L 804,362 Z" fill="${lighten(base,.06)}" stroke="${stitch}" stroke-width="1.4" stroke-opacity=".6"/>`;
    return `<g>
      <rect x="772" y="228" width="180" height="168" rx="14" fill="#080a0e" stroke="#1e242c"/>
      <text x="788" y="250" font-family="monospace" font-size="10" fill="#5e6673">SEAT</text>
      ${shell}${bolsters}
      <rect x="816" y="276" width="72" height="18" rx="8" fill="${stitch}" opacity=".18"/>
      ${q}
    </g>`;
  })();

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 470" preserveAspectRatio="xMidYMid meet">
  <defs>
    <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#16324e"/><stop offset="55%" stop-color="#1d3450"/><stop offset="100%" stop-color="#080c12"/>
    </linearGradient>
    <linearGradient id="leatherTex" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0%" stop-color="${lighten(base,.18)}"/><stop offset="45%" stop-color="${base}"/><stop offset="100%" stop-color="${darken(base,.42)}"/>
    </linearGradient>
    <linearGradient id="veganTex" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0%" stop-color="${lighten(base,.24)}"/><stop offset="60%" stop-color="${base}"/><stop offset="100%" stop-color="${darken(base,.35)}"/>
    </linearGradient>
    <linearGradient id="alcTex" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${darken(base,.28)}"/><stop offset="50%" stop-color="${darken(base,.12)}"/><stop offset="100%" stop-color="${darken(base,.4)}"/>
    </linearGradient>
    <linearGradient id="fabricTex" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${darken(base,.2)}"/><stop offset="50%" stop-color="${base}"/><stop offset="100%" stop-color="${darken(base,.34)}"/>
    </linearGradient>
    <linearGradient id="plasticTex" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#2a303a"/><stop offset="55%" stop-color="#171b21"/><stop offset="100%" stop-color="#0d1014"/>
    </linearGradient>
    <linearGradient id="carbonTex2" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#242a31"/><stop offset="45%" stop-color="#0f1216"/><stop offset="55%" stop-color="#1d2229"/><stop offset="100%" stop-color="#0a0c0f"/>
    </linearGradient>
    <linearGradient id="screenGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b2137"/><stop offset="50%" stop-color="#0a1524"/><stop offset="100%" stop-color="#0e2b3d"/>
    </linearGradient>
    <linearGradient id="glassTop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#8fb8e0" stop-opacity=".18"/><stop offset="100%" stop-color="#0a1017" stop-opacity=".05"/>
    </linearGradient>
    <linearGradient id="dashTopGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${lighten(base,.1)}" stop-opacity=".9"/><stop offset="100%" stop-color="${darken(base,.5)}"/>
    </linearGradient>
  </defs>

  <rect width="1000" height="470" fill="url(#skyGrad)"/>
  <g opacity=".5"><path d="M 0,150 L 1000,150" stroke="#2b4a6b" stroke-opacity=".35" stroke-width="1"/></g>
  <rect x="60" y="24" width="880" height="128" rx="18" fill="url(#glassTop)" stroke="#3d556e" stroke-width="2"/>
  <g opacity=".35"><path d="M 120,120 L 240,60 M 300,132 L 430,58 M 520,138 L 640,60 M 720,132 L 830,66" stroke="#9fc4e8" stroke-opacity=".25" stroke-width="2"/></g>

  <path d="M 40,168 C 260,142 740,142 960,168 L 960,262 C 740,236 260,236 40,262 Z" fill="${dashFill}" stroke="#0a0d11" stroke-width="2"/>
  <path d="M 40,168 C 260,142 740,142 960,168 L 960,186 C 740,160 260,160 40,186 Z" fill="url(#dashTopGrad)" opacity=".9"/>
  <path d="M 40,168 C 260,142 740,142 960,168" fill="none" stroke="${lighten(base,.45)}" stroke-opacity=".7" stroke-width="2.5"/>
  <path d="M 40,262 C 260,236 740,236 960,262" fill="none" stroke="${darken(base,.5)}" stroke-width="3" opacity=".8"/>
  ${cluster}
  ${centre}
  <path d="M 452,262 L 552,262 L 588,470 L 416,470 Z" fill="#0d1014" stroke="#1c222a"/>
  <rect x="486" y="300" width="34" height="66" rx="12" fill="#151a20" stroke="#2a3137"/>
  <circle cx="503" cy="316" r="9" fill="${darken(base,.3)}" stroke="${stitch}" stroke-opacity=".5"/>

  <g opacity=".9">
    <path d="M 20,262 C 8,320 6,400 12,470 L 150,470 C 138,392 136,320 148,262 Z" fill="${dashFill}" opacity=".8"/>
    <rect x="150" y="300" width="10" height="170" fill="#0b0e12" opacity=".6"/>
  </g>
  ${wheelSVG}
  ${seatInset}
  ${amb ? `<g filter="url(#softGlow)" opacity=".85">
      <path d="M 40,268 C 260,242 740,242 960,268" stroke="${amb}" stroke-width="3" fill="none"/>
      <path d="M 150,300 L 150,470" stroke="${amb}" stroke-width="3" opacity=".7"/>
      <path d="M 850,300 L 850,470" stroke="${amb}" stroke-width="3" opacity=".4"/>
    </g>` : ''}
  <rect width="1000" height="470" fill="none" stroke="#000" stroke-opacity=".6" stroke-width="2"/>
</svg>`;
}
