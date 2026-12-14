'use client';
import { useEffect, useMemo, useState } from 'react';
import { SAMPLE_REQUESTS, STATUSES, pkgById, plusDays, parseIso, fmtDate, toIso, MON, DOW, todayLocal, STORE_KEY } from '../lib/data.js';
import { sound } from '../lib/sound.js';
import { asset } from '../lib/links.js';
import Split from './Split.jsx';

const withDates = SAMPLE_REQUESTS.map(({ inDays, ...r }) => ({ ...r, date: plusDays(inDays), sample: true }));

// A ready-to-send reply in AOTP's voice. Jas edits and copies it; nothing sends from here.
function draft(r) {
  const first = r.name.split(' ')[0];
  const p = pkgById(r.pkg).name;
  const when = fmtDate(r.date);
  if (r.status === 'Confirmed') return `Hey ${first}! It's the AOTP crew. ${p} on ${when} is locked. We'll text you the week of with the final headcount check. Pull up hungry.`;
  if (r.status === 'Done') return `${first}! Thank you for pulling up with us. Tag @b.aotp in the pics, the crew wants to see. Come back soon, watur is always free.`;
  if (r.status === 'Contacted') return `Hey ${first}, circling back on ${p} for ${when}. Any updates on the guest count or the vision? Your quote is [quote] and the date's still open for now.`;
  return `Hey ${first}! It's the AOTP crew. Got your ${p} request for ${when}, ${r.guests} guests. Love it. Quick q so we can quote it to the vision: [question]. We'll have your number to you within two days.`;
}
const DOT = { New: 'var(--orange)', Contacted: '#c79aa4', Confirmed: 'var(--ink)', Done: 'rgba(26,17,20,.25)' };

export default function Board() {
  const [rows, setRows] = useState(withDates);
  const [filter, setFilter] = useState('All');
  const [view, setView] = useState('board');
  const [over, setOver] = useState(null);
  const [day, setDay] = useState(null);
  const [reply, setReply] = useState(null);
  const [msg, setMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const openReply = (r) => { setReply(r); setMsg(draft(r)); setCopied(false); sound.play('pop'); };
  const inDay = (r) => !day || r.date === day;

  // Requests sent from the form in this browser show up at the top as New.
  useEffect(() => {
    try {
      const mine = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
      if (mine.length) {
        setRows((r) => [...mine, ...r]);
        localStorage.setItem(STORE_KEY, JSON.stringify(mine.map((m) => ({ ...m, fresh: false }))));
      }
    } catch { /* storage unavailable */ }
  }, []);

  const count = (s) => rows.filter((r) => s === 'All' || r.status === s).length;
  const shown = useMemo(
    () => rows.filter((r) => (filter === 'All' || r.status === filter) && inDay(r))
      .sort((a, b) => (a.status === 'Done') - (b.status === 'Done') || a.date.localeCompare(b.date)),
    [rows, filter, day]
  );
  const today = todayLocal();
  const up = rows.filter((r) => r.status === 'Confirmed' && parseIso(r.date) >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
  const setStatus = (id, status) => setRows((r) => r.map((x) => (x.id === id ? { ...x, status, fresh: false } : x)));

  const Sel = ({ r, className = '' }) => (
    <select className={`st ${r.status} ${className}`} value={r.status} aria-label={`Status for ${r.name}`} onChange={(e) => setStatus(r.id, e.target.value)}>
      {STATUSES.map((s) => <option key={s}>{s}</option>)}
    </select>
  );
  const Dt = ({ iso, cls = 'dt' }) => { const d = parseIso(iso); return <div className={cls}>{d.getDate()}<small>{MON[d.getMonth()]}</small></div>; };

  return (
    <main>
      <section className="board-hd">
        <div className="wrap">
          <div className="who"><span className="px" style={{ '--m': `url(${asset('/aotp/px-raury.png')})` }} aria-hidden="true" />Hey Jas</div>
          <Split as="h1">On the <em>board</em></Split>
          <p>Every request from the events page lands here. Move it along as you text people back.</p>
          <div className="upnext">
            {up ? (<><Dt iso={up.date} /><b>Next confirmed: {up.name}, {up.occasion}</b><span>{pkgById(up.pkg).name} · {up.guests} guests · {up.city}</span></>) : <b>Nothing confirmed yet</b>}
          </div>
        </div>
      </section>
      <div className="wrap">
        <div className="filters" role="group" aria-label="Filter by status" hidden={view === 'board'}>
          {['All', ...STATUSES].map((s) => (
            <button key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(s)}>{s}<em>{count(s)}</em></button>
          ))}
        </div>
        <div className="daystrip" role="group" aria-label="Coming up, filter by day">
          {Array.from({ length: 63 }, (_, i) => {
            const t = todayLocal(); const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + i); const k = toIso(d);
            const ev = rows.filter((r) => r.date === k);
            return (
              <button key={k} type="button" className={`dd${ev.length ? ' has' : ''}${d.getDate() === 1 ? ' m1' : ''}`} aria-pressed={day === k} onClick={() => setDay(day === k ? null : k)} aria-label={`${fmtDate(k)}, ${ev.length} events`} disabled={!ev.length && day !== k}>
                {d.getDate() === 1 || i === 0 ? <em>{MON[d.getMonth()]}</em> : null}
                <small>{DOW[d.getDay()][0]}</small>
                <b>{d.getDate()}</b>
                <span className="dots">{ev.map((r) => <i key={r.id} style={{ background: DOT[r.status] }} />)}</span>
              </button>
            );
          })}
        </div>
        {day ? <p className="dayfilter">Showing {fmtDate(day)} <button type="button" className="txt" onClick={() => setDay(null)}>Show all</button></p> : null}
        <div className="viewtoggle" role="group" aria-label="View">
          <button type="button" aria-pressed={view === 'board'} onClick={() => setView('board')}>Columns</button>
          <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}>List</button>
        </div>
        <p className="samplenote">Sample requests for the mockup. Names, numbers and emails are made up. Drag a card to move it along.</p>
        {view === 'board' ? (
          <div className="kanban">
            {STATUSES.map((s) => {
              const col = rows.filter((r) => r.status === s && inDay(r)).sort((a, b) => a.date.localeCompare(b.date));
              return (
                <section
                  key={s}
                  className={`col${over === s ? ' over' : ''}`}
                  aria-label={`${s}, ${col.length}`}
                  onDragOver={(e) => { e.preventDefault(); setOver(s); }}
                  onDragLeave={() => setOver((o) => (o === s ? null : o))}
                  onDrop={(e) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData('text/plain'); if (id) { setStatus(id, s); sound.play('stamp'); } }}
                >
                  <header><b>{s}</b><em>{col.length}</em></header>
                  {col.map((r) => (
                    <article
                      key={r.id}
                      className={`kcard${r.fresh ? ' fresh' : ''}`}
                      draggable
                      data-cursor="Drag it"
                      data-cursor-kind="grab"
                      onDragStart={(e) => { e.dataTransfer.setData('text/plain', r.id); e.dataTransfer.effectAllowed = 'move'; e.currentTarget.classList.add('lift'); }}
                      onDragEnd={(e) => e.currentTarget.classList.remove('lift')}
                    >
                      <div className="kc-top"><Dt iso={r.date} cls="kdt" /><div><b>{r.name}</b><span>{r.occasion}</span></div></div>
                      <div className="meta"><span>{pkgById(r.pkg).name}</span><span>{r.guests} guests</span></div>
                      <div className="ct">{r.phone || r.email}</div>
                      <div className="kc-act"><Sel r={r} className="mini" /><button type="button" className="textback" onClick={() => openReply(r)}>Text her back</button></div>
                    </article>
                  ))}
                  {!col.length ? <p className="empty">Drop one here</p> : null}
                </section>
              );
            })}
          </div>
        ) : null}
        <ul className="rows" hidden={view === 'board'}>
          {shown.length ? shown.map((r) => (
            <li key={r.id} className={`rq${r.fresh ? ' fresh' : ''}`}>
              <Dt iso={r.date} />
              <div className="top"><div><b>{r.name}</b><span>{r.occasion}{r.sample ? ' · sample' : ''}</span></div><Sel r={r} /></div>
              <div className="meta"><span>{pkgById(r.pkg).name}</span><span>{r.guests} guests</span><span>{r.city}</span></div>
              <div className="ct">
                {r.phone ? <a href={`sms:${r.phone.replace(/[^\d+]/g, '')}`}>{r.phone}</a> : null}
                {r.email ? <a href={`mailto:${r.email}`}>{r.email}</a> : null}
              </div>
              <div className="st2"><Sel r={r} /></div>
              <details><summary>The vision</summary><p>{r.vision}</p></details>
              <button type="button" className="textback" onClick={() => openReply(r)}>Text her back</button>
            </li>
          )) : <li className="samplenote" style={{ padding: '24px 0' }}>Nothing here right now.</li>}
        </ul>
      </div>
      {reply ? (
        <div className="drawer-scrim" onClick={(e) => { if (e.target === e.currentTarget) setReply(null); }}>
          <aside className="drawer" role="dialog" aria-modal="true" aria-label={`Reply to ${reply.name}`}>
            <header><b>Text {reply.name.split(' ')[0]} back</b><button type="button" className="x" onClick={() => setReply(null)} aria-label="Close">×</button></header>
            <p className="dr-meta">{pkgById(reply.pkg).name} · {fmtDate(reply.date)} · {reply.guests} guests · {reply.phone || reply.email}</p>
            <div className="bubblewrap"><p className="sms">{msg}</p></div>
            <label className="f" htmlFor="msg">Edit it</label>
            <textarea id="msg" className="in" value={msg} onChange={(e) => setMsg(e.target.value)} />
            <div className="dr-act">
              <button type="button" className="btn" onClick={async () => { try { await navigator.clipboard.writeText(msg); setCopied(true); sound.play('chime'); } catch { setCopied('fail'); } }}>
                {copied === true ? 'Copied' : 'Copy message'} <span className="ar" aria-hidden="true">→</span>
              </button>
              {reply.status === 'New' ? <button type="button" className="txt" onClick={() => { setStatus(reply.id, 'Contacted'); setReply(null); sound.play('stamp'); }}>Mark as Contacted</button> : null}
            </div>
            {copied === 'fail' ? <p className="cap">Copy is blocked here. Select the text above and copy it.</p> : null}
            <p className="cap">Brackets are for Jas to fill in. Nothing sends from this page.</p>
          </aside>
        </div>
      ) : null}
    </main>
  );
}
