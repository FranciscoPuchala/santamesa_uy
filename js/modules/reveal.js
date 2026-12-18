/* =========================================================
   Revelado al hacer scroll
   - [data-reveal]  aparece al entrar en pantalla
   - [data-split]   el título aparece palabra por palabra
   - [data-i]       índice para escalonar (→ --i)
   - [data-delay]   retraso en ms (→ --d)
   ========================================================= */
window.SM = window.SM || {};

SM.reveal = (function () {
  "use strict";

  const { $$ } = SM.dom;
  let io = null;

  /* Pasa los data-atributos a variables CSS (así el HTML no lleva estilos) */
  function aplicarVariables(raiz = document) {
    $$("[data-i]", raiz).forEach((el) => el.style.setProperty("--i", el.dataset.i));
    $$("[data-delay]", raiz).forEach((el) => el.style.setProperty("--d", `${el.dataset.delay}ms`));
  }

  /* Envuelve cada palabra (respetando <em> y otros elementos) */
  function dividir(el) {
    if (el.dataset.splitListo) return;
    let indice = 0;

    const recorrer = (nodo) => {
      Array.from(nodo.childNodes).forEach((hijo) => {
        if (hijo.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          hijo.textContent.split(/(\s+)/).forEach((parte) => {
            if (!parte) return;
            if (/^\s+$/.test(parte)) {
              frag.appendChild(document.createTextNode(" "));
              return;
            }
            const envoltura = document.createElement("span");
            envoltura.className = "split-w";
            const interior = document.createElement("span");
            interior.textContent = parte;
            interior.style.setProperty("--wi", indice++);
            envoltura.appendChild(interior);
            frag.appendChild(envoltura);
          });
          hijo.replaceWith(frag);
        } else if (hijo.nodeType === Node.ELEMENT_NODE) {
          recorrer(hijo);
        }
      });
    };

    recorrer(el);
    el.dataset.splitListo = "1";
  }

  function mostrar(el) {
    el.classList.add("is-visible");
    el.dispatchEvent(new CustomEvent("sm:visible"));
  }

  function observar(el) {
    if (!io) return mostrar(el);
    io.observe(el);
  }

  function init() {
    aplicarVariables();
    $$("[data-split]").forEach(dividir);

    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entradas) => {
          entradas.forEach((e) => {
            if (!e.isIntersecting) return;
            io.unobserve(e.target);
            mostrar(e.target);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
      );
    }

    $$("[data-reveal], [data-split]").forEach(observar);
  }

  return { init, observar, aplicarVariables };
})();
