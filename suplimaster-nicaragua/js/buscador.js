const nz = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
const brRe = (k) =>
  k === "Genérico" ? /generic|otras marcas|sin marca/ : new RegExp(nz(k));
const CK = [
  ["Auto", /\bauto|carro|vehicul/],
  ["Cargadores", /cargador|estacion/],
  ["Power banks", /power ?bank|bateria/],
  ["Cables", /cable/],
  ["Wearables", /pulsera|reloj|wearable|ecg/],
  ["Moto", /moto|casco/],
  ["Audio", /audio|audifon|parlante|bocina|auricular/],
];
const STOP = new Set(
  "de del la las el los un una que hay para por con en y o a al me muestra dame quiero busco necesito producto productos todo todos tienen ver lo mas menos mejor algo marca marcas".split(
    " ",
  ),
);
const PQ = ["Power banks", "Accesorios para el auto", "Pulsera inteligente"],
  SUG = [
    ["Power banks de Lisen", "Capacidad, colores y precios"],
    ["Accesorios para el auto bajo C$700", "Soportes, cargadores y cables"],
    ["Lo que viene en camino", "Productos que puedes reservar"],
  ];
const esc = (s) =>
  s.replace(
    /[&<>*]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "*": "" })[c],
  );
function search(q) {
  const t = nz(q),
    f = [];
  let it = P.slice(),
    rest = t,
    sort = 0;
  if (/^(hola|buenas|ayuda|que puedes|que haces|como funciona)/.test(t))
    return { kind: "help" };
  let m = t.match(
    /(?:menos de|bajo|hasta|maximo|menor a|debajo de)\s*c?\$?\s*(\d[\d,.]*)/,
  );
  if (m) {
    const v = +m[1].replace(/\D/g, "");
    it = it.filter((p) => p[5] <= v);
    f.push("por menos de **" + money(v) + "**");
    rest = rest.replace(m[0], "");
  }
  m = t.match(/(?:mas de|desde|mayor a|minimo)\s*c?\$?\s*(\d[\d,.]*)/);
  if (m) {
    const v = +m[1].replace(/\D/g, "");
    it = it.filter((p) => p[5] >= v);
    f.push("desde **" + money(v) + "**");
    rest = rest.replace(m[0], "");
  }
  const bs = BRS.filter((b) => brRe(b).test(t));
  if (bs.length) {
    it = it.filter((p) => bs.includes(p[2]));
    f.push("de **" + bs.map((b) => NM[b] || b).join(" y ") + "**");
    bs.forEach((b) => (rest = rest.replace(brRe(b), "")));
  } else if (/\bmarcas\b/.test(t)) return { kind: "brands" };
  const cs = CK.filter((c) => c[1].test(t));
  if (cs.length) {
    it = it.filter((p) => cs.some((c) => c[1].test(nz(p[1] + " " + p[3]))));
    f.push("en **" + cs.map((c) => c[0]).join(" y ") + "**");
    cs.forEach((c) => (rest = rest.replace(c[1], "")));
  }
  if (/en camino|proximamente|reserv/.test(t)) {
    it = it.filter((p) => p[6] === "s");
    f.push("**en camino**");
    rest = rest.replace(/en camino|proximamente|reserv\w*/g, "");
  } else if (/disponible|en stock|ya llegaron/.test(t)) {
    it = it.filter((p) => p[6] !== "s");
    f.push("**disponibles ahora**");
    rest = rest.replace(/disponibles?|en stock|ya llegaron/g, "");
  }
  if (/barat|econom|menor precio/.test(t)) {
    sort = 1;
    rest = rest.replace(/barat\w*|econom\w*|menor precio/g, "");
  } else if (/\bcar[oa]s?\b|premium|costos/.test(t)) {
    sort = -1;
    rest = rest.replace(/\bcar[oa]s?\b|premium|costos\w*/g, "");
  }
  const tk = (rest.match(/[a-z0-9+]{3,}/g) || []).filter((w) => !STOP.has(w));
  tk.forEach((w) => {
    const s = w.replace(/(es|s)$/, "");
    it = it.filter((p) => nz(p.slice(0, 5).join(" ")).includes(s));
  });
  if (tk.length) f.push("con **" + tk.join(" ") + "**");
  if (sort) it.sort((a, b) => (a[5] - b[5]) * sort);
  return { kind: "res", it, f };
}
function reply(r, q) {
  if (r.kind === "help")
    return "Soy el buscador de SUPLIMASTER. Escribe una marca, una categoría o un presupuesto y filtro el catálogo por ti.\n- **Marca:** Lisen o Phoenicia\n- **Categoría:** cables, power banks, para el auto\n- **Presupuesto:** cargadores bajo C$1,000\nPuedes combinar todo en una sola frase.";
  if (r.kind === "brands")
    return (
      `Hay **${BRS.length} marcas** en el catálogo:\n` +
      BRS.map(
        (b) =>
          `- **${NM[b] || b}:** ${P.filter((p) => p[2] === b).length} productos`,
      ).join("\n") +
      "\nEscribe el nombre de una marca para ver sus productos."
    );
  const n = r.it.length;
  if (!n)
    return `No encontré productos para **${esc(q)}**. Prueba con una marca (${BRS.map((b) => NM[b] || b).join(", ")}), una categoría como cables o power banks, o un presupuesto como bajo C$500.`;
  const L = r.it.slice().sort((a, b) => a[5] - b[5]);
  let s = `Encontré **${n} ${n === 1 ? "producto" : "productos"}**${r.f.length ? " " + r.f.join(" ") : ""}.`;
  if (n > 1)
    s += `\n- **Más económico:** ${L[0][2]} ${L[0][4]}, ${money(L[0][5])}\n- **Más costoso:** ${L[n - 1][2]} ${L[n - 1][4]}, ${money(L[n - 1][5])}`;
  if (r.it.some((p) => p[6] === "s"))
    s += "\nLos marcados En camino se pueden reservar.";
  return (
    s +
    "\nAgrega los que quieras a tu pedido o refina con los filtros de abajo."
  );
}
function chips(r, q) {
  const c = [],
    t = nz(q);
  if (r.kind !== "res" || r.it.length < 2) return (c, c);
  const it = r.it;
  [...new Set(it.map((p) => p[2]))]
    .filter((b) => !brRe(b).test(t))
    .forEach((b) => c.push({ l: NM[b] || b, x: NM[b] || b }));
  if (!CK.some((k) => k[1].test(t)))
    [...new Set(it.map((p) => p[1]))].forEach((k) => c.push({ l: k, x: k }));
  if (!/menos de|bajo|hasta/.test(t))
    [500, 1500]
      .filter((v) => it.some((p) => p[5] <= v) && it.some((p) => p[5] > v))
      .forEach((v) =>
        c.push({ l: "Menos de " + money(v), x: "menos de " + v }),
      );
  if (!/barat/.test(t))
    c.push({ l: "Más económicos primero", x: "mas baratos" });
  return c.slice(0, 9);
}
function fmt(md) {
  let o = "",
    u = false;
  const W = (s) =>
    s
      .split("**")
      .map((q, i) =>
        q
          .split(/(\s+)/)
          .map((x) =>
            /^\s*$/.test(x)
              ? x
              : `<span class="w">${i % 2 ? "<b>" + esc(x) + "</b>" : esc(x)}</span>`,
          )
          .join(""),
      )
      .join("");
  md.split("\n")
    .filter(Boolean)
    .forEach((l) => {
      const b = l.startsWith("- ");
      if (b && !u) o += "<ul>";
      if (!b && u) o += "</ul>";
      u = b;
      o += b ? `<li>${W(l.slice(2))}</li>` : `<p>${W(l)}</p>`;
    });
  return o + (u ? "</ul>" : "");
}
let UID = 0;
function Ans({ m, log, cart, set, stepper, ask, onDone, reg, retry }) {
  const r = m.res,
    steps =
      r.kind === "res"
        ? [
            "Buscando entre " + P.length + " productos",
            "Aplicando los filtros de tu frase",
            r.it.length +
              (r.it.length === 1 ? " coincidencia" : " coincidencias"),
          ]
        : ["Leyendo tu pregunta", "Preparando la respuesta"];
  const [st, setSt] = useState(RM ? "type" : "think"),
    [k, setK] = useState(0),
    [stp, setStp] = useState(false),
    ref = useRef(null),
    html = useMemo(() => fmt(reply(r, m.t)), []);
  useEffect(() => {
    if (!m.ready || st !== "think") return;
    if (k >= steps.length) {
      setSt("type");
      return;
    }
    const t = setTimeout(() => setK(k + 1), 650);
    return () => clearTimeout(t);
  }, [m.ready, k, st]);
  useEffect(() => {
    if (st !== "type" || !m.ready) return;
    const root = ref.current,
      ws = [...root.querySelectorAll(".w")];
    let i = 0,
      id;
    const fin = () => {
      reg.current = null;
      setSt("done");
      onDone();
    };
    const go = () => {
      if (i >= ws.length) return fin();
      const lg = log.current,
        s = lg.scrollHeight - lg.scrollTop - lg.clientHeight < 140;
      ws[i++].classList.add("on");
      if (s) lg.scrollTop = lg.scrollHeight;
      id = setTimeout(go, 16 + Math.random() * 30);
    };
    reg.current = () => {
      clearTimeout(id);
      ws.slice(i).forEach((w) => w.remove());
      root.insertAdjacentHTML("beforeend", '<p class="stp">Detenido</p>');
      setStp(true);
      fin();
    };
    if (RM) {
      ws.forEach((w) => w.classList.add("on"));
      fin();
    } else go();
    return () => clearTimeout(id);
  }, [st, m.ready]);
  const done = st === "done",
    secs = Math.max(1, Math.round(steps.length * 0.65));
  return h(
    "div",
    { className: "row a" },
    st === "think"
      ? h(
          "div",
          { className: "think" },
          h("i", { className: "pd" }),
          h(
            "span",
            { className: "shim" },
            steps[Math.min(k, steps.length - 1)],
          ),
        )
      : h(
          "details",
          { className: "det" },
          h("summary", null, "Pensamiento para " + secs + " s"),
          h(
            "ul",
            null,
            steps.map((x) => h("li", { key: x }, x)),
          ),
        ),
    st !== "think" &&
      h("div", {
        className: "ans",
        ref,
        "aria-busy": st === "type",
        dangerouslySetInnerHTML: { __html: html },
      }),
    done && h("p", { className: "sr", role: "status" }, "Respuesta lista"),
    done &&
      !stp &&
      r.kind === "res" &&
      r.it.length > 0 &&
      h(
        "div",
        { className: "rv2" },
        h(
          "div",
          { className: "res" },
          r.it
            .slice(0, 8)
            .map((p) =>
              h(
                "div",
                { className: "glass rc", key: p[0] },
                h(
                  "div",
                  { className: "pi" },
                  p[6] &&
                    h(
                      "span",
                      { className: "tag" + (p[6] === "l" ? " l" : "") },
                      p[6] === "s" ? "En camino" : "Pocas unidades",
                    ),
                  h(V3B, { p }),
                  IMG[p[0]] &&
                    h("img", { src: IMG[p[0]], alt: p[2] + " " + p[3] }),
                ),
                h("div", { className: "pn" }, p[2] + " · " + p[3]),
                h(
                  "div",
                  { className: "pb" },
                  h("b", null, money(p[5])),
                  cart[p[0]]
                    ? stepper(p)
                    : h(
                        BB,
                        { cls: "sm ho", onClick: () => set(p[0], 1) },
                        p[6] === "s" ? "Reservar" : "Agregar",
                      ),
                ),
              ),
            ),
        ),
        r.it.length > 8 &&
          h(
            "p",
            { className: "hint2" },
            "Mostrando 8 de " + r.it.length + ". Afina con los filtros.",
          ),
        h(
          "div",
          { className: "fl" },
          chips(r, m.t).map((c) =>
            h("button", { key: c.l, onClick: () => ask(m.t + " " + c.x) }, c.l),
          ),
        ),
      ),
    done &&
      h(
        "div",
        { className: "acts" },
        h(
          BB,
          {
            cls: "sm ho",
            onClick: () =>
              navigator.clipboard &&
              navigator.clipboard
                .writeText(ref.current.innerText)
                .catch(() => {}),
          },
          "Copiar",
        ),
        h(
          BB,
          { cls: "sm ho", onClick: () => retry(m.id) },
          "Intentar de nuevo",
        ),
      ),
  );
}
function Assistant({ cart, set, stepper }) {
  const [fresh, setFresh] = useState(true),
    [msgs, setMsgs] = useState([]),
    [val, setVal] = useState(""),
    [busy, setBusy] = useState(false);
  const log = useRef(null),
    ta = useRef(null),
    reg = useRef(null);
  const vt = (fn) => {
    if (document.startViewTransition && !RM) {
      const v = document.startViewTransition(() => ReactDOM.flushSync(fn));
      return v;
    }
    fn();
    return null;
  };
  const ask = (t) => {
    t = t.trim();
    if (!t || busy) return;
    setVal("");
    if (ta.current) ta.current.style.height = "auto";
    const id = ++UID,
      rd = () =>
        setMsgs((ms) =>
          ms.map((x) => (x.id === id ? { ...x, ready: true } : x)),
        );
    const go = () => {
      setFresh(false);
      setMsgs((ms) => [
        ...ms,
        { r: "u", t, id: "u" + id },
        { r: "a", t, id, res: search(t), ready: false },
      ]);
      setBusy(true);
    };
    const v = fresh ? vt(go) : (go(), null);
    v ? v.updateCallbackDone.then(rd) : rd();
  };
  const reset = () => {
    reg.current && reg.current();
    vt(() => {
      setFresh(true);
      setMsgs([]);
      setBusy(false);
    });
  };
  const retry = (id) => {
    if (busy) return;
    setMsgs((ms) =>
      ms.map((x) => (x.id === id ? { ...x, id: ++UID, ready: true } : x)),
    );
    setBusy(true);
  };
  useEffect(() => {
    const f = (e) => {
      $("buscar").scrollIntoView({ behavior: RM ? "auto" : "smooth" });
      ask(PQ[e.detail]);
    };
    addEventListener("brand", f);
    return () => removeEventListener("brand", f);
  });
  return h(
    "section",
    {
      id: "buscar",
      className: "ai" + (fresh ? " fresh" : " chat") + (busy ? " busy" : ""),
      "aria-label": "Buscador de productos",
    },
    h(
      "div",
      { className: "top" },
      h(BB, { cls: "sm", onClick: reset }, "Nueva búsqueda"),
      h("span", null, "Marca, categoría o presupuesto: combínalos."),
    ),
    h(
      "div",
      { className: "greet" },
      h(
        "h2",
        { className: "gh" },
        ["¿Qué", "estás", "buscando?"].map((w, i) =>
          h(
            "span",
            { className: "gw", key: i },
            h("span", { style: { animationDelay: i * 0.09 + "s" } }, w),
          ),
        ),
      ),
      h(
        "p",
        null,
        `Busca entre ${P.length} productos de ${BRS.length} marcas. Escribe como hablas: marca, categoría o presupuesto.`,
      ),
    ),
    h(
      "div",
      { className: "log", role: "log", ref: log },
      msgs.map((m) =>
        m.r === "u"
          ? h(
              "div",
              { key: m.id, className: "row u" },
              h("div", { className: "um" }, m.t),
            )
          : h(Ans, {
              key: m.id,
              m,
              log,
              cart,
              set,
              stepper,
              ask,
              onDone: () => setBusy(false),
              reg,
              retry,
            }),
      ),
    ),
    h(
      "form",
      { className: "glass cmp", onSubmit: (e) => e.preventDefault() },
      h("label", { className: "sr", htmlFor: "q" }, "Tu búsqueda"),
      h("textarea", {
        id: "q",
        ref: ta,
        rows: 1,
        placeholder: "Ej: cables Lisen bajo C$300",
        value: val,
        onChange: (e) => {
          setVal(e.target.value);
          e.target.style.height = "auto";
          e.target.style.height = Math.min(e.target.scrollHeight, 160) + "px";
        },
        onKeyDown: (e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            if (!busy) ask(val);
          }
        },
      }),
      h(
        BB,
        {
          cls: "ic",
          type: "button",
          "aria-label": busy ? "Detener" : "Enviar",
          busy,
          disabled: !busy && !val.trim(),
          onClick: () => (busy ? reg.current && reg.current() : ask(val)),
        },
        h("i", { className: "ar" + (busy ? " sq" : "") }),
      ),
    ),
    h(
      "div",
      { className: "sugs" },
      SUG.map((s) =>
        h(
          "button",
          { className: "glass sgc", key: s[0], onClick: () => ask(s[0]) },
          h("b", null, s[0]),
          h("span", null, s[1]),
        ),
      ),
    ),
    h(
      "p",
      { className: "note" },
      "Búsqueda local. Nada de lo que escribas sale de esta página.",
    ),
  );
}
