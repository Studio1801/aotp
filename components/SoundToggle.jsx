'use client';
import { useEffect, useState } from 'react';
import { sound } from '../lib/sound.js';

export default function SoundToggle() {
  const [on, setOn] = useState(false);
  useEffect(() => sound.subscribe(setOn), []);
  return (
    <button type="button" className="soundbtn" aria-pressed={on} onClick={() => sound.toggle()} data-cursor={on ? 'Hush' : 'Sound on'} data-cursor-kind="pour">
      <span className="bars" aria-hidden="true"><i /><i /><i /></span>
      Sound {on ? 'on' : 'off'}
    </button>
  );
}
