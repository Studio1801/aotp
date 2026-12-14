import { HOURS } from '../lib/data.js';

export default function Footer() {
  return (
    <footer className="ft">
      <div className="wrap">
        <div className="logo" role="img" aria-label="AOTP Café" />
        <p className="big">Watur is <em>always free.</em></p>
        <div className="cols">
          <div><b>Visit</b><p>4725 N Nebraska Ave<br />Tampa, FL</p></div>
          <div><b>Hours</b><p>{HOURS.map((h) => <span key={h}>{h}<br /></span>)}</p></div>
          <div><b>Call or text</b><p>(813) 586-3085<br />jas@b-aotp.com<br />Instagram @b.aotp</p></div>
        </div>
        <div className="fine">
          <span>Scene images are concept visuals.</span>
          <span>Concept mockup by Studio 1801 for AOTP Café. Requests here don't send anywhere yet. © AOTP LLC</span>
        </div>
      </div>
    </footer>
  );
}
