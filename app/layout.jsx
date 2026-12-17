import './globals.css';
import './interactive.css';
import Cursor from '../components/Cursor.jsx';
import SmoothScroll from '../components/SmoothScroll.jsx';
import Curtain from '../components/Curtain.jsx';
import EasterEgg from '../components/EasterEgg.jsx';
import Fx from '../components/Fx.jsx';

// Fonts are self-hosted from /public/fonts (OFL), declared in globals.css.

export const metadata = {
  title: 'AOTP Café · Events + catering (concept)',
  description: 'Concept by Studio 1801: book The Pull Up, The Cart, The Pink Room, an activation or a drop-off with AOTP Café in Tampa.',
  robots: { index: false, follow: false },
  icons: { icon: '/aotp/px-cottyn.png' },
};

export const viewport = { themeColor: '#ffc7cf' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/fonts/gloock.woff" as="font" type="font/woff" crossOrigin="" />
        <link rel="preload" href="/fonts/instrument-sans.woff" as="font" type="font/woff" crossOrigin="" />
      </head>
      <body><Fx />{children}<Cursor /><Curtain /><SmoothScroll /><EasterEgg /></body>
    </html>
  );
}
