(() => {
  const SP = [24, 19, 29],
    PH = [0, 0.38, 0.71];
  function mount(root) {
    const wall = root.querySelector(".sw__wall"),
      list = root.querySelector(".sw__list"),
      btn = root.querySelector(".sw__pause"),
      items = [...list.children],
      N = items.length,
      mq = matchMedia("(prefers-reduced-motion:reduce)"),
      still = () => mq.matches || root.dataset.autoplay === "false";
    let lanes = [],
      cnt = -1,
      rw = false,
      pz = false,
      hov = false,
      foc = false,
      vis = false,
      sp = 1,
      raf = 0,
      last = 0,
      box = null,
      more = null,
      dead = false;
    const rs = [],
      on = (t, e, f, o) => {
        t.addEventListener(e, f, o);
        rs.push(() => t.removeEventListener(e, f, o));
      };
    const pick = () => {
        const w = wall.clientWidth;
        return w >= 720 ? 3 : w >= 480 ? 2 : 0;
      },
      P = (l) => (rw ? l.set.offsetWidth : l.set.offsetHeight),
      tgt = () => (pz || hov || foc || !vis ? 0 : 1);
    function apply() {
      lanes.forEach((l) => {
        if (l.tr.children.length < 2) return;
        l.off = ((l.off % l.p) + l.p) % l.p;
        l.tr.style.transform = rw
          ? `translate3d(${-l.off}px,0,0)`
          : `translate3d(0,${-l.off}px,0)`;
      });
    }
    function measure(init) {
      lanes.forEach((l, i) => {
        l.p = P(l);
        if (init) l.off = l.p * PH[i % 3];
      });
      apply();
    }
    function clear() {
      lanes = [];
      box && box.remove();
      box = null;
      items.forEach((i) => list.append(i));
      more && more.remove();
      more = null;
    }
    function build() {
      clear();
      cnt = pick();
      rw = !cnt;
      const k = cnt || 2,
        s = still();
      wall.dataset.on = "";
      wall.dataset.mode = rw ? "rows" : "col";
      s
        ? wall.setAttribute("data-static", "")
        : wall.removeAttribute("data-static");
      wall.removeAttribute("data-open");
      box = document.createElement("div");
      box.className = "sw__lanes";
      for (let i = 0; i < k; i++) {
        const el = document.createElement("div"),
          tr = document.createElement("div"),
          set = document.createElement("ul");
        el.className = "sw__lane";
        tr.className = "sw__track";
        set.className = "sw__set";
        tr.append(set);
        el.append(tr);
        box.append(el);
        lanes.push({
          el,
          tr,
          set,
          off: 0,
          v: SP[i] * (rw ? 1.25 : 1),
          dir: i === 1 ? -1 : 1,
          to: null,
        });
      }
      items.forEach((it, i) => lanes[i % k].set.append(it));
      wall.append(box);
      if (!s)
        lanes.forEach((l) => {
          const c = l.set.cloneNode(true);
          c.setAttribute("aria-hidden", "true");
          c.inert = true;
          c.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
          l.tr.append(c);
        });
      btn.hidden = s;
      if (s && !rw) {
        more = document.createElement("button");
        more.type = "button";
        more.className = "btn o sw__all";
        more.setAttribute("aria-expanded", "false");
        more.textContent = `Mostrar las ${N} reseñas`;
        more.onclick = () => {
          const o = wall.hasAttribute("data-open");
          o
            ? wall.removeAttribute("data-open")
            : wall.setAttribute("data-open", "");
          more.setAttribute("aria-expanded", String(!o));
          more.textContent = o ? `Mostrar las ${N} reseñas` : "Mostrar menos";
        };
        wall.append(more);
      }
      measure(true);
      go();
    }
    function go() {
      if (!raf && !dead && vis && !document.hidden && !still()) {
        last = performance.now();
        raf = requestAnimationFrame(fr);
      }
    }
    function fr(t) {
      raf = 0;
      const dt = Math.min(0.05, (t - last) / 1000 || 0);
      last = t;
      sp += (tgt() - sp) * (1 - Math.exp(-5 * dt));
      let gl = false;
      lanes.forEach((l) => {
        if (l.to != null) {
          const d = l.to - l.off;
          if (Math.abs(d) < 0.5) {
            l.off = l.to;
            l.to = null;
          } else {
            l.off += d * (1 - Math.exp(-8 * dt));
            gl = true;
          }
        } else l.off += l.dir * l.v * sp * dt;
      });
      apply();
      if (vis && !document.hidden && (tgt() || sp > 0.002 || gl))
        raf = requestAnimationFrame(fr);
    }
    on(wall, "pointerenter", (e) => {
      if (e.pointerType === "mouse") hov = true;
    });
    on(wall, "pointerleave", () => {
      hov = false;
      go();
    });
    on(wall, "focusin", (e) => {
      foc = true;
      const li = e.target.closest("li"),
        l = lanes.find((x) => x.el.contains(e.target));
      if (li && l && l.tr.children.length > 1) {
        const c = rw
            ? li.offsetLeft + li.offsetWidth / 2
            : li.offsetTop + li.offsetHeight / 2,
          h = rw ? l.el.clientWidth : l.el.clientHeight;
        let d = (((c - h / 2 - l.off) % l.p) + l.p) % l.p;
        if (d > l.p / 2) d -= l.p;
        l.to = l.off + d;
      }
      go();
    });
    on(wall, "focusout", (e) => {
      if (!wall.contains(e.relatedTarget)) {
        foc = false;
        go();
      }
    });
    on(btn, "click", () => {
      pz = !pz;
      btn.setAttribute("aria-pressed", String(pz));
      btn.setAttribute(
        "aria-label",
        pz ? "Reanudar reseñas en movimiento" : "Pausar reseñas en movimiento",
      );
      go();
    });
    on(document, "visibilitychange", go);
    on(mq, "change", build);
    const io = new IntersectionObserver((es) => {
        vis = es[0].isIntersecting;
        go();
      }),
      io2 = new IntersectionObserver((es, o) => {
        if (es[0].isIntersecting) {
          root.classList.add("is-in");
          o.disconnect();
        }
      }),
      ro = new ResizeObserver(() => {
        pick() !== cnt ? build() : (measure(), go());
      });
    io.observe(wall);
    io2.observe(root.querySelector(".sw__rating"));
    build();
    ro.observe(wall);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      rs.forEach((f) => f());
      io.disconnect();
      io2.disconnect();
      ro.disconnect();
      clear();
      ["data-on", "data-mode", "data-static", "data-open"].forEach((a) =>
        wall.removeAttribute(a),
      );
      btn.hidden = true;
    };
  }
  window.SableWall = { mount };
  document.querySelectorAll("[data-sable-wall]").forEach((r) => {
    r.__sw = mount(r);
  });
})();
