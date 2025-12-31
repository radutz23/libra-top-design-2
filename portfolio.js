(function () {
  const photosRaw = window.PORTFOLIO_PHOTOS || [];
  const grid = document.getElementById("portfolioGrid");
  const filtersWrap = document.getElementById("filters");
  const countChip = document.getElementById("countChip");

  // Notes per category (același text pentru toate pozele din categorie)
  const categoryNotes = {
    "Capotine": "Capotine realizate la comandă, cu structură solidă și finisaje curate — potrivite pentru intrări, vitrine și spații comerciale.",
    "Copertine Fixe": "Copertine fixe pe structură rezistentă, proiectate pentru protecție și durabilitate în timp.",
    "Marchize": "Marchize elegante, cu montaj precis și materiale premium — accent de design + protecție.",
    "Copertine Retractabile": "Copertine retractabile pentru controlul umbrei și confort pe terasă, cu mecanisme fiabile.",
    "Inchideri Terase": "Închideri de terase cu protecție la vânt/ploaie, păstrând lumina și vizibilitatea."
  };

  // Normalize: keep category, but override title + note
  const photos = photosRaw
    .filter(p => p && p.src && p.category)
    .map((p, idx) => ({
      id: idx,
      src: p.src,
      alt: p.alt || p.category,
      category: p.category,
      title: p.category, // titlul = categoria
      note: categoryNotes[p.category] || "Lucrare realizată la comandă, adaptată spațiului și cerințelor clientului."
    }));

  // Categories
  const categories = Array.from(new Set(photos.map(p => p.category))).sort((a,b)=>a.localeCompare(b, "ro"));
  let activeCategory = "Toate";
  let filtered = photos;

  // Render filters
  function renderFilters() {
    if (!filtersWrap) return;
    const all = ["Toate", ...categories];

    filtersWrap.innerHTML = all.map(cat => `
      <button class="filter-btn ${cat === activeCategory ? "is-active" : ""}" data-cat="${escapeHtml(cat)}" type="button">
        ${cat === "Toate" ? `<i class="fa-solid fa-border-all"></i>` : `<i class="fa-solid fa-tag"></i>`}
        <span>${escapeHtml(cat)}</span>
      </button>
    `).join("");

    filtersWrap.querySelectorAll(".filter-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        activeCategory = btn.getAttribute("data-cat");
        applyFilter();
      });
    });
  }

  function applyFilter() {
    filtered = (activeCategory === "Toate")
      ? photos
      : photos.filter(p => p.category === activeCategory);

    renderFilters();
    renderGrid();
  }

  // Render grid
  function renderGrid() {
    if (!grid) return;

    countChip && (countChip.innerHTML = `<i class="fa-regular fa-images"></i> ${filtered.length}`);

    grid.innerHTML = filtered.map((p) => `
      <figure class="p-item" data-id="${p.id}" data-cat="${escapeHtml(p.category)}">
        <div class="p-thumb">
          <img loading="lazy" src="${p.src}" alt="${escapeHtml(p.alt)}" />
        </div>

      </figure>
    `).join("");

        //     <figcaption class="p-caption">
        //   <div class="p-title">${escapeHtml(p.title)}</div>
        //   <div class="p-sub">${escapeHtml(p.category)}</div>
        // </figcaption>

    grid.querySelectorAll(".p-item").forEach(item => {
      item.addEventListener("click", () => {
        const id = Number(item.getAttribute("data-id"));
        openLightbox(id);
      });
    });
  }

  // Lightbox
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImage");
  const lbCategory = document.getElementById("lbCategory");
  const lbTitle = document.getElementById("lbTitle");
  const lbNote = document.getElementById("lbNote");
  const lbClose = document.getElementById("lbClose");
  const lbPrev = document.getElementById("lbPrev");
  const lbNext = document.getElementById("lbNext");
  const lbStage = document.getElementById("lbStage");
  const zoomInBtn = document.getElementById("lbZoomIn");
  const zoomOutBtn = document.getElementById("lbZoomOut");
  const resetBtn = document.getElementById("lbReset");

  let currentIndexInFiltered = 0;
  let scale = 1;
  let panX = 0;
  let panY = 0;
  let isPanning = false;
  let startX = 0;
  let startY = 0;

  function openLightbox(photoId) {
    if (!lb || !lbImg) return;

    // find index in current filtered list
    const idx = filtered.findIndex(p => p.id === photoId);
    currentIndexInFiltered = Math.max(0, idx);

    loadLightboxPhoto();
    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");

    resetTransform();
  }

  function closeLightbox() {
    if (!lb) return;
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }

  function loadLightboxPhoto() {
    const p = filtered[currentIndexInFiltered];
    if (!p) return;

    lbImg.src = p.src;
    lbImg.alt = p.alt || p.category;

    lbCategory.textContent = p.category;
    lbTitle.textContent = p.title;
    lbNote.textContent = p.note;

    resetTransform();
  }

  function prev() {
    if (!filtered.length) return;
    currentIndexInFiltered = (currentIndexInFiltered - 1 + filtered.length) % filtered.length;
    loadLightboxPhoto();
  }
  function next() {
    if (!filtered.length) return;
    currentIndexInFiltered = (currentIndexInFiltered + 1) % filtered.length;
    loadLightboxPhoto();
  }

  // Zoom/pan
  function applyTransform() {
    lbImg.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
    lbImg.style.cursor = scale > 1 ? "grab" : "default";
  }
  function resetTransform() {
    scale = 1;
    panX = 0;
    panY = 0;
    applyTransform();
  }
  function zoomBy(delta) {
    const nextScale = clamp(scale + delta, 1, 4);
    scale = nextScale;
    // if zooming out to 1, reset pan
    if (scale === 1) { panX = 0; panY = 0; }
    applyTransform();
  }

  // Events
  lbClose && lbClose.addEventListener("click", closeLightbox);
  lbPrev && lbPrev.addEventListener("click", prev);
  lbNext && lbNext.addEventListener("click", next);

  lb && lb.addEventListener("click", (e) => {
    const t = e.target;
    if (t && t.dataset && t.dataset.close) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lb || !lb.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
  });

  // click to zoom (on image)
  lbImg && lbImg.addEventListener("click", (e) => {
    e.stopPropagation();
    if (scale === 1) zoomBy(1);
    else resetTransform();
  });

  // wheel to zoom
  lbStage && lbStage.addEventListener("wheel", (e) => {
    if (!lb.classList.contains("is-open")) return;
    e.preventDefault();
    zoomBy(e.deltaY > 0 ? -0.2 : 0.2);
  }, { passive: false });

  // drag to pan
  lbImg && lbImg.addEventListener("pointerdown", (e) => {
    if (scale <= 1) return;
    isPanning = true;
    startX = e.clientX - panX;
    startY = e.clientY - panY;
    lbImg.setPointerCapture(e.pointerId);
    lbImg.style.cursor = "grabbing";
  });

  lbImg && lbImg.addEventListener("pointermove", (e) => {
    if (!isPanning) return;
    panX = e.clientX - startX;
    panY = e.clientY - startY;
    applyTransform();
  });

  lbImg && lbImg.addEventListener("pointerup", () => {
    isPanning = false;
    applyTransform();
  });

  zoomInBtn && zoomInBtn.addEventListener("click", () => zoomBy(0.5));
  zoomOutBtn && zoomOutBtn.addEventListener("click", () => zoomBy(-0.5));
  resetBtn && resetBtn.addEventListener("click", resetTransform);

  // Init
  renderFilters();
  applyFilter();

  // Helpers
  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    }[m]));
  }
})();
