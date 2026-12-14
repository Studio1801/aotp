import { Grenze_Gotisch, Pinyon_Script, Hanken_Grotesk, Pixelify_Sans } from 'next/font/google';
import './globals.css';
import './interactive.css';
import Cursor from '../components/Cursor.jsx';
import SmoothScroll from '../components/SmoothScroll.jsx';
import Curtain from '../components/Curtain.jsx';
import EasterEgg from '../components/EasterEgg.jsx';
import Fx from '../components/Fx.jsx';

// Display type is taken from the AOTP wordmark: blackletter, script and pixel.
const black = Grenze_Gotisch({ subsets: ['latin'], variable: '--font-black', display: 'swap' });
const script = Pinyon_Script({ subsets: ['latin'], weight: '400', variable: '--font-script', display: 'swap' });
const sans = Hanken_Grotesk({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800', '900'], variable: '--font-sans', display: 'swap' });
const pixel = Pixelify_Sans({ subsets: ['latin'], weight: ['500', '700'], variable: '--font-pixel', display: 'swap' });

export const metadata = {
  title: 'AOTP Café · Events + catering (concept)',
  description: 'Concept by Studio 1801: book The Pull Up, The Cart, The Pink Room, an activation or a drop-off with AOTP Café in Tampa.',
  robots: { index: false, follow: false },
  icons: { icon: '/aotp/px-cottyn.png' },
};

export const viewport = { themeColor: '#ffc7cf' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${black.variable} ${script.variable} ${sans.variable} ${pixel.variable}`}>
      <body><Fx />{children}<Cursor /><Curtain /><SmoothScroll /><EasterEgg /></body>
    </html>
  );
}
