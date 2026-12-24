import { useEffect, useState } from 'react';
import menu from './content/menu.json';
import { designer, wa } from './content/site.js';
import { Button, url } from './ui.jsx';

const pick = (l) => l[Math.floor(Math.random() * l.length)];

/* A see-through picture that fades to the next one once it has arrived */
function Layer({ name, z }) {
  const [now, setNow] = useState(name);
  const [old, setOld] = useState(null);
  useEffect(() => {
    if (name === now) return undefined;
    let on = true;
    const swap = () => { if (on) { setOld(now); setNow(name); setTimeout(() => setOld(null), 420); } };
    if (!name) { swap(); return () => { on = false; }; }
    const i = new Image();
    i.onload = swap;
    i.src = url(`build/${name}.webp`);
    return () => { on = false; };
  }, [name]); // eslint-disable-line
  return (
    <>
      {old && <img key={old} className="going" style={{ zIndex: z }} src={url(`build/${old}.webp`)} width="1000" height="1000" alt="" />}
      {now && <img key={now} className="coming" style={{ zIndex: z }} src={url(`build/${now}.webp`)} width="1000" height="1000" alt="" />}
    </>
  );
}

function Swatches({ label, list, value, set }) {
  const now = list.find((o) => o[0] === value);
  return (
    <fieldset>
      <legend>{label}<span>{now[1]}</span></legend>
      <div className="dots">
        {list.map(([id, name, colour]) => (
          <label key={id} title={name}><input type="radio" name={label} checked={value === id} onChange={() => set(id)} aria-label={name} /><i style={{ background: colour || 'none' }} className={colour ? '' : 'none'} /></label>
        ))}
      </div>
    </fieldset>
  );
}

export default function Designer() {
  const { creams, drips, tops, occasions, people } = designer;
  const [cream, setCream] = useState('blush');
  const [drip, setDrip] = useState('white');
  const [top, setTop] = useState('berries');
  const [words, setWords] = useState('');
  const [occasion, setOccasion] = useState(occasions[0]);
  const [flavour, setFlavour] = useState('');
  const [size, setSize] = useState('');
  const say = (l, id) => l.find((o) => o[0] === id)[1];
  const text = [
    "Hi Miracle Munchies! I've designed a cake on your website:",
    `Occasion: ${occasion}`, `Cream: ${say(creams, cream)}`, `Drip: ${say(drips, drip)}`, `On top: ${say(tops, top)}`,
    words && `Words: ${words}`, `Flavour: ${flavour || 'please suggest one'}`, size && `For: ${size}`,
    '', 'Can you make this? Please tell me the price and when it can be ready.',
  ].filter((l) => l !== '' || l === '').filter((l) => l !== undefined && l !== null && l !== false).join('\n');
  const shown = words.trim();
  const fit = Math.min(150, 1350 / Math.max(shown.length, 6));
  const surprise = () => { setCream(pick(creams)[0]); setDrip(pick(drips)[0]); setTop(pick(tops.slice(1))[0]); };
  return (
    <section className="design" id="custom" style={{ '--tint': creams.find((c) => c[0] === cream)[3] }}>
      <div className="inner">
        <div className="easel"><div className="turn" role="img" aria-label={`Cake preview: ${say(creams, cream)} cream, ${say(drips, drip)} drip, ${say(tops, top)}${shown ? `, with the words ${shown}` : ''}`}>
          <Layer name={`cream-${cream}`} z={1} />
          <Layer name={drip === 'none' ? null : `glaze-${drip}`} z={2} />
          {shown && (
            <svg viewBox="0 0 1000 1000" style={{ zIndex: 3 }} aria-hidden="true">
              <path d="M440 95V345M560 95V345" stroke="#c89a4e" strokeWidth="5" strokeLinecap="round" />
              <text x="500" y="95" textAnchor="middle" fontSize={fit}>{shown}</text>
            </svg>
          )}
          <Layer name={top === 'none' ? null : `top-${top}`} z={4} />
        </div></div>
        <form onSubmit={(e) => e.preventDefault()}>
          <h2>{designer.title}</h2>
          <p className="lead">{designer.text}</p>
          <Swatches label="Cream" list={creams} value={cream} set={setCream} />
          <Swatches label="Drip" list={drips} value={drip} set={setDrip} />
          <fieldset>
            <legend>On top</legend>
            <div className="tabs">{tops.map(([id, name]) => <label key={id}><input type="radio" name="On top" checked={top === id} onChange={() => setTop(id)} /><span>{name}</span></label>)}</div>
          </fieldset>
          <div className="fields">
            <label className="wide">Words on the cake<input type="text" maxLength="18" value={words} placeholder="Happy Birthday" onChange={(e) => setWords(e.target.value)} /></label>
            <label>Occasion<select value={occasion} onChange={(e) => setOccasion(e.target.value)}>{occasions.map((o) => <option key={o}>{o}</option>)}</select></label>
            <label>How many people?<select value={size} onChange={(e) => setSize(e.target.value)}><option value="">Not sure yet</option>{people.map((o) => <option key={o}>{o}</option>)}</select></label>
            <label className="wide">Flavour<select value={flavour} onChange={(e) => setFlavour(e.target.value)}><option value="">Suggest one for me</option>{menu[0].items.map((o) => <option key={o}>{o}</option>)}</select></label>
          </div>
          <div className="pair"><Button href={wa(text)}>Send my design</Button><button type="button" className="plainly" onClick={surprise}>Surprise me</button></div>
          <p className="hint">{designer.note}</p>
        </form>
      </div>
    </section>
  );
}
