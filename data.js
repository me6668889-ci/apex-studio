/* ============================================================
   APEX STUDIO — data: paint, parts, engines, interiors, models
   Every option carries: name, desc, price and an effect on the sim.
   effect keys: hp% hpFlat tq% tqFlat wt airflow grip drag df cost
   ============================================================ */

const PALETTE = [
  { id:'obsidian', name:'Obsidian Black', hex:'#0d1014', price:0,    desc:'Deep gloss black that hides the body lines until light hits them.' },
  { id:'graphite', name:'Graphite Grey',  hex:'#3c434c', price:900,  desc:'Neutral dark grey that shows every curve and crease in the panel.' },
  { id:'nardo',    name:'Nardo Grey',     hex:'#8e949b', price:1200, desc:'Flat industrial grey, the modern motorsport look.' },
  { id:'pearl',    name:'Pearl White',    hex:'#e7eaee', price:1400, desc:'Warm white with a soft pearl flip in the sun.' },
  { id:'silver',   name:'Nimbus Silver',  hex:'#c2c8d0', price:1100, desc:'Bright metallic silver, reads clean and expensive.' },
  { id:'sapphire', name:'Sapphire Blue',  hex:'#163a72', price:1500, desc:'Deep metallic blue, darker at night, electric at noon.' },
  { id:'racing',   name:'Racing Blue',    hex:'#1f6fd0', price:1300, desc:'Loud track blue that makes the wheels look bigger.' },
  { id:'rosso',    name:'Rosso Corsa',    hex:'#c1121f', price:1600, desc:'The classic racing red. Never goes out of fashion.' },
  { id:'copper',   name:'Sunset Copper',  hex:'#b4643a', price:1800, desc:'Copper bronze that shifts orange to brown with the light.' },
  { id:'acid',     name:'Acid Lime',      hex:'#b6e600', price:1700, desc:'Loud, in-your-face green for people who hate blending in.' },
  { id:'forest',   name:'Deep Forest',    hex:'#1c4436', price:1400, desc:'Dark British racing green with a wet, oily shine.' },
  { id:'amethyst', name:'Amethyst',       hex:'#4b2e6b', price:1900, desc:'Purple metallic that flips violet to near-black.' }
];

const FINISHES = [
  { id:'gloss',    name:'Gloss',    price:0,    spec:0.95, flake:0,   sat:1,   desc:'Mirror finish. Sharp reflections and the deepest colour.' },
  { id:'metallic', name:'Metallic', price:900,  spec:0.75, flake:0.9, sat:1,   desc:'Metal flake under the clear coat: sparkle in sunlight, extra depth.' },
  { id:'satin',    name:'Satin',    price:1500, spec:0.35, flake:0.2, sat:.94, desc:'Halfway between gloss and matte. Soft sheen, hides fingerprints.' },
  { id:'matte',    name:'Matte',    price:2400, spec:0.08, flake:0,   sat:.85, desc:'No reflections, pure shape. Needs hand washing, no wax.' }
];

const WHEEL_DESIGNS = [
  { id:'split5',  name:'Split-5 Forged', price:2400, wt:0,   desc:'Five twin spokes in forged alloy: light, strong, easy to clean.' },
  { id:'turbine', name:'Turbine Flow',   price:2900, wt:0.4, desc:'Curved blades that pull air through the brake. Looks fast standing still.' },
  { id:'mesh',    name:'Mesh 10',        price:2600, wt:0.8, desc:'Ten thin spokes. Classic motorsport mesh, very stiff, very open.' },
  { id:'classic', name:'Classic 5',      price:2200, wt:1.2, desc:'Five wide tapered spokes. Timeless, strong, easy to repair.' },
  { id:'aero',    name:'Aero Disc',      price:3200, wt:1.6, desc:'Near-solid face that smooths airflow over the wheel. Less cooling, less drag.' }
];

const WHEEL_SIZES = [
  { id:18, name:'18"', price:0,    wt:-1.6, grip:-2, drag:-0.002, desc:'More sidewall: comfier ride, softer turn-in.' },
  { id:19, name:'19"', price:600,  wt:0,    grip:0,  drag:0,      desc:'The sweet spot between comfort and response.' },
  { id:20, name:'20"', price:1400, wt:2.4,  grip:2,  drag:0.002,  desc:'Sharper turn-in, less sidewall flex, firmer ride.' },
  { id:21, name:'21"', price:2600, wt:5.0,  grip:3,  drag:0.004,  desc:'Show-car size. Huge presence, thin tyre, harsh over bumps.' },
  { id:22, name:'22"', price:4200, wt:8.2,  grip:2,  drag:0.006,  desc:'Maximum drama. Heavy, easy to kerb, best on smooth roads.' }
];

const AERO = {
  spoiler: [
    { id:'none',    name:'No spoiler',   price:0,    wt:0,  df:0,   drag:0,     desc:'Cleanest tail. Least drag, least stability at speed.' },
    { id:'lip',     name:'Lip spoiler',  price:700,  wt:1.5,df:8,   drag:0.004, desc:'Small lip on the boot edge. Tidies the airflow leaving the roof.' },
    { id:'ducktail',name:'Ducktail',     price:1800, wt:4,  df:22,  drag:0.008, desc:'Raised trailing edge: real downforce without a wing in your mirror.' },
    { id:'gt',      name:'GT wing',      price:4200, wt:9,  df:58,  drag:0.021, desc:'Big adjustable wing. Strong rear grip in fast corners, more drag and drag on top speed.' }
  ],
  splitter: [
    { id:'stock',  name:'Stock bumper',   price:0,    wt:0,  df:0,  drag:0,     desc:'Factory front end. Gentle airflow, no scraping.' },
    { id:'sport',  name:'Sport splitter', price:900,  wt:3,  df:14, drag:0.005, desc:'Adds a lip under the nose so air goes around, not under.' },
    { id:'carbon', name:'Carbon race',    price:2400, wt:5,  df:30, drag:0.009, desc:'Deep carbon blade with end plates. Front grip at speed, watch driveways.' }
  ],
  skirts: [
    { id:'stock',  name:'Stock skirts',   price:0,    wt:0,  df:0,  drag:0,     desc:'Standard sills. Nothing to catch on speed bumps.' },
    { id:'ext',    name:'Extended skirts',price:800,  wt:3,  df:12, drag:0.004, desc:'Longer sills seal the side of the car so air stops tumbling under it.' },
    { id:'carbon', name:'Carbon blades',  price:2100, wt:4,  df:22, drag:0.006, desc:'Carbon blades with a wing profile. Sharper look, real side downforce.' }
  ],
  diffuser: [
    { id:'stock', name:'Stock underbody', price:0,    wt:0,  df:0,  drag:0,     desc:'Flat plastic tray. Cheap to replace, does little.' },
    { id:'sport', name:'Sport diffuser',  price:1100, wt:4,  df:18, drag:0.003, desc:'Fins under the tail speed the air up and pull the car down.' },
    { id:'race',  name:'Race diffuser',   price:2800, wt:6,  df:34, drag:0.005, desc:'Full tunnel diffuser. Big rear downforce with almost no drag penalty.' }
  ]
};

const STANCE = {
  ride: [
    { id:'stock', name:'Stock height', price:0,    wt:0, grip:0,  drag:0,     desc:'Factory ride height. Best for speed bumps and potholes.' },
    { id:'sport', name:'Sport -25 mm', price:1200, wt:-2, grip:2, drag:-0.002, desc:'Lower centre of gravity: less body roll, slightly less drag.' },
    { id:'track', name:'Track -45 mm', price:2600, wt:-3, grip:4, drag:-0.004, desc:'Aggressive drop. Sharp turn-in, but every speed bump is an event.' },
    { id:'rally', name:'Rally +20 mm', price:1800, wt:2,  grip:-1, drag:0.004, desc:'Raised and ready for gravel. More travel, more roll on tarmac.' }
  ],
  camber: [
    { id:'zero', name:'0° camber',   price:0,   wt:0, grip:0,  desc:'Upright wheels. Even tyre wear, best straight-line grip.' },
    { id:'two',  name:'-2° camber',  price:600, wt:0, grip:2,  desc:'Slight lean in: more cornering grip, a bit more inner-edge wear.' },
    { id:'four', name:'-4° camber',  price:900, wt:0, grip:3,  desc:'Track alignment. Massive corner grip, eats tyres on the road.' }
  ]
};

const GLASS = {
  tint: [
    { id:'clear', name:'Clear',      price:0,    desc:'Factory glass. Maximum light, zero privacy.' },
    { id:'t30',   name:'30% tint',   price:400,  desc:'Light smoke. Cuts glare and heat without going dark.' },
    { id:'t15',   name:'15% tint',   price:600,  desc:'Dark smoke. Private cabin, still legal in most places.' },
    { id:'t5',    name:'5% limo',    price:800,  desc:'Almost black. Total privacy, hard to see out at night.' }
  ]
};

const TRIM = {
  stripes: [
    { id:'none',   name:'Clean body',   price:0,    desc:'No graphics. Let the paint and the shape do the talking.' },
    { id:'dual',   name:'Dual stripes', price:900,  desc:'Two racing stripes over the whole car. Instant motorsport heritage.' },
    { id:'blade',  name:'Side blade',   price:1100, desc:'A single graphic wedge along the doors that stretches the car.' },
    { id:'livery', name:'Full livery',  price:2400, desc:'Full wrap with split colours. Loud, personal, unmistakable.' }
  ],
  caliper: [
    { id:'red',    name:'Rosso red',    price:0,   desc:'Classic brake red. Shows through every open wheel.' },
    { id:'gold',   name:'Gold',         price:300, desc:'Gold calipers: the look of carbon-ceramic brakes.' },
    { id:'blue',   name:'Electric blue',price:300, desc:'Cool blue that pops against dark paint.' },
    { id:'carbon', name:'Carbon grey',  price:400, desc:'Stealth calipers. Almost invisible behind the spokes.' }
  ],
  roof: [
    { id:'body',   name:'Body colour roof', price:0,   wt:0,  desc:'Roof matches the body: clean and classic.' },
    { id:'carbon', name:'Carbon roof',      price:2600,wt:-4, desc:'Exposed carbon weave. Saves weight and drops the centre of gravity.' }
  ],
  glow: [
    { id:'off',  name:'No underglow', price:0,   desc:'Dark and discreet under the car.' },
    { id:'warm', name:'Warm underglow',price:300,desc:'Soft amber light under the sills. Show-car mood.' },
    { id:'ice',  name:'Ice underglow', price:300, desc:'Cold blue-white light. Looks like it is hovering.' }
  ]
};

const ENGINE = {
  intake: [
    { id:'stock', name:'Stock airbox', price:0,    hpFlat:0,  tqFlat:0,  wt:0,   airflow:0,  desc:'Quiet factory airbox. Good filtration, average flow.' },
    { id:'cold',  name:'Cold-air intake', price:600, hpFlat:6, tqFlat:8, wt:-1, airflow:8,  desc:'Pulls cold air from the bumper instead of the hot engine bay. Denser air, more power.' },
    { id:'race',  name:'Race intake',  price:1600, hpFlat:12,tqFlat:10, wt:-3, airflow:15, desc:'Short, wide, loud. Big top-end flow, a little less low-end torque.' },
    { id:'itb',   name:'Individual throttle bodies', price:4200, hpFlat:22, tqFlat:14, wt:-2, airflow:22, desc:'One throttle per cylinder: instant response and a screaming induction note.' }
  ],
  exhaust: [
    { id:'stock', name:'Stock exhaust', price:0,    hpFlat:0,  tqFlat:0,  wt:0,   airflow:0,  desc:'Quiet and legal. The most restrictive part of the stock engine.' },
    { id:'catback', name:'Cat-back',    price:900,  hpFlat:9,  tqFlat:10, wt:-4,  airflow:9,  desc:'Bigger pipe after the cat: a deeper note and a few real horsepower.' },
    { id:'turboback', name:'Turbo-back',price:2200, hpFlat:18, tqFlat:16, wt:-8,  airflow:16, desc:'Full system from the turbo back. Big flow gain, much louder.' },
    { id:'straight', name:'Straight pipe', price:2800, hpFlat:24, tqFlat:12, wt:-12, airflow:22, desc:'No restrictions at all. Maximum flow, painful on long drives.' }
  ],
  headers: [
    { id:'stock', name:'Stock manifold', price:0,    hpFlat:0,  tqFlat:0,  wt:0,  airflow:0,  desc:'Cast factory manifold. Cheap, heavy, slow to flow.' },
    { id:'sport', name:'Sport headers',  price:1400, hpFlat:7,  tqFlat:9,  wt:-3, airflow:7,  desc:'Equal-length tubes that scavenge exhaust gas better out of each cylinder.' },
    { id:'race',  name:'Race headers',   price:3000, hpFlat:15, tqFlat:12, wt:-5, airflow:12, desc:'Tuned-length race pipes. Strong top-end power, needs a tune to idle clean.' }
  ],
  induction: [
    { id:'na',    name:'Naturally aspirated', price:0,    hpPct:0,  tqPct:0,  wt:0,  airflow:0,  desc:'No forced induction. Linear power, instant response, no lag.' },
    { id:'turbo', name:'Single turbo',   price:9000, hpPct:26, tqPct:38, wt:18, airflow:35, desc:'Exhaust gas spins a turbine that crams air in. Huge mid-range, slight lag.' },
    { id:'super', name:'Supercharger',   price:11000,hpPct:20, tqPct:30, wt:22, airflow:26, desc:'Belt-driven blower: boost from idle with no lag, but it steals a little power.' },
    { id:'twinturbo', name:'Twin turbo', price:16000,hpPct:38, tqPct:50, wt:26, airflow:50, desc:'Two turbos: fast spool and a massive top end. The most power per litre.' }
  ],
  tune: [
    { id:'stock', name:'Factory map', price:0,    hpPct:0,  tqPct:0,  desc:'Safe factory calibration. Runs on any fuel anywhere.' },
    { id:'stage1', name:'Stage 1 remap', price:1200, hpPct:8,  tqPct:7,  desc:'Reprogrammed ECU: more boost and timing on a stock engine.' },
    { id:'stage2', name:'Stage 2',    price:2600, hpPct:15, tqPct:12, desc:'Tuned for intake and exhaust. Needs the supporting parts to be safe.' },
    { id:'stage3', name:'Stage 3',    price:5200, hpPct:24, tqPct:19, desc:'Full race calibration. Big numbers, needs fuel and cooling upgrades.' }
  ],
  fuel: [
    { id:'pump', name:'Pump 95',   price:0,   hpPct:0, tqPct:0, airflow:0, desc:'Standard petrol. Cheap, available, safe.' },
    { id:'e85',  name:'E85',       price:600, hpPct:5, tqPct:7, airflow:4, desc:'Ethanol blend: cools the charge and lets the engine take more timing.' },
    { id:'meth', name:'Methanol kit', price:2200, hpPct:8, tqPct:10, airflow:7, desc:'Water-methanol injection. Lowers intake temps, unlocks aggressive tunes.' }
  ],
  intercooler: [
    { id:'stock', name:'Stock intercooler', price:0,    hpFlat:0,  airflow:0, wt:0,  desc:'Small factory cooler. Heat soaks after a couple of hard pulls.' },
    { id:'front', name:'Front-mount', price:1800, hpFlat:10, airflow:8, wt:9,  desc:'Big front-mounted core: cold air stays cold, power stays consistent.' },
    { id:'race',  name:'Race core',  price:3400, hpFlat:16, airflow:12, wt:13, desc:'Huge bar-and-plate core. Maximum cooling, adds real weight up front.' }
  ],
  cams: [
    { id:'stock', name:'Stock cams', price:0,    hpPct:0,  tqPct:0,  desc:'Mild factory timing. Smooth idle, good economy.' },
    { id:'sport', name:'Sport cams', price:2400, hpPct:4,  tqPct:1,  desc:'More lift and duration: power moves up the rev range, idle gets lumpy.' },
    { id:'race',  name:'Race cams',  price:4600, hpPct:8,  tqPct:-3, desc:'Aggressive profile. Top-end scream, weak low-down torque.' }
  ]
};

const ELECTRIC = {
  ecu: [
    { id:'stock',  name:'Stock ECU',      price:0,    hpPct:0,  wt:0,  elec:0,  desc:'Locked factory computer. Reliable, impossible to tune.' },
    { id:'piggy',  name:'Piggyback',      price:1400, hpPct:4,  wt:1,  elec:2,  desc:'Intercepts sensor signals. Cheap tuning path, slightly messy wiring.' },
    { id:'stand',  name:'Standalone ECU', price:4200, hpPct:9,  wt:-1, elec:4,  desc:'Full control of fuel and spark. The key to making a big build drivable.' }
  ],
  battery: [
    { id:'stock', name:'Stock battery', price:0,    wt:0,  elec:0,  desc:'Standard lead-acid. Heavy, cheap, does the job.' },
    { id:'agm',   name:'AGM battery',   price:400,  wt:1,  elec:3,  desc:'Stronger cold cranking for big electrical loads and extra accessories.' },
    { id:'lith',  name:'Lithium battery', price:1600, wt:-9, elec:2, desc:'Saves around nine kilos and holds voltage better under load.' }
  ],
  alternator: [
    { id:'stock', name:'Stock alternator', price:0,    elec:0,  wt:0, desc:'Enough for standard electrics. Struggles with lights, audio and fans.' },
    { id:'high',  name:'High-output',   price:900,  elec:6,  wt:2, desc:'More amps at idle: keeps the battery up with everything switched on.' },
    { id:'race',  name:'Race alternator', price:1800, elec:9, wt:-3, desc:'Lightweight, high output, low inertia. Made for high revs.' }
  ],
  ignition: [
    { id:'stock', name:'Stock coils',  price:0,    hpFlat:0, tqFlat:0, elec:0, desc:'Factory ignition. Fine until you add boost or revs.' },
    { id:'sport', name:'Sport coils',  price:500,  hpFlat:3, tqFlat:4, elec:1, desc:'Stronger spark: cleaner combustion, smoother power everywhere.' },
    { id:'race',  name:'Race ignition', price:1600, hpFlat:7, tqFlat:6, elec:3, desc:'High-energy ignition for big boost and high rpm, no misfire.' }
  ]
};

const CHASSIS = {
  tires: [
    { id:'street', name:'Street tyres', price:0,    wt:0,  grip:0,  desc:'All-round road tyre. Quiet, lasts long, average grip.' },
    { id:'sport',  name:'Sport tyres',  price:900,  wt:0,  grip:5,  desc:'Softer compound: much more grip, wears faster.' },
    { id:'semi',   name:'Semi-slicks',  price:2200, wt:-2, grip:10, desc:'Track-day tyre with road legality. Huge dry grip, scary in rain.' },
    { id:'slick',  name:'Race slicks',  price:3600, wt:-4, grip:15, desc:'No tread at all. Maximum dry grip, useless on a wet road.' }
  ],
  brakes: [
    { id:'stock', name:'Stock brakes',  price:0,    wt:0,  grip:0,  desc:'Steel discs and soft pads. Fine once, then they fade.' },
    { id:'sport', name:'Sport brakes',  price:1500, wt:2,  grip:3,  desc:'Bigger discs and better pads: shorter stops, less fade.' },
    { id:'carbon',name:'Carbon ceramic',price:6000, wt:-7, grip:6,  desc:'Carbon-ceramic discs: massive stopping power and seven kilos saved.' }
  ],
  suspension: [
    { id:'stock',  name:'Stock suspension', price:0,    wt:0,  grip:0,  desc:'Comfort springs and dampers. Soaks up everything.' },
    { id:'coil',   name:'Coilovers',  price:1800, wt:-4, grip:5,  desc:'Adjustable height and damping: flatter cornering, still usable daily.' },
    { id:'race',   name:'Race dampers', price:4200, wt:-3, grip:8, desc:'Two-way adjustable race units. Track sharp, road harsh.' }
  ],
  weight: [
    { id:'stock', name:'Full interior', price:0,    wt:0,   desc:'Everything the factory fitted. Quiet and comfortable.' },
    { id:'light', name:'Lightweight',   price:1600, wt:-55, desc:'Sound deadening out, lighter seats and battery. Noticeably quicker everywhere.' },
    { id:'race',  name:'Race stripped', price:3400, wt:-130,desc:'Bare shell, cage, no rear seats. Loud, fast, uncompromising.' },
    { id:'carbon',name:'Carbon body',   price:11000,wt:-210,desc:'Carbon panels all round. Huge weight saving, huge price.' }
  ],
  drivetrain: [
    { id:'stock', name:'Standard drive', price:0,    wt:0,  accel:1,    desc:'Whatever the car came with. Balanced and predictable.' },
    { id:'awd',   name:'AWD conversion', price:8000, wt:80, accel:0.88, desc:'Power to all four wheels: brutal launches, more weight and understeer.' },
    { id:'race',  name:'Race gearbox',   price:5000, wt:-18,accel:0.94, desc:'Sequential box with short ratios. Faster shifts, more noise, more service.' }
  ]
};

const INTERIOR = {
  seats: [
    { id:'comfort', name:'Comfort seats', price:0,    wt:0,   desc:'Soft bolsters and heating. Made for long drives.' },
    { id:'sport',   name:'Sport buckets', price:1200, wt:-4,  desc:'Deeper bolsters hold you in corners without ruining the ride.' },
    { id:'shell',   name:'Carbon shells', price:3600, wt:-16, desc:'Fixed carbon bucket seats. Almost no weight, almost no padding.' },
    { id:'quilted', name:'Quilted luxury',price:2900, wt:2,   desc:'Diamond-stitched leather. The most expensive-looking option here.' }
  ],
  dash: [
    { id:'plastic', name:'Stock dash',    price:0,    wt:0,  desc:'Hard-wearing factory plastic. Honest and cheap.' },
    { id:'leather', name:'Leather dash',  price:1600, wt:2,  desc:'Hand-stitched leather across the top roll. Quiet, warm, expensive.' },
    { id:'alcantara', name:'Alcantara dash', price:2200, wt:1, desc:'Suede-like material that kills reflections in the windscreen.' },
    { id:'carbon',  name:'Carbon dash',   price:3100, wt:-3, desc:'Exposed carbon fascia. Light, technical, very track.' }
  ],
  steering: [
    { id:'stock',  name:'Stock wheel',   price:0,    wt:0,  desc:'Round leather wheel with airbag and buttons.' },
    { id:'flat',   name:'Flat-bottom',   price:800,  wt:-1, desc:'Flattened bottom for leg room and a sportier grip.' },
    { id:'race',   name:'Race wheel',    price:1900, wt:-4, desc:'Small alcantara rim with a centre marker. No airbag, track only.' },
    { id:'yoke',   name:'Yoke',          price:2600, wt:-2, desc:'Rectangular yoke. Unobstructed view of the dash, odd in car parks.' }
  ],
  screen: [
    { id:'none',  name:'No screen',     price:0,    wt:0,  desc:'Analogue dials only. Nothing to distract you.' },
    { id:'small', name:'8" display',    price:700,  wt:1,  desc:'Compact screen for media and navigation.' },
    { id:'wide',  name:'Wide twin screen', price:2100, wt:3, desc:'Digital cluster plus a wide centre display.' },
    { id:'hud',   name:'Screen + HUD',  price:3000, wt:4,  desc:'Wide display plus a head-up projection on the glass.' }
  ],
  material: [
    { id:'fabric',   name:'Technical fabric', price:0,    wt:0,  desc:'Breathable cloth. Grippy, cool in summer, cheap.' },
    { id:'leather',  name:'Leather',          price:1800, wt:3,  desc:'Full leather trim. Smells great, wears beautifully.' },
    { id:'alcantara',name:'Alcantara',        price:2400, wt:1,  desc:'Suede-like trim on the seats and doors. Race-car feel.' },
    { id:'vegan',    name:'Vegan leather',    price:1500, wt:2,  desc:'Synthetic leather: same look, no animal product.' }
  ],
  color: [
    { id:'black',  name:'Jet black',   hex:'#15171b', stitch:'#3a3f47', price:0,   desc:'The default. Hides wear, looks serious.' },
    { id:'tan',    name:'Saddle tan',  hex:'#8b5a35', stitch:'#d8b48b', price:600, desc:'Warm tan leather. Classic against dark paint.' },
    { id:'red',    name:'Oxblood red', hex:'#6d1c22', stitch:'#e0a2a2', price:800, desc:'Deep red cabin. Dramatic and very photogenic.' },
    { id:'grey',   name:'Stone grey',  hex:'#5b6068', stitch:'#c9ced6', price:400, desc:'Light grey: airy cabin, shows dirt first.' },
    { id:'cream',  name:'Ivory',       hex:'#cdc4b4', stitch:'#8a8375', price:900, desc:'Bright ivory. The most luxurious look, needs care.' }
  ],
  ambient: [
    { id:'off',   name:'No ambient light', price:0,   desc:'Dark cabin at night.' },
    { id:'amber', name:'Amber ambient',    price:300, desc:'Warm amber strips along the dash and doors.' },
    { id:'ice',   name:'Ice blue ambient', price:300, desc:'Cold blue strips: modern and calm.' },
    { id:'red',   name:'Red ambient',      price:300, desc:'Deep red glow. Feels like a cockpit.' }
  ]
};

/* ---------------- models ---------------- */
const MODELS = [
  { id:'falcon-gt', name:'Falcon GT', maker:'Apex', shape:'coupe', segment:'Sports coupe', drive:'RWD',
    eng:{ label:'3.0 I6 · NA', hp:340, tq:450, redline:7000, asp:'na', cylinders:6 },
    weight:1520, cd:0.31, df:15, price:62000, paint:'sapphire',
    geo:{ tireR:60, archR:70, height:1, wheelbase:1, length:1 } },

  { id:'falcon-rs', name:'Falcon RS', maker:'Apex', shape:'coupe', segment:'Hot coupe', drive:'RWD',
    eng:{ label:'2.5 I4 · Turbo', hp:320, tq:420, redline:6800, asp:'turbo', cylinders:4 },
    weight:1460, cd:0.32, df:12, price:54000, paint:'rosso',
    geo:{ tireR:59, archR:69, height:0.97, wheelbase:0.99, length:1 } },

  { id:'vandal-440', name:'Vandal 440', maker:'Vandal', shape:'muscle', segment:'Muscle car', drive:'RWD',
    eng:{ label:'6.4 V8 · NA', hp:485, tq:640, redline:6200, asp:'na', cylinders:8 },
    weight:1760, cd:0.36, df:8, price:71000, paint:'graphite',
    geo:{ tireR:64, archR:74, height:1, wheelbase:1, length:1 } },

  { id:'vandal-r', name:'Vandal R', maker:'Vandal', shape:'muscle', segment:'Supercharged muscle', drive:'RWD',
    eng:{ label:'5.0 V8 · Supercharged', hp:700, tq:880, redline:6500, asp:'super', cylinders:8 },
    weight:1830, cd:0.37, df:10, price:98000, paint:'obsidian',
    geo:{ tireR:65, archR:75, height:1.02, wheelbase:1, length:1 } },

  { id:'stratos-v10', name:'Stratos V10', maker:'Stratos', shape:'super', segment:'Supercar', drive:'RWD',
    eng:{ label:'5.2 V10 · NA', hp:610, tq:560, redline:8500, asp:'na', cylinders:10 },
    weight:1450, cd:0.33, df:38, price:210000, paint:'acid',
    geo:{ tireR:62, archR:73, height:1, wheelbase:1, length:1 } },

  { id:'stratos-evo', name:'Stratos EVO', maker:'Stratos', shape:'super', segment:'Hypercar', drive:'AWD',
    eng:{ label:'4.0 V8 · Twin turbo', hp:760, tq:800, redline:8200, asp:'turbo', cylinders:8 },
    weight:1520, cd:0.32, df:52, price:340000, paint:'copper',
    geo:{ tireR:63, archR:74, height:1, wheelbase:1.02, length:1.01 } },

  { id:'meridian-s', name:'Meridian S', maker:'Meridian', shape:'sedan', segment:'Executive sedan', drive:'RWD',
    eng:{ label:'2.0 I4 · Turbo', hp:255, tq:400, redline:6500, asp:'turbo', cylinders:4 },
    weight:1640, cd:0.28, df:5, price:48000, paint:'nardo',
    geo:{ tireR:60, archR:70, height:1, wheelbase:1, length:1 } },

  { id:'meridian-r', name:'Meridian R', maker:'Meridian', shape:'sedan', segment:'Sport sedan', drive:'AWD',
    eng:{ label:'3.0 I6 · Twin turbo', hp:435, tq:580, redline:7000, asp:'turbo', cylinders:6 },
    weight:1780, cd:0.29, df:9, price:76000, paint:'pearl',
    geo:{ tireR:61, archR:71, height:0.99, wheelbase:1, length:1 } },

  { id:'ridgeback', name:'Ridgeback 4x4', maker:'Ridgeback', shape:'suv', segment:'Off-road SUV', drive:'AWD',
    eng:{ label:'3.5 V6 · NA', hp:400, tq:520, redline:6000, asp:'na', cylinders:6 },
    weight:2210, cd:0.41, df:4, price:68000, paint:'forest',
    geo:{ tireR:70, archR:80, height:1, wheelbase:1, length:1 } },

  { id:'ridgeback-s', name:'Ridgeback S', maker:'Ridgeback', shape:'suv', segment:'Performance SUV', drive:'AWD',
    eng:{ label:'2.7 I4 · Twin turbo', hp:335, tq:500, redline:6400, asp:'turbo', cylinders:4 },
    weight:2090, cd:0.38, df:6, price:59000, paint:'silver',
    geo:{ tireR:68, archR:78, height:0.98, wheelbase:1, length:1 } },

  { id:'viper-1000', name:'Viper 1000', maker:'Viper', shape:'moto', segment:'Superbike', drive:'Chain',
    eng:{ label:'999 cc · I4 · NA', hp:200, tq:113, redline:13500, asp:'na', cylinders:4 },
    weight:195, cd:0.52, df:12, price:24000, paint:'racing',
    geo:{ tireR:52, archR:56, height:1, wheelbase:1, length:1 } },

  { id:'nomad-900', name:'Nomad 900', maker:'Viper', shape:'moto', segment:'Adventure bike', drive:'Chain',
    eng:{ label:'890 cc · Twin · NA', hp:110, tq:95, redline:9000, asp:'na', cylinders:2 },
    weight:232, cd:0.58, df:5, price:16000, paint:'nardo',
    geo:{ tireR:54, archR:58, height:1.06, wheelbase:1.02, length:1 } },

  { id:'cruiser-1800', name:'Cruiser 1800', maker:'Viper', shape:'moto', segment:'Cruiser', drive:'Belt',
    eng:{ label:'1800 cc · V-twin · NA', hp:92, tq:160, redline:5500, asp:'na', cylinders:2 },
    weight:318, cd:0.62, df:2, price:19000, paint:'obsidian',
    geo:{ tireR:56, archR:60, height:0.94, wheelbase:1.1, length:1.03 } }
];

/* ---------------- category layout for the UI ---------------- */
const CATEGORIES = [
  { id:'paint', label:'Paint', icon:'paint',
    title:'Paint', sub:'Colour and finish. The first thing anyone sees.',
    groups:[
      { key:'paint', title:'Colour', kind:'swatch', options:PALETTE, stateKey:'paint' },
      { key:'finish', title:'Finish', kind:'list', options:FINISHES, stateKey:'finish' }
    ] },
  { id:'wheels', label:'Wheels', icon:'wheel',
    title:'Wheels', sub:'Design and size. Bigger rims sharpen the steering, lighter rims wake the car up.',
    groups:[
      { key:'wheelDesign', title:'Design', kind:'wheel', options:WHEEL_DESIGNS, stateKey:'wheelDesign' },
      { key:'wheelSize', title:'Diameter', kind:'size', options:WHEEL_SIZES, stateKey:'wheelSize' }
    ] },
  { id:'aero', label:'Aero', icon:'aero',
    title:'Aerodynamics', sub:'Air is free horsepower and free grip, if you shape it right.',
    groups:[
      { key:'spoiler', title:'Rear wing', kind:'list', options:AERO.spoiler, stateKey:'spoiler' },
      { key:'splitter', title:'Front splitter', kind:'list', options:AERO.splitter, stateKey:'splitter' },
      { key:'skirts', title:'Side skirts', kind:'list', options:AERO.skirts, stateKey:'skirts' },
      { key:'diffuser', title:'Diffuser', kind:'list', options:AERO.diffuser, stateKey:'diffuser' }
    ] },
  { id:'stance', label:'Stance', icon:'stance',
    title:'Stance', sub:'How the car sits on the road decides how it turns.',
    groups:[
      { key:'ride', title:'Ride height', kind:'list', options:STANCE.ride, stateKey:'ride' },
      { key:'camber', title:'Camber', kind:'list', options:STANCE.camber, stateKey:'camber' }
    ] },
  { id:'glass', label:'Glass', icon:'glass',
    title:'Glass & trim', sub:'Tint, graphics and the small details that finish the car.',
    groups:[
      { key:'tint', title:'Window tint', kind:'list', options:GLASS.tint, stateKey:'tint' },
      { key:'stripes', title:'Graphics', kind:'list', options:TRIM.stripes, stateKey:'stripes' },
      { key:'roof', title:'Roof', kind:'list', options:TRIM.roof, stateKey:'roof' },
      { key:'caliper', title:'Brake calipers', kind:'list', options:TRIM.caliper, stateKey:'caliper' },
      { key:'glow', title:'Underglow', kind:'list', options:TRIM.glow, stateKey:'glow' }
    ] },
  { id:'engine', label:'Engine', icon:'engine',
    title:'Engine', sub:'Air in, air out, fuel and boost. This is where horsepower comes from.',
    groups:[
      { key:'induction', title:'Forced induction', kind:'list', options:ENGINE.induction, stateKey:'induction' },
      { key:'intake', title:'Intake', kind:'list', options:ENGINE.intake, stateKey:'intake' },
      { key:'exhaust', title:'Exhaust', kind:'list', options:ENGINE.exhaust, stateKey:'exhaust' },
      { key:'headers', title:'Headers', kind:'list', options:ENGINE.headers, stateKey:'headers' },
      { key:'intercooler', title:'Intercooler', kind:'list', options:ENGINE.intercooler, stateKey:'intercooler' },
      { key:'cams', title:'Camshafts', kind:'list', options:ENGINE.cams, stateKey:'cams' }
    ] },
  { id:'power', label:'Power', icon:'power',
    title:'Tuning & fuel', sub:'The map, the fuel and the electronics that make the parts work together.',
    groups:[
      { key:'tune', title:'ECU map', kind:'list', options:ENGINE.tune, stateKey:'tune' },
      { key:'fuel', title:'Fuel', kind:'list', options:ENGINE.fuel, stateKey:'fuel' }
    ] },
  { id:'electric', label:'Electrics', icon:'electric',
    title:'Electrics', sub:'Battery, charging, ignition and the computer that runs it all.',
    groups:[
      { key:'ecu', title:'Engine computer', kind:'list', options:ELECTRIC.ecu, stateKey:'ecu' },
      { key:'battery', title:'Battery', kind:'list', options:ELECTRIC.battery, stateKey:'battery' },
      { key:'alternator', title:'Alternator', kind:'list', options:ELECTRIC.alternator, stateKey:'alternator' },
      { key:'ignition', title:'Ignition', kind:'list', options:ELECTRIC.ignition, stateKey:'ignition' }
    ] },
  { id:'chassis', label:'Chassis', icon:'chassis',
    title:'Chassis', sub:'Tyres, brakes, suspension, weight and drive. How the power reaches the road.',
    groups:[
      { key:'tires', title:'Tyres', kind:'list', options:CHASSIS.tires, stateKey:'tires' },
      { key:'brakes', title:'Brakes', kind:'list', options:CHASSIS.brakes, stateKey:'brakes' },
      { key:'suspension', title:'Suspension', kind:'list', options:CHASSIS.suspension, stateKey:'suspension' },
      { key:'weight', title:'Weight reduction', kind:'list', options:CHASSIS.weight, stateKey:'weight' },
      { key:'drivetrain', title:'Drivetrain', kind:'list', options:CHASSIS.drivetrain, stateKey:'drivetrain' }
    ] },
  { id:'interior', label:'Interior', icon:'seat',
    title:'Interior', sub:'Where you actually sit. Tap a part and switch the stage to Interior to see it.',
    groups:[
      { key:'seats', title:'Seats', kind:'list', options:INTERIOR.seats, stateKey:'seats' },
      { key:'dash', title:'Dashboard', kind:'list', options:INTERIOR.dash, stateKey:'dash' },
      { key:'steering', title:'Steering wheel', kind:'list', options:INTERIOR.steering, stateKey:'steering' },
      { key:'screen', title:'Screens', kind:'list', options:INTERIOR.screen, stateKey:'screen' },
      { key:'material', title:'Upholstery', kind:'list', options:INTERIOR.material, stateKey:'material' },
      { key:'icolor', title:'Interior colour', kind:'swatch', options:INTERIOR.color, stateKey:'icolor' },
      { key:'ambient', title:'Ambient light', kind:'list', options:INTERIOR.ambient, stateKey:'ambient' }
    ] }
];
