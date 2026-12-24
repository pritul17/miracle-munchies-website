import { url } from '../ui.jsx';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* The treat jumps from the button into the box in the header: up first, then over and down. */
export function flyToBox(button, category) {
  const pill = document.querySelector('.pill');
  if (!pill || still() || !button.animate) return;
  const a = button.getBoundingClientRect(), b = pill.getBoundingClientRect();
  const size = 96;
  const from = [a.left + a.width / 2 - size / 2, a.top + a.height / 2 - size / 2];
  const by = [b.left + b.width * 0.3 - size / 2 - from[0], b.top + b.height / 2 - size / 2 - from[1]];
  const up = Math.min(-70, by[1] * 0.12 - 60);
  const time = Math.min(900, 520 + Math.hypot(...by) * 0.32);
  const side = document.createElement('div'), img = document.createElement('img');
  side.className = 'fly'; side.setAttribute('aria-hidden', 'true');
  side.style.cssText = `left:${from[0]}px;top:${from[1]}px;width:${size}px;height:${size}px`;
  img.src = url(`cut/${category}-480.webp`); img.alt = '';
  side.append(img); document.body.append(side);
  const turn = by[0] < 0 ? -1 : 1;
  side.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${by[0]}px)` }], { duration: time, easing: 'cubic-bezier(0.45, 0.05, 0.6, 1)', fill: 'forwards' });
  img.animate([
    { transform: 'translateY(0) scale(0.35)', opacity: 0, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' },
    { transform: `translateY(${up}px) scale(1.15) rotate(${turn * 8}deg)`, opacity: 1, offset: 0.34, easing: 'cubic-bezier(0.55, 0, 0.75, 0.6)' },
    { transform: `translateY(${by[1]}px) scale(0.3) rotate(${turn * 24}deg)`, opacity: 1 },
  ], { duration: time, fill: 'forwards' }).onfinish = () => {
    side.remove();
    pill.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12, 0.9)', offset: 0.3 }, { transform: 'scale(0.96, 1.06)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
  };
}
