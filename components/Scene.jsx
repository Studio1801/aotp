import { sceneById, REAL_FALLBACK } from '../lib/scenes.js';
import { asset } from '../lib/links.js';

// Shows a generated concept scene, or a labeled placeholder until
// scripts/generate-images.mjs has produced it.
export default function Scene({ id, available, className = '', icon = 'px-cottyn', eager = false }) {
  const s = sceneById(id);
  if (available) {
    return (
      <div className={`scene ${className}`}>
        <img src={asset(`/generated/${s.file}`)} alt={s.alt} loading={eager ? 'eager' : 'lazy'} />
      </div>
    );
  }
  const real = REAL_FALLBACK[id];
  if (real) {
    return (
      <div className={`scene real ${className}`}>
        <img src={asset(real.src)} alt={real.alt} loading={eager ? 'eager' : 'lazy'} />
      </div>
    );
  }
  return (
    <div className={`scene ph ${className}`} role="img" aria-label={s.alt || 'Concept scene placeholder'}>
      <div>
        <span className="px" style={{ '--m': `url(${asset(`/aotp/${icon}.png`)})` }} />
        <b>[Concept scene: {id.replace('-', ' ')}]</b>
        <small>Generates at build time once AI_GATEWAY_API_KEY is set</small>
      </div>
    </div>
  );
}
