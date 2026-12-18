window.ProductExplorer = {
  mount(root) {
    const q = (s) => root.querySelector(s),
      qa = (s) => [...root.querySelectorAll(s)],
      cl = (v, a, b) => Math.min(b, Math.max(a, v)),
      ST = (a, b, x) => {
        x = cl((x - a) / (b - a), 0, 1);
        return x * x * (3 - 2 * x);
      },
      mx = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const rm = matchMedia("(prefers-reduced-motion:reduce)").matches,
      cv = q(".pe-cv"),
      view = q(".pe-view"),
      sel = q("#pe-p"),
      hsL = q(".pe-hs"),
      chs = qa(".pe-ch"),
      nav = q(".pe-nav"),
      fb = q(".pe-fb"),
      fin = q(".pe-fin"),
      bar = q(".pe-bar i"),
      dock = q(".pe-dock"),
      rs = [];
    const on = (t, e, f, o) => {
      t.addEventListener(e, f, o);
      rs.push(() => t.removeEventListener(e, f, o));
    };
    const LN = ["studio", "day", "night"],
      TT = [
        "Cada pieza, al descubierto",
        "Acabado que se nota",
        "Míralo por todos lados",
        "Pieza por pieza",
        "Un último vistazo atrás",
      ];
    const PW = [
        [0.6, 0.3, 3.6, 0.34, 0],
        [0.2, 0.12, 2.4, -0.34, 0],
        [1.57, 0.08, 3.5, 0.34, 0],
        [0.75, 0.25, 4.6, -0.3, 0],
        [3.6, 0.2, 3.5, 0.34, 0],
      ],
      PT = PW.map((a) => [a[0], a[1], a[2] * 1.7, 0, 0.62]);
    /* GL */
    let g = null,
      pr,
      loc = {};
    const mk = (t, s) => {
      const o = g.createShader(t);
      g.shaderSource(o, s);
      g.compileShader(o);
      return o;
    };
    try {
      g = cv.getContext("webgl", { antialias: true, alpha: true });
      if (g) {
        pr = g.createProgram();
        g.attachShader(
          pr,
          mk(
            g.VERTEX_SHADER,
            VS3.replace(
              "uniform mat3 uR;",
              "uniform mat3 uR;uniform vec3 uOff;",
            ).replace("uR*aP", "uR*(aP+uOff)"),
          ),
        );
        g.attachShader(pr, mk(g.FRAGMENT_SHADER, FS3));
        g.linkProgram(pr);
        if (!g.getProgramParameter(pr, g.LINK_STATUS)) g = null;
      }
    } catch (e) {
      g = null;
    }
    if (g) {
      g.useProgram(pr);
      [
        "uR",
        "uPj",
        "uD",
        "uA",
        "uB",
        "uMix",
        "uCol",
        "uEm",
        "uMet",
        "uRou",
        "uOff",
      ].forEach((n) => (loc[n] = g.getUniformLocation(pr, n)));
      loc.P = g.getAttribLocation(pr, "aP");
      loc.N = g.getAttribLocation(pr, "aN");
      g.enableVertexAttribArray(loc.P);
      g.enableVertexAttribArray(loc.N);
      g.enable(g.DEPTH_TEST);
    } else {
      cv.hidden = view.hidden = dock.hidden = true;
      fb.hidden = false;
    }
    /* estado */
    let p,
      sp,
      parts = [],
      hs = [],
      act = 0,
      run = false,
      raf = 0,
      last = 0,
      vis = true,
      drag = false,
      lx = 0,
      lt = 0,
      vy = 0,
      dy = 0,
      dp = 0,
      iy = 0,
      A = 0,
      B = 0,
      mxl = 1,
      f0,
      f1,
      fp = 1,
      open = null,
      PS = PW;
    const V = [...PW[0], 0],
      aspect = () => cv.clientWidth / Math.max(1, cv.clientHeight);
    const prog = () => {
      const r = root.getBoundingClientRect();
      return cl(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
    };
    const kick = () => {
      if (!run && vis) {
        run = true;
        last = performance.now();
        raf = requestAnimationFrame(fr);
      }
    };
    const R = (a, y, x) => {
      const cy = Math.cos(y),
        sy = Math.sin(y),
        cx = Math.cos(x),
        sx = Math.sin(x);
      return [
        cy * a[0] + sy * a[2],
        sx * sy * a[0] + cx * a[1] - sx * cy * a[2],
        -cx * sy * a[0] + sx * a[1] + cx * cy * a[2],
      ];
    };
    /* producto */
    function build() {
      parts.forEach((o) => g.deleteBuffer(o.b));
      parts = model(sp).map((o) => {
        const b = g.createBuffer();
        g.bindBuffer(g.ARRAY_BUFFER, b);
        g.bufferData(g.ARRAY_BUFFER, new Float32Array(o.a), g.STATIC_DRAW);
        const m = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
        for (let i = 0; i < o.a.length; i += 6)
          for (let k = 0; k < 3; k++) {
            m[k] = Math.min(m[k], o.a[i + k]);
            m[k + 3] = Math.max(m[k + 3], o.a[i + k]);
          }
        return { ...o, b, n: o.a.length / 6, m, body: o.c === sp.m.c };
      });
    }
    const offz = (o, i) =>
      V[5] * ((o.m[2] + o.m[5]) * 0.9 + (i - (parts.length - 1) / 2) * 0.28);
    function words() {
      const c = (p[3].split(" · ")[1] || "Negro").trim(),
        N = p[2] + " " + p[4],
        buy = `<button class="btn" data-a="buy">${p[6] === "s" ? "Reserva por " : "Pídelo por "}${money(p[5])}</button>`;
      const T = [
        `<p class="pe-k">${N}</p><h2>${TT[0]}</h2><p>${g ? "Gira el producto con el dedo o el mouse y baja para ver cómo está hecho antes de escogerlo." : "Fotos reales del producto: pasa el cursor o el dedo sobre la imagen para verlo en 3D, y baja para ver precio y detalles."}</p>${buy}<button class="btn o" data-a="pick">Elegir otro producto</button>`,
        `<h2>${TT[1]}</h2><p>Acércate a la superficie del ${N} y prueba otro acabado en el panel de abajo.</p>`,
        `<h2>${TT[2]}</h2><p>Una vista de lado para ver su grosor y sus proporciones.</p>`,
        `<h2>${TT[3]}</h2><p>Separamos las piezas del modelo para mostrar cómo se arma.</p>`,
        `<h2>${TT[4]}</h2><p>${p[3].split(" · ")[0]}. ${p[6] === "s" ? "Viene en camino: resérvalo desde ahora." : "Listo para pedir por WhatsApp."}</p>${buy}`,
      ];
      chs.forEach((e, i) => (e.innerHTML = T[i]));
      const n = parts.length,
        notes = [
          [
            "Acabado",
            `Color ${c.toLowerCase()}. Cambia el acabado en el panel para ver otras opciones.`,
          ],
          ["Marca y modelo", `${N}, de la línea ${p[1].toLowerCase()}.`],
          ["Piezas", `Este modelo se compone de ${n} piezas separadas.`],
          [
            "Parte trasera",
            "Así se ve por detrás. Las fotos del catálogo muestran el producto real.",
          ],
        ];
      hsL.innerHTML = "";
      hs = [
        [1, 0, "f"],
        [2, 0, "s"],
        [3, n - 1, "f"],
        [4, 0, "b"],
      ].map((d, j) => {
        const b = document.createElement("button"),
          c2 = document.createElement("div");
        b.className = "pe-h off";
        b.setAttribute("aria-expanded", "false");
        b.setAttribute("aria-label", "Detalle: " + notes[j][0].toLowerCase());
        b.setAttribute("aria-controls", "pe-n" + j);
        b.inert = true;
        c2.className = "pe-n";
        c2.id = "pe-n" + j;
        c2.hidden = true;
        c2.innerHTML = `<b>${notes[j][0]}</b>${notes[j][1]}`;
        hsL.append(b, c2);
        const m = g ? parts[d[1]].m : [0, 0, 0, 0, 0, 0],
          cx = (m[0] + m[3]) / 2,
          cy = (m[1] + m[4]) / 2,
          cz = (m[2] + m[5]) / 2,
          s = { ch: d[0], part: d[1], b, c: c2, x: 0, y: 0, ok: false };
        [s.a, s.n] =
          d[2] === "f"
            ? [
                [cx, cy, m[5]],
                [0, 0, 1],
              ]
            : d[2] === "s"
              ? [
                  [m[3], cy, cz],
                  [1, 0, 0],
                ]
              : [
                  [cx, cy, m[2]],
                  [0, 0, -1],
                ];
        b.onclick = () => {
          const o = open === s;
          shut();
          if (o) return;
          open = s;
          b.setAttribute("aria-expanded", "true");
          c2.hidden = false;
          place(s);
          kick();
        };
        return s;
      });
    }
    function place(s) {
      const W = cv.clientWidth,
        H = cv.clientHeight,
        l = s.x + 24 + 250 > W - 8 ? s.x - 24 - 250 : s.x + 24;
      s.c.style.left = Math.max(8, l) + "px";
      s.c.style.top = cl(s.y - 30, 8, H - 170) + "px";
    }
    function shut() {
      if (open) {
        open.b.setAttribute("aria-expanded", "false");
        open.c.hidden = true;
        open = null;
      }
    }
    function fins() {
      const L = [
        ...new Set([
          (p[3].split(" · ")[1] || "Negro").trim(),
          "Negro",
          "Plata",
          "Dorado",
        ]),
      ].filter((k) => MT[k]);
      fin.querySelectorAll("label").forEach((e) => e.remove());
      L.forEach((k, i) => {
        const l = document.createElement("label"),
          c = MT[k].c.map((v) => Math.round(cl(v, 0, 1) * 255));
        l.innerHTML = `<input type="radio" name="pe-f" value="${k}"${i ? "" : " checked"}><span><i class="dt" style="background:rgb(${c})"></i>${k}</span>`;
        fin.append(l);
      });
    }
    function load(sku) {
      p = P.find((x) => x[0] === sku);
      sp = spec(p);
      f0 = f1 = sp.m;
      fp = 1;
      shut();
      if (g) build();
      else fb.querySelector("img").src = IMG[sku] || "";
      fins();
      words();
      setAct(act, true);
      kick();
    }
    function setAct(a, f) {
      if (a === act && !f) return;
      if (a !== act) shut();
      act = a;
      chs.forEach((e, i) => {
        e.classList.toggle("on", i === a);
        e.inert = i !== a;
      });
      nav
        .querySelectorAll("button")
        .forEach((b, i) =>
          i === a
            ? b.setAttribute("aria-current", "step")
            : b.removeAttribute("aria-current"),
        );
    }
    /* bucle */
    function fr(t) {
      raf = 0;
      const dt = Math.min((t - last) / 1000 || 0.016, 0.05);
      last = t;
      PS = aspect() < 0.85 ? PT : PW;
      let c = prog() * 4;
      if (rm) c = Math.round(c);
      const i = Math.min(3, Math.floor(c)),
        f = c - i,
        tg = [
          ...mx(PS[i], PS[i + 1], ST(0.18, 0.82, f)),
          ST(2.4, 3.1, c) * (1 - ST(3.45, 3.95, c)),
        ],
        k = rm ? 1 : 1 - Math.exp(-7 * dt);
      let mv = 0;
      for (let j = 0; j < 6; j++) {
        const d = tg[j] - V[j];
        V[j] += d * k;
        mv = Math.max(mv, Math.abs(d));
      }
      if (!drag) {
        dy += vy * dt;
        vy *= Math.exp(-2.5 * dt);
        dp *= Math.exp(-3 * dt);
      }
      const idle = !rm && c < 0.3 && !drag;
      iy = idle ? iy + 0.3 * dt : iy * Math.exp(-3 * dt);
      if (mxl < 1) {
        mxl = Math.min(1, mxl + (rm ? 1 : dt / 0.7));
        if (mxl >= 1) A = B;
      }
      if (fp < 1) fp = Math.min(1, fp + (rm ? 1 : dt / 0.5));
      const moving =
        mv > 0.002 ||
        Math.abs(vy) > 0.01 ||
        drag ||
        mxl < 1 ||
        fp < 1 ||
        idle ||
        Math.abs(dp) > 0.003;
      bar.style.width = prog() * 100 + "%";
      setAct(Math.round(c));
      const W = cv.clientWidth,
        H = cv.clientHeight,
        as = W / H,
        yaw = V[0] + dy + iy,
        pit = V[1] + dp,
        uD = V[2],
        fo = 1 / Math.tan(0.2618),
        P8 = -V[3],
        P9 = -V[4];
      if (g) {
        let sc = Math.min(devicePixelRatio || 1, 2);
        if (W * H * sc * sc > 2.6e6) sc = Math.sqrt(2.6e6 / (W * H));
        const w = Math.round(W * sc),
          h = Math.round(H * sc);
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
          sx = Math.sin(pit);
        g.uniformMatrix3fv(loc.uR, false, [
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
        g.uniformMatrix4fv(loc.uPj, false, [
          fo / as,
          0,
          0,
          0,
          0,
          fo,
          0,
          0,
          P8,
          P9,
          -1.01005,
          -1,
          0,
          0,
          -0.201,
          0,
        ]);
        g.uniform1f(loc.uD, uD);
        g.uniform1f(loc.uA, A);
        g.uniform1f(loc.uB, B);
        g.uniform1f(loc.uMix, mxl);
        const m = mx(f0.c, f1.c, fp),
          mt = f0.m + (f1.m - f0.m) * fp,
          ro = f0.r + (f1.r - f0.r) * fp;
        parts.forEach((o, n) => {
          g.bindBuffer(g.ARRAY_BUFFER, o.b);
          g.vertexAttribPointer(loc.P, 3, g.FLOAT, false, 24, 0);
          g.vertexAttribPointer(loc.N, 3, g.FLOAT, false, 24, 12);
          g.uniform3fv(loc.uOff, [0, 0, offz(o, n)]);
          g.uniform3fv(loc.uCol, o.body ? m : o.c);
          g.uniform3fv(loc.uEm, o.em || [0, 0, 0]);
          g.uniform1f(loc.uMet, o.body ? mt : o.m);
          g.uniform1f(loc.uRou, o.body ? ro : o.r);
          g.drawArrays(g.TRIANGLES, 0, o.n);
        });
      }
      const set = mv < 0.01 && Math.abs(c - Math.round(c)) < 0.08;
      hs.forEach((s) => {
        let ok = false;
        if (g) {
          const o = parts[s.part],
            a = R([s.a[0], s.a[1], s.a[2] + offz(o, s.part)], yaw, pit),
            n = R(s.n, yaw, pit),
            vv = [-a[0], -a[1], uD - a[2]],
            l = Math.hypot(...vv),
            zc = a[2] - uD,
            w = -zc;
          s.x = ((((fo / as) * a[0] + P8 * zc) / w) * 0.5 + 0.5) * W;
          s.y = (0.5 - ((fo * a[1] + P9 * zc) / w) * 0.5) * H;
          s.ok = true;
          ok =
            set &&
            s.ch === act &&
            (n[0] * vv[0] + n[1] * vv[1] + n[2] * vv[2]) / l > 0.3;
        } else ok = false;
        s.b.classList.toggle("off", !ok);
        s.b.inert = !ok;
        if (!ok && open === s) shut();
        s.b.style.left = s.x + "px";
        s.b.style.top = s.y + "px";
        if (open === s) place(s);
      });
      if (moving && vis) raf = requestAnimationFrame(fr);
      else run = false;
    }
    /* entradas */
    sel.innerHTML = CGN.map(
      (c) =>
        `<optgroup label="${c}">` +
        P.filter((x) => CG(x) === c)
          .map(
            (x) =>
              `<option value="${x[0]}">${x[2]} ${x[4]} · ${x[3].split(" · ")[0].slice(0, 34)}${x[3].split(" · ")[1] ? " · " + x[3].split(" · ")[1] : ""}</option>`,
          )
          .join("") +
        "</optgroup>",
    ).join("");
    sel.value = "PWB-004";
    on(sel, "change", () => load(sel.value));
    on(view, "pointerdown", (e) => {
      drag = true;
      lx = e.clientX;
      lt = performance.now();
      view.setPointerCapture(e.pointerId);
      kick();
    });
    on(view, "pointermove", (e) => {
      if (!drag) return;
      const t = performance.now(),
        d = e.clientX - lx;
      dy += d * 0.008;
      dp = cl(dp + e.movementY * 0.006, -1, 1);
      vy = cl((d * 0.008) / Math.max((t - lt) / 1000, 0.008), -8, 8);
      lx = e.clientX;
      lt = t;
      kick();
    });
    on(view, "pointerup", () => {
      drag = false;
      kick();
    });
    on(view, "pointercancel", () => {
      drag = false;
      kick();
    });
    on(view, "keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        vy += (e.key === "ArrowLeft" ? -1 : 1) * 5;
        kick();
      }
    });
    on(document, "keydown", (e) => {
      if (e.key === "Escape" && open) {
        const b = open.b;
        shut();
        b.focus();
      }
    });
    on(dock, "change", (e) => {
      const t = e.target;
      if (t.name === "pe-l") {
        root.dataset.light = t.value;
        A = B;
        B = LN.indexOf(t.value);
        mxl = rm ? 1 : 0;
        if (rm) A = B;
      } else if (t.name === "pe-f") {
        const c = mx(f0.c, f1.c, fp);
        f0 = { c, m: f0.m + (f1.m - f0.m) * fp, r: f0.r + (f1.r - f0.r) * fp };
        f1 = MT[t.value];
        fp = rm ? 1 : 0;
      }
      kick();
    });
    on(root, "click", (e) => {
      const a = e.target.closest("[data-a]");
      if (!a) return;
      if (a.dataset.a === "buy")
        dispatchEvent(new CustomEvent("view3d", { detail: p[0] }));
      else sel.focus();
    });
    on(window, "scroll", kick, { passive: true });
    on(window, "resize", kick);
    TT.forEach((t, i) => {
      const b = document.createElement("button");
      b.setAttribute("aria-label", "Ir al capítulo: " + t);
      b.onclick = () => {
        const r = root.getBoundingClientRect();
        scrollTo({
          top: scrollY + r.top + ((r.height - innerHeight) * i) / 4 + 1,
          behavior: rm ? "auto" : "smooth",
        });
      };
      nav.append(b);
    });
    const io = new IntersectionObserver((es) => {
      vis = es[0].isIntersecting;
      if (vis) kick();
    });
    io.observe(root);
    load(sel.value);
    return () => {
      run = false;
      cancelAnimationFrame(raf);
      rs.forEach((f) => f());
      io.disconnect();
      hsL.innerHTML = "";
      if (g) {
        parts.forEach((o) => g.deleteBuffer(o.b));
        const x = g.getExtension("WEBGL_lose_context");
        x && x.loseContext();
      }
    };
  },
};
(() => {
  const r = document.getElementById("explorador");
  r && window.ProductExplorer.mount(r);
})();
