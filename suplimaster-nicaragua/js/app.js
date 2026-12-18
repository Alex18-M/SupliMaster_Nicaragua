function App() {
  const [cart, setCart] = useState({}),
    [open, setOpen] = useState(false),
    [who, setWho] = useState("");
  const set = (s, d) => {
    if (d > 0) S.pk = performance.now();
    setCart((c) => {
      const n = { ...c },
        v = (n[s] || 0) + d;
      v <= 0 ? delete n[s] : (n[s] = v);
      return n;
    });
  };
  const items = P.filter((p) => cart[p[0]]),
    count = items.reduce((a, p) => a + cart[p[0]], 0),
    total = items.reduce((a, p) => a + cart[p[0]] * p[5], 0);
  useEffect(() => {
    const n = [0, 0, 0];
    (count ? items : P).forEach(
      (p) => (n[Math.min(G(p), 2)] += count ? cart[p[0]] : 1),
    );
    S.tg = n.map((v) => v / (n[0] + n[1] + n[2]));
    n.forEach((v, i) => ($("n" + i).textContent = v));
    $("srcv").textContent = count ? money(total) : "Vacío";
    $("srcs").textContent = count
      ? count + (count === 1 ? " producto" : " productos")
      : "Agrega productos";
    $("cap").textContent = count
      ? "Los ríos de luz siguen cuántas unidades de cada categoría hay en tu pedido."
      : "Los ríos de luz siguen cuántos productos hay de cada categoría. Toca una categoría para buscarla.";
    redraw();
  }, [cart]);
  useEffect(() => {
    document.querySelectorAll(".pill").forEach((p) => {
      p.onclick = () =>
        dispatchEvent(new CustomEvent("brand", { detail: +p.dataset.i }));
    });
  }, []);
  const send = () => {
    const t =
      "Hola SUPLIMASTER, quiero hacer este pedido:\n" +
      items
        .map(
          (p) =>
            `• ${cart[p[0]]} x ${p[2]} ${p[4]} (${p[0]}) – ${money(cart[p[0]] * p[5])}`,
        )
        .join("\n") +
      `\nTotal: ${money(total)}` +
      (who ? `\nNombre: ${who}` : "");
    return window.open(
      `https://wa.me/${WA}?text=${encodeURIComponent(t)}`,
      "_blank",
    );
  };
  const stepper = (p) =>
    h(
      "div",
      { className: "qty" },
      h(
        "button",
        { onClick: () => set(p[0], -1), "aria-label": "Quitar uno" },
        "−",
      ),
      h("b", null, cart[p[0]]),
      h(
        "button",
        { onClick: () => set(p[0], 1), "aria-label": "Agregar uno" },
        "+",
      ),
    );
  return h(
    "div",
    null,
    h(Assistant, { cart, set, stepper }),
    h(Catalogo, { cart, set, stepper }),
    h(Viewer, { cart, set, stepper }),
    count > 0 &&
      !open &&
      h(
        BB,
        { cls: "fab", onClick: () => setOpen(true) },
        `Mi pedido · ${count} · ${money(total)}`,
      ),
    open &&
      h(
        "aside",
        { className: "drawer", "aria-label": "Mi pedido" },
        h(
          "div",
          {
            style: {
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 14,
            },
          },
          h("b", { style: { fontSize: 20 } }, "Mi pedido"),
          h(
            "button",
            { className: "btn o", onClick: () => setOpen(false) },
            "Cerrar",
          ),
        ),
        h(
          "div",
          { style: { flex: 1, overflow: "auto" } },
          items.length
            ? items.map((p) =>
                h(
                  "div",
                  {
                    key: p[0],
                    style: {
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                      padding: "10px 0",
                      borderBottom: "1px solid var(--line)",
                    },
                  },
                  h(
                    "div",
                    null,
                    h(
                      "div",
                      { style: { fontSize: 14, fontWeight: 700 } },
                      p[2] + " " + p[4],
                    ),
                    h(
                      "div",
                      { style: { fontSize: 13, color: "var(--mute)" } },
                      money(p[5]) + " c/u",
                    ),
                  ),
                  stepper(p),
                ),
              )
            : h(
                "p",
                { style: { color: "var(--mute)" } },
                "Tu pedido está vacío. Agrega productos del catálogo.",
              ),
        ),
        h("input", {
          placeholder: "Tu nombre (opcional)",
          "aria-label": "Tu nombre",
          value: who,
          onChange: (e) => setWho(e.target.value),
          style: { margin: "14px 0" },
        }),
        h(
          "div",
          {
            style: {
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 12,
              fontSize: 18,
            },
          },
          h("span", null, "Total"),
          h("b", null, money(total)),
        ),
        h(Send, { disabled: !items.length, onGo: send }),
      ),
  );
}
ReactDOM.createRoot($("app")).render(h(App));
document.querySelectorAll("[data-bb]").forEach((e) => Beam.mount(e));
$("wa-dist").href =
  `https://wa.me/${WA}?text=` +
  encodeURIComponent(
    "Hola SUPLIMASTER, quiero información para ser distribuidor.",
  );
