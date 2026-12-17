import { existsSync } from 'node:fs';
import { join } from 'node:path';
import Header from '../components/Header.jsx';
import Hero from '../components/Hero.jsx';
import DrinkStrip from '../components/DrinkStrip.jsx';
import StarMoment from '../components/StarMoment.jsx';
import Experience from '../components/Experience.jsx';
import Footer from '../components/Footer.jsx';
import Intro from '../components/Intro.jsx';
import PourMeter from '../components/PourMeter.jsx';
import { SCENES } from '../lib/scenes.js';

// Static page: this check runs at build time, after the image script.
function generatedScenes() {
  const dir = join(process.cwd(), 'public', 'generated');
  return Object.fromEntries(SCENES.map((s) => [s.id, existsSync(join(dir, s.file))]));
}

export default function Home() {
  const gen = generatedScenes();
  return (
    <>
      <Header />
      <main>
        <Hero heroBg={gen['hero-bg']} />
        <DrinkStrip />
        <StarMoment />
        <Experience gen={gen} />
      </main>
      <Footer />
      <PourMeter />
      <Intro />
    </>
  );
}
