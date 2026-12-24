import { useEffect } from 'react';

/* The big names pour in as their section comes up, and the pictures settle into place. Once each. */
const WHO = '.maker > .ghost, .gifting > .ghost, .studio h2.ghost, .fest .ghost, .gifting .inner > img, .room, .studio figure, .slip.flat, .how li, .group .poster';
export function useArrive() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return undefined;
    const all = [...document.querySelectorAll(WHO)].filter((e) => e.getBoundingClientRect().top > innerHeight * 0.9);
    const seen = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
      e.target.classList.add('here'); seen.unobserve(e.target);
    }), { rootMargin: '0px 0px -12% 0px' });
    all.forEach((e) => { e.classList.add('wait'); seen.observe(e); });
    return () => { seen.disconnect(); all.forEach((e) => e.classList.remove('wait', 'here')); };
  }, []);
}
