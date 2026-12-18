(() => {
  const cv = document.getElementById("fil"),
    html = document.documentElement,
    tb = document.getElementById("th");
  if (!cv) return;
  if (html.dataset.theme === "dark" && tb) {
    tb.textContent = "Modo claro";
    tb.setAttribute("aria-pressed", "true");
  }
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches,
    NS = 46,
    NP = 60,
    ss = (a, b, x) => {
      x = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return x * x * (3 - 2 * x);
    };
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    S = [];
  for (let i = 0; i < NS; i++)
    S.push({
      th: 0.04 + 0.78 * rnd(),
      a1: 0.03 + 0.05 * rnd(),
      f1: 1 + 1.6 * rnd(),
      p1: 6.28 * rnd(),
      s1: (0.25 + 0.3 * rnd()) * (rnd() < 0.5 ? -1 : 1),
      a2: 0.01 + 0.03 * rnd(),
      f2: 2.2 + 2 * rnd(),
      p2: 6.28 * rnd(),
      s2: (0.3 + 0.4 * rnd()) * (rnd() < 0.5 ? -1 : 1),
      w: 0.6 + 0.9 * rnd(),
      b: 0.55 + 0.45 * rnd(),
      pp: (i / NS) * 0.65 + rnd() * 0.35,
      ps: 0.12 + 0.2 * rnd(),
      ph: rnd() * 3,
      off: rnd() - 0.5,
    });
  const P = new Float32Array(NS * NP * 2),
    V = new Float32Array(NS * NP * 2),
    RS = new Float32Array(NS * NP * 2);
  let W = 0,
    H = 0,
    dpr = 1,
    ax = 0,
    ay = 0,
    as = 0.55,
    px = 0,
    py = 0,
    lm = -1e9,
    raf = 0,
    last = 0,
    pulses = [];
  const rest = (i, j, t) => {
    const s = S[i],
      u = j / (NP - 1),
      f = Math.pow(u, 0.7),
      fan = ss(0, 1, f),
      src =
        H * (0.22 + 0.012 * Math.sin(t * 0.2 + i)) +
        s.off * H * 0.02 * (1 - fan),
      y0 = src + (s.th * H - src) * fan;
    return [
      W * (-0.1 + 1.18 * u),
      y0 +
        H *
          fan *
          (s.a1 * Math.sin(s.f1 * 6.283 * u + s.p1 + t * s.s1) +
            s.a2 * Math.sin(s.f2 * 6.283 * u + s.p2 + t * s.s2)),
    ];
  };
  const fillRest = (t) => {
    for (let i = 0; i < NS; i++)
      for (let j = 0; j < NP; j++) {
        const r = rest(i, j, t),
          k = (i * NP + j) * 2;
        RS[k] = r[0];
        RS[k + 1] = r[1];
      }
  };
  const pcol = (t) => {
    const C = [
      [128, 230, 255],
      [46, 122, 255],
      [97, 87, 255],
      [26, 224, 191],
      [199, 240, 48],
    ];
    t = Math.min(0.999, Math.max(0, t)) * 4;
    const k = t | 0,
      f = t - k;
    return C[k].map((v, n) => v + (C[k + 1][n] - v) * f);
  };
  let gl = null,
    ctx = null,
    prog,
    buf,
    loc = {},
    arr = new Float32Array(NS * (2 * NP + 2) * 8);
  const PAL =
    "vec3 pal(float t){t=clamp(t,0.,.999)*4.;vec3 a=vec3(.5,.9,1.),b=vec3(.18,.48,1.),c=vec3(.38,.34,1.),d=vec3(.1,.88,.75),e=vec3(.78,.94,.19);return t<1.?mix(a,b,t):t<2.?mix(b,c,t-1.):t<3.?mix(c,d,t-2.):mix(d,e,t-3.);}";
  try {
    gl = cv.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
    });
    if (gl) {
      const sh = (t, x) => {
        const o = gl.createShader(t);
        gl.shaderSource(o, x);
        gl.compileShader(o);
        return o;
      };
      prog = gl.createProgram();
      gl.attachShader(
        prog,
        sh(
          gl.VERTEX_SHADER,
          "attribute vec2 aP,aN;attribute vec4 aV;uniform vec2 uR;uniform float uW,uA;varying float vS,vB;varying vec3 vC;" +
            PAL +
            "void main(){vec2 p=aP+aN*aV.x*(aV.w*uW+uA)*.5;gl_Position=vec4(p.x/uR.x*2.-1.,1.-p.y/uR.y*2.,0.,1.);vS=aV.x;vB=aV.z;vC=pal(aV.y);}",
        ),
      );
      gl.attachShader(
        prog,
        sh(
          gl.FRAGMENT_SHADER,
          "precision mediump float;varying float vS,vB;varying vec3 vC;uniform float uG,uK;void main(){float pr=exp(-2.6*vS*vS);vec3 c=mix(vC,vec3(1.),uK*pr)*vB*pr*uG;c=1.-exp(-1.25*c);gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}",
        ),
      );
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) gl = null;
    }
  } catch (e) {
    gl = null;
  }
  if (gl) {
    gl.useProgram(prog);
    ["uR", "uW", "uA", "uG", "uK"].forEach(
      (n) => (loc[n] = gl.getUniformLocation(prog, n)),
    );
    buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, arr.byteLength, gl.DYNAMIC_DRAW);
    [
      ["aP", 2, 0],
      ["aN", 2, 8],
      ["aV", 4, 16],
    ].forEach((a) => {
      const l = gl.getAttribLocation(prog, a[0]);
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, a[1], gl.FLOAT, false, 32, a[2]);
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
  } else ctx = cv.getContext("2d");
  function size() {
    W = innerWidth;
    H = innerHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    if (W * H * dpr * dpr > 2.6e6) dpr = Math.sqrt(2.6e6 / (W * H));
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    fillRest(0);
    if (!ax) {
      ax = W * 0.3;
      ay = H * 0.5;
    }
    if (!P[1] || true) {
      for (let k = 0; k < P.length; k++) P[k] = RS[k];
    }
    if (RM || !ctx === false) draw(0);
  }
  function step(dt, t) {
    const m = Math.min(W, H),
      sg = 0.22 * m * 0.6,
      h = dt / 2,
      dm = Math.exp(-4.2 * h);
    fillRest(t);
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < NS; i++) {
        for (let j = 0; j < NP; j++) {
          const d = (i * NP + j) * 2;
          if (j === 0 || j === NP - 1) {
            P[d] = RS[d];
            P[d + 1] = RS[d + 1];
            V[d] = V[d + 1] = 0;
            continue;
          }
          const dx = ax - P[d],
            dy = ay - P[d + 1],
            g = Math.exp(-(dx * dx + dy * dy) / (2 * sg * sg)) * as;
          V[d] += ((RS[d] - P[d]) * 9 + dx * 13 * g - dy * 2.6 * g) * h;
          V[d + 1] +=
            ((RS[d + 1] - P[d + 1]) * 9 + dy * 13 * g + dx * 2.6 * g) * h;
          V[d] *= dm;
          V[d + 1] *= dm;
          P[d] += V[d] * h;
          P[d + 1] += V[d + 1] * h;
        }
      }
    }
    for (let i = 0; i < NS; i++)
      for (let j = 1; j < NP - 1; j++) {
        const d = (i * NP + j) * 2,
          tx = P[d + 2] - P[d - 2],
          ty = P[d + 3] - P[d - 1],
          l = Math.hypot(tx, ty) || 1,
          ux = tx / l,
          uy = ty / l,
          lx = (P[d - 2] + P[d + 2]) / 2 - P[d],
          ly = (P[d - 1] + P[d + 3]) / 2 - P[d + 1],
          lo = lx * ux + ly * uy;
        P[d] += 0.25 * (lx - lo * ux) + 0.1 * lo * ux;
        P[d + 1] += 0.25 * (ly - lo * uy) + 0.1 * lo * uy;
      }
  }
  function draw(t) {
    if (gl) {
      gl.viewport(0, 0, cv.width, cv.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      let n = 0;
      const m = Math.min(W, H),
        ks = 2 * (0.07 * m) ** 2,
        A = arr;
      for (let i = 0; i < NS; i++) {
        const s = S[i],
          pos = RM ? 9 : (t * s.ps + s.ph) % 3;
        for (let j = 0; j < NP; j++) {
          const d = (i * NP + j) * 2,
            u = j / (NP - 1),
            pv = j ? d - 2 : d,
            nx = j < NP - 1 ? d + 2 : d,
            tx = P[nx] - P[pv],
            ty = P[nx + 1] - P[pv + 1],
            l = Math.hypot(tx, ty) || 1,
            x = P[d],
            y = P[d + 1];
          let b = s.b * Math.min(ss(0, 0.06, u), ss(1, 0.88, u));
          if (!RM) {
            const dx = x - ax,
              dy = y - ay;
            b += 1.5 * Math.exp(-(dx * dx + dy * dy) / ks) * as;
            if (pos < 1)
              b += 1.6 * Math.exp(-(((u - pos * 1.1 + 0.05) / 0.03) ** 2));
            for (const q of pulses) {
              const a = t - q.t;
              if (a < 2.2)
                b +=
                  1.4 *
                  Math.exp(
                    -(((Math.abs(x - q.x) - 0.55 * W * a) / (0.04 * W)) ** 2),
                  ) *
                  Math.max(0, 1 - a / 2);
            }
          }
          const pp = s.pp + u * 0.3,
            E = (sd) => {
              A[n++] = x;
              A[n++] = y;
              A[n++] = -ty / l;
              A[n++] = tx / l;
              A[n++] = sd;
              A[n++] = pp;
              A[n++] = b;
              A[n++] = s.w;
            };
          if (!j && i) E(-1);
          E(-1);
          E(1);
          if (j === NP - 1 && i < NS - 1) E(1);
        }
      }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, A.subarray(0, n));
      gl.uniform2f(loc.uR, W, H);
      gl.uniform1f(loc.uW, 9);
      gl.uniform1f(loc.uA, 3);
      gl.uniform1f(loc.uG, 0.1);
      gl.uniform1f(loc.uK, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, n / 8);
      gl.uniform1f(loc.uW, 2.4);
      gl.uniform1f(loc.uA, 0.8);
      gl.uniform1f(loc.uG, 0.8);
      gl.uniform1f(loc.uK, 0.35);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, n / 8);
    } else {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineJoin = "round";
      for (let i = 0; i < NS; i++) {
        const c = pcol(S[i].pp + 0.15)
          .map(Math.round)
          .join(",");
        ctx.strokeStyle = `rgba(${c},.75)`;
        ctx.shadowColor = `rgba(${c},.9)`;
        ctx.shadowBlur = 8;
        ctx.lineWidth = S[i].w;
        ctx.beginPath();
        for (let j = 0; j < NP; j++) {
          const d = (i * NP + j) * 2;
          j ? ctx.lineTo(RS[d], RS[d + 1]) : ctx.moveTo(RS[d], RS[d + 1]);
        }
        ctx.stroke();
      }
    }
  }
  const on = () => !document.hidden;
  function fr(now) {
    raf = 0;
    const t = now / 1000,
      dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    const pt = now - lm < 3500;
    const tx = pt ? px : W * (0.5 + 0.4 * Math.sin(t * 0.2)),
      ty = pt ? py : H * (0.5 + 0.22 * Math.sin(t * 0.37 + 1)),
      k = 1 - Math.exp(-(pt ? 9 : 1.6) * dt);
    ax += (tx - ax) * k;
    ay += (ty - ay) * k;
    as += ((pt ? 1 : 0.55) - as) * (1 - Math.exp(-3 * dt));
    pulses = pulses.filter((q) => t - q.t < 2.3);
    step(dt, t);
    draw(t);
    if (on()) raf = requestAnimationFrame(fr);
  }
  const kick = () => {
    if (!RM && !raf && on()) {
      last = performance.now();
      raf = requestAnimationFrame(fr);
    }
  };
  size();
  addEventListener("resize", () => {
    size();
    kick();
  });
  if (!RM) {
    const mv = (e) => {
      px = e.clientX;
      py = e.clientY;
      lm = performance.now();
    };
    addEventListener("pointermove", mv, { passive: true });
    addEventListener("pointerdown", mv, { passive: true });
    addEventListener(
      "click",
      (e) => {
        pulses.push({ x: e.clientX, t: performance.now() / 1000 });
        if (pulses.length > 6) pulses.shift();
      },
      { passive: true },
    );
    document.addEventListener("visibilitychange", kick);
    new MutationObserver(kick).observe(html, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    kick();
  }
})();
