const MT = {
  Negro: { c: [0.05, 0.052, 0.058], m: 0, r: 0.36 },
  Plata: { c: [0.78, 0.8, 0.84], m: 0.9, r: 0.27 },
  Blanco: { c: [0.9, 0.9, 0.92], m: 0, r: 0.3 },
  Gris: { c: [0.33, 0.34, 0.37], m: 0.2, r: 0.42 },
  Dorado: { c: [0.86, 0.74, 0.56], m: 0.85, r: 0.3 },
};
const RUB = { c: [0.02, 0.02, 0.024], m: 0, r: 0.6 },
  CHR = { c: [0.9, 0.9, 0.95], m: 1, r: 0.18 },
  LIME = { c: [0.78, 0.94, 0.19], m: 0, r: 0.4, em: [0.35, 0.5, 0.06] };
const nrm = (v) => {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  },
  cr = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
function lathe(pr, seg = 64) {
  const o = [],
    q = (p, t) => {
      const c = Math.cos(t),
        s = Math.sin(t);
      return [p[0] * c, p[0] * s, p[1], p[2] * c, p[2] * s, p[3]];
    };
  for (let i = 0; i < pr.length - 1; i++)
    for (let j = 0; j < seg; j++) {
      const t0 = (j / seg) * 6.2832,
        t1 = ((j + 1) / seg) * 6.2832,
        A = q(pr[i], t0),
        B = q(pr[i + 1], t0),
        C = q(pr[i + 1], t1),
        D = q(pr[i], t1);
      o.push(...A, ...B, ...C, ...A, ...C, ...D);
    }
  return o;
}
const ring = (R, r) =>
  lathe(
    Array.from({ length: 13 }, (_, i) => {
      const a = (i / 12) * 6.2832;
      return [R + r * Math.cos(a), r * Math.sin(a), Math.cos(a), Math.sin(a)];
    }),
    72,
  );
const cyl = (r, z0, z1, b = 0.02) =>
  lathe(
    [
      [0, z1, 0, 1],
      [r - b, z1, 0, 1],
      [r - b, z1, 0.7, 0.7],
      [r, z1 - b, 0.7, 0.7],
      [r, z1 - b, 1, 0],
      [r, z0 + b, 1, 0],
      [r, z0 + b, 0.7, -0.7],
      [r - b, z0, 0.7, -0.7],
      [r - b, z0, 0, -1],
      [0, z0, 0, -1],
    ],
    72,
  );
function rbox(w, h, d, r, n = 16) {
  const o = [],
    hf = [w / 2, h / 2, d / 2],
    hx = hf.map((x) => x - r),
    wp = (t) => Math.sin(t * 1.5708);
  for (let a = 0; a < 3; a++)
    for (const s of [-1, 1]) {
      const b = (a + 1) % 3,
        c = (a + 2) % 3,
        P = (i, j) => {
          const p = [0, 0, 0];
          p[a] = s * hf[a];
          p[b] = hf[b] * wp((i / n) * 2 - 1);
          p[c] = hf[c] * wp((j / n) * 2 - 1);
          const q = p.map((x, k) => Math.max(-hx[k], Math.min(hx[k], x))),
            nn = nrm(p.map((x, k) => x - q[k]));
          return [q[0] + nn[0] * r, q[1] + nn[1] * r, q[2] + nn[2] * r, ...nn];
        };
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++)
          o.push(
            ...P(i, j),
            ...P(i + 1, j),
            ...P(i + 1, j + 1),
            ...P(i, j),
            ...P(i + 1, j + 1),
            ...P(i, j + 1),
          );
    }
  return o;
}
function tube(C, n, rn, rb, seg = 12) {
  const o = [],
    rg = (i) => {
      const t = i / n,
        [p, N] = C(t),
        q = C(t + 0.0005)[0],
        T = nrm(q.map((x, k) => x - p[k])),
        B = nrm(cr(T, N)),
        r = [];
      for (let j = 0; j <= seg; j++) {
        const f = (j / seg) * 6.2832,
          c = Math.cos(f),
          s = Math.sin(f),
          nn = nrm([0, 1, 2].map((k) => (N[k] * c) / rn + (B[k] * s) / rb));
        r.push(
          [0, 1, 2].map((k) => p[k] + N[k] * rn * c + B[k] * rb * s).concat(nn),
        );
      }
      return r;
    };
  let a = rg(0);
  for (let i = 1; i <= n; i++) {
    const b = rg(i);
    for (let j = 0; j < seg; j++)
      o.push(...a[j], ...b[j], ...b[j + 1], ...a[j], ...b[j + 1], ...a[j + 1]);
    a = b;
  }
  return o;
}
function tf(a, { rx = 0, ry = 0, rz = 0, t = [0, 0, 0], s = 1 }) {
  const out = new Array(a.length),
    R = (v) => {
      let [x, y, z] = v,
        c = Math.cos(rx),
        n = Math.sin(rx);
      [y, z] = [y * c - z * n, y * n + z * c];
      c = Math.cos(ry);
      n = Math.sin(ry);
      [x, z] = [x * c + z * n, -x * n + z * c];
      c = Math.cos(rz);
      n = Math.sin(rz);
      [x, y] = [x * c - y * n, x * n + y * c];
      return [x, y, z];
    };
  for (let i = 0; i < a.length; i += 6) {
    const p = R(a.slice(i, i + 3)),
      n = R(a.slice(i + 3, i + 6));
    for (let k = 0; k < 3; k++) {
      out[i + k] = p[k] * s + t[k];
      out[i + 3 + k] = n[k];
    }
  }
  return out;
}
function model(sp) {
  const M = sp.m,
    o = [],
    add = (a, m, t) => o.push({ a: t ? tf(a, t) : a, ...m }),
    k = sp.k;
  if (k === "slab") {
    const [w, h, d] = sp.d;
    add(rbox(w, h, d, Math.min(0.1, d / 2.2)), M);
    add(ring(Math.min(w, h) * 0.3, 0.02), CHR, { t: [0, h * 0.08, d / 2] });
    add(rbox(0.22, 0.06, 0.07, 0.025), RUB, { t: [0, -h / 2, 0] });
  } else if (k === "wall") {
    add(rbox(0.8, 0.8, 0.5, 0.09), M);
    [-0.15, 0.15].forEach((x) =>
      add(rbox(0.05, 0.22, 0.03, 0.01), CHR, { t: [x, 0, -0.27] }),
    );
    [
      [-0.17, 0.1],
      [0.17, 0.1],
      [0, -0.1],
    ].forEach((p) =>
      add(rbox(0.2, 0.07, 0.03, 0.012), RUB, { t: [p[0], p[1], 0.25] }),
    );
  } else if (k === "disc") {
    add(cyl(0.9, -0.08, 0.08, 0.035), M);
    add(cyl(0.5, 0.08, 0.13, 0.02), CHR);
    add(ring(0.7, 0.018), LIME, { t: [0, 0, 0.08] });
  } else if (k === "mount") {
    add(cyl(0.62, -0.12, 0.04, 0.05), RUB);
    add(cyl(0.5, 0.04, 0.2, 0.04), M);
    add(ring(0.34, 0.02), CHR, { t: [0, 0, 0.2] });
  } else if (k === "plug") {
    add(cyl(0.4, -0.55, 0.3, 0.05), M);
    add(cyl(0.3, 0.3, 0.58, 0.03), CHR);
    add(ring(0.3, 0.014), LIME, { t: [0, 0, 0.3] });
    add(cyl(0.1, 0.58, 0.85, 0.01), RUB);
  } else if (k === "speaker") {
    add(
      lathe(
        Array.from({ length: 19 }, (_, i) => {
          const a = -1.5708 + (i / 18) * 3.1416;
          return [
            0.8 * Math.cos(a),
            0.8 * Math.sin(a),
            Math.cos(a),
            Math.sin(a),
          ];
        }),
        64,
      ),
      M,
    );
    add(ring(0.5, 0.02), LIME, { t: [0, 0, 0.62] });
  } else if (k === "buds") {
    add(rbox(1.3, 0.8, 0.55, 0.22), M, { t: [0, -0.2, -0.1] });
    [-0.35, 0.35].forEach((x) =>
      add(
        lathe(
          Array.from({ length: 15 }, (_, i) => {
            const a = -1.5708 + (i / 14) * 3.1416;
            return [
              0.17 * Math.cos(a),
              0.4 * Math.sin(a),
              Math.cos(a) / 0.17,
              Math.sin(a) / 0.4,
            ];
          }),
          32,
        ),
        CHR,
        { rx: 1.5708, t: [x, 0.5, 0.2] },
      ),
    );
  } else if (k === "band") {
    add(
      tube(
        (t) => {
          const a = t * 6.2832;
          return [
            [0.8 * Math.cos(a), 0.8 * Math.sin(a), 0],
            [Math.cos(a), Math.sin(a), 0],
          ];
        },
        96,
        0.05,
        0.32,
        16,
      ),
      { ...M, r: Math.max(M.r, 0.5) },
      { rx: 1.5708 },
    );
    add(rbox(0.1, 0.66, 0.12, 0.03), CHR, { t: [0.82, 0, 0] });
  } else if (k === "cable") {
    const c2 = sp.cab,
      R = c2 ? 0.3 : 0.6,
      L = c2 ? 1.7 : 0.7,
      tn = c2 ? 9 : 3,
      C = (t) => {
        const a = t * 6.2832 * tn;
        return [
          [R * Math.cos(a), R * Math.sin(a), (t - 0.5) * L * 2],
          [Math.cos(a), Math.sin(a), 0],
        ];
      };
    add(tube(C, c2 ? 260 : 150, 0.045, 0.045, 10), { ...M, m: 0, r: 0.55 });
    [0, 1].forEach((e) => {
      const p = C(e)[0],
        s = e ? 1 : -1;
      add(rbox(0.2, 0.34, 0.13, 0.04), RUB, {
        t: [p[0], p[1] + s * 0.28, p[2]],
      });
      add(rbox(0.13, 0.2, 0.06, 0.02), CHR, {
        t: [p[0], p[1] + s * 0.52, p[2]],
      });
    });
    o.forEach((p) => (p.a = tf(p.a, { ry: 1 })));
  } else {
    add(rbox(1.1, 0.6, 0.25, 0.1), M);
    add(cyl(0.18, 0.125, 0.2, 0.02), CHR, { t: [0.25, 0, 0] });
    add(ring(0.1, 0.012), LIME, { t: [-0.3, 0, 0.125] });
  }
  return o;
}
function spec(p) {
  const c = (p[3].split(" · ")[1] || "Negro").trim(),
    s = p[0],
    pre = s.slice(0, 3);
  let k = "slab",
    d = [0.7, 1.2, 0.14];
  if (pre === "PWB")
    d = /20000/.test(p[3])
      ? [0.9, 1.4, 0.3]
      : /10000/.test(p[3])
        ? [0.74, 1.3, 0.2]
        : [0.7, 1.2, 0.14];
  else if (s === "CRG-001" || s === "AUT-002") k = "disc";
  else if (s === "CRG-002") d = [0.6, 0.6, 0.3];
  else if (s === "CRG-003") k = "wall";
  else if (pre === "AUT") k = s === "AUT-003" ? "plug" : "mount";
  else if (pre === "CAB") k = "cable";
  else if (pre === "WEA") k = "band";
  else if (s === "AUD-001") k = "speaker";
  else if (s === "AUD-002") k = "buds";
  else if (pre === "MOT") k = "moto";
  return { k, d, m: MT[c] || MT.Negro, cab: s === "CAB-004" };
}
const VS3 =
  "attribute vec3 aP,aN;uniform mat3 uR;uniform mat4 uPj;uniform float uD;varying vec3 vW,vN;void main(){vec3 w=uR*aP;vW=w;vN=uR*aN;gl_Position=uPj*vec4(w-vec3(0.,0.,uD),1.);}";
const FS3 = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vW,vN;uniform vec3 uCol,uEm;uniform float uMet,uRou,uA,uB,uMix,uD;
float L(vec3 d,vec3 a,float k,float r){return pow(max(dot(d,normalize(a)),0.),mix(k,4.,r*r));}
vec3 rig(float id,vec3 d,float r){vec3 c;
 if(id<.5){c=vec3(.05,.052,.06)+.05*smoothstep(-1.,1.,d.y);c+=3.*L(d,vec3(0.,1.,.2),10.,r)+vec3(2.4,2.35,2.2)*L(d,vec3(-1.,.1,.3),9.,r)+vec3(1.1,1.5,1.9)*L(d,vec3(.8,.1,-.9),14.,r);}
 else if(id<1.5){vec3 sk=mix(vec3(.7,.82,.98),vec3(.25,.48,.9),smoothstep(0.,1.,d.y));c=mix(vec3(.3,.26,.2),sk,smoothstep(-.1,.1,d.y));c+=vec3(1.,.88,.68)*(30.*L(d,vec3(.5,.7,.5),300.,r)+.6*L(d,vec3(.5,.7,.5),8.,r));}
 else{c=mix(vec3(.01,.02,.06),vec3(.03,.05,.14),smoothstep(-.3,1.,d.y));float a=atan(d.z,d.x)*40.,h=fract(sin(floor(a)*43.7)*437.5);vec3 lc=h<.33?vec3(1.,.65,.25):(h<.66?vec3(.2,.9,1.):vec3(1.,.3,.8));c+=lc*step(.75,fract(h*7.))*exp(-pow((d.y+.04)*12.,2.))*(1.-r)*2.5+vec3(.7,.8,1.)*4.*L(d,vec3(-.4,.6,.5),200.,r);}
 return c;}
vec3 env(vec3 d,float r){return mix(rig(uA,d,r),rig(uB,d,r),uMix);}
vec3 kc(float id){return id<.5?vec3(2.2):(id<1.5?vec3(3.,2.7,2.2):vec3(.5,.6,1.));}
vec2 eb(float r,float nv){vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04),rr=r*c0+c1;float a=min(rr.x*rr.x,exp2(-9.28*nv))*rr.x+rr.y;return vec2(-1.04,1.04)*a+rr.zw;}
void main(){vec3 N=normalize(vN),V=normalize(vec3(0.,0.,uD)-vW);if(dot(N,V)<0.)N=-N;float nv=max(dot(N,V),.001),r=clamp(uRou,.05,1.);
 vec3 F0=mix(vec3(.04),uCol,uMet),al=uCol*(1.-uMet),Rv=reflect(-V,N);vec2 ab=eb(r,nv);
 vec3 c=env(N,1.)*al+env(Rv,r)*(F0*ab.x+ab.y);
 vec3 Lh=normalize(vec3(.5,.8,.7)),H=normalize(Lh+V);float nl=max(dot(N,Lh),0.),nh=max(dot(N,H),0.),a2=pow(r,4.),dd=nh*nh*(a2-1.)+1.,D=a2/(3.14159*dd*dd),k=(r+1.)*(r+1.)/8.,G=(nl/(nl*(1.-k)+k))*(nv/(nv*(1.-k)+k));
 vec3 F=F0+(1.-F0)*pow(1.-max(dot(H,V),0.),5.);
 c+=mix(kc(uA),kc(uB),uMix)*nl*(al/3.14159+D*G*F/max(4.*nl*nv,.01));
 c+=uEm;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
function Gl3(cv, sp) {
  const g = cv.getContext("webgl", { antialias: true, alpha: true });
  if (!g) return null;
  const mk = (t, s) => {
      const o = g.createShader(t);
      g.shaderSource(o, s);
      g.compileShader(o);
      return o;
    },
    pr = g.createProgram();
  g.attachShader(pr, mk(g.VERTEX_SHADER, VS3));
  g.attachShader(pr, mk(g.FRAGMENT_SHADER, FS3));
  g.linkProgram(pr);
  if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null;
  g.useProgram(pr);
  const parts = model(sp).map((p) => {
    const b = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, b);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array(p.a), g.STATIC_DRAW);
    return { ...p, b, n: p.a.length / 6 };
  });
  const U = (n) => g.getUniformLocation(pr, n),
    aP = g.getAttribLocation(pr, "aP"),
    aN = g.getAttribLocation(pr, "aN");
  g.enableVertexAttribArray(aP);
  g.enableVertexAttribArray(aN);
  g.enable(g.DEPTH_TEST);
  let yaw = 0.6,
    pit = 0.3,
    vy = 0,
    dr = false,
    idle = !RM,
    A = 0,
    B = 0,
    mx = 1,
    last = performance.now(),
    raf,
    lx = 0,
    lt = 0;
  cv.onpointerdown = (e) => {
    dr = true;
    idle = false;
    lx = e.clientX;
    lt = performance.now();
    cv.setPointerCapture(e.pointerId);
  };
  cv.onpointermove = (e) => {
    if (!dr) return;
    const t = performance.now(),
      dx = e.clientX - lx;
    yaw += dx * 0.008;
    pit = Math.max(-1.1, Math.min(1.1, pit + e.movementY * 0.006));
    vy = Math.max(
      -8,
      Math.min(8, (dx * 0.008) / Math.max((t - lt) / 1000, 0.008)),
    );
    lx = e.clientX;
    lt = t;
  };
  cv.onpointerup = cv.onpointercancel = () => {
    dr = false;
  };
  const fr = (t) => {
    const dt = Math.min((t - last) / 1000, 0.05);
    last = t;
    if (!dr) {
      yaw += vy * dt;
      vy *= Math.exp(-2.5 * dt);
      pit += (0.3 - pit) * (1 - Math.exp(-3 * dt));
      if (idle) yaw += 0.3 * dt;
    }
    if (mx < 1) {
      mx = Math.min(1, mx + dt / 0.7);
      if (mx >= 1) A = B;
    }
    let sc = Math.min(devicePixelRatio || 1, 2);
    const W = cv.clientWidth,
      H = cv.clientHeight;
    if (W * H * sc * sc > 2.6e6) sc = Math.sqrt(2.6e6 / (W * H));
    const w = Math.round(W * sc),
      h = Math.round(H * sc);
    if (!w || !h) {
      raf = requestAnimationFrame(fr);
      return;
    }
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    g.viewport(0, 0, w, h);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cx = Math.cos(pit),
      sx = Math.sin(pit),
      f = 1 / Math.tan(0.2618),
      as = w / h;
    g.uniformMatrix3fv(U("uR"), false, [
      cy,
      sx * sy,
      -cx * sy,
      0,
      cx,
      sx,
      sy,
      -sx * cy,
      cx * cy,
    ]);
    g.uniformMatrix4fv(U("uPj"), false, [
      f / as,
      0,
      0,
      0,
      0,
      f,
      0,
      0,
      0,
      0,
      -1.01005,
      -1,
      0,
      0,
      -0.201,
      0,
    ]);
    g.uniform1f(U("uD"), 3.6 * Math.max(1, 0.95 / as));
    g.uniform1f(U("uA"), A);
    g.uniform1f(U("uB"), B);
    g.uniform1f(U("uMix"), mx);
    parts.forEach((p) => {
      g.bindBuffer(g.ARRAY_BUFFER, p.b);
      g.vertexAttribPointer(aP, 3, g.FLOAT, false, 24, 0);
      g.vertexAttribPointer(aN, 3, g.FLOAT, false, 24, 12);
      g.uniform3fv(U("uCol"), p.c);
      g.uniform3fv(U("uEm"), p.em || [0, 0, 0]);
      g.uniform1f(U("uMet"), p.m);
      g.uniform1f(U("uRou"), p.r);
      g.drawArrays(g.TRIANGLES, 0, p.n);
    });
    raf = requestAnimationFrame(fr);
  };
  raf = requestAnimationFrame(fr);
  return {
    light: (i) => {
      A = mx < 1 ? B : B;
      B = i;
      mx = RM ? 1 : 0;
      if (RM) A = i;
    },
    nudge: (d) => {
      idle = false;
      vy += d * 5;
    },
    dispose: () => {
      cancelAnimationFrame(raf);
      cv.onpointerdown =
        cv.onpointermove =
        cv.onpointerup =
        cv.onpointercancel =
          null;
      const x = g.getExtension("WEBGL_lose_context");
      x && x.loseContext();
    },
  };
}
const V3B = ({ p }) =>
  h(
    BB,
    {
      cls: "sm ho v3b",
      "aria-label": "Ver " + p[2] + " " + p[4] + " en 3D",
      onClick: () => dispatchEvent(new CustomEvent("view3d", { detail: p[0] })),
    },
    "Ver en 3D",
  );
function Viewer({ cart, set, stepper }) {
  const [sku, setSku] = useState(null),
    [lt, setLt] = useState(0),
    [ok, setOk] = useState(true),
    cv = useRef(null),
    eng = useRef(null),
    cl = useRef(null),
    p = sku && P.find((x) => x[0] === sku);
  useEffect(() => {
    const f = (e) => {
        setSku(e.detail);
        setLt(0);
      },
      k = (e) => {
        if (e.key === "Escape") setSku(null);
      };
    addEventListener("view3d", f);
    addEventListener("keydown", k);
    return () => {
      removeEventListener("view3d", f);
      removeEventListener("keydown", k);
    };
  }, []);
  useEffect(() => {
    if (!p) return;
    document.documentElement.style.overflow = "hidden";
    const e = null;
    eng.current = e;
    setOk(false);
    cl.current && cl.current.focus();
    return () => {
      document.documentElement.style.overflow = "";
      e && e.dispose();
      eng.current = null;
    };
  }, [sku]);
  useEffect(() => {
    eng.current && eng.current.light(lt);
  }, [lt]);
  if (!p) return null;
  const LS = ["Estudio", "Luz de día", "Noche"],
    key = (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        eng.current && eng.current.nudge(e.key === "ArrowLeft" ? -1 : 1);
      }
    };
  return h(
    "div",
    {
      className: "v3",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": p[2] + " " + p[4] + " en 3D",
      onClick: (e) => e.target === e.currentTarget && setSku(null),
    },
    h(
      "div",
      { className: "v3p" },
      h(
        "div",
        { className: "stage3", "data-l": lt },
        [0, 1, 2].map((i) =>
          h("i", { key: i, className: "bl b" + i, "aria-hidden": "true" }),
        ),
        ok
          ? h("canvas", {
              ref: cv,
              className: "cv3",
              tabIndex: 0,
              role: "group",
              "aria-roledescription": "Visor 3D",
              "aria-label":
                "Modelo 3D de " +
                p[3] +
                ". Las flechas izquierda y derecha giran el producto.",
              onKeyDown: key,
            })
          : h(PhotoView, { p }),
        ok &&
          h("p", { className: "hint3" }, "Arrastra para girar · flechas ← →"),
      ),
      h(
        "div",
        { className: "v3i" },
        h(
          "button",
          {
            ref: cl,
            className: "btn o",
            onClick: () => setSku(null),
            style: { alignSelf: "flex-end" },
          },
          "Cerrar",
        ),
        h("p", { className: "v3b0" }, p[2] + " · " + p[4]),
        h("h3", null, p[3]),
        h("p", { className: "v3pr" }, money(p[5])),
        ok &&
          h(
            "fieldset",
            { className: "dock" },
            h("legend", null, "Iluminación"),
            LS.map((n, i) =>
              h(
                "label",
                { key: n },
                h("input", {
                  type: "radio",
                  name: "lt",
                  checked: lt === i,
                  onChange: () => setLt(i),
                }),
                h("span", null, n),
              ),
            ),
          ),
        h(
          "p",
          { className: "v3b0" },
          "Fotos reales del producto. Mueve el cursor o el dedo sobre la imagen para verlo en 3D.",
        ),
        h(
          "div",
          { style: { marginTop: "auto" } },
          cart[p[0]]
            ? h(
                "div",
                {
                  style: {
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  },
                },
                h("span", null, "En tu pedido"),
                stepper(p),
              )
            : h(
                BB,
                { cls: "blk lg", onClick: () => set(p[0], 1) },
                p[6] === "s" ? "Reservar" : "Agregar al pedido",
              ),
        ),
      ),
    ),
  );
}

function PhotoView({ p }) {
  const L = [IMG[p[0]], ...(IMGX[p[0]] || [])].filter(Boolean),
    [i, setI] = useState(0),
    [t, setT] = useState([0, 0]),
    r = useRef(null);
  useEffect(() => setI(0), [p[0]]);
  const mv = (e) => {
    const b = r.current.getBoundingClientRect();
    setT([
      ((e.clientX - b.left) / b.width - 0.5) * 36,
      -((e.clientY - b.top) / b.height - 0.5) * 24,
    ]);
  };
  return h(
    "div",
    {
      className: "fb3 ph",
      ref: r,
      style: { touchAction: "none" },
      onPointerMove: mv,
      onPointerLeave: () => setT([0, 0]),
    },
    L[i] &&
      h("img", {
        src: L[i],
        alt: p[3],
        style: {
          transform: `perspective(900px) rotateY(${t[0]}deg) rotateX(${t[1]}deg)`,
        },
      }),
    L.length > 1 &&
      h(
        "div",
        { className: "vw" },
        L.map((s, k) =>
          h(
            "button",
            {
              key: k,
              className: k === i ? "on" : "",
              onClick: () => setI(k),
              "aria-label": "Vista " + (k + 1),
            },
            h("img", { src: s, alt: "" }),
          ),
        ),
      ),
  );
}
