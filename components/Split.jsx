'use client';
import { Children, isValidElement, cloneElement, useEffect, useRef } from 'react';

// Headline that rises in word by word from behind a mask when it scrolls in.
// Children can mix strings and <em>.
function words(node, keyBase, start) {
  let i = start.i;
  if (typeof node === 'string') {
    return node.split(/(\s+)/).map((w, k) => {
      if (!w) return null;
      if (/^\s+$/.test(w)) return ' ';
      const idx = i++;
      start.i = i;
      return <span className="w" key={`${keyBase}-${k}`}><span style={{ transitionDelay: `${idx * 55}ms` }}>{w}</span></span>;
    });
  }
  if (isValidElement(node)) {
    return cloneElement(node, { key: keyBase }, Children.map(node.props.children, (c, k) => words(c, `${keyBase}-${k}`, start)));
  }
  return node;
}

export default function Split({ as: Tag = 'h2', children, className = '', ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) { el.classList.add('shown'); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('shown'); io.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const start = { i: 0 };
  return <Tag ref={ref} className={`split ${className}`} {...rest}>{Children.map(children, (c, k) => words(c, `s${k}`, start))}</Tag>;
}
