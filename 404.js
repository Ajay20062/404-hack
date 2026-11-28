(() => {
const HOME = "/";              // change to your homepage
const FALL_SECONDS = 4.04;     // of course
const $ = id => document.getElementById(id);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const framed = window.self !== window.top;
const canvas = $("sky");

/* the missing address */
let path = location.pathname;
if (framed || location.protocol === "file:" || path === "/" || /404(\.html)?$/.test(path)) path = "/the-page-you-wanted";
if (path.length > 48) path = path.slice(0, 47) + "…";
$("path").textContent = path; $("path2").textContent = path;

document.querySelectorAll("[data-home]").forEach(a => {
  a.href = HOME;
  a.addEventListener("click", e => {
    if (!framed) return;
    e.preventDefault();
    const msg = "Preview only: on your site this opens the homepage.";
    if (!$("other").hidden) $("note").textContent = msg;
    else { $("label").textContent = "Home works on a real site"; setTimeout(() => $("label").textContent = "Hold to fall in", 2200); }
  });
});

/* split text into letters so they can be eaten one by one */
function split(el) {
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 1) return walk(n);
    if (n.nodeType !== 3) return;
    const frag = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach(word => {
      if (!word) return;
      if (/^\s+$/.test(word)) return frag.append(" ");
      const w = document.createElement("span"); w.className = "w";
      for (const ch of word) { const c = document.createElement("span"); c.className = "c"; c.textContent = ch; w.append(c); }
      frag.append(w);
    });
    n.replaceWith(frag);
  });
  if (!el.dataset.label) el.dataset.label = el.textContent;
  walk(el);
}
document.querySelectorAll("[data-eat]").forEach(split);
let letters = [];
function measure() {
  const els = [...document.querySelectorAll("#front .c")];
  els.forEach(e => { e.style.transform = ""; e.style.opacity = ""; });
  letters = els.map(el => { const r = el.getBoundingClientRect(); return { el, x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
}

/* ---------- the black hole ---------- */
const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "high-performance" });
const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FS = `
precision highp float;
uniform vec2 uRes,uCenter,uLook; uniform float uUnit,uTime,uCam,uFall; uniform sampler2D uText;
const float F=1.6, START=28.0, PLANE=4.0, FAR=17.0;
float hash(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 stars(vec3 d){
 vec3 c=vec3(0.);
 for(int k=0;k<2;k++){
  vec3 p=d*(k==0?90.:190.); vec3 i=floor(p); float h=hash(i);
  if(h>.985){float s=smoothstep(.42,0.,length(fract(p)-.5));
   c+=s*mix(vec3(.65,.75,1.),vec3(1.,.85,.65),hash(i+7.))*(h-.985)*65.*(.75+.25*sin(uTime*2.+h*900.));}
 }
 return c;
}
void main(){
 vec2 uv=(gl_FragCoord.xy-uCenter)/uUnit;
 vec3 pos=vec3(0.,0.,uCam);
 vec3 vel=normalize(vec3(uv,-F));
 if(uCam>FAR){ float b=dot(pos,vel), c=dot(pos,pos)-FAR*FAR, q=b*b-c; if(q>0.) pos+=vel*(-b-sqrt(q)); }
 vec3 n=normalize(vec3(.19+uLook.x*.07,1.,.13+uLook.y*.08));
 vec3 e1=normalize(cross(n,vec3(0.,0.,1.))), e2=cross(n,e1);
 vec3 h=cross(pos,vel); float h2=dot(h,h);
 vec3 col=vec3(0.); float trans=1., side=dot(pos,n); bool eaten=false;
 for(int i=0;i<180;i++){
  float r=length(pos);
  if(r<1.){eaten=true;break;}
  if(r>FAR+.5 && dot(pos,vel)>0.) break;
  float dt=clamp(.085*(r-.75),.025,.9);
  vec3 prev=pos;
  vel+=-1.5*h2*pos/pow(r,5.)*dt;
  pos+=vel*dt;
  float s=dot(pos,n);
  if(s*side<0.){
   vec3 q=mix(prev,pos,side/(side-s)); float d=length(q);
   if(d>2.2 && d<8.2){
    float a=atan(dot(q,e2),dot(q,e1))+uTime*5./pow(d,1.5);
    float streak=noise(vec3(cos(a)*2.2,sin(a)*2.2,d*3.1))*.65+noise(vec3(cos(a)*5.,sin(a)*5.,d*8.))*.35;
    float edge=smoothstep(2.2,2.9,d)*(1.-smoothstep(4.6,8.2,d));
    float x=clamp((d-2.2)/5.,0.,1.);
    vec3 hot=mix(vec3(1.,.93,.78),vec3(1.,.55,.16),smoothstep(0.,.38,x));
    hot=mix(hot,vec3(.62,.12,.07),smoothstep(.38,1.,x));
    vec3 tang=normalize(cross(n,q));
    float beam=pow(clamp(1./(1.-.48*dot(tang,-normalize(vel))*sqrt(2.6/d)),.55,1.9),2.4);
    float alpha=clamp(edge*(.25+1.15*streak*streak),0.,.96);
    col+=trans*alpha*hot*beam*(.45+1.5*streak)*mix(1.5,.75,x);
    trans*=1.-alpha;
   }
  }
  side=s;
  if(trans<.03) break;
 }
 if(!eaten && length(pos)<2.4) eaten=true;
 if(!eaten){
  vec3 d=normalize(vel);
  vec3 bg=stars(d)+vec3(.012,.008,.026)*(1.+noise(d*3.));
  if(d.z<-.08){
   vec3 hit=pos+d*((-PLANE-pos.z)/d.z);
   vec2 s=hit.xy*F/(START+PLANE);
   vec2 t=(s*uUnit+uCenter)/uRes;
   if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){ vec4 tx=texture2D(uText,t); bg=mix(bg,vec3(.96,.93,.88),tx.a); }
  }
  col+=trans*bg;
 }
 col=mix(col,1.-exp(-col*1.35),smoothstep(.7,1.4,max(col.r,max(col.g,col.b))));
 col*=1.-uFall*.35*smoothstep(.3,1.3,length(uv));
 gl_FragColor=vec4(col,1.);
}`;

let prog, uni = {}, tex, ok = !!gl;
const textCanvas = document.createElement("canvas");
if (ok) {
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); ok = false; } return s; };
  prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  ok = ok && gl.getProgramParameter(prog, gl.LINK_STATUS);
}
if (ok) {
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  ["uRes","uCenter","uLook","uUnit","uTime","uCam","uFall","uText"].forEach(n => uni[n] = gl.getUniformLocation(prog, n));
  tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER, gl.LINEAR],[gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
    .forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
} else { $("fallback").hidden = false; canvas.style.background = "#030308"; }

let W = 0, H = 0, unit = 1, quality = 1;
const centerY = () => H * (H > W * 1.2 ? .38 : .39);
function layout() {
  W = canvas.clientWidth; H = canvas.clientHeight;
  unit = Math.min(W * .72, H * (H < 700 ? .66 : .82));
  if (ok) {
    const k = Math.min(devicePixelRatio || 1, 2);
    textCanvas.width = Math.min(2048, Math.round(W * k)); textCanvas.height = Math.min(2048, Math.round(H * k));
    const c = textCanvas.getContext("2d");
    c.scale(textCanvas.width / W, textCanvas.height / H);
    c.fillStyle = "#fff"; c.textAlign = "center";
    c.font = `900 ${unit * .6}px "Big Shoulders Display", Oswald, Impact, sans-serif`;
    const m = c.measureText("4"), y = centerY() + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    c.fillText("4", W / 2 - unit * .43, y); c.fillText("4", W / 2 + unit * .43, y);
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textCanvas);
    sizeCanvas();
  }
  measure();
}
function sizeCanvas() {
  const k = Math.min(devicePixelRatio || 1, 1.5) * quality;
  canvas.width = Math.round(W * k); canvas.height = Math.round(H * k);
  gl.viewport(0, 0, canvas.width, canvas.height);
}

/* ---------- sound: a drone that redshifts as you drop ---------- */
let ac, master, osc = [], filter, muted = false;
function audio() {
  if (ac) { ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ac = new AC(); master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
  filter = ac.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 200; filter.Q.value = 7; filter.connect(master);
  osc = [110, 111.3, 55].map(f => { const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.base = f; o.connect(filter); o.start(); return o; });
}
function drone(p) {
  if (!ac) return;
  const t = ac.currentTime;
  master.gain.setTargetAtTime(muted || p <= 0 || arrived ? 0 : .03 + .13 * p, t, .08);
  osc.forEach(o => o.frequency.setTargetAtTime(o.base * (1 - .72 * p), t, .06));
  filter.frequency.setTargetAtTime(200 + 1500 * p * p, t, .06);
}
function chime() {
  if (!ac || muted) return;
  [261.6, 329.6, 392, 523.3].forEach((f, i) => {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + .35 + i * .13;
    o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + 2.4);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 2.5);
  });
}
$("mute").addEventListener("click", () => {
  muted = !muted; $("mute").textContent = muted ? "Sound off" : "Sound on"; $("mute").setAttribute("aria-pressed", muted);
});

/* ---------- falling ---------- */
let p = 0, holding = false, heldAt = 0, arrived = false, last = performance.now(), time = 0, slow = 0, labelTimer;
const look = { x: 0, y: 0, tx: 0, ty: 0 };
function setHead(text) { const h = $("head"); h.textContent = text; h.dataset.label = text; split(h); measure(); }
function flashLabel(text) { clearTimeout(labelTimer); $("label").textContent = text; labelTimer = setTimeout(() => $("label").textContent = "Hold to fall in", 1800); }
function grab() {
  if (holding || arrived) return;
  if (p === 0) measure();
  audio(); holding = true; heldAt = performance.now();
  clearTimeout(labelTimer); $("label").textContent = "Keep holding"; $("say").textContent = "Falling. Keep holding.";
}
function release() {
  if (!holding) return;
  holding = false;
  if (performance.now() - heldAt < 300) flashLabel("Press and hold");
  else { flashLabel("You pulled free"); if (p > .45) setHead("So close."); $("say").textContent = "You pulled free."; }
}
canvas.addEventListener("pointerdown", e => { if (e.button === 0) { canvas.setPointerCapture(e.pointerId); grab(); } });
$("fall").addEventListener("pointerdown", e => { if (e.button === 0) { $("fall").setPointerCapture(e.pointerId); grab(); } });
["pointerup","pointercancel","blur"].forEach(t => addEventListener(t, release));
addEventListener("keydown", e => {
  const onFall = e.target === $("fall");
  if ((e.code === "Space" && (onFall || e.target === document.body)) || (e.key === "Enter" && onFall)) { e.preventDefault(); if (!e.repeat) grab(); }
});
addEventListener("keyup", e => { if (e.code === "Space" || e.key === "Enter") { if (holding) e.preventDefault(); release(); } });
addEventListener("contextmenu", e => e.preventDefault());
addEventListener("pointermove", e => { look.tx = e.clientX / innerWidth * 2 - 1; look.ty = e.clientY / innerHeight * 2 - 1; });

function arrive() {
  arrived = true; holding = false; drone(0); chime();
  document.body.classList.remove("falling");
  const o = $("other"); o.hidden = false; $("front").inert = true;
  $("note").textContent = "";
  o.getBoundingClientRect(); o.classList.add("open");
  setTimeout(() => $("found").focus({ preventScroll: true }), reduce ? 0 : 900);
}
$("again").addEventListener("click", () => {
  const o = $("other"); o.classList.remove("open");
  p = 0; paint(); $("front").inert = false; setHead("Back already?"); $("label").textContent = "Hold to fall in";
  setTimeout(() => { o.hidden = true; arrived = false; $("fall").focus({ preventScroll: true }); }, reduce ? 0 : 1100);
});
$("share").addEventListener("click", () => {
  const text = `I fell into a 404 and held on for ${FALL_SECONDS} seconds. Infinite time passed outside. Pages recovered: 0.`;
  const fail = () => { $("note").style.userSelect = "text"; $("note").textContent = text; };
  if (!navigator.clipboard) return fail();
  navigator.clipboard.writeText(text).then(() => $("note").textContent = "Fall report copied.", fail);
});

/* push every letter toward the hole, stretched along the line it falls on */
function paint() {
  const cx = W / 2, cy = centerY(), far = Math.hypot(W, H) * .65;
  for (const l of letters) {
    const dx = cx - l.x, dy = cy - l.y, d = Math.hypot(dx, dy);
    const delay = .06 + .5 * Math.min(1, d / far) + ((l.x * 7 + l.y * 3) % 17) / 220;
    const q = Math.max(0, Math.min(1, (p - delay) / .3)), e = q * q * q;
    if (!q) { l.el.style.transform = ""; l.el.style.opacity = ""; continue; }
    if (reduce) { l.el.style.opacity = 1 - q; continue; }
    const a = Math.atan2(dy, dx);
    l.el.style.transform = `translate(${dx * e}px,${dy * e}px) rotate(${a}rad) scale(${1 + 4 * q * (1 - q * .7)},${1 - .85 * q}) rotate(${-a}rad)`;
    l.el.style.opacity = 1 - e * e;
  }
  $("fall").firstElementChild.style.transform = `scaleX(${p})`;
  const r = 1 + 27 * Math.pow(1 - p, 2.2), rate = Math.sqrt(1 - 1 / r);
  $("dist").textContent = (r - 1).toFixed(2);
  $("dil").textContent = rate < .001 ? "∞" : (1 / rate).toFixed(2) + " s";
}

function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000, dt = Math.min(raw, .1); last = now;
  if (arrived) return;
  const before = p;
  p = Math.max(0, Math.min(1, p + (holding ? dt : -dt * 2.2) / FALL_SECONDS));
  if (p !== before) paint();
  document.body.classList.toggle("falling", p > 0);
  drone(p);
  if (ok) {
    time += dt * (reduce ? .15 : 1 + p * 3);
    look.x += (look.tx - look.x) * .04; look.y += (look.ty - look.y) * .04;
    const shake = reduce ? 0 : p * p * p * unit * .012;
    const k = canvas.width / W;
    gl.uniform2f(uni.uRes, canvas.width, canvas.height);
    gl.uniform2f(uni.uCenter, (W / 2 + Math.sin(now * .071) * shake) * k, (H - centerY() + Math.cos(now * .093) * shake) * k);
    gl.uniform2f(uni.uLook, reduce ? 0 : look.x, reduce ? 0 : look.y);
    gl.uniform1f(uni.uUnit, unit * k);
    gl.uniform1f(uni.uTime, time);
    gl.uniform1f(uni.uCam, 28 * Math.pow(1.9 / 28, Math.pow(p, 1.7)));
    gl.uniform1f(uni.uFall, p);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    /* trade resolution for frame rate on slower GPUs */
    slow = raw > .03 && raw < .5 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 30 && quality > .45) { quality *= .8; slow = 0; sizeCanvas(); }
  }
  if (p >= 1) arrive();
}

let resizeTimer;
addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(layout, 120); });
layout(); requestAnimationFrame(frame);
if (document.fonts) document.fonts.load('900 100px "Big Shoulders Display"').then(() => document.fonts.ready).then(layout, () => {});
})();
