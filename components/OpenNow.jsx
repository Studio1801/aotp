'use client';
import { useEffect, useState } from 'react';

// Live open/closed chip from the posted hours, in Tampa time.
// [Holiday and weather closures would come from the café, not this table.]
const HOURS = { 1: [7, 15.5], 2: [11, 20.5], 3: [7, 15.5], 4: [11, 20.5], 5: [11, 20.5], 6: [9, 16.5] };
const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const fmt = (h) => { const hr = Math.floor(h), m = Math.round((h - hr) * 60); const ap = hr >= 12 ? 'PM' : 'AM'; return `${((hr + 11) % 12) + 1}${m ? `:${String(m).padStart(2, '0')}` : ''} ${ap}`; };

function status() {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t)?.value;
  const d = DAY.indexOf(get('weekday'));
  const h = (Number(get('hour')) % 24) + Number(get('minute')) / 60;
  const today = HOURS[d];
  if (today && h >= today[0] && h < today[1]) return { open: true, text: `Open till ${fmt(today[1])}` };
  for (let k = 0; k < 8; k++) {
    const dd = (d + k) % 7, hrs = HOURS[dd];
    if (!hrs) continue;
    if (k === 0 && h < hrs[0]) return { open: false, text: `Opens ${fmt(hrs[0])}` };
    if (k > 0) return { open: false, text: `Opens ${k === 1 ? 'tomorrow' : DAY[dd]} ${fmt(hrs[0])}` };
  }
  return { open: false, text: 'Closed' };
}

export default function OpenNow() {
  const [s, setS] = useState(null);
  useEffect(() => { setS(status()); const t = setInterval(() => setS(status()), 60000); return () => clearInterval(t); }, []);
  if (!s) return null;
  return <span className={`opennow${s.open ? ' open' : ''}`} title="Café hours, Tampa time"><i aria-hidden="true" />{s.text}</span>;
}
