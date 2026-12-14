'use client';
import { useEffect, useMemo, useState } from 'react';
import { SAMPLE_REQUESTS, STATUSES, pkgById, plusDays, parseIso, MON, todayLocal, STORE_KEY } from '../lib/data.js';
import { asset } from '../lib/links.js';

const withDates = SAMPLE_REQUESTS.map(({ inDays, ...r }) => ({ ...r, date: plusDays(inDays), sample: true }));

export default function Board() {
  const [rows, setRows] = useState(withDates);
  const [filter, setFilter] = useState('All');
  const [view, setView] = useState('board');
  const [over, setOver] = useState(null);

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
    () => rows.filter((r) => filter === 'All' || r.status === filter)
      .sort((a, b) => (a.status === 'Done') - (b.status === 'Done') || a.date.localeCompare(b.date)),
    [rows, filter]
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
          <h1>On the <em>board</em></h1>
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
        <div className="viewtoggle" role="group" aria-label="View">
          <button type="button" aria-pressed={view === 'board'} onClick={() => setView('board')}>Columns</button>
          <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}>List</button>
        </div>
        <p className="samplenote">Sample requests for the mockup. Names, numbers and emails are made up. Drag a card to move it along.</p>
        {view === 'board' ? (
          <div className="kanban">
            {STATUSES.map((s) => {
              const col = rows.filter((r) => r.status === s).sort((a, b) => a.date.localeCompare(b.date));
              return (
                <section
                  key={s}
                  className={`col${over === s ? ' over' : ''}`}
                  aria-label={`${s}, ${col.length}`}
                  onDragOver={(e) => { e.preventDefault(); setOver(s); }}
                  onDragLeave={() => setOver((o) => (o === s ? null : o))}
                  onDrop={(e) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData('text/plain'); if (id) setStatus(id, s); }}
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
                      <Sel r={r} className="mini" />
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
            </li>
          )) : <li className="samplenote" style={{ padding: '24px 0' }}>Nothing here right now.</li>}
        </ul>
      </div>
    </main>
  );
}
