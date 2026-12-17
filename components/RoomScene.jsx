'use client';
import { asset } from '../lib/links.js';

// The event, drawn as a little isometric cutaway that sets itself from the
// request: the way in decides the setup, the guest count fills the floor with
// crew figurines, the craft table and the host show up when picked.
// Concept illustration, not a floor plan.

const U = 13;
const C = Math.cos(Math.PI / 6);
const W = 12, D = 10, H = 5, T = 0.7; // room width (x), depth (y), wall height, slab
const INK = '#1a1114';
const SW = 1.25;

const P = (x, y, z = 0) => [(x - y) * C * U, (x + y) * 0.5 * U - z * U];
const pts = (...ps) => ps.map((p) => P(...p).map((v) => v.toFixed(1)).join(',')).join(' ');
const at = (x, y, z = 0) => { const [a, b] = P(x, y, z); return `translate(${a.toFixed(1)} ${b.toFixed(1)})`; };
const ISO_RX = U * C * Math.SQRT2, ISO_RY = U * 0.5 * Math.SQRT2;

const mix = (hex, t) => { // t > 0 lightens toward white, t < 0 darkens toward ink
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255];
  const to = t > 0 ? [255, 255, 255] : [26, 17, 20], k = Math.abs(t);
  return '#' + c.map((v, i) => Math.round(v + (to[i] - v) * k).toString(16).padStart(2, '0')).join('');
};

// An axis-aligned block: top, the left-facing side (y max) and the right-facing side (x max).
function Box({ x, y, z = 0, w, d, h, c, top, cls, shade = 0.2 }) {
  return (
    <g className={cls} strokeLinejoin="round">
      <polygon points={pts([x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h])} fill={mix(c, -0.06)} stroke={INK} strokeWidth={SW} />
      <polygon points={pts([x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h])} fill={mix(c, -shade)} stroke={INK} strokeWidth={SW} />
      <polygon points={pts([x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h])} fill={top || mix(c, 0.25)} stroke={INK} strokeWidth={SW} />
    </g>
  );
}

// Round table or stool: an iso cylinder.
function Drum({ x, y, r, h, c, top }) {
  const [cx, cy] = P(x, y, 0), [, ty] = P(x, y, h);
  const rx = r * ISO_RX, ry = r * ISO_RY;
  return (
    <g>
      <path d={`M${cx - rx},${ty} L${cx - rx},${cy} A${rx},${ry} 0 0 0 ${cx + rx},${cy} L${cx + rx},${ty} Z`} fill={mix(c, -0.14)} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <ellipse cx={cx} cy={ty} rx={rx} ry={ry} fill={top || mix(c, 0.25)} stroke={INK} strokeWidth={SW} />
    </g>
  );
}

const scallop = (r, n, b) => {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2, x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (!i) { d = `M${x.toFixed(2)},${y.toFixed(2)}`; continue; }
    const am = ((i - 0.5) / n) * Math.PI * 2 - Math.PI / 2, rr = r + b;
    d += ` Q${(Math.cos(am) * rr).toFixed(2)},${(Math.sin(am) * rr).toFixed(2)} ${x.toFixed(2)},${y.toFixed(2)}`;
  }
  return d + 'Z';
};
const MANE = scallop(5.6, 9, 2.2), CLOUD = scallop(5.4, 7, 1.8);

// The guests: tiny Raury, Cottyn and Whyspr figurines.
export function Figure({ kind }) {
  const eyes = <><circle cx="-1.7" cy="-0.2" r=".85" fill={INK} /><circle cx="1.7" cy="-0.2" r=".85" fill={INK} /><circle cx="-2.6" cy="1.3" r=".9" fill="#ff8fa3" opacity=".8" /><circle cx="2.6" cy="1.3" r=".9" fill="#ff8fa3" opacity=".8" /></>;
  if (kind === 0) return (
    <g>
      <path d={MANE} fill="#f2a23a" stroke={INK} strokeWidth=".9" />
      <circle r="4.2" fill="#ffd27a" />
      {eyes}
    </g>
  );
  if (kind === 1) return (
    <g>
      <path d={CLOUD} fill="#fff8f0" stroke={INK} strokeWidth=".9" />
      {eyes}
    </g>
  );
  return (
    <g>
      <circle r="5.8" fill="#fffdfb" stroke={INK} strokeWidth=".9" />
      <path d="M-.4,-5.6 q1.6,-2.4 2.4,-.6" fill="none" stroke={INK} strokeWidth=".8" strokeLinecap="round" />
      <path d="M-1.2,1 L1.2,1 L0,2.6 Z" fill="#f2a23a" />
      <circle cx="-1.8" cy="-0.6" r=".85" fill={INK} /><circle cx="1.8" cy="-0.6" r=".85" fill={INK} />
    </g>
  );
}

function Guest({ x, y, i }) {
  const [sx, sy] = P(x, y);
  return (
    <g transform={`translate(${sx.toFixed(1)} ${sy.toFixed(1)})`}>
      <g className="rs-guest" style={{ animationDelay: `${Math.min(i, 40) * 22}ms` }}>
        <ellipse rx="5.6" ry="2.4" fill={INK} opacity=".16" />
        <g className="rs-bob" style={{ animationDelay: `${(i * 0.37) % 2.4}s` }}>
          <g transform="translate(0 -6.4)"><Figure kind={i % 3} /></g>
        </g>
      </g>
    </g>
  );
}

function Coupe({ x, y, z }) {
  return (
    <g><g transform={at(x, y, z)}>
      <ellipse cy="0" rx="2.2" ry=".9" fill={INK} opacity=".18" />
      <path d="M0,0 L0,-4.4" stroke={INK} strokeWidth=".9" />
      <path d="M-3.4,-5.2 Q0,-1.6 3.4,-5.2 Z" fill="#ff9fb2" stroke={INK} strokeWidth=".9" strokeLinejoin="round" />
      <ellipse cy="-5.2" rx="3.4" ry="1.2" fill="#ffc7cf" stroke={INK} strokeWidth=".7" />
    </g></g>
  );
}

function Cup({ x, y, z, c = '#ff9fb2' }) {
  return (
    <g><g transform={at(x, y, z)}>
      <path d="M-2,-5.6 L-1.5,0 L1.5,0 L2,-5.6 Z" fill="#fff" fillOpacity=".85" stroke={INK} strokeWidth=".8" strokeLinejoin="round" />
      <path d="M-1.85,-3.8 L-1.5,0 L1.5,0 L1.85,-3.8 Z" fill={c} />
      <ellipse cy="-5.6" rx="2" ry=".7" fill="#fff" stroke={INK} strokeWidth=".7" />
      <path d="M.6,-5.6 L2.2,-9" stroke={INK} strokeWidth=".9" strokeLinecap="round" />
    </g></g>
  );
}

function Balloon({ x, y, z, r, c, d = 0 }) {
  const [sx, sy] = P(x, y, z), [, fy] = P(x, y, 0);
  return (
    <g>
      <path d={`M${sx},${sy + r * U} Q${sx + 3},${(sy + fy) / 2} ${sx},${fy}`} fill="none" stroke={INK} strokeWidth=".6" opacity=".5" />
      <g className="rs-sway" style={{ animationDelay: `${d}s`, transformOrigin: `${sx}px ${fy}px` }}>
        <circle cx={sx} cy={sy} r={r * U} fill={c} stroke={INK} strokeWidth={SW} />
        <ellipse cx={sx - r * U * 0.35} cy={sy - r * U * 0.38} rx={r * U * 0.22} ry={r * U * 0.14} fill="#fff" opacity=".7" transform={`rotate(-35 ${sx - r * U * 0.35} ${sy - r * U * 0.38})`} />
      </g>
    </g>
  );
}

// Each way in sets the floor differently. `keep` is where guests can't stand,
// `focus` is where they gather, `behind` says which guests are drawn before the setup.
const SETUPS = {
  pull: {
    keep: [[1.6, 3, 10.2, 6.8], [0, 0, 2.6, 2.6]], focus: [6, 5.2], behind: (x, y) => y < 4.6,
    draw: () => (
      <g className="rs-in">
        {[[1.2, 1.4, 4.0, 0.95, '#ff9fb2', 0], [1.9, 0.9, 4.6, 0.8, '#fff3f4', 0.4], [0.8, 2.1, 3.6, 0.7, INK, 0.8], [2.2, 1.9, 3.4, 0.75, '#ff4f86', 1.2], [1.6, 0.6, 3.0, 0.6, '#ff9fb2', 1.6]].map(([x, y, z, r, c, d], i) => <Balloon key={i} x={x} y={y} z={z} r={r} c={c} d={d} />)}
        <Box x={2.6} y={4.0} w={7} d={1.7} h={1.5} c="#ff9fb2" top="#fff7f8" />
        <polygon points={pts([2.6, 5.7, 1.5], [9.6, 5.7, 1.5], [9.6, 5.7, 1.1], [2.6, 5.7, 1.1])} fill="#fff7f8" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        {[3.2, 4.2, 5.2, 6.2, 7.2, 8.2, 9.0].map((x, i) => <Coupe key={x} x={x} y={i % 2 ? 4.6 : 5.1} z={1.5} />)}
      </g>
    ),
  },
  cart: {
    keep: [[3.4, 2.4, 9.4, 6.2]], focus: [6.4, 6.6], behind: (x, y) => y < 4.2,
    draw: () => (
      <g className="rs-in">
        <Box x={4.4} y={3.2} w={4} d={1.8} h={2.2} c="#fff3f4" top="#fffafa" />
        {[0.6, 1.6, 2.6, 3.4].map((t) => <polygon key={t} points={pts([4.4 + t, 5, 0.2], [4.4 + t + 0.4, 5, 0.2], [4.4 + t + 0.4, 5, 2.2], [4.4 + t, 5, 2.2])} fill="#ff9fb2" />)}
        <polygon points={pts([4.4, 5, 0], [8.4, 5, 0], [8.4, 5, 2.2], [4.4, 5, 2.2])} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        {[[4.9, 5], [7.9, 5]].map(([x, y]) => { const [sx, sy] = P(x, y, 0.25); return <g key={x}><circle cx={sx} cy={sy} r="5" fill={INK} /><circle cx={sx} cy={sy} r="1.6" fill="#fff3f4" /></g>; })}
        {[[4.5, 3.3], [8.3, 3.3], [4.5, 4.9], [8.3, 4.9]].map(([x, y], i) => <line key={i} x1={P(x, y, 2.2)[0]} y1={P(x, y, 2.2)[1]} x2={P(x, y, 4.3)[0]} y2={P(x, y, 4.3)[1]} stroke={INK} strokeWidth="1.4" />)}
        {[4.9, 5.7, 6.5, 7.3, 8.0].map((x, i) => <Cup key={x} x={x} y={4.1 + (i % 2) * 0.5} z={2.2} c={['#ff9fb2', '#93cba7', '#8a5a3c', '#eec65e', '#ff5a66'][i]} />)}
        <polygon points={pts([4.1, 2.9, 4.3], [8.7, 2.9, 4.3], [8.7, 5.4, 4.3], [4.1, 5.4, 4.3])} fill="#fff7f8" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].filter((k) => k % 2 === 0).map((k) => <polygon key={k} points={pts([4.1 + k * 0.511, 2.9, 4.3], [4.1 + (k + 1) * 0.511, 2.9, 4.3], [4.1 + (k + 1) * 0.511, 5.4, 4.3], [4.1 + k * 0.511, 5.4, 4.3])} fill="#ff9fb2" />)}
        <path d={(() => { let d = `M${P(4.1, 5.4, 4.3).join(',')}`; for (let k = 0; k < 9; k++) { const a = P(4.1 + (k + 0.5) * 0.511, 5.4, 3.75), b = P(4.1 + (k + 1) * 0.511, 5.4, 4.3); d += ` Q${a.join(',')} ${b.join(',')}`; } return d; })()} fill="#fff7f8" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <polygon points={pts([4.1, 2.9, 4.3], [8.7, 2.9, 4.3], [8.7, 5.4, 4.3], [4.1, 5.4, 4.3])} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <g><g transform={at(3.6, 5.8, 0)}>
          <path d="M-5,0 L-3,-15 M5,0 L3,-15" stroke={INK} strokeWidth="1.1" />
          <rect x="-6" y="-22" width="12" height="11" rx="1.4" fill={INK} />
          <path d="M-3.6,-18.5 h7 M-3.6,-15.5 h5" stroke="#ffc7cf" strokeWidth=".9" />
        </g></g>
      </g>
    ),
  },
  room: {
    keep: [[0, 1.4, 5.4, 8]], focus: [3.6, 6.4], behind: (x, y) => y < 3,
    draw: () => (
      <g className="rs-in">
        <polygon points={pts([1.4, 2.4], [6, 2.4], [6, 7.6], [1.4, 7.6])} fill="#ff9fb2" opacity=".55" stroke={INK} strokeWidth=".8" strokeDasharray="2 2" />
        <Box x={0.3} y={2.2} w={0.7} d={5} h={2.1} c="#ff4f86" />
        <Box x={1.0} y={2.2} w={1.3} d={5} h={0.9} c="#ff4f86" />
        <Box x={1.0} y={2.2} w={1.3} d={0.5} h={1.5} c="#ff4f86" />
        <Box x={1.0} y={6.7} w={1.3} d={0.5} h={1.5} c="#ff4f86" />
        <Drum x={3.9} y={4.8} r={0.85} h={0.8} c="#fff3f4" />
        <Cup x={3.6} y={4.6} z={0.8} c="#ff9fb2" /><Cup x={4.2} y={5} z={0.8} c="#eec65e" />
        <g><g transform={at(7.6, 2.6, 0)}>
          <path d="M0,0 L0,-36" stroke={INK} strokeWidth="1.2" />
          <path d="M-5,0 L0,-6 L5,0" fill="none" stroke={INK} strokeWidth="1.1" />
          <circle cy="-40" r="7.5" fill="none" stroke="#fff7f8" strokeWidth="3.4" />
          <circle cy="-40" r="7.5" fill="none" stroke={INK} strokeWidth=".8" />
          <circle cy="-40" r="9.2" fill="none" stroke={INK} strokeWidth=".8" />
        </g></g>
      </g>
    ),
  },
  act: {
    keep: [[0, 1.2, 2.6, 8.8], [2.6, 3.2, 5.6, 6.6]], focus: [7.4, 6], behind: (x, y) => y < 3.2 && x < 6,
    draw: () => (
      <g className="rs-in">
        <Box x={1.2} y={1.6} w={0.35} d={6.8} h={3.7} c="#fff7f8" top="#fffafa" shade={0.07} />
        <g><g transform={`${at(1.55, 8.4, 3.7)} matrix(${C} -0.5 0 1 0 0)`}>
          {[...Array(8)].flatMap((_, c) => [...Array(4)].map((_, r) => {
            const x = 8 + c * 11 + (r % 2) * 5.5, y = 8 + r * 11.5;
            return (c + r) % 2
              ? <text key={`${c}${r}`} x={x} y={y + 1.6} className="rs-brand">[logo]</text>
              : <path key={`${c}${r}`} d="M0,-3 L.9,-1 L3,-1 L1.3,.35 L1.9,2.5 L0,1.2 L-1.9,2.5 L-1.3,.35 L-3,-1 L-.9,-1 Z" fill="#ff4f86" transform={`translate(${x} ${y})`} />;
          }))}
        </g></g>
        <Box x={3.2} y={3.8} w={1.8} d={2.2} h={1.7} c="#ff9fb2" top="#fff7f8" />
        {[[3.7, 4.4], [4.4, 4.9], [3.8, 5.4]].map(([x, y], i) => <Cup key={i} x={x} y={y} z={1.7} c={['#ff5a66', '#93cba7', '#ff9fb2'][i]} />)}
        {[[3.2, 1.6], [3.2, 8.8]].map(([x, y]) => (
          <g key={y}><g transform={at(x, y, 0)}>
            <path d="M0,0 L0,-40 M-5,0 L0,-6 L5,0" fill="none" stroke={INK} strokeWidth="1.1" />
            <rect x="-5" y="-48" width="10" height="8" rx="1.5" fill={INK} />
          </g></g>
        ))}
      </g>
    ),
  },
  drop: {
    keep: [[2.4, 2.8, 9.4, 6]], focus: [6, 6.8], behind: (x, y) => y < 3.4,
    draw: () => (
      <g className="rs-in">
        <Box x={3} y={3.4} w={5.8} d={1.8} h={1.4} c="#fff3f4" top="#fffafa" />
        {[3.4, 5.1, 6.8].map((x, i) => (
          <g key={x}>
            <Box x={x} y={3.7} w={1.5} d={1.2} h={0.5} z={1.4} c="#d9a774" top="#e8bd8e" />
            {[[0.4, 0.3], [1.1, 0.3], [0.4, 0.9], [1.1, 0.9]].map(([dx, dy], k) => {
              const [sx, sy] = P(x + dx, 3.7 + dy, 1.9);
              return <g key={k}><path d={`M${sx - 2},${sy} L${sx - 2},${sy - 4} L${sx + 2},${sy - 4} L${sx + 2},${sy}`} fill={['#ff9fb2', '#93cba7', '#8a5a3c', '#eec65e'][(k + i) % 4]} stroke={INK} strokeWidth=".7" /><ellipse cx={sx} cy={sy - 4} rx="2" ry=".8" fill="#fff" stroke={INK} strokeWidth=".6" /></g>;
            })}
          </g>
        ))}
        <Box x={9.2} y={5.4} w={1} d={0.7} h={1.6} c="#d9a774" top="#c79563" />
      </g>
    ),
  },
};

function spots(setup, n, craft) {
  const keep = [...setup.keep, [-1, -1, 1.2, D + 1], [-1, -1, W + 1, 1.1], ...(craft ? [[8.4, 6.4, 11, 9]] : []), [0, 7.6, 3, D + 1]];
  const free = (x, y) => keep.every(([a, b, c, d]) => x < a || x > c || y < b || y > d);
  const cand = [];
  for (let y = 1.6; y <= D - 0.6; y += 1.05) for (let x = 1.6 + ((y * 7) % 1) * 0.5; x <= W - 0.6; x += 1.1) if (free(x, y)) cand.push([x, y]);
  const [fx, fy] = setup.focus;
  cand.sort((p, q) => Math.hypot(p[0] - fx, (p[1] - fy) * 1.3) - Math.hypot(q[0] - fx, (q[1] - fy) * 1.3));
  return cand.slice(0, n).map(([x, y], i) => [x + Math.sin(i * 12.9) * 0.18, y + Math.cos(i * 7.3) * 0.18]);
}

export default function RoomScene({ pkg = null, guests = 0, craft = false, crew = null, bare = false }) {
  const setup = pkg ? SETUPS[pkg] : null;
  const n = setup ? Math.min(36, guests > 36 ? 36 : guests) : 0;
  const people = setup ? spots(setup, n, craft) : [];
  const back = !setup ? [] : people.map((p, i) => [...p, i]).filter(([x, y]) => setup.behind(x, y)).sort((a, b) => a[0] + a[1] - b[0] - b[1]);
  const front = !setup ? [] : people.map((p, i) => [...p, i]).filter(([x, y]) => !setup.behind(x, y)).sort((a, b) => a[0] + a[1] - b[0] - b[1]);
  const [lx, ly] = P(2.15, 0, 4.3); // neon logo spot on the back right wall

  return (
    <div className={`roomscene${bare ? ' bare' : ''}`} aria-label={bare ? undefined : setup ? 'Concept sketch of your event' : 'Concept sketch of the pink room'}>
      <svg viewBox={bare ? '-120 -40 260 200' : '-124 -80 268 244'} role="img" aria-hidden="true">
        <defs>
          <filter id="rs-neon" x="-20%" y="-40%" width="140%" height="180%">
            <feFlood floodColor="#ff3d7f" result="c" />
            <feComposite in="c" in2="SourceAlpha" operator="in" result="tint" />
            <feGaussianBlur in="tint" stdDeviation="1.6" result="glow" />
            <feGaussianBlur in="tint" stdDeviation="4" result="glow2" />
            <feFlood floodColor="#fff0f3" result="w" />
            <feComposite in="w" in2="SourceAlpha" operator="in" result="core" />
            <feMerge><feMergeNode in="glow2" /><feMergeNode in="glow" /><feMergeNode in="glow" /><feMergeNode in="core" /></feMerge>
          </filter>
          <radialGradient id="rs-spot" cx=".5" cy=".3" r=".7"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        </defs>

        {!bare ? <>
        {/* shadow under the cutaway */}
        <ellipse cx={P(W, D)[0]} cy={P(W, D, -T)[1] - 2} rx="112" ry="9" fill={INK} opacity=".09" />

        {/* slab */}
        <polygon points={pts([0, D, 0], [W, D, 0], [W, D, -T], [0, D, -T])} fill="#ef9fb0" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <polygon points={pts([W, 0, 0], [W, D, 0], [W, D, -T], [W, 0, -T])} fill="#e58a9e" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        {/* floor */}
        <polygon points={pts([0, 0], [W, 0], [W, D], [0, D])} fill="#ffd3da" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <g stroke={INK} strokeOpacity=".07" strokeWidth=".8">
          {[...Array(W - 1)].map((_, i) => <line key={`x${i}`} x1={P(i + 1, 0)[0]} y1={P(i + 1, 0)[1]} x2={P(i + 1, D)[0]} y2={P(i + 1, D)[1]} />)}
          {[...Array(D - 1)].map((_, j) => <line key={`y${j}`} x1={P(0, j + 1)[0]} y1={P(0, j + 1)[1]} x2={P(W, j + 1)[0]} y2={P(W, j + 1)[1]} />)}
        </g>
        <polygon points={pts([0, 0], [W, 0], [W, D], [0, D])} fill="url(#rs-spot)" />
        </> : <>
        <polygon points={pts([0, D, 0], [W, D, 0], [W, D, -T], [0, D, -T])} fill="#ef9fb0" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <polygon points={pts([W, 0, 0], [W, D, 0], [W, D, -T], [W, 0, -T])} fill="#e58a9e" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <polygon points={pts([0, 0], [W, 0], [W, D], [0, D])} fill="#ffd3da" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <g stroke={INK} strokeOpacity=".08" strokeWidth=".8">
          {[...Array(W - 1)].map((_, i) => <line key={`x${i}`} x1={P(i + 1, 0)[0]} y1={P(i + 1, 0)[1]} x2={P(i + 1, D)[0]} y2={P(i + 1, D)[1]} />)}
          {[...Array(D - 1)].map((_, j) => <line key={`y${j}`} x1={P(0, j + 1)[0]} y1={P(0, j + 1)[1]} x2={P(W, j + 1)[0]} y2={P(W, j + 1)[1]} />)}
        </g>
        </>}
        {!bare ? <>

        {/* walls, with their thickness showing on top and at the ends */}
        <polygon points={pts([0, 0, 0], [0, D, 0], [0, D, H], [0, 0, H])} fill="#ffc2cc" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <polygon points={pts([0, 0, 0], [W, 0, 0], [W, 0, H], [0, 0, H])} fill="#ffb3c1" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <polygon points={pts([0, 0, 0], [0, D, 0], [0, D, 0.45], [0, 0, 0.45])} fill="#ff9fb2" />
        <polygon points={pts([0, 0, 0], [W, 0, 0], [W, 0, 0.45], [0, 0, 0.45])} fill="#f593a8" />
        <polygon points={pts([-0.45, -0.45, H], [0, -0.45, H], [0, D, H], [-0.45, D, H])} fill="#fff3f4" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <polygon points={pts([-0.45, -0.45, H], [W, -0.45, H], [W, 0, H], [-0.45, 0, H])} fill="#fff3f4" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <polygon points={pts([-0.45, D, 0], [0, D, 0], [0, D, H], [-0.45, D, H])} fill="#f08fa4" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <polygon points={pts([W, -0.45, 0], [W, 0, 0], [W, 0, H], [W, -0.45, H])} fill="#e07f95" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />

        {/* back right wall: the neon on a dark board, like the real bar */}
        <polygon points={pts([1.7, 0.02, 4.6], [8.9, 0.02, 4.6], [8.9, 0.02, 1.1], [1.7, 0.02, 1.1])} fill="#24151b" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <image className="rs-neon" href={asset('/aotp/logo.png')} width="353" height="166" filter="url(#rs-neon)"
          transform={`translate(${lx.toFixed(1)} ${ly.toFixed(1)}) matrix(${C} 0.5 0 1 0 0) scale(${((6.3 * U) / 353).toFixed(4)})`} />
        {/* left wall: arched mirror with a star */}
        <g transform={`${at(0, 5.2, 3.8)} matrix(${-C} 0.5 0 1 0 0)`} opacity={pkg === 'act' ? 0 : 1}>
          <path d="M0,40 L0,12 A15,15 0 0 1 30,12 L30,40 Z" fill="#fff6f8" stroke={INK} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
          <path d="M5,36 L5,13 A10,10 0 0 1 25,13 L25,36 Z" fill="#ffd9e0" />
          <path d="M8,20 L22,9 M9,28 L24,16" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".8" />
        </g>
        </> : null}

        {setup ? (
          <g key={pkg}>
            {back.map(([x, y, i]) => <Guest key={`g${i}`} x={x} y={y} i={i} />)}
            {setup.draw()}
            {craft ? (
              <g className="rs-in">
                <Drum x={9.7} y={7.7} r={1} h={0.9} c="#fff3f4" />
                {[...Array(9)].map((_, k) => { const [sx, sy] = P(9.7 + Math.cos(k * 0.7) * 0.6, 7.7 + Math.sin(k * 0.7) * 0.6, 0.9); return <circle key={k} cx={sx} cy={sy} r="1.5" fill={['#ff4f86', '#f08a2c', '#fff', INK, '#ff9fb2'][k % 5]} stroke={INK} strokeWidth=".5" />; })}
              </g>
            ) : null}
            {front.map(([x, y, i]) => <Guest key={`g${i}`} x={x} y={y} i={i} />)}
          </g>
        ) : (
          <g className="rs-hint">
            <polygon points={pts([3, 3], [9, 3], [9, 7], [3, 7])} fill="none" stroke={INK} strokeOpacity=".35" strokeWidth="1" strokeDasharray="3 3" />
            <foreignObject x={P(6, 5)[0] - 110} y={P(6, 5)[1] - 10} width="220" height="20">
              <div className="rs-empty">Pick a way in and the room sets itself</div>
            </foreignObject>
          </g>
        )}

        {crew && setup ? (
          <image key={crew} className="rs-host" href={asset(`/aotp/${crew}.webp`)} x={P(2.2, 8.6)[0] - 22} y={P(2.2, 8.6)[1] - 42} width="44" height="44" />
        ) : null}
      </svg>

    </div>
  );
}
