import { useEffect, useRef, useState } from 'react';
import menu from './content/menu.js';
import { designer, wa } from './content/site.js';
import { record, refFor } from './lib/orders.js';
import { Box, Footer, Header } from './shared.jsx';
import { Button, Choice, cakeSet, glide, url, warmAll } from './ui.jsx';

const { coats, sizes, styles, creams, occasions, people, uses } = designer;
const SIZES = '(max-width: 819px) 78vw, 440px';
const say = (l, id) => l.find((o) => o[0] === id)?.[1];
const start = () => { const h = location.hash.slice(1); return say(styles, h) ? h : styles[0][0]; };

export default function Design() {
  const [style, setStyle] = useState(start);
  const [cream, setCream] = useState('');
  const [words, setWords] = useState('');
  const [occasion, setOccasion] = useState(occasions[0]);
  const [flavour, setFlavour] = useState('');
  const [size, setSize] = useState('');
  const [photo, setPhoto] = useState(''); // stays on the visitor's own phone; they attach it in the chat themselves
  const [use, setUse] = useState(uses[0][0]);
  const [bad, setBad] = useState(false);
  const file = useRef(null);
  useEffect(() => { // keep the chosen one in view in the sideways strip on phones
    const b = document.querySelector('.picks [aria-pressed="true"]'), r = b?.parentElement;
    if (b && r.scrollWidth > r.clientWidth) r.scrollTo({ left: b.offsetLeft - r.offsetLeft - r.clientWidth / 2 + b.offsetWidth / 2, behavior: glide() });
    if (location.hash.slice(1) !== style && (location.hash || style !== styles[0][0])) history.replaceState(null, '', `#${style}`);
  }, [style]);
  useEffect(() => { // the other cakes load quietly once the page itself is there
    const go = () => setTimeout(() => warmAll(styles.map(([id]) => [id, sizes[id]]), SIZES), 300);
    if (document.readyState === 'complete') { go(); return undefined; }
    window.addEventListener('load', go);
    return () => window.removeEventListener('load', go);
  }, []);
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);

  const add = (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    setBad(!f.type.startsWith('image/'));
    if (f.type.startsWith('image/')) setPhoto(URL.createObjectURL(f));
  };
  const own = photo && use === 'copy'; // their picture is the design, so it takes the big frame
  const lines = [
    `Occasion: ${occasion}`,
    own ? 'Style: like the photo I’m sending next' : `Style: ${say(styles, style)}`,
    `Cream colour: ${cream ? say(creams, cream) : own ? 'as in the photo' : 'as shown'}`,
    words.trim() && `Words: ${words.trim()}`,
    photo && use === 'print' && 'Photo to print on the cake: I’m sending it next',
    `Flavour: ${flavour || 'please suggest one'}`,
    size && `For: ${size}`,
  ].filter(Boolean);
  const ref = refFor(lines.join());
  const text = `Hi Miracle Munchies! I've designed a cake on your website (${ref}):\n${lines.join('\n')}` + '\n\nCan you make this? Please tell me the price and when it can be ready.';

  return (
    <>
      <Header page="design" />
      <main className="design" id="main">
        <div className="inner">
          <div className="frame" style={{ '--top': coats[style][0], '--low': coats[style][1] }}>
            {!own && <span key={`n${style}`} className="ghost" aria-hidden="true" style={{ "--n": say(styles, style).length }}>{say(styles, style)}</span>}
            <img key={own ? photo : style} className={own ? 'yours' : 'cake'} fetchPriority="high" srcSet={own ? undefined : cakeSet(style, ...sizes[style])} sizes={SIZES} src={own ? photo : url(`styles/${style}-cut.webp`)} width="1000" height="1000" alt={own ? 'The photo you added' : `${say(styles, style)} cake`} onError={() => { if (own) { setPhoto(''); setBad(true); } }} />
            {words.trim() && <p className="plaque">{words}</p>}
            {photo && use === 'print' && <img className="snap" src={photo} alt="The photo to print on the cake" onError={() => { setPhoto(''); setBad(true); }} />}
          </div>
          <form onSubmit={(e) => e.preventDefault()}>
            <h1>{designer.title}</h1>
            <fieldset>
              <legend>Style<span>{own ? 'Your photo' : say(styles, style)}</span></legend>
              <Choice kind="picks" coats={coats} label="Style" list={styles} value={own ? null : style} set={(id) => { setStyle(id); if (own) setUse('print'); }} />
            </fieldset>
            <div className={`photo ${photo ? 'has' : ''}`}>
              <input ref={file} type="file" accept="image/*" onChange={add} aria-label="Add your own photo" tabIndex={-1} hidden />
              {photo ? (
                <>
                  <img src={photo} alt="" />
                  <div>
                    <Choice label="What is the photo for?" list={uses} value={use} set={setUse} />
                    <p><button type="button" className="plainly" onClick={() => file.current.click()}>Change photo</button><button type="button" className="plainly" onClick={() => setPhoto('')}>Remove</button></p>
                  </div>
                </>
              ) : (
                <button type="button" className="adder" onClick={() => file.current.click()}>
                  <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.500-2.500h7L17 8h3v11H4zM12 10.500v5M9.500 13h5" /></svg>
                  <span><b>Add your own photo</b>A cake you love, or a picture to print on yours</span>
                </button>
              )}
              {bad && <p role="alert">That file didn’t open as a picture. Try a JPG or PNG.</p>}
            </div>
            <fieldset>
              <legend>Cream colour<span>{cream ? say(creams, cream) : 'As shown'}</span></legend>
              <Choice kind="dots" label="Cream colour" list={creams} value={cream} set={(id) => setCream(id === cream ? '' : id)} />
            </fieldset>
            <div className="fields">
              <label className="wide">Words on the cake<input type="text" name="words" autoComplete="off" maxLength="24" value={words} placeholder="Happy Birthday" onChange={(e) => setWords(e.target.value)} /></label>
              <label>Occasion<select name="occasion" value={occasion} onChange={(e) => setOccasion(e.target.value)}>{occasions.map((o) => <option key={o}>{o}</option>)}</select></label>
              <label>How many people?<select name="people" value={size} onChange={(e) => setSize(e.target.value)}><option value="">Not sure yet</option>{people.map((o) => <option key={o}>{o}</option>)}</select></label>
              <label className="wide">Flavour<select name="flavour" value={flavour} onChange={(e) => setFlavour(e.target.value)}><option value="">Suggest one for me</option>{menu[0].groups.map((g) => <optgroup key={g.name} label={g.name}>{g.items.map((o) => <option key={o}>{o}</option>)}</optgroup>)}</select></label>
            </div>
            <div><Button href={wa(text)} onClick={() => record({ ref, kind: 'cake', day: '', how: '', items: [], style: own ? '' : style, lines })}>Send my design</Button><p className="hint">{photo ? 'WhatsApp opens with your design. Attach your photo in the same chat.' : designer.note}</p></div>
          </form>
        </div>
      </main>
      <Footer />
      <Box />
    </>
  );
}
