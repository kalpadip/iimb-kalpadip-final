/**
 * Bean Fact'ry — Global UI Interactions
 * Handles mobile navigation, scroll reveal, menu category rendering, and gallery lightbox.
 */

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initScrollReveal();
  initMenuPage();
  initGalleryLightbox();
});

/* ==========================================================================
   1. Accessible Mobile Navigation
   ========================================================================== */
function initMobileNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const isExpanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!isExpanded));
    nav.classList.toggle("is-open", !isExpanded);
  });

  // Close mobile menu when pressing Escape
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
      toggle.focus();
    }
  });
}

/* ==========================================================================
   2. Gentle Fade-In on Scroll (Respects prefers-reduced-motion)
   ========================================================================== */
function initScrollReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || !("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  elements.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   3. Dynamic Menu Rendering & Category Filtering (menu.html)
   ========================================================================== */
function initMenuPage() {
  const menuContainer = document.getElementById("menu-container");
  const tabButtons = document.querySelectorAll(".menu-tab");
  if (!menuContainer || !Array.isArray(window.BEAN_FACTRY_MENU)) return;

  const categoriesOrder = [
    "Just the coffee and water",
    "With Milk",
    "Matcha",
    "Fries",
    "Salad",
    "Burger",
    "Sandwich",
    "Pasta",
    "Wraps",
    "Pizza",
    "Noodles"
  ];

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function renderMenu(selectedCategory) {
    const items = window.BEAN_FACTRY_MENU;
    const categoriesToShow =
      selectedCategory === "All"
        ? categoriesOrder
        : categoriesOrder.filter((cat) => cat === selectedCategory);

    const html = categoriesToShow
      .map((category) => {
        const categoryItems = items.filter((item) => item.category === category);
        if (!categoryItems.length) return "";

        const itemsMarkup = categoryItems
          .map((item) => {
            const dietClass = item.veg ? "diet-marker" : "diet-marker diet-marker--nonveg";
            const dietLabel = item.veg ? "Vegetarian" : "Non-Vegetarian";

            return `
              <article class="menu-item">
                <div class="menu-item__header">
                  <h3 class="menu-item__name">
                    <span class="${dietClass}" role="img" aria-label="${dietLabel}" title="${dietLabel}"></span>
                    ${escapeHTML(item.name)}
                  </h3>
                  <span class="menu-item__price">&#8377;${escapeHTML(String(item.price))}</span>
                </div>
                <p class="menu-item__desc">${escapeHTML(item.description)}</p>
              </article>
            `;
          })
          .join("");

        return `
          <section class="menu-category-block" aria-label="${escapeHTML(category)}">
            <h2 class="menu-category-title">${escapeHTML(category)}</h2>
            <div class="gold-divider" aria-hidden="true"><span>&#10022;</span></div>
            <div class="menu-items-grid">
              ${itemsMarkup}
            </div>
          </section>
        `;
      })
      .join("");

    menuContainer.innerHTML = html;
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabButtons.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");
      renderMenu(btn.dataset.category || "All");
    });
  });

  // Initial render showing all categories
  renderMenu("All");
}

/* ==========================================================================
   4. Accessible Lightbox (gallery.html)
   ========================================================================== */
function initGalleryLightbox() {
  const galleryButtons = Array.from(document.querySelectorAll(".gallery-item"));
  const lightbox = document.getElementById("gallery-lightbox");
  if (!galleryButtons.length || !lightbox) return;

  const lightboxImg = lightbox.querySelector(".lightbox__img");
  const lightboxCaption = lightbox.querySelector(".lightbox__caption");
  const closeBtn = lightbox.querySelector(".lightbox__close");
  const prevBtn = lightbox.querySelector(".lightbox__prev");
  const nextBtn = lightbox.querySelector(".lightbox__next");

  let currentIndex = 0;
  let lastFocusedElement = null;

  function showSlide(index) {
    currentIndex = (index + galleryButtons.length) % galleryButtons.length;
    const item = galleryButtons[currentIndex];
    const img = item.querySelector("img");
    const caption = item.querySelector(".gallery-item__caption");

    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = caption ? caption.textContent : img.alt;
  }

  function openLightbox(index) {
    lastFocusedElement = document.activeElement;
    showSlide(index);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocusedElement) {
      lastFocusedElement.focus();
    }
  }

  galleryButtons.forEach((btn, idx) => {
    btn.addEventListener("click", () => openLightbox(idx));
  });

  closeBtn.addEventListener("click", closeLightbox);
  prevBtn.addEventListener("click", () => showSlide(currentIndex - 1));
  nextBtn.addEventListener("click", () => showSlide(currentIndex + 1));

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") showSlide(currentIndex - 1);
    if (event.key === "ArrowRight") showSlide(currentIndex + 1);
  });
}
