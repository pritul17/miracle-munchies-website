/*
  One scroll, one section. A wheel, trackpad, key or swipe moves exactly one
  step and stops there. Sections taller than the screen scroll normally and stop
  at their end. `film` holds the three opening pages, which move without
  scrolling the document at all: { page, last, go(page), busy(), leave() }.
*/
export function makeSteps({ sections, film, still }) {
  let gliding = 0, calm = 0, lastWheel = 0, lastSize = 0, peak = 0, idle = 0, touch = null;
  const vh = () => window.innerHeight;
  const y = () => window.scrollY;
  const top = (i) => Math.round(sections()[i].getBoundingClientRect().top + y());
  const end = (i) => Math.max(top(i), Math.min(top(i) + Math.round(sections()[i].offsetHeight) - vh(), document.documentElement.scrollHeight - vh()));
  const current = () => { let c = 0; sections().forEach((_, i) => { if (top(i) <= y() + 2) c = i; }); return c; };
  const busy = () => gliding || film.busy();

  const glide = (to) => {
    const from = y(), t0 = performance.now(), ms = still ? 1 : Math.min(850 + Math.abs(to - from) * 0.08, 1300);
    cancelAnimationFrame(gliding);
    const step = (now) => {
      const t = Math.min(Math.max((now - t0) / ms, 0), 1);
      const e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      window.scrollTo({ top: from + (to - from) * e, behavior: 'instant' });
      if (t < 1) gliding = requestAnimationFrame(step); else { gliding = 0; calm = now + 60; if (y() > 2) film.leave(); }
    };
    gliding = requestAnimationFrame(step);
  };

  // One step from a section's edge
  const step = (dir) => {
    if (busy()) return;
    const c = current();
    if (c === 0) {
      if (y() > 2) glide(dir > 0 ? top(1) : 0);
      else if (dir > 0 && film.page() === film.last) glide(top(1));
      else film.go(film.page() + dir);
    } else if (dir > 0) { if (sections()[c + 1]) glide(top(c + 1)); } else glide(c === 1 ? 0 : end(c - 1));
  };
  // Is the visitor at the edge of the section, so that the next push should turn the page?
  const edge = (dir, by = 0) => {
    const c = current();
    if (c === 0) return { at: true };
    const stop = dir > 0 ? end(c) : top(c);
    if (dir > 0 && !sections()[c + 1]) return { at: false };
    const at = dir > 0 ? y() >= stop - 2 : y() <= stop + 2;
    return { at, over: !at && (dir > 0 ? y() + by > stop : y() + by < stop), stop };
  };

  const onWheel = (e) => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
    const by = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? vh() : 1), size = Math.abs(by), now = e.timeStamp;
    // Trackpads keep sending small, fading pushes after the fingers have stopped
    const fresh = now - lastWheel > 140 || size > lastSize * 1.35 + 6;
    // ...so a new push has to be about as strong as the last one, or come after a real pause
    const meant = fresh && (now - lastWheel > 450 || size > peak * 0.45);
    peak = meant ? size : Math.max(peak, size);
    lastWheel = now; lastSize = size;
    if (busy() || performance.now() < calm) { e.preventDefault(); return; }
    const { at, over, stop } = edge(Math.sign(by), by);
    if (at) { e.preventDefault(); if (meant && size > 3) step(Math.sign(by)); } else if (over) { e.preventDefault(); window.scrollTo({ top: stop, behavior: 'instant' }); calm = performance.now() + 160; }
  };
  const onKey = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input, textarea, select')) return;
    const space = e.key === ' ' && !e.target.closest?.('button, a, summary');
    const dir = e.key === 'ArrowDown' || e.key === 'PageDown' || (space && !e.shiftKey) ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' || space ? -1 : 0;
    if (!dir) return;
    if (busy()) { e.preventDefault(); return; }
    if (edge(dir).at) { e.preventDefault(); step(dir); }
  };
  // Fingers: the opening pages turn one by one; everything below scrolls as usual
  const onStart = (e) => { touch = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, used: false } : null; };
  const onMove = (e) => {
    if (!touch || e.touches.length > 1) return;
    const dx = e.touches[0].clientX - touch.x, dy = e.touches[0].clientY - touch.y;
    const first = current() === 0 || (y() <= top(1) + 2 && dy > 0);
    if (!first && !gliding) return;
    if (Math.abs(dx) > Math.abs(dy) && !touch.used) return;
    if (e.cancelable) e.preventDefault();
    if (!touch.used && Math.abs(dy) > 18 && !busy()) { touch.used = true; step(dy < 0 ? 1 : -1); }
  };
  // Arriving in the opening with speed from below: finish the move
  const onScroll = () => {
    clearTimeout(idle);
    if (gliding) return;
    idle = setTimeout(() => { const t = top(1); if (!gliding && y() > 2 && y() < t - 2) glide(y() > t * 0.6 ? t : 0); }, 110);
  };
  // Links to a section glide the same way
  const onClick = (e) => {
    const id = e.target.closest?.('a[href^="#"]')?.getAttribute('href').slice(1);
    const to = id && document.getElementById(id);
    if (!to || e.defaultPrevented || e.ctrlKey || e.metaKey || film.busy()) return;
    e.preventDefault();
    glide(Math.round(to.getBoundingClientRect().top + y()));
    window.history.replaceState(null, '', `#${id}`);
  };
  const on = [['click', onClick], ['wheel', onWheel], ['keydown', onKey], ['touchstart', onStart], ['touchmove', onMove], ['scroll', onScroll]];
  on.forEach(([n, f]) => window.addEventListener(n, f, { passive: n === 'scroll' || n === 'touchstart' }));
  const stop = () => { on.forEach(([n, f]) => window.removeEventListener(n, f)); cancelAnimationFrame(gliding); clearTimeout(idle); };
  return { stop, glide };
}
