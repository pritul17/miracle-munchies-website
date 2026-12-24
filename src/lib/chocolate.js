/* Molten chocolate that covers the screen and drains away. One WebGL picture, drawn fresh each frame.
   The surface is a height map: thick and flat inside, rounded at the edge, with a few slow ripples. Light comes
   from the same window as the rest of the site. */
const FRAG = `
precision highp float;
uniform vec2 r; uniform float t; uniform float px; uniform float m;
uniform sampler2D e;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
// the top edge, worked out once per frame in edge() below and read from a one-line picture
float at(float i){vec4 c=texture2D(e,vec2((i+.5)/256.,.5));return (c.r*65280.+c.g*255.)/65535.*6.-1.;}
float edge(float x){float i=clamp(x*r.y/r.x,0.,1.)*255.;float f=fract(i);return mix(at(floor(i)),at(min(floor(i)+1.,255.)),f);}
const float K=.010;
float inside(vec2 p){
  float top=p.y-edge(p.x), d=.16;
  if(top<.45){
    // nearest point on the edge, measured to the short straight pieces between samples
    float s=0.; vec2 a=vec2(p.x-.105,0.); a.y=edge(a.x);
    for(int i=1;i<=14;i++){vec2 b=vec2(p.x-.105+float(i)*.015,0.);b.y=edge(b.x);vec2 u=p-a,v=b-a;float l=length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.));s+=exp(-l/K);a=b;}
    d=min(-K*log(s*.5+1e-7),.16);
    if(top<0.) d=-abs(d); d=mix(d,.16,smoothstep(.2,.45,top));
  }
  // drops left behind, chasing the rest down
  for(int i=0;i<7;i++){float f=float(i);float x=h1(f*3.3+1.)*r.x/r.y;float go=max(0.,t-.36-.4*h1(f+7.));float y=-.12+go*go*(2.6+h1(f*5.)*1.4)+h1(f+2.)*.16;float w=.009+.015*h1(f+4.);
    vec2 q=p-vec2(x,y);q.y*=q.y<0.?.34:.9;float b=w-length(q);float hh=clamp(.5+.5*(b-d)/.03,0.,1.);d=mix(d,b,hh)+.03*hh*(1.-hh);}
  return d;
}
float height(vec2 p){
  float R=.060, d=inside(p), k=1.-exp(-max(d,0.)/R*1.9);
  float dome=sqrt(max(0.,1.-(1.-k)*(1.-k)))*R*.9;
  vec2 q=p+vec2(0.,-m); q.x+=(n2(q*vec2(1.6,1.1)+7.)-.5)*.35;
  float w=n2(q*vec2(3.1,.95))*.060+n2(q*vec2(6.5,1.7)+4.)*.026;
  return dome+w*k;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y)/r.y;
  float d=inside(p); float a=smoothstep(0.,px*1.6,d);
  if(a<=0.){gl_FragColor=vec4(0.);return;}
  float o=.0045; float h=height(p);
  vec3 n=normalize(vec3(h-height(p+vec2(o,0.)),h-height(p+vec2(0.,o)),o*.8));
  vec3 v=vec3(0.,0.,1.); vec3 rf=reflect(-v,n);
  // a tall window up to the left with a bar across it, and a soft rose room
  vec2 w=rf.xy/(abs(rf.z)+.35); vec2 c=w-vec2(-.40,-.22);
  float win=smoothstep(.19,.05,abs(c.x))*smoothstep(.62,.12,abs(c.y)); win*=win*(1.6-.9*smoothstep(-.4,.4,c.y));
  float soft=smoothstep(.75,.0,length(c*vec2(1.,.7)));
  float rim=smoothstep(.25,1.15,w.x)*.35+smoothstep(.2,1.2,-w.y)*.18;
  float fr=.045+.955*pow(1.-max(n.z,0.),4.);
  float df=max(dot(n,normalize(vec3(-.45,-.6,.75))),0.);
  vec3 col=mix(vec3(.085,.028,.020),vec3(.300,.118,.075),df*df);
  col+=vec3(1.,.93,.86)*(win*(.42+fr)+soft*soft*.075)+vec3(.85,.42,.46)*rim*(fr*1.1+.05);
  col*=.72+.28*smoothstep(0.,.03,d);
  gl_FragColor=vec4(pow(col,vec3(.88))*a,a);
}`;
/* How far down the top edge has slid, across the width. Every stretch lets go at its own moment and a few runs
   hang on longest; blurring it afterwards keeps the shapes round, the way something thick would pull. */
const hash = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const noise = (x) => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return hash(i) * (1 - k) + hash(i + 1) * k; };
const N = 256;
function edge(t, wide, out) {
  const raw = new Float32Array(N), step = wide / (N - 1), reach = Math.max(2, Math.round(0.05 / step));
  for (let i = 0; i < N; i++) {
    const x = i * step;
    const hold = 0.6 * noise(x * 1.9 + 3) + 0.4 * noise(x * 4.6 + 9), run = noise(x * 5.2 + 23) ** 3 * 0.5;
    const k = Math.max(0, t - hold * 0.4 - run * 0.5);
    raw[i] = -0.2 + k * k * 3.1 + k * 0.3;
  }
  for (let i = 0; i < N; i++) {
    let s = 0, w = 0;
    for (let j = -reach * 2; j <= reach * 2; j++) { const g = Math.exp(-(j * j) / (reach * reach)); s += raw[Math.min(N - 1, Math.max(0, i + j))] * g; w += g; }
    const v = Math.round(Math.min(1, Math.max(0, (s / w + 1) / 6)) * 65535);
    out[i * 4] = v >> 8; out[i * 4 + 1] = v & 255; out[i * 4 + 3] = 255;
  }
}
const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

export default function pour(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(p, 'a');
  gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const at = (n) => gl.getUniformLocation(p, n);
  const [r, t, px, m] = [at('r'), at('t'), at('px'), at('m')];
  const line = new Uint8Array(N * 4);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  return (time, slid) => {
    const k = Math.min(devicePixelRatio || 1, 1.5) * Math.min(1, 900 / innerHeight);
    const w = Math.round(innerWidth * k), h = Math.round(innerHeight * k);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    edge(time, w / h, line);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, line);
    gl.uniform2f(r, w, h); gl.uniform1f(t, time); gl.uniform1f(m, slid); gl.uniform1f(px, 1 / h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
