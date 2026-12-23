import { url } from './ui.jsx';

/*
  Draws the cake. Each film holds the colour picture in its top half and the
  outline of the cake in its bottom half, so the cake can be lifted out of the
  room and carried from page to page. (Films with real transparency do not play
  in every browser; this works in all of them.)
  The canvas is taller than the film: the pour is carried on upwards, so it
  always comes from above the screen, and decorations fade in at the top.
*/
const vert = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const frag = `precision highp float;varying vec2 v;uniform sampler2D t;uniform float pour;
void main(){
  float y=(v.y*1200.-400.)/800.;
  float k=clamp(y,mix(.004,.03,pour),.996)*.5;
  vec3 c=texture2D(t,vec2(v.x,k)).rgb;
  c=mix(c,1.-(1.-c)*(1.-c),.2);
  float a=smoothstep(.12,.88,texture2D(t,vec2(v.x,.5+k)).r);
  a*=max(pour,smoothstep(0.,.05,y));
  gl_FragColor=vec4(c*a,a);
}`;

function painter(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const prog = gl.createProgram();
  [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]].forEach(([type, src]) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
  });
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, x]) => gl.texParameteri(gl.TEXTURE_2D, k, x));
  const pour = gl.getUniformLocation(prog, 'pour');
  return (video, amount) => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
    gl.uniform1f(pour, amount);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/*
  The order of the films: join > pour (repeats) > decor. Each starts on the
  picture the last one ends on. Going to page 2 lets the pour finish its round
  and then the decor lands. Scrolling back up takes the decor off again.
*/
const arrives = { join: 0, pour: 0, 'decor-back': 0, decor: 1 };
const SPEED = { join: 1.2, pour: 1, decor: 1.45, 'decor-back': 1.2 };

export function makePlayer({ canvas, videos, onFirstFrame, onRefused, onFail }) {
  const paint = painter(canvas);
  if (!paint) return null;
  const s = { now: null, coming: null, goal: 0, paused: false, away: false, held: false };
  let drawn = '';
  const load = (...names) => names.forEach((n) => { const v = videos[n]; if (!v.getAttribute('src')) v.src = url(`scene/${n}.mp4`); });
  const stopped = () => s.paused || s.away;
  const play = (v) => { if (!stopped()) v.play().catch((e) => { if (e.name === 'NotAllowedError') onRefused(); }); };
  const swap = (name) => {
    if (s.coming !== name) return;
    const old = videos[s.now];
    if (old && s.now !== name) old.pause();
    s.now = name; s.coming = null;
  };
  const show = (name, { from = 0, atEnd } = {}) => {
    load(name);
    const v = videos[name];
    s.coming = name; s.held = !!atEnd && name !== 'pour'; v.muted = true;
    const ready = () => {
      if (s.coming !== name) return;
      const to = atEnd ? (name === 'pour' ? 0 : v.duration - 0.03) : Math.max(0, typeof from === 'function' ? from(v.duration) : from);
      v.loop = name === 'pour'; v.playbackRate = SPEED[name] * (!atEnd && arrives[name] !== s.goal ? 1.7 : 1);
      if (Math.abs(v.currentTime - to) > 0.01) { v.addEventListener('seeked', () => swap(name), { once: true }); v.currentTime = to; } else if (v.readyState >= 2) swap(name); else v.addEventListener('loadeddata', () => swap(name), { once: true });
      if (!atEnd || name === 'pour') play(v);
    };
    if (v.readyState) ready(); else v.addEventListener('loadedmetadata', ready, { once: true });
  };
  const onward = (at) => {
    load('pour', 'decor');
    if (s.goal > at) show('decor');
    else if (s.goal < at) show('decor-back');
    else if (at === 0) show('pour');
    else { s.held = true; load('decor-back'); }
  };
  Object.entries(videos).forEach(([n, v]) => {
    v.onended = () => { if (!s.paused && n === (s.coming ?? s.now)) onward(arrives[n]); };
  });
  videos.join.addEventListener('playing', () => load('pour', 'decor'), { once: true });

  return {
    start(goal, wait = 0) {
      s.goal = Math.min(goal, 1);
      if (s.goal) { show('decor', { atEnd: true }); return; }
      load('join');
      setTimeout(() => { if (!s.over && !s.now && !s.coming) show(s.goal ? 'decor' : 'join'); }, wait); // after the cake has bounced
    },
    goTo(to) {
      const goal = Math.min(to, 1);
      if (goal === s.goal) return;
      s.goal = goal;
      const name = s.coming ?? s.now;
      if (!name) return;
      const v = videos[name];
      if (s.paused) show(goal ? 'decor' : 'pour', { atEnd: true });
      else if (s.held) onward(arrives[name]);
      else if (name === 'pour') { v.loop = !goal; v.playbackRate = goal ? 2 : 1; } // finish this round first
      else if (name === 'decor') { const t = v.currentTime; show('decor-back', { from: (d) => d - t / 3 - 0.02 }); } // turn round on the spot
      else if (name === 'decor-back') { const left = v.duration - v.currentTime; show('decor', { from: left * 3 }); }
      else v.playbackRate = SPEED[name] * (arrives[name] === goal ? 1 : 1.7);
    },
    pause(on, why = 'paused') {
      if (s[why] === on) return;
      s[why] = on;
      const v = videos[s.coming ?? s.now];
      if (!v) return;
      if (stopped()) v.pause(); else if (!v.ended && !s.held) play(v);
    },
    // Called before every screen refresh; only paints when the film has a new picture.
    // Returns true once the cake is fully dressed.
    draw() {
      const v = videos[s.now];
      if (!v || v.readyState < 2) return false;
      const t = v.currentTime;
      const key = s.now + Math.floor(t * 24 + 0.01);
      if (key !== drawn) {
        const pouring = s.now === 'decor' ? t < 1.4 : s.now === 'decor-back' ? t > v.duration - 0.47 : true;
        try { paint(v, pouring ? 1 : 0); } catch { onFail(); return false; }
        if (!drawn) onFirstFrame();
        drawn = key;
      }
      return s.now === 'decor' && (v.ended || s.held);
    },
    stop() { Object.values(videos).forEach((v) => { v.onended = null; v.pause(); }); s.coming = null; s.over = true; },
  };
}
