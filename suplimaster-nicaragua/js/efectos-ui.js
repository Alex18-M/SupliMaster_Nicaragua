const Beam = (() => {
  const NS = "http://www.w3.org/2000/svg",
    items = new Set(),
    vis = new WeakSet();
  let lap = 3.5,
    last = 0;
  const mk = (t, c) => {
    const e =
      t === "svg"
        ? document.createElementNS(NS, "svg")
        : document.createElement(t);
    e.setAttribute("class", c);
    if (t === "svg") e.setAttribute("aria-hidden", "true");
    return e;
  };
  const SEG = [
    [18, 0.42, 1, 1.5],
    [11, 0.78, 1, 1.5],
    [5.4, 0.95, 2, 1.5],
    [1.3, 1, 0, 2.2],
  ];
  const rc = (g, L, op, col, sw, k) => {
    const r = document.createElementNS(NS, "rect");
    r.setAttribute("class", "seg");
    r.setAttribute("pathLength", "100");
    r.setAttribute("stroke-dasharray", L + " " + (100 - L));
    r.setAttribute("stroke-width", sw * k);
    r.setAttribute("stroke-opacity", op);
    r.style.stroke = col ? "var(--c" + col + ")" : "var(--bh)";
    r.style.setProperty("--L", L);
    if (!col) r.setAttribute("stroke-linecap", "round");
    g.appendChild(r);
  };
  const fill = (sv, k, dual) => {
    for (let j = 0; j < (dual ? 2 : 1); j++) {
      const g = document.createElementNS(NS, "g");
      g.setAttribute("class", j ? "s2" : "s1");
      SEG.forEach((s) => rc(g, s[0], s[1], s[2], s[3], k));
      sv.appendChild(g);
    }
  };
  const fit = (el) => {
    const w = el.offsetWidth,
      h = el.offsetHeight;
    if (!w) return;
    const r0 = getComputedStyle(el).borderTopLeftRadius,
      m = Math.min(w, h);
    let r = r0.endsWith("%") ? (parseFloat(r0) / 100) * m : parseFloat(r0);
    r = Math.max(0, Math.min(r || 0, m / 2) - 0.75);
    el.querySelectorAll(":scope>svg").forEach((sv) => {
      sv.setAttribute("viewBox", `0 0 ${w} ${h}`);
      sv.querySelectorAll("rect").forEach((q) => {
        q.setAttribute("x", 0.75);
        q.setAttribute("y", 0.75);
        q.setAttribute("width", w - 1.5);
        q.setAttribute("height", h - 1.5);
        q.setAttribute("rx", r);
      });
    });
  };
  const io = new IntersectionObserver((es) =>
      es.forEach((e) =>
        e.isIntersecting ? vis.add(e.target) : vis.delete(e.target),
      ),
    ),
    ro = new ResizeObserver((es) => es.forEach((e) => fit(e.target)));
  const mount = (el) => {
    if (el.__b) return;
    if (!el.querySelector(":scope>.face")) {
      const lb = mk("span", "lb");
      while (el.firstChild) lb.appendChild(el.firstChild);
      el.append(mk("svg", "gl"), mk("span", "face"), mk("svg", "bm"), lb);
    }
    const d = el.hasAttribute("data-dual"),
      bm = el.querySelector(":scope>.bm");
    fill(el.querySelector(":scope>.gl"), 6, d);
    fill(bm, 1, d);
    bm.appendChild(document.createElementNS(NS, "rect")).setAttribute(
      "class",
      "ring",
    );
    el.__b = { p: Math.random() * 100, v: 1, k: +el.dataset.speed || 1 };
    items.add(el);
    io.observe(el);
    ro.observe(el);
    fit(el);
    if (RM) el.style.setProperty("--p", 30);
  };
  const tick = (t) => {
    const dt = Math.min((t - last) / 1000 || 0, 0.1);
    last = t;
    if (!RM)
      items.forEach((el) => {
        if (!el.isConnected) {
          items.delete(el);
          io.unobserve(el);
          ro.unobserve(el);
          return;
        }
        if (!vis.has(el)) return;
        const s = el.__b,
          hv = el.matches(":hover"),
          fo = el.matches(":focus-visible");
        if (el.classList.contains("ho") && !hv && !fo) return;
        const tg = el.disabled
          ? 0
          : el.getAttribute("aria-busy") === "true"
            ? 3.6
            : hv
              ? 2.4
              : 1;
        s.v += (tg - s.v) * (1 - Math.exp(-3 * dt));
        s.p = (s.p + ((100 * dt) / lap) * s.v * s.k) % 100;
        el.style.setProperty("--p", s.p.toFixed(2));
      });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return {
    mount,
    ref: (el) => {
      el && mount(el);
    },
    setLap: (v) => {
      lap = v;
    },
    refit: () => items.forEach(fit),
  };
})();

/* tema */
$("th").onclick = () => {
  const r = document.documentElement,
    d = r.dataset.theme === "dark";
  r.dataset.theme = d ? "light" : "dark";
  $("th").textContent = d ? "Modo oscuro" : "Modo claro";
  $("th").setAttribute("aria-pressed", String(!d));
  redraw();
};

/* brillo de paneles bajo el puntero */
document.addEventListener("pointermove", (e) => {
  const c = e.target.closest && e.target.closest(".card");
  if (c) {
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", e.clientX - r.left + "px");
    c.style.setProperty("--my", e.clientY - r.top + "px");
  }
});
