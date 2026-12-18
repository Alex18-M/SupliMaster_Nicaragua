const S = { tg: [0.5, 0.3, 0.2], cur: [0.5, 0.3, 0.2], pk: -9 };
let redraw = () => {};

/* guilloché */
(() => {
  let d = "";
  for (let j = 0; j < 18; j++) {
    for (let i = 0; i <= 300; i++) {
      const a = (i / 300) * 6.2832,
        r =
          58 +
          26 * Math.sin(12 * a + 0.349 * j) * Math.cos(5 * a - 0.21 * j) +
          9 * Math.sin(31 * a + j);
      d +=
        (i ? "L" : "M") +
        (r * Math.cos(a)).toFixed(2) +
        " " +
        (r * Math.sin(a)).toFixed(2);
    }
    d += "Z";
  }
  $("gp").setAttribute("d", d);
})();

/* ríos de luz: puntos WebGL */
(() => {
  const cv = $("cv"),
    g = cv.getContext("webgl", { premultipliedAlpha: false });
  if (!g) return;
  const N = innerWidth < 700 ? 5000 : 14000,
    hero = cv.parentElement;
  const vs = `attribute vec4 a;uniform vec2 uR,p0,p1,p2,p3,uC;uniform float uT,uD,uK;uniform vec3 c0,c1,c2;varying vec3 vc;varying float va;
void main(){float ln=a.x<uC.x?0.:(a.x<uC.y?1.:2.);float sh=ln==0.?uC.x:(ln==1.?uC.y-uC.x:1.-uC.y);vec2 q=ln==0.?p1:(ln==1.?p2:p3);vc=ln==0.?c0:(ln==1.?c1:c2);
float t=fract(a.y+uT*(.05+.06*fract(a.y*13.7)));float dx=(q.x-p0.x)*.5;vec2 b1=p0+vec2(dx,0.),b2=q-vec2(dx,0.);float u=1.-t;
vec2 b=u*u*u*p0+3.*u*u*t*b1+3.*u*t*t*b2+t*t*t*q;float w=5.+46.*sqrt(max(sh,0.));b.y+=a.z*w*.5*pow(sin(3.14159*t),.6);
float pk=exp(-pow((t-uK)/.07,2.));gl_Position=vec4(b.x/uR.x*2.-1.,1.-b.y/uR.y*2.,0.,1.);gl_PointSize=(1.6+2.6*a.w)*uD*(1.+3.*pk);
va=smoothstep(0.,.05,t)*(1.-smoothstep(.93,1.,t))*(.45+.4*a.w)*(1.+pk);}`;
  const fs = `precision mediump float;varying vec3 vc;varying float va;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vc,va*smoothstep(1.,0.,d));}`;
  const sh = (t, s) => {
      const o = g.createShader(t);
      g.shaderSource(o, s);
      g.compileShader(o);
      return o;
    },
    pr = g.createProgram();
  g.attachShader(pr, sh(g.VERTEX_SHADER, vs));
  g.attachShader(pr, sh(g.FRAGMENT_SHADER, fs));
  g.linkProgram(pr);
  g.useProgram(pr);
  const A = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const gs = Math.max(
      -1,
      Math.min(
        1,
        Math.sqrt(-2 * Math.log(Math.random() || 1e-6)) *
          Math.cos(6.2832 * Math.random()) *
          0.5,
      ),
    );
    A.set([Math.random(), Math.random(), gs, Math.random()], i * 4);
  }
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, A, g.STATIC_DRAW);
  const al = g.getAttribLocation(pr, "a");
  g.enableVertexAttribArray(al);
  g.vertexAttribPointer(al, 4, g.FLOAT, false, 0, 0);
  g.enable(g.BLEND);
  const U = (n) => g.getUniformLocation(pr, n),
    pills = [...document.querySelectorAll(".pill")];
  const COL = {
    light: [
      [0.04, 0.34, 0.72],
      [0, 0.64, 0.6],
      [0.55, 0.75, 0],
    ],
    dark: [
      [0.44, 0.66, 1],
      [0.3, 1, 0.82],
      [0.78, 0.94, 0.19],
    ],
  };
  let last = performance.now();
  const draw = (now) => {
    const hr = hero.getBoundingClientRect();
    if (hr.bottom < 0 || hr.top > innerHeight) return;
    const dpr = Math.min(devicePixelRatio || 1, 2),
      W = hr.width,
      H = hr.height;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
    }
    g.viewport(0, 0, cv.width, cv.height);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT);
    const dk = document.documentElement.dataset.theme === "dark";
    g.blendFunc(g.SRC_ALPHA, dk ? g.ONE : g.ONE_MINUS_SRC_ALPHA);
    const k = RM ? 1 : 1 - Math.exp(-6 * Math.min((now - last) / 1000, 0.1));
    last = now;
    for (let i = 0; i < 3; i++) S.cur[i] += (S.tg[i] - S.cur[i]) * (RM ? 1 : k);
    const s = $("src").getBoundingClientRect(),
      pt = (r) => [r.left - hr.left, r.top + r.height / 2 - hr.top];
    g.uniform2f(U("uR"), W, H);
    g.uniform2fv(U("p0"), [s.right - hr.left, s.top + s.height / 2 - hr.top]);
    pills.forEach((p, i) =>
      g.uniform2fv(U("p" + (i + 1)), pt(p.getBoundingClientRect())),
    );
    const c = S.cur,
      tot = c[0] + c[1] + c[2];
    g.uniform2f(U("uC"), c[0] / tot, (c[0] + c[1]) / tot);
    g.uniform1f(U("uT"), RM ? 2.7 : now / 1000);
    g.uniform1f(U("uD"), dpr);
    g.uniform1f(U("uK"), RM ? -9 : (now - S.pk) / 1300 - 0.1);
    COL[dk ? "dark" : "light"].forEach((v, i) => g.uniform3fv(U("c" + i), v));
    g.drawArrays(g.POINTS, 0, N);
  };
  redraw = () => draw(performance.now());
  const loop = (n) => {
    draw(n);
    requestAnimationFrame(loop);
  };
  RM
    ? (redraw(), addEventListener("resize", redraw))
    : requestAnimationFrame(loop);
})();
