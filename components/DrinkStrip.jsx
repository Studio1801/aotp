import { DRINKS } from '../lib/data.js';

export default function DrinkStrip() {
  const row = DRINKS.map((d) => (
    <span className="d" key={d.name}><b>{d.name}</b><i>{d.note}</i></span>
  ));
  return (
    <section className="drinks" aria-label="Now pouring">
      <div className="lbl"><span>Now pouring at the café and on the cart</span><span>Any drink, 12 oz $7.10 or 16 oz $8.90</span></div>
      <div className="track" aria-hidden="true">{row}{row}</div>
      <ul className="sr">{DRINKS.map((d) => <li key={d.name}>{d.name}: {d.note}</li>)}</ul>
    </section>
  );
}
