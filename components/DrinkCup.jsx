// A drink seen from above: clear cup, the actual drink, ice, toppings and a straw.
// The cup group spins as it rolls; the liquid layers slosh against motion
// (via --sx/--sy set by the physics loop); the light stays fixed so it reads as 3D.

const INK = '#1a1114';

const CUPS = {
  // Mynt Condition: peppermint latte under whipped cream and crushed candy cane
  t1: { liquid: ['#d9f0de', '#93cba7'], straw: '#ff9fb2', ice: 2, top: 'mint' },
  // Snowball: toasted coconut iced latte
  t2: { liquid: ['#fbf4e9', '#e3d2b8'], straw: INK, ice: 3, foam: '#fffaf2', top: 'coconut' },
  // Full Gas: brigadeiro latte, chocolate sprinkles and a truffle on top
  t3: { liquid: ['#8a5a3c', '#3f2216'], straw: '#ff9fb2', ice: 2, foam: '#c39374', top: 'brigadeiro' },
  // Let It Go: iced berry Red Bull
  t4: { liquid: ['#ff7aa4', '#b3134f'], straw: INK, ice: 3, top: 'berries' },
  // Corn Latte: sweet corn latte with a dusted star
  t5: { liquid: ['#fff1c2', '#eec65e'], straw: '#e8883a', ice: 2, foam: '#fff8e3', top: 'corn' },
  // No Speed Limit: Brazilian cherry limeade
  t6: { liquid: ['#ff5a66', '#a50f27'], straw: '#fff6ef', ice: 3, top: 'lime' },
  // Baby It's Cold Outside: Choco Pie cocoa, hot or iced (drawn hot)
  cocoa: { liquid: ['#9a6448', '#4a2618'], straw: '#ff9fb2', ice: 0, top: 'cocoa' },
  // Watur: always free
  t7: { liquid: ['#f2fafc', '#c5e3ee'], straw: '#ff9fb2', ice: 4, top: 'water' },
};

const rng = (seed) => {
  let s = 7;
  for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
};
const f = (n) => n.toFixed(2);
const star = (R, r) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R;
    d += (i ? 'L' : 'M') + f(Math.cos(a) * rr) + ',' + f(Math.sin(a) * rr);
  }
  return d + 'Z';
};
const arc = (r, a0, a1) => {
  const p = (a) => [Math.cos((a * Math.PI) / 180) * r, Math.sin((a * Math.PI) / 180) * r];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${f(x0)},${f(y0)} A${r},${r} 0 0 1 ${f(x1)},${f(y1)}`;
};

function Ice({ x, y, rot, s = 1 }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)})`}>
      <rect x="-7.5" y="-7.5" width="15" height="15" rx="3.4" fill="#fff" fillOpacity=".34" stroke="#fff" strokeOpacity=".9" strokeWidth="1" />
      <rect x="-4.5" y="-4.5" width="9" height="9" rx="2" fill="#fff" fillOpacity=".18" />
      <path d="M-4.6,-4.4 L2.6,-4.4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  );
}

function Toppings({ top, R }) {
  const pt = (max, min = 0) => { const a = R() * Math.PI * 2, r = min + Math.sqrt(R()) * (max - min); return [Math.cos(a) * r, Math.sin(a) * r]; };
  const out = [];
  if (top === 'mint') {
    out.push(
      <g key="cream" transform="translate(-3 3)">
        <circle r="21" fill="#fffdf9" />
        <circle r="21" fill="none" stroke={INK} strokeOpacity=".07" strokeWidth="2" />
        <path d="M-15,0 a15,15 0 1,1 30,0 a12,12 0 1,1 -24,0 a9,9 0 1,1 18,0 a6,6 0 1,1 -12,0 a3,3 0 1,1 6,0" fill="none" stroke="#b9a79c" strokeOpacity=".45" strokeWidth="1.3" />
      </g>,
    );
    for (let i = 0; i < 11; i++) {
      const [x, y] = pt(18); const r = R() * 360, c = i % 3 ? '#e2263f' : '#fff';
      out.push(<path key={`m${i}`} d="M-2.4,-1.6 L2.6,-1 L0.4,2.4 Z" fill={c} stroke={i % 3 ? 'none' : '#e2263f'} strokeWidth=".5" transform={`translate(${f(x - 3)} ${f(y + 3)}) rotate(${f(r)}) scale(${f(0.8 + R() * 0.6)})`} />);
    }
  }
  if (top === 'cocoa') {
    out.push(
      <g key="cream" transform="translate(-2 2)">
        <circle r="20" fill="#fff8ef" />
        <circle r="20" fill="none" stroke={INK} strokeOpacity=".07" strokeWidth="2" />
        <path d="M-14,0 a14,14 0 1,1 28,0 a11,11 0 1,1 -22,0 a8,8 0 1,1 16,0 a5,5 0 1,1 -10,0" fill="none" stroke="#c9b3a2" strokeOpacity=".5" strokeWidth="1.2" />
        <path d={star(9, 3.8)} fill="#6b3b22" fillOpacity=".45" transform="rotate(-6)" />
      </g>,
    );
  }
  if (top === 'coconut') {
    out.push(<path key="dust" d={star(14, 5.8)} fill="#9a6a3e" fillOpacity=".28" transform="translate(-2 2) rotate(-8)" />);
    for (let i = 0; i < 12; i++) {
      const [x, y] = pt(26, 6);
      out.push(<path key={`c${i}`} d="M-3.6,0 Q0,-2.6 3.6,0" fill="none" stroke={i % 2 ? '#c88b4c' : '#e6bd85'} strokeWidth="1.6" strokeLinecap="round" transform={`translate(${f(x)} ${f(y)}) rotate(${f(R() * 360)})`} />);
    }
  }
  if (top === 'brigadeiro') {
    const sp = ['#2a140c', '#4a2617', '#3a1c10'];
    for (let i = 0; i < 26; i++) {
      const [x, y] = pt(23);
      out.push(<rect key={`s${i}`} x="-1.7" y="-.6" width="3.4" height="1.2" rx=".6" fill={sp[i % 3]} transform={`translate(${f(x - 2)} ${f(y + 2)}) rotate(${f(R() * 180)})`} />);
    }
    out.push(
      <g key="truffle" transform="translate(9 9)">
        <circle r="8.5" fill="#3a1d11" />
        {[...Array(9)].map((_, i) => { const a = i * 0.7 + 0.3, r = 2 + (i % 3) * 2; return <rect key={i} x="-1.2" y="-.45" width="2.4" height=".9" rx=".45" fill="#6b3b22" transform={`translate(${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)}) rotate(${i * 40})`} />; })}
        <ellipse cx="-3" cy="-3.4" rx="2.6" ry="1.6" fill="#fff" fillOpacity=".35" transform="rotate(-30 -3 -3.4)" />
      </g>,
    );
  }
  if (top === 'berries') {
    [[-12, 10, '#5b1236', 4.4], [6, 14, '#c21e4f', 5], [-2, -16, '#41124a', 4]].forEach(([x, y, c, r], i) => out.push(
      <g key={`b${i}`} transform={`translate(${x} ${y})`}>
        <circle r={r} fill={c} />
        <circle cx={-r * 0.35} cy={-r * 0.35} r={r * 0.28} fill="#fff" fillOpacity=".45" />
      </g>,
    ));
  }
  if (top === 'corn') {
    out.push(<path key="dust" d={star(15, 6.2)} fill="#b5742f" fillOpacity=".34" transform="translate(-3 1) rotate(6)" />);
    for (let i = 0; i < 7; i++) {
      const [x, y] = pt(26, 12);
      out.push(
        <g key={`k${i}`} transform={`translate(${f(x)} ${f(y)}) rotate(${f(R() * 360)})`}>
          <rect x="-2.2" y="-2.7" width="4.4" height="5.4" rx="1.8" fill="#f5b82e" />
          <rect x="-1.2" y="-1.9" width="1.3" height="2.2" rx=".6" fill="#fff" fillOpacity=".5" />
        </g>,
      );
    }
  }
  if (top === 'lime') {
    out.push(
      <g key="lime" transform="translate(-10 8) rotate(20)">
        <circle r="12" fill="#6fae2c" />
        <circle r="10.4" fill="#e9f7b0" />
        <circle r="9.4" fill="#cde97a" />
        {[...Array(8)].map((_, i) => <path key={i} d={`M0,0 L${f(Math.cos(i * Math.PI / 4) * 9.4)},${f(Math.sin(i * Math.PI / 4) * 9.4)}`} stroke="#f4fbd6" strokeWidth="1.1" />)}
        <circle r="1.6" fill="#f4fbd6" />
      </g>,
      <g key="cherry" transform="translate(13 -6)">
        <path d="M0,-4 Q4,-14 12,-16" fill="none" stroke="#4e6b1d" strokeWidth="1.4" strokeLinecap="round" />
        <circle r="5.6" fill="#8e0a1f" />
        <circle cx="-1.8" cy="-1.9" r="1.6" fill="#fff" fillOpacity=".55" />
      </g>,
    );
  }
  return out;
}

function Bubbles({ R, n = 10 }) {
  return [...Array(n)].map((_, i) => {
    const a = R() * Math.PI * 2, r = 8 + Math.sqrt(R()) * 32;
    return <circle key={i} cx={f(Math.cos(a) * r)} cy={f(Math.sin(a) * r)} r={f(0.7 + R() * 1.3)} fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth=".7" />;
  });
}

export default function DrinkCup({ id }) {
  const c = CUPS[id];
  if (!c) return null;
  const R = rng(id);
  const k = `cup-${id}`;
  const fizzy = c.top === 'berries' || c.top === 'lime' || c.top === 'water';
  const ice = [...Array(c.ice)].map((_, i) => {
    const a = R() * 0.6 + (i * Math.PI * 2) / c.ice + 0.4, r = 27 + R() * 6;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r, rot: R() * 90, s: 0.9 + R() * 0.25 };
  });
  return (
    <>
      <svg className="cup" viewBox="-50 -50 100 100" aria-hidden="true">
        <defs>
          <radialGradient id={`${k}l`} cx=".42" cy=".4" r=".62">
            <stop offset="0" stopColor={c.liquid[0]} />
            <stop offset="1" stopColor={c.liquid[1]} />
          </radialGradient>
          {c.foam ? (
            <radialGradient id={`${k}f`}>
              <stop offset=".62" stopColor={c.foam} />
              <stop offset="1" stopColor={c.foam} stopOpacity="0" />
            </radialGradient>
          ) : null}
          <clipPath id={`${k}c`}><circle r="43" /></clipPath>
        </defs>
        {/* the cup */}
        <circle r="47.5" fill="#fff" fillOpacity=".55" />
        <circle r="45.2" fill="none" stroke="#fff" strokeWidth="1.8" />
        <g clipPath={`url(#${k}c)`}>
          <circle r="43" fill={`url(#${k}l)`} />
          <g className="slosh1">
            {c.foam ? <circle cx="-2" cy="2" r="31" fill={`url(#${k}f)`} /> : null}
            {fizzy ? <Bubbles R={R} n={c.top === 'water' ? 14 : 11} /> : null}
          </g>
          <g className="slosh2">
            {ice.map((p, i) => <Ice key={i} {...p} />)}
            <Toppings top={c.top} R={R} />
          </g>
          <circle r="42" fill="none" stroke={c.liquid[1]} strokeOpacity=".7" strokeWidth="2.4" />
          <circle r="40" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="1" />
        </g>
        <circle r="43.4" fill="none" stroke={INK} strokeOpacity=".16" strokeWidth=".8" />
        {/* the straw, tipped toward you */}
        <g>
          <path d="M7,-3 L29,-33" stroke={c.straw} strokeWidth="7.4" strokeLinecap="round" />
          <path d="M6,-3.6 L27.4,-32.8" stroke="#fff" strokeOpacity=".45" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M9.6,-1.6 L31,-31" stroke={INK} strokeOpacity=".18" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="7" cy="-3" r="5.4" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="1" />
          <ellipse cx="29.6" cy="-33.8" rx="3.9" ry="3.5" fill={c.straw} stroke={INK} strokeOpacity=".35" strokeWidth=".8" />
          <ellipse cx="29.6" cy="-33.8" rx="2.4" ry="2.1" fill={INK} fillOpacity=".55" />
        </g>
      </svg>
      <svg className="gloss" viewBox="-50 -50 100 100" aria-hidden="true">
        <defs>
          <radialGradient id={`${k}g`} cx=".3" cy=".22" r=".6">
            <stop offset="0" stopColor="#fff" stopOpacity=".5" />
            <stop offset=".55" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${k}e`} cx=".46" cy=".42" r=".62">
            <stop offset=".74" stopColor={INK} stopOpacity="0" />
            <stop offset="1" stopColor={INK} stopOpacity=".24" />
          </radialGradient>
        </defs>
        <circle r="47.5" fill={`url(#${k}e)`} />
        <circle r="47.5" fill={`url(#${k}g)`} />
        <path d={arc(45.6, 198, 252)} fill="none" stroke="#fff" strokeOpacity=".95" strokeWidth="2.6" strokeLinecap="round" />
        <path d={arc(45.6, 262, 270)} fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="2.2" strokeLinecap="round" />
        <path d={arc(45.4, 20, 70)} fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1.4" strokeLinecap="round" />
        <circle r="47.6" fill="none" stroke={INK} strokeWidth="1.9" />
      </svg>
    </>
  );
}
