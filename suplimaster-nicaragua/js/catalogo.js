const h = React.createElement,
  { useState, useMemo, useEffect, useRef } = React;
const BB = ({ cls = "", st, busy, children, ...r }) =>
  h(
    "button",
    {
      className: "bb " + cls,
      "aria-busy": busy ? "true" : undefined,
      "data-st": st,
      ref: Beam.ref,
      ...r,
    },
    h("svg", { className: "gl", "aria-hidden": "true" }),
    h("span", { className: "face" }),
    h("svg", { className: "bm", "aria-hidden": "true" }),
    h("span", { className: "lb" }, children),
  );
const BRS = [...new Set(P.map((p) => p[2]))],
  NM = { Genérico: "Otras marcas" };
const PRODUCTOS_VISIBLES = 8; // cuántos se muestran antes de "Ver todos"

function Tarjeta({ p, cart, set, stepper }) {
  return h(
    "li",
    { className: "pc" },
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
        h("img", { src: IMG[p[0]], alt: p[2] + " " + p[3], loading: "lazy" }),
    ),
    h("div", { className: "pn" }, h("small", null, p[2]), p[3]),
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
  );
}

function Categoria({ cat, num, cart, set, stepper }) {
  const [tipo, setTipo] = useState("Todo");
  const [todos, setTodos] = useState(false);
  const productos = P.filter((p) => CG(p) === cat.nombre);
  const tipos = [...new Set(productos.map((p) => p[1]))];
  const lista =
    tipo === "Todo" ? productos : productos.filter((p) => p[1] === tipo);
  const visibles = todos ? lista : lista.slice(0, PRODUCTOS_VISIBLES);
  const desde = lista.length ? money(Math.min(...lista.map((p) => p[5]))) : "";
  return h(
    "article",
    {
      className: "cat",
      style: { "--papel": cat.colores[0], "--sobre": cat.colores[1] },
    },
    h(
      "header",
      { className: "cat__head" },
      h(
        "span",
        { className: "cat__num", "aria-hidden": "true" },
        String(num).padStart(2, "0"),
      ),
      h(
        "div",
        { className: "cat__info" },
        h("h3", null, cat.nombre),
        h("p", null, cat.descripcion),
        h(
          "p",
          { className: "cat__stat" },
          lista.length +
            (lista.length === 1 ? " producto" : " productos") +
            (desde ? " · desde " + desde : ""),
        ),
      ),
    ),
    tipos.length > 1 &&
      h(
        "div",
        {
          className: "cat__tipos",
          role: "group",
          "aria-label": "Filtrar " + cat.nombre,
        },
        ["Todo", ...tipos].map((t) =>
          h(
            "button",
            {
              key: t,
              type: "button",
              "aria-pressed": tipo === t,
              onClick: () => {
                setTipo(t);
                setTodos(false);
              },
            },
            ETIQUETA_TIPO[t] || t,
          ),
        ),
      ),
    h(
      "ul",
      { className: "cat__grid", "aria-label": "Productos de " + cat.nombre },
      visibles.map((p) => h(Tarjeta, { key: p[0], p, cart, set, stepper })),
    ),
    lista.length > PRODUCTOS_VISIBLES &&
      h(
        "button",
        {
          type: "button",
          className: "cat__mas",
          onClick: () => setTodos(!todos),
          "aria-expanded": todos,
        },
        todos ? "Ver menos" : "Ver los " + lista.length + " productos",
      ),
  );
}

function Catalogo({ cart, set, stepper }) {
  return h(
    React.Fragment,
    null,
    h(
      "div",
      { id: "marcas", className: "cat-intro" },
      h("h2", null, "Catálogo por categoría"),
      h(
        "p",
        null,
        "Elige una categoría y filtra por tipo de producto. Toca “Agregar” para armar tu pedido.",
      ),
    ),
    CATEGORIAS.map((cat, i) =>
      h(Categoria, { key: cat.nombre, cat, num: i + 1, cart, set, stepper }),
    ),
  );
}
function Send({ disabled, onGo }) {
  const [st, setSt] = useState(null);
  const go = () => {
    if (st) return;
    const w = onGo();
    setSt("busy");
    setTimeout(() => {
      setSt(w ? "done" : "failed");
      setTimeout(() => setSt(null), 2600);
    }, 900);
  };
  return h(
    BB,
    {
      cls: "blk lg",
      disabled,
      busy: st === "busy",
      st: st === "done" || st === "failed" ? st : undefined,
      onClick: go,
    },
    {
      busy: "Abriendo WhatsApp…",
      done: "Pedido enviado",
      failed: "No se pudo abrir WhatsApp",
    }[st] || "Enviar pedido por WhatsApp",
  );
}
