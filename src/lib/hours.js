// Opening hours. The shop's clock is always India's, wherever the visitor is.
export const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const clock = (t) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''}\u00a0${h < 12 ? 'AM' : 'PM'}`; };
export const span = (d) => (d ? `${clock(d[0])} to ${clock(d[1])}` : 'Closed');

export function india(at = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(at).map((x) => [x.type, x.value]));
  const date = `${p.year}-${p.month}-${p.day}`;
  return { date, time: `${p.hour}:${p.minute}`, day: new Date(`${date}T12:00Z`).getUTCDay() };
}

// Days with the same hours next to each other become one line: "Monday to Saturday, 11 AM to 8 PM"
export function week(hours) {
  const out = [];
  for (const d of [1, 2, 3, 4, 5, 6, 0]) {
    const last = out[out.length - 1];
    if (last && String(last.h) === String(hours[d])) last.to = d; else out.push({ from: d, to: d, h: hours[d] });
  }
  return out.map((r) => [r.from === r.to ? days[r.from] : `${days[r.from]} to ${days[r.to]}`, span(r.h)]);
}

export function status(shop, at) {
  const n = india(at);
  const off = (shop.closed || []).includes(n.date);
  const h = off ? null : shop.hours[n.day];
  if (h && n.time >= h[0] && n.time < h[1]) return { open: true, text: `Open now, until ${clock(h[1])}` };
  if (h && n.time < h[0]) return { open: false, text: `Opens at ${clock(h[0])} today` };
  for (let i = 1; i < 8; i++) {
    const next = india(new Date((at || new Date()).getTime() + i * 864e5));
    if (shop.hours[next.day] && !(shop.closed || []).includes(next.date)) return { open: false, text: `Closed now, opens ${i === 1 ? 'tomorrow' : days[next.day]} at ${clock(shop.hours[next.day][0])}` };
  }
  return { open: false, text: 'Closed for now' };
}
