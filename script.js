// Galería: avance automático con pausas al interactuar.
document.querySelectorAll(".space-carousel").forEach((carousel) => {
  const slides = [...carousel.querySelectorAll(".space-slide")];
  const dots = [...carousel.querySelectorAll("[data-slide]")];
  const stage = carousel.querySelector(".space-carousel-stage");
  let current = 0;
  let start = null;
  let timer;
  let visible = false;
  let hovering = false;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const preview = document.createElement("dialog");
  preview.className = "space-preview";
  preview.setAttribute("aria-label", "Foto ampliada de EM");
  preview.innerHTML = '<button type="button" class="space-preview-close" aria-label="Cerrar foto ampliada" autofocus>&times;</button><figure><img alt="" /><figcaption></figcaption></figure>';
  document.body.append(preview);
  const openPreview = (index) => {
    const source = slides[index].querySelector("img");
    const image = preview.querySelector("img");
    image.src = source.src;
    image.alt = source.alt;
    preview.querySelector("figcaption").textContent = slides[index].querySelector("figcaption").textContent;
    clearTimeout(timer);
    preview.showModal();
    document.body.classList.add("space-preview-open");
  };
  preview.querySelector("button").addEventListener("click", () => preview.close());
  preview.addEventListener("click", (event) => {
    if (event.target !== preview) return;
    const bounds = preview.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) preview.close();
  });
  preview.addEventListener("close", () => {
    document.body.classList.remove("space-preview-open");
    hovering = carousel.matches(":hover") && window.matchMedia("(hover: hover)").matches;
    schedule(8000);
  });
  const schedule = (delay = 5000) => {
    clearTimeout(timer);
    if (preview.open || reducedMotion.matches || !visible || document.hidden || hovering || start || carousel.contains(document.activeElement)) return;
    timer = setTimeout(() => {
      show(current + 1, false);
      schedule();
    }, delay);
  };
  const show = (index, announce = true) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.dataset.position = i === current ? "active" : i === (current + 1) % slides.length ? "next" : "previous";
      slide.setAttribute("aria-hidden", String(i !== current));
      slide.querySelector("img").tabIndex = i === current ? 0 : -1;
    });
    dots.forEach((dot, i) => {
      if (i === current) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    if (announce) carousel.querySelector(".space-carousel-status").textContent = `${current + 1} de ${slides.length}: ${slides[current].querySelector("figcaption").textContent}`;
    schedule(announce ? 8000 : 5000);
  };
  carousel.classList.add("is-ready");
  carousel.querySelector(".space-carousel-controls").hidden = false;
  carousel.querySelectorAll("[data-direction]").forEach((button) => button.addEventListener("click", () => show(current + Number(button.dataset.direction))));
  dots.forEach((dot) => dot.addEventListener("click", () => show(Number(dot.dataset.slide))));
  carousel.addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && (event.target === carousel || event.target.matches(".space-slide img"))) {
      event.preventDefault();
      openPreview(current);
      return;
    }
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    show(current + (event.key === "ArrowRight" ? 1 : -1));
  });
  stage.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    start = { x: event.clientX, y: event.clientY, id: event.pointerId };
    clearTimeout(timer);
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener("pointerup", (event) => {
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(current + (dx < 0 ? 1 : -1));
    else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
      const tapped = document.elementFromPoint(event.clientX, event.clientY)?.closest(".space-slide");
      if (tapped && slides.includes(tapped)) openPreview(slides.indexOf(tapped));
    }
    start = null;
    schedule(8000);
  });
  stage.addEventListener("pointercancel", () => { start = null; schedule(8000); });
  carousel.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    hovering = true;
    clearTimeout(timer);
  });
  carousel.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse") return;
    hovering = false;
    schedule(8000);
  });
  carousel.addEventListener("focusin", () => clearTimeout(timer));
  carousel.addEventListener("focusout", () => setTimeout(() => schedule(8000), 0));
  const syncMotion = () => schedule();
  reducedMotion.addEventListener("change", syncMotion);
  document.addEventListener("visibilitychange", () => schedule());
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= 0.35;
    schedule();
  }, { threshold: 0.35 }).observe(carousel);
  stage.querySelectorAll("img").forEach((img) => {
    img.draggable = false;
    img.setAttribute("role", "button");
    img.setAttribute("aria-haspopup", "dialog");
    img.setAttribute("aria-label", `Ampliar: ${img.alt}`);
  });
  show(0, false);
  syncMotion();
});

// ============ 1. SCROLL REVEAL ============
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  { threshold: 0.15 },
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// ============ 2. MENÚ MÓVIL (HAMBURGUESA) ============
const menuToggle = document.getElementById("mobile-menu");
const navList = document.getElementById("nav-list");

if (menuToggle && navList) {
  menuToggle.addEventListener("click", () => {
    menuToggle.classList.toggle("active");
    navList.classList.toggle("active");
  });

  // Cerrar menú al hacer clic en cualquier enlace
  navList.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.classList.remove("active");
      navList.classList.remove("active");
    });
  });
}

// ============ 3. POPUP AGENDA ============
document.addEventListener("DOMContentLoaded", function () {
  const popup = document.getElementById("popup-agenda");

  // Si el popup no existe en esta página específica, detenemos el script para evitar errores
  if (!popup) return;

  const closeBtn = popup.querySelector(".popup-close");

  // Fecha límite: 20 de octubre de 2026 a las 23:59:59
  const fechaLimite = new Date("2026-10-20T23:59:59");
  const fechaActual = new Date();

  const popupSeen = localStorage.getItem("popupAgendaSeen");
  const fechaExpirada = fechaActual > fechaLimite;

  if (!popupSeen && !fechaExpirada) {
    setTimeout(() => {
      popup.classList.add("active");
    }, 1500);
  }

  closeBtn.addEventListener("click", function () {
    popup.classList.remove("active");
    localStorage.setItem("popupAgendaSeen", "true");
  });

  popup.addEventListener("click", function (e) {
    if (e.target === popup) {
      popup.classList.remove("active");
      localStorage.setItem("popupAgendaSeen", "true");
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && popup.classList.contains("active")) {
      popup.classList.remove("active");
      localStorage.setItem("popupAgendaSeen", "true");
    }
  });
});
