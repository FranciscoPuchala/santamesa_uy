/* =========================================================
   Movimiento: parallax (mouse y scroll), botones magnéticos,
   sello giratorio, contadores y línea de "Cómo comprar".
   Todo usa transform/opacity y respeta "reducir movimiento".
   ========================================================= */
window.SM = window.SM || {};

SM.motion = (function () {
  "use strict";

  const { $, $$, rafThrottle, clamp, reducedMotion, finePointer, formatearNumero } = SM.dom;

  /* ---------- Parallax del hero con el mouse ---------- */
  function parallaxMouse() {
    const hero = $(".hero");
    const visual = $("[data-hero-visual]");
    if (!hero || !visual) return;
    const capas = $$("[data-depth]", visual);

    hero.addEventListener(
      "pointermove",
      rafThrottle((e) => {
        const r = hero.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        capas.forEach((el) => {
          const d = parseFloat(el.dataset.depth) || 0;
          el.style.setProperty("--px", `${(x * d * -26).toFixed(1)}px`);
          el.style.setProperty("--py", `${(y * d * -20).toFixed(1)}px`);
        });
      })
    );

    hero.addEventListener("pointerleave", () => {
      capas.forEach((el) => {
        el.style.setProperty("--px", "0px");
        el.style.setProperty("--py", "0px");
      });
    });
  }

  /* ---------- Parallax al hacer scroll (solo compu: en el celular el
     scroll lo resuelve la placa de video y un parallax por JavaScript
     llega un cuadro tarde y se nota como temblor) ---------- */
  function parallaxScroll() {
    const elementos = $$("[data-parallax]");
    if (!elementos.length) return;
    const visibles = new Set();

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entradas) => {
        entradas.forEach((e) => (e.isIntersecting ? visibles.add(e.target) : visibles.delete(e.target)));
      });
      elementos.forEach((el) => io.observe(el.parentElement));
    }

    // Lectura: posiciones de los que están en pantalla
    const medir = () => {
      const vh = window.innerHeight;
      return elementos
        .filter((el) => !visibles.size || visibles.has(el.parentElement))
        .map((el) => ({ el, r: el.parentElement.getBoundingClientRect(), vh }));
    };

    // Escritura: desplazamientos
    const aplicar = (lista) => {
      lista.forEach(({ el, r, vh }) => {
        const velocidad = parseFloat(el.dataset.parallax) || 0;
        const centro = (r.top + r.height / 2 - vh / 2) / vh;
        let desplazamiento = -centro * velocidad * vh;
        // Las imágenes no pueden mostrar su borde: se limita el recorrido
        if (el.tagName === "IMG") {
          const limite = r.height * 0.075;
          desplazamiento = clamp(desplazamiento, -limite, limite);
        }
        el.style.setProperty("--py", `${desplazamiento.toFixed(1)}px`);
      });
    };

    SM.dom.alScroll(aplicar, medir);
  }

  /* ---------- Botones magnéticos ---------- */
  function magneticos() {
    $$("[data-magnetic]").forEach((el) => {
      el.addEventListener(
        "pointermove",
        rafThrottle((e) => {
          const r = el.getBoundingClientRect();
          const x = e.clientX - (r.left + r.width / 2);
          const y = e.clientY - (r.top + r.height / 2);
          el.style.setProperty("--mx", `${(x * 0.16).toFixed(1)}px`);
          el.style.setProperty("--my", `${(y * 0.26).toFixed(1)}px`);
        })
      );
      el.addEventListener("pointerleave", () => {
        el.style.setProperty("--mx", "0px");
        el.style.setProperty("--my", "0px");
      });
    });
  }

  /* ---------- Contadores ---------- */
  function contadores() {
    const nums = $$("[data-count]");
    if (!nums.length || reducedMotion.matches || !("IntersectionObserver" in window)) return;

    const texto = (el, v) => `${el.dataset.prefix || ""}${formatearNumero(v)}${el.dataset.suffix || ""}`;
    const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

    const animar = (el) => {
      const destino = parseInt(el.dataset.count, 10);
      const duracion = 1800;
      const inicio = performance.now();
      const paso = (ahora) => {
        const t = Math.min(1, (ahora - inicio) / duracion);
        el.textContent = texto(el, Math.round(destino * easeOutExpo(t)));
        if (t < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    };

    const io = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          // El contador del hero espera a que termine su animación de entrada
          const ENTRADA_HERO = 1500;
          const enHero = e.target.closest(".hero");
          if (enHero && !document.documentElement.classList.contains("is-ready")) {
            document.addEventListener("sm:ready", () => setTimeout(() => animar(e.target), ENTRADA_HERO), {
              once: true,
            });
          } else {
            const transcurrido = performance.now() - (SM.preloader.listoEn || 0);
            const retraso = enHero ? Math.max(200, ENTRADA_HERO - transcurrido) : 200;
            setTimeout(() => animar(e.target), retraso);
          }
        });
      },
      { threshold: 0.6 }
    );

    nums.forEach((el) => {
      el.textContent = texto(el, 0);
      io.observe(el);
    });
  }

  /* ---------- Línea de progreso de "Cómo comprar" ---------- */
  function pasos() {
    const lista = $("[data-steps]");
    if (!lista) return;
    const items = $$(".step", lista);
    let ultimo = "";

    const medir = () => ({ r: lista.getBoundingClientRect(), vh: window.innerHeight });
    const actualizar = ({ r, vh }) => {
      const p = clamp((vh * 0.78 - r.top) / (r.height * 0.85 + vh * 0.2), 0, 1);
      const v = p.toFixed(3);
      if (v === ultimo) return; // fuera de pantalla no cambia: no tocar estilos
      ultimo = v;
      lista.style.setProperty("--line-progress", v);
      items.forEach((item, i) => {
        const umbral = items.length > 1 ? (i / (items.length - 1)) * 0.94 : 0;
        item.classList.toggle("is-active", p > 0.02 && p >= umbral);
      });
    };

    SM.dom.alScroll(actualizar, medir);
  }

  /* ---------- Animaciones sin fin: solo mientras se ven ----------
     El sello y la cinta de textos giran/corren todo el tiempo. Fuera de
     pantalla se apagan: el navegador deja de separar la página en capas
     y dibuja menos (se nota en celulares). */
  function pausarFueraDePantalla() {
    const zonas = $$(".hero, .marquee");
    if (!zonas.length || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => e.target.classList.toggle("is-pausado", !e.isIntersecting));
    });
    zonas.forEach((z) => io.observe(z));
  }

  function init() {
    pausarFueraDePantalla();
    if (!reducedMotion.matches && finePointer.matches) {
      parallaxMouse();
      magneticos();
      parallaxScroll();
    }
    contadores();
    pasos();
  }

  return { init };
})();
