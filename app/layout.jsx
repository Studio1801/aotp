import { Fraunces, Hanken_Grotesk, Pixelify_Sans } from 'next/font/google';
import './globals.css';
import './interactive.css';
import Cursor from '../components/Cursor.jsx';

const serif = Fraunces({ subsets: ['latin'], style: ['normal', 'italic'], axes: ['opsz', 'SOFT', 'WONK'], variable: '--font-serif', display: 'swap' });
const sans = Hanken_Grotesk({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-sans', display: 'swap' });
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
    <html lang="en" className={`${serif.variable} ${sans.variable} ${pixel.variable}`}>
      <body>{children}<Cursor /></body>
    </html>
  );
}
