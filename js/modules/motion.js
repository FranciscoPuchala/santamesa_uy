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

  /* ---------- Parallax al hacer scroll + sello giratorio ---------- */
  function parallaxScroll() {
    const elementos = $$("[data-parallax]");
    const sello = $(".hero__seal-text");
    const visibles = new Set();

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entradas) => {
        entradas.forEach((e) => (e.isIntersecting ? visibles.add(e.target) : visibles.delete(e.target)));
      });
      elementos.forEach((el) => io.observe(el.parentElement));
    }

    const actualizar = () => {
      const vh = window.innerHeight;

      elementos.forEach((el) => {
        const contenedor = el.parentElement;
        if (visibles.size && !visibles.has(contenedor)) return;
        const r = contenedor.getBoundingClientRect();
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

      if (sello) sello.style.setProperty("--seal-rot", `${(window.scrollY * 0.12).toFixed(1)}deg`);
    };

    window.addEventListener("scroll", rafThrottle(actualizar), { passive: true });
    window.addEventListener("resize", rafThrottle(actualizar));
    actualizar();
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

    const actualizar = () => {
      const r = lista.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = clamp((vh * 0.78 - r.top) / (r.height * 0.85 + vh * 0.2), 0, 1);
      lista.style.setProperty("--line-progress", p.toFixed(3));
      items.forEach((item, i) => {
        const umbral = items.length > 1 ? (i / (items.length - 1)) * 0.94 : 0;
        item.classList.toggle("is-active", p > 0.02 && p >= umbral);
      });
    };

    window.addEventListener("scroll", rafThrottle(actualizar), { passive: true });
    actualizar();
  }

  function init() {
    if (!reducedMotion.matches) {
      if (finePointer.matches) {
        parallaxMouse();
        magneticos();
      }
      parallaxScroll();
    }
    contadores();
    pasos();
  }

  return { init };
})();
