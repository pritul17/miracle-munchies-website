import menu from './content/menu.js';
import { festivalNow } from './content/festivals.js';
import { tones } from './content/tones.js';
import { wa } from './content/site.js';
import { Button, url } from './ui.jsx';

const SHAPES = {
  petals: <path d="M12 2c5 4 7 9 4.500 14.500C15 20 13 22 12 22s-3-2-4.500-5.500C5 11 7 6 12 2z" />,
  hearts: <path d="M12 20.500C5 15 2.500 11.500 2.500 8a4.800 4.800 0 0 1 9.500-1.500A4.800 4.800 0 0 1 21.500 8c0 3.500-2.500 7-9.500 12.500z" />,
  stars: <path d="M12 1c1 7 4 10 11 11-7 1-10 4-11 11-1-7-4-10-11-11 7-1 10-4 11-11z" />,
  snow: <circle cx="12" cy="12" r="9" />,
  colour: <circle cx="12" cy="12" r="11" />,
};
// spread by hand-picked steps so it looks scattered but never changes between visits
const bits = Array.from({ length: 16 }, (_, i) => ({ x: (i * 61.8 + 7) % 100, s: 0.55 + ((i * 37) % 10) / 14, t: 9 + ((i * 53) % 9), w: -((i * 71) % 170) / 10, r: (i * 97) % 360 }));

/* One festival, used on the home page and as the live preview on the admin board */
export function FestivalBand({ f, tag: Tag = 'section' }) {
  const [top, low, glow] = f.tone;
  const cats = f.cats.filter((id) => tones[id]).slice(0, 3);
  return (
    <Tag className={`fest ${f.falls}`} style={{ '--top': top, '--low': low, '--glow': glow }} aria-label={f.name}>
      <div className="falls" aria-hidden="true">{bits.map((b, i) => <i key={i} style={{ '--x': `${b.x}%`, '--s': b.s, '--t': `${b.t}s`, '--w': `${b.w}s`, '--r': `${b.r}deg`, '--n': i % 3 }}><svg viewBox="0 0 24 24" fill="currentColor">{SHAPES[f.falls]}</svg></i>)}</div>
      <h2 className="ghost" style={{ '--n': f.title.length > 16 ? f.title.length / 2 + 3 : Math.max(8, f.title.length) }}>{f.title}</h2>
      <div className="trio">{cats.map((id) => <img key={id} src={url(`cut/${id}-480.webp`)} width={tones[id][2]} height={tones[id][3]} alt={menu.find((c) => c.id === id)?.name || ''} />)}</div>
      <div className="fest-say"><p>{f.text}</p><Button href={wa(`Hi Miracle Munchies! I'd like to order for ${f.name}: `)} light>Order for {f.name}</Button></div>
    </Tag>
  );
}
export default function Festival() {
  const f = festivalNow();
  return f ? <FestivalBand f={f} /> : null;
}
