'use client';
import { useEffect, useRef, useState } from 'react';
import { asset } from '../lib/links.js';
import { sound } from '../lib/sound.js';
import DrinkCup from './DrinkCup.jsx';

// North Star szn. A pink star rises as you scroll and docks into the real
// North Star in the crew's winter photo; when it lands, the star flares and
// "is up." lights. The photo is a postcard, the seasonal menu sits beside it.
const SEASON = [
  { id: 't1', name: 'Mynt Condition', note: 'Peppermint latte or matcha' },
  { id: 't2', name: 'Snowball', note: 'Toasted coconut iced latte or matcha' },
  { id: 'cocoa', name: "Baby It's Cold Outside", note: 'Choco Pie cocoa, hot or iced' },
  { id: 't4', name: 'Let It Go', note: 'Iced berry Red Bull' },
];
const STAR_AT = [0.529, 0.1]; // where the North Star sits in north-star.jpg

export default function StarMoment() {
  const sec = useRef(null), photo = useRef(null), star = useRef(null), trail = useRef(null), card = useRef(null);
  const [up, setUp] = useState(false);

  useEffect(() => {
    const el = sec.current, ph = photo.current, st = star.current, tr = trail.current;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, docked = false, chimed = false;
    const place = () => {
      const sr = el.getBoundingClientRect(), pr = ph.getBoundingClientRect();
      const tx = pr.left - sr.left + pr.width * STAR_AT[0], ty = pr.top - sr.top + pr.height * STAR_AT[1];
      const sx = Math.max(40, tx - sr.width * 0.42), sy = sr.height + 60;
      const cx = (sx + tx) / 2 - sr.width * 0.08, cy = Math.min(sy, ty) - sr.height * 0.05;
      // 0 as the section enters, 1 once the photo's middle is a little above the middle of the screen
      const p = reduced ? 1 : Math.max(0, Math.min(1, (innerHeight - sr.top) / Math.max(1, pr.top - sr.top + pr.height * 0.5 + innerHeight * 0.45)));
      const e = 1 - Math.pow(1 - p, 2.2), u = 1 - e;
      const x = u * u * sx + 2 * u * e * cx + e * e * tx, y = u * u * sy + 2 * u * e * cy + e * e * ty;
      st.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${((1 - e) * 220).toFixed(1)}deg) scale(${(0.6 + e * 0.4).toFixed(3)})`;
      tr.setAttribute('d', `M${sx},${sy} Q${cx},${cy} ${tx},${ty}`);
      tr.style.strokeDashoffset = String((1 - e) * 100);
      const nowDocked = p > 0.97;
      if (nowDocked !== docked) {
        docked = nowDocked; setUp(nowDocked);
        if (nowDocked && !chimed) { chimed = true; sound.play('chime'); }
      }
    };
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
    place();
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    const img = ph.querySelector('img');
    if (img && !img.complete) img.addEventListener('load', on, { once: true });
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);

  const tilt = (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = card.current.getBoundingClientRect();
    card.current.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width) - 0.5) * 10}deg`);
    card.current.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 8}deg`);
    card.current.style.setProperty('--gx', `${((e.clientX - r.left) / r.width) * 100}%`);
    card.current.style.setProperty('--gy', `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  const untilt = () => { card.current.style.setProperty('--ry', '0deg'); card.current.style.setProperty('--rx', '0deg'); };

  return (
    <section className={`starmoment2${up ? ' up' : ''}`} ref={sec} aria-label="North Star szn">
      <div className="sm-sky" aria-hidden="true" />
      <svg className="sm-trail" aria-hidden="true"><path ref={trail} pathLength="100" /></svg>
      <span className="sm-star" ref={star} aria-hidden="true" />
      <div className="wrap sm-grid">
        <div className="sm-head">
          <p className="sm-kicker">Seasonal drop <span>·</span> North Star szn</p>
          <h2 className="sm-h">Here while the star <em>is up.</em></h2>
          <p className="sm-sub">The winter menu, in the café and on the cart.</p>
        </div>
        <div className="sm-list">
          <ul className="sm-menu">
            {SEASON.map((d) => (
              <li key={d.id}>
                <span className="sm-cup" aria-hidden="true"><DrinkCup id={d.id} /></span>
                <span className="sm-d"><b>{d.name}</b><small>{d.note}</small></span>
              </li>
            ))}
          </ul>
          <a className="sm-cta" href="#ways" data-cursor="Let's go" data-cursor-kind="go">Put it on your event <span aria-hidden="true">→</span></a>
        </div>
        <div className="sm-post" onPointerMove={tilt} onPointerLeave={untilt}>
          <figure className="postcard" ref={card}>
            <div className="pc-photo" ref={photo}>
              <img src={asset('/aotp/north-star.jpg')} alt="Raury, Cottyn and Whyspr in pink Santa hats in the snow under the North Star, cups in hand" width="1040" height="776" />
              <span className="pc-flare" aria-hidden="true" />
              <span className="pc-light" aria-hidden="true" />
            </div>
            <figcaption>Raury, Cottyn and Whyspr, <em>cups in hand.</em></figcaption>
            <span className="pc-stamp" aria-hidden="true"><i><b /><small>AOTP</small></i></span>
            <span className="pc-mark" aria-hidden="true">
              <svg viewBox="0 0 100 100"><defs><path id="pcm" d="M50,50 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0" /></defs>
                <circle cx="50" cy="50" r="46" /><circle cx="50" cy="50" r="27" />
                <text><textPath href="#pcm">TAMPA ★ NORTH STAR SZN ★ </textPath></text>
                <text x="50" y="55" textAnchor="middle" className="pc-mid">AOTP</text>
              </svg>
            </span>
          </figure>
        </div>
      </div>
    </section>
  );
}
