/* =========================================================
   NetShop_MVC — Main Front-End Controller (Vanilla JS + Bootstrap 5)
   ========================================================= */

(function () {
  const state = {
    view: "shop",          // shop | detail | login | about | admin
    adminTab: "dashboard", // dashboard | products | categories | orders
    aboutTab: "brand",     // brand | account
    selectedCategory: "all",
    searchQuery: "",
    sortBy: "default",
    detailProductId: 1,
    detailSize: "",
    detailQty: 1,
    adminProductSearch: "",
    adminProductCat: "all"
  };

  // ---------- Helpers ----------
  function formatVND(amount) {
    return Number(amount || 0).toLocaleString("vi-VN") + "₫";
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getCategoryName(catId) {
    const cat = window.StoreDB.categories.find((c) => Number(c.id) === Number(catId));
    return cat ? cat.name : "Khác";
  }

  function getActiveCategories() {
    return window.StoreDB.categories.filter((c) => Number(c.deleted) === 0);
  }

  function getActiveProducts() {
    return window.StoreDB.products.filter((p) => Number(p.deleted) === 0);
  }

  function showToast(message, type = "dark") {
    const container = document.getElementById("netToastContainer");
    if (!container) return;
    const bgClass =
      type === "success" ? "text-bg-success" :
      type === "danger" ? "text-bg-danger" :
      type === "warning" ? "text-bg-warning" : "text-bg-dark";

    const toastEl = document.createElement("div");
    toastEl.className = `toast align-items-center ${bgClass} border-0 shadow-sm`;
    toastEl.setAttribute("role", "alert");
    toastEl.innerHTML = `
      <div class="d-flex">
        <div class="toast-body fw-medium">${escapeHtml(message)}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Đóng"></button>
      </div>`;
    container.appendChild(toastEl);
    if (window.bootstrap && window.bootstrap.Toast) {
      const t = new window.bootstrap.Toast(toastEl, { delay: 2800 });
      t.show();
      toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove());
    } else {
      setTimeout(() => toastEl.remove(), 3000);
    }
  }

  function hideModalById(id) {
    const el = document.getElementById(id);
    if (!el || !window.bootstrap) return;
    const inst = window.bootstrap.Modal.getInstance(el) || new window.bootstrap.Modal(el);
    inst.hide();
  }

  function showModalById(id) {
    const el = document.getElementById(id);
    if (!el || !window.bootstrap) return;
    const inst = window.bootstrap.Modal.getInstance(el) || new window.bootstrap.Modal(el);
    inst.show();
  }

  // ---------- Navigation ----------
  function navigateTo(view, param) {
    state.view = view;
    if (view === "detail" && param) {
      state.detailProductId = Number(param);
      const p = window.StoreDB.products.find((x) => x.id === state.detailProductId);
      state.detailSize = p && p.sizes && p.sizes.length ? p.sizes[0] : "FreeSize";
      state.detailQty = 1;
    }
    if (view === "about" && param) {
      state.aboutTab = param;
    }
    if (view === "admin" && param) {
      state.adminTab = param;
    }

    document.querySelectorAll(".app-view").forEach((sec) => {
      sec.classList.toggle("active", sec.id === `view-${view}`);
    });

    document.querySelectorAll("[data-nav]").forEach((link) => {
      const target = link.getAttribute("data-nav");
      link.classList.toggle("active", target === view);
    });

    // Collapse mobile navbar if open
    const navCollapse = document.getElementById("mainNavbar");
    if (navCollapse && navCollapse.classList.contains("show") && window.bootstrap) {
      const bsCollapse = window.bootstrap.Collapse.getInstance(navCollapse);
      if (bsCollapse) bsCollapse.hide();
    }

    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderCurrentView() {
    renderNavbarUser();
    renderCartBadge();
    if (state.view === "shop") renderShopView();
    if (state.view === "detail") renderDetailView();
    if (state.view === "login") renderLoginView();
    if (state.view === "about") renderAboutView();
    if (state.view === "admin") renderAdminView();
  }

  // ---------- Navbar User & Cart ----------
  function renderNavbarUser() {
    const slot = document.getElementById("navUserSlot");
    if (!slot) return;
    const user = window.StoreDB.currentUser;
    if (user) {
      slot.innerHTML = `
        <button type="button" class="btn btn-net-outline btn-sm d-inline-flex align-items-center gap-2" id="btnNavAccount">
          <i class="bi bi-person-circle"></i>
          <span class="d-none d-md-inline">${escapeHtml(user.name)}</span>
        </button>`;
      document.getElementById("btnNavAccount").addEventListener("click", () => {
        navigateTo("about", "account");
      });
    } else {
      slot.innerHTML = `
        <button type="button" class="btn btn-net-outline btn-sm d-inline-flex align-items-center gap-1" id="btnNavLogin">
          <i class="bi bi-person"></i>
          <span>Đăng nhập</span>
        </button>`;
      document.getElementById("btnNavLogin").addEventListener("click", () => navigateTo("login"));
    }
  }

  function renderCartBadge() {
    const badge = document.getElementById("cartCountBadge");
    if (!badge) return;
    const count = window.StoreDB.cart.reduce((sum, item) => sum + item.qty, 0);
    badge.textContent = String(count);
    badge.classList.toggle("d-none", count === 0);
  }

  // ---------- 1. SHOP VIEW ----------
  function renderShopView() {
    const heroImg = document.getElementById("shopHeroImg");
    if (heroImg) heroImg.src = window.StoreDB.heroImage;

    const categories = getActiveCategories();
    const activeProducts = getActiveProducts();

    // Category filter pills
    const catWrap = document.getElementById("shopCategoryPills");
    if (catWrap) {
      const allBtn = `
        <button type="button" class="cat-pill ${state.selectedCategory === "all" ? "active" : ""}" data-cat="all">
          <span>Tất cả</span>
          <span class="cat-count">${activeProducts.length}</span>
        </button>`;
      const catBtns = categories
        .map((c) => {
          const count = activeProducts.filter((p) => Number(p.category_id) === Number(c.id)).length;
          const isActive = String(state.selectedCategory) === String(c.id);
          return `
            <button type="button" class="cat-pill ${isActive ? "active" : ""}" data-cat="${c.id}">
              <span>${escapeHtml(c.name)}</span>
              <span class="cat-count">${count}</span>
            </button>`;
        })
        .join("");
      catWrap.innerHTML = allBtn + catBtns;

      catWrap.querySelectorAll("[data-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.selectedCategory = btn.getAttribute("data-cat");
          renderShopView();
        });
      });
    }

    // Filter + Search + Sort
    let filtered = activeProducts.slice();
    if (state.selectedCategory !== "all") {
      filtered = filtered.filter((p) => String(p.category_id) === String(state.selectedCategory));
    }
    if (state.searchQuery.trim()) {
      const q = state.searchQuery.trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          getCategoryName(p.category_id).toLowerCase().includes(q)
      );
    }
    if (state.sortBy === "price-asc") filtered.sort((a, b) => a.price - b.price);
    if (state.sortBy === "price-desc") filtered.sort((a, b) => b.price - a.price);
    if (state.sortBy === "best-seller") filtered.sort((a, b) => (b.sold || 0) - (a.sold || 0));

    const resultCount = document.getElementById("shopResultCount");
    if (resultCount) {
      resultCount.textContent = `Hiển thị ${filtered.length} / ${activeProducts.length} sản phẩm`;
    }

    const grid = document.getElementById("shopProductGrid");
    if (!grid) return;

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="col-12">
          <div class="surface-card p-5 text-center">
            <i class="bi bi-search fs-2 text-muted"></i>
            <h5 class="mt-3 mb-2">Không tìm thấy sản phẩm phù hợp</h5>
            <p class="text-muted small mb-3">Thử đổi từ khóa tìm kiếm hoặc chọn danh mục khác.</p>
            <button type="button" class="btn btn-net-outline btn-sm" id="btnResetShopFilter">Xem tất cả sản phẩm</button>
          </div>
        </div>`;
      const resetBtn = document.getElementById("btnResetShopFilter");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          state.selectedCategory = "all";
          state.searchQuery = "";
          state.sortBy = "default";
          const searchEl = document.getElementById("shopSearchInput");
          const sortEl = document.getElementById("shopSortSelect");
          if (searchEl) searchEl.value = "";
          if (sortEl) sortEl.value = "default";
          renderShopView();
        });
      }
      return;
    }

    grid.innerHTML = filtered
      .map((p) => {
        const badgeClass =
          p.badge === "Mới" ? "badge-new" :
          p.badge === "Sale" ? "badge-sale" :
          p.badge === "Bán chạy" ? "badge-hot" : "";
        const badgeHtml = p.badge ? `<span class="product-badge ${badgeClass}">${escapeHtml(p.badge)}</span>` : "";
        const oldPriceHtml =
          p.old_price && p.old_price > p.price
            ? `<span class="product-old-price ms-2">${formatVND(p.old_price)}</span>`
            : "";

        return `
          <div class="col">
            <article class="product-card">
              <div class="product-img-wrap" data-open-detail="${p.id}">
                <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy">
                ${badgeHtml}
              </div>
              <div class="p-3 d-flex flex-column flex-grow-1">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <span class="text-uppercase small text-muted fw-semibold" style="font-size:0.72rem;letter-spacing:0.04em;">
                    ${escapeHtml(getCategoryName(p.category_id))}
                  </span>
                  <span class="small text-muted" style="font-size:0.75rem;">
                    <i class="bi bi-bag-check me-1"></i>${p.sold || 0}
                  </span>
                </div>
                <h6 class="fw-semibold mb-2" style="cursor:pointer;line-height:1.4;" data-open-detail="${p.id}">
                  ${escapeHtml(p.name)}
                </h6>
                <div class="mt-auto pt-2 d-flex align-items-center justify-content-between gap-2">
                  <div>
                    <span class="product-price">${formatVND(p.price)}</span>
                    ${oldPriceHtml}
                  </div>
                  <button type="button" class="btn btn-net-primary btn-sm px-2 py-1" data-quick-add="${p.id}" title="Thêm vào giỏ">
                    <i class="bi bi-cart-plus"></i>
                  </button>
                </div>
              </div>
            </article>
          </div>`;
      })
      .join("");

    grid.querySelectorAll("[data-open-detail]").forEach((el) => {
      el.addEventListener("click", () => {
        navigateTo("detail", Number(el.getAttribute("data-open-detail")));
      });
    });

    grid.querySelectorAll("[data-quick-add]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const pid = Number(btn.getAttribute("data-quick-add"));
        const prod = window.StoreDB.products.find((x) => x.id === pid);
        if (!prod) return;
        const defaultSize = prod.sizes && prod.sizes.length ? prod.sizes[0] : "FreeSize";
        addToCart(pid, defaultSize, 1);
      });
    });
  }

  // ---------- 2. PRODUCT DETAIL VIEW ----------
  function renderDetailView() {
    const prod = window.StoreDB.products.find((p) => p.id === state.detailProductId) || getActiveProducts()[0];
    if (!prod) return;
    state.detailProductId = prod.id;
    if (!prod.sizes || !prod.sizes.includes(state.detailSize)) {
      state.detailSize = prod.sizes && prod.sizes.length ? prod.sizes[0] : "FreeSize";
    }

    const catName = getCategoryName(prod.category_id);
    const container = document.getElementById("productDetailContent");
    if (!container) return;

    const oldPriceHtml =
      prod.old_price && prod.old_price > prod.price
        ? `<span class="fs-6 text-muted text-decoration-line-through ms-2">${formatVND(prod.old_price)}</span>
           <span class="badge text-bg-danger ms-2">-${Math.round((1 - prod.price / prod.old_price) * 100)}%</span>`
        : "";

    const sizesHtml = (prod.sizes || ["FreeSize"])
      .map(
        (sz) => `
          <button type="button" class="size-btn ${state.detailSize === sz ? "active" : ""}" data-select-size="${escapeHtml(sz)}">
            ${escapeHtml(sz)}
          </button>`
      )
      .join("");

    const related = getActiveProducts()
      .filter((p) => p.category_id === prod.category_id && p.id !== prod.id)
      .slice(0, 4);

    container.innerHTML = `
      <nav aria-label="breadcrumb" class="mb-4">
        <ol class="breadcrumb small mb-0">
          <li class="breadcrumb-item"><a href="#view-shop" class="text-decoration-none text-muted" id="bcBackShop">Cửa hàng</a></li>
          <li class="breadcrumb-item"><a href="#view-shop" class="text-decoration-none text-muted" id="bcBackCat">${escapeHtml(catName)}</a></li>
          <li class="breadcrumb-item active text-dark fw-medium" aria-current="page">${escapeHtml(prod.name)}</li>
        </ol>
      </nav>

      <div class="row g-4 g-lg-5 align-items-start">
        <div class="col-lg-6">
          <div class="detail-image-box shadow-sm">
            <img src="${escapeHtml(prod.image)}" alt="${escapeHtml(prod.name)}">
          </div>
        </div>
        <div class="col-lg-6">
          <div class="surface-card p-4 p-lg-4">
            <div class="d-flex align-items-center justify-content-between mb-2">
              <span class="badge rounded-pill text-bg-light border text-uppercase">${escapeHtml(catName)}</span>
              <span class="small text-muted">Mã SKU: <strong class="text-dark">${escapeHtml(prod.sku)}</strong></span>
            </div>
            <h2 class="font-serif fw-bold mb-2">${escapeHtml(prod.name)}</h2>
            <div class="d-flex align-items-center gap-3 small text-muted mb-3">
              <span><i class="bi bi-star-fill text-warning me-1"></i>4.9 (48 đánh giá)</span>
              <span>•</span>
              <span>Đã bán ${prod.sold || 0}</span>
              <span>•</span>
              <span class="${prod.stock > 0 ? "text-success" : "text-danger"} fw-medium">
                ${prod.stock > 0 ? `Còn ${prod.stock} sản phẩm` : "Hết hàng"}
              </span>
            </div>

            <div class="mb-4 pb-3 border-bottom">
              <span class="fs-3 fw-bold">${formatVND(prod.price)}</span>
              ${oldPriceHtml}
            </div>

            <p class="text-muted mb-4" style="line-height:1.7;">${escapeHtml(prod.description)}</p>

            <div class="mb-3">
              <div class="small fw-semibold mb-2">Màu sắc: <span class="text-muted fw-normal">${escapeHtml(prod.color)}</span></div>
              <span class="color-swatch" style="background-color:${escapeHtml(prod.color_hex || "#18181B")};" title="${escapeHtml(prod.color)}"></span>
            </div>

            <div class="mb-4">
              <div class="small fw-semibold mb-2">Kích cỡ (Size): <span class="text-muted fw-normal">${escapeHtml(state.detailSize)}</span></div>
              <div class="d-flex flex-wrap gap-2">${sizesHtml}</div>
            </div>

            <div class="row g-2 align-items-center mb-4">
              <div class="col-auto">
                <div class="input-group" style="width:128px;">
                  <button class="btn btn-outline-secondary" type="button" id="btnDetailQtyMinus">-</button>
                  <input type="text" class="form-control text-center fw-semibold" id="detailQtyInput" value="${state.detailQty}" readonly>
                  <button class="btn btn-outline-secondary" type="button" id="btnDetailQtyPlus">+</button>
                </div>
              </div>
              <div class="col">
                <button type="button" class="btn btn-net-primary w-100 py-2" id="btnDetailAddCart">
                  <i class="bi bi-bag-plus me-2"></i>Thêm vào giỏ hàng
                </button>
              </div>
              <div class="col-12 col-sm-auto">
                <button type="button" class="btn btn-net-outline w-100 py-2 px-3" id="btnDetailBuyNow">
                  Mua ngay
                </button>
              </div>
            </div>

            <div class="row g-2 small text-muted pt-3 border-top">
              <div class="col-sm-6"><i class="bi bi-truck me-2 text-dark"></i>Miễn phí ship đơn từ 500.000₫</div>
              <div class="col-sm-6"><i class="bi bi-arrow-repeat me-2 text-dark"></i>Đổi size miễn phí trong 14 ngày</div>
              <div class="col-sm-12"><i class="bi bi-layers me-2 text-dark"></i>Chất liệu: <strong class="text-dark">${escapeHtml(prod.material)}</strong></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Product Tabs -->
      <div class="surface-card p-4 mt-4">
        <ul class="nav nav-tabs mb-3" role="tablist">
          <li class="nav-item"><button class="nav-link active text-dark fw-medium" data-bs-toggle="tab" data-bs-target="#tabSpecs" type="button">Thông số & Chất liệu</button></li>
          <li class="nav-item"><button class="nav-link text-dark fw-medium" data-bs-toggle="tab" data-bs-target="#tabSizeGuide" type="button">Hướng dẫn chọn size</button></li>
          <li class="nav-item"><button class="nav-link text-dark fw-medium" data-bs-toggle="tab" data-bs-target="#tabPolicy" type="button">Bảo quản & Đổi trả</button></li>
        </ul>
        <div class="tab-content small text-muted">
          <div class="tab-pane fade show active" id="tabSpecs">
            <div class="row g-3">
              <div class="col-md-6"><strong>Mã sản phẩm:</strong> ${escapeHtml(prod.sku)}</div>
              <div class="col-md-6"><strong>Danh mục:</strong> ${escapeHtml(catName)}</div>
              <div class="col-md-6"><strong>Chất liệu chính:</strong> ${escapeHtml(prod.material)}</div>
              <div class="col-md-6"><strong>Màu sắc:</strong> ${escapeHtml(prod.color)}</div>
            </div>
          </div>
          <div class="tab-pane fade" id="tabSizeGuide">
            <div class="table-responsive">
              <table class="table table-sm table-bordered mb-0">
                <thead class="table-light">
                  <tr><th>Size</th><th>Chiều cao (cm)</th><th>Cân nặng (kg)</th></tr>
                </thead>
                <tbody>
                  <tr><td>S / 29</td><td>160 – 168</td><td>52 – 60</td></tr>
                  <tr><td>M / 30</td><td>168 – 174</td><td>60 – 68</td></tr>
                  <tr><td>L / 31–32</td><td>174 – 180</td><td>68 – 77</td></tr>
                  <tr><td>XL / 34</td><td>180 – 186</td><td>77 – 88</td></tr>
                </tbody>
              </table>
            </div>
          </div>
          <div class="tab-pane fade" id="tabPolicy">
            <p class="mb-1">• Giặt máy chế độ nhẹ với nước lạnh, lộn trái sản phẩm trước khi giặt và phơi nơi thoáng mát.</p>
            <p class="mb-0">• Hỗ trợ đổi size / đổi mẫu trong vòng 14 ngày kể từ khi nhận hàng với sản phẩm còn nguyên tem mác.</p>
          </div>
        </div>
      </div>

      <!-- Related Products -->
      <div class="mt-5">
        <div class="d-flex align-items-center justify-content-between mb-3">
          <h4 class="font-serif fw-bold mb-0">Sản phẩm cùng danh mục</h4>
          <button type="button" class="btn btn-net-outline btn-sm" id="btnBackToAllShop">Xem thêm tại Shop</button>
        </div>
        <div class="row row-cols-2 row-cols-md-4 g-3">
          ${related
            .map(
              (r) => `
              <div class="col">
                <div class="product-card" style="cursor:pointer;" data-related-id="${r.id}">
                  <div class="product-img-wrap">
                    <img src="${escapeHtml(r.image)}" alt="${escapeHtml(r.name)}">
                  </div>
                  <div class="p-3">
                    <div class="small fw-semibold text-truncate">${escapeHtml(r.name)}</div>
                    <div class="product-price small mt-1">${formatVND(r.price)}</div>
                  </div>
                </div>
              </div>`
            )
            .join("")}
        </div>
      </div>`;

    document.getElementById("bcBackShop").addEventListener("click", (e) => {
      e.preventDefault();
      state.selectedCategory = "all";
      navigateTo("shop");
    });
    document.getElementById("bcBackCat").addEventListener("click", (e) => {
      e.preventDefault();
      state.selectedCategory = String(prod.category_id);
      navigateTo("shop");
    });
    document.getElementById("btnBackToAllShop").addEventListener("click", () => navigateTo("shop"));

    container.querySelectorAll("[data-select-size]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.detailSize = btn.getAttribute("data-select-size");
        renderDetailView();
      });
    });

    document.getElementById("btnDetailQtyMinus").addEventListener("click", () => {
      if (state.detailQty > 1) {
        state.detailQty--;
        document.getElementById("detailQtyInput").value = state.detailQty;
      }
    });
    document.getElementById("btnDetailQtyPlus").addEventListener("click", () => {
      if (state.detailQty < Math.max(1, prod.stock)) {
        state.detailQty++;
        document.getElementById("detailQtyInput").value = state.detailQty;
      }
    });

    document.getElementById("btnDetailAddCart").addEventListener("click", () => {
      addToCart(prod.id, state.detailSize, state.detailQty);
    });
    document.getElementById("btnDetailBuyNow").addEventListener("click", () => {
      addToCart(prod.id, state.detailSize, state.detailQty, false);
      openCartDrawer();
    });

    container.querySelectorAll("[data-related-id]").forEach((card) => {
      card.addEventListener("click", () => {
        navigateTo("detail", Number(card.getAttribute("data-related-id")));
      });
    });
  }

  // ---------- 3. CART & CHECKOUT ----------
  function addToCart(productId, size, qty = 1, notify = true) {
    const prod = window.StoreDB.products.find((p) => p.id === Number(productId));
    if (!prod) return;
    const existing = window.StoreDB.cart.find((item) => item.product_id === prod.id && item.size === size);
    if (existing) {
      existing.qty += qty;
    } else {
      window.StoreDB.cart.push({
        product_id: prod.id,
        name: prod.name,
        image: prod.image,
        price: prod.price,
        size: size || "FreeSize",
        qty: qty
      });
    }
    window.StoreDB.persist();
    renderCartBadge();
    renderCartDrawerBody();
    if (notify) showToast(`Đã thêm "${prod.name}" (Size ${size}) vào giỏ hàng`, "success");
  }

  function openCartDrawer() {
    renderCartDrawerBody();
    const el = document.getElementById("cartOffcanvas");
    if (el && window.bootstrap) {
      const inst = window.bootstrap.Offcanvas.getInstance(el) || new window.bootstrap.Offcanvas(el);
      inst.show();
    }
  }

  function renderCartDrawerBody() {
    const listEl = document.getElementById("cartItemsList");
    const subEl = document.getElementById("cartSubtotal");
    const shipEl = document.getElementById("cartShipping");
    const totalEl = document.getElementById("cartTotal");
    const btnCheckout = document.getElementById("btnOpenCheckout");
    if (!listEl) return;

    const cart = window.StoreDB.cart;
    if (!cart.length) {
      listEl.innerHTML = `
        <div class="text-center py-5 text-muted">
          <i class="bi bi-bag fs-1"></i>
          <p class="mt-2 mb-0 small">Giỏ hàng của bạn đang trống.</p>
        </div>`;
      if (subEl) subEl.textContent = "0₫";
      if (shipEl) shipEl.textContent = "0₫";
      if (totalEl) totalEl.textContent = "0₫";
      if (btnCheckout) btnCheckout.disabled = true;
      return;
    }

    const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const shipping = subtotal >= 500000 ? 0 : 30000;
    const total = subtotal + shipping;

    if (subEl) subEl.textContent = formatVND(subtotal);
    if (shipEl) shipEl.textContent = shipping === 0 ? "Miễn phí" : formatVND(shipping);
    if (totalEl) totalEl.textContent = formatVND(total);
    if (btnCheckout) btnCheckout.disabled = false;

    listEl.innerHTML = cart
      .map(
        (item, idx) => `
          <div class="d-flex gap-3 py-3 border-bottom align-items-center">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" class="admin-thumb" style="width:60px;height:60px;">
            <div class="flex-grow-1 min-w-0">
              <div class="fw-semibold small text-truncate">${escapeHtml(item.name)}</div>
              <div class="text-muted" style="font-size:0.78rem;">Size: ${escapeHtml(item.size)} • ${formatVND(item.price)}</div>
              <div class="d-flex align-items-center gap-2 mt-2">
                <button type="button" class="btn btn-outline-secondary btn-sm py-0 px-2" data-cart-dec="${idx}">-</button>
                <span class="small fw-semibold">${item.qty}</span>
                <button type="button" class="btn btn-outline-secondary btn-sm py-0 px-2" data-cart-inc="${idx}">+</button>
                <button type="button" class="btn btn-link text-danger btn-sm ms-auto p-0" data-cart-del="${idx}" title="Xóa">
                  <i class="bi bi-trash"></i>
                </button>
              </div>
            </div>
          </div>`
      )
      .join("");

    listEl.querySelectorAll("[data-cart-dec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.getAttribute("data-cart-dec"));
        if (window.StoreDB.cart[i].qty > 1) window.StoreDB.cart[i].qty--;
        else window.StoreDB.cart.splice(i, 1);
        window.StoreDB.persist();
        renderCartBadge();
        renderCartDrawerBody();
      });
    });
    listEl.querySelectorAll("[data-cart-inc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.getAttribute("data-cart-inc"));
        window.StoreDB.cart[i].qty++;
        window.StoreDB.persist();
        renderCartBadge();
        renderCartDrawerBody();
      });
    });
    listEl.querySelectorAll("[data-cart-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.getAttribute("data-cart-del"));
        window.StoreDB.cart.splice(i, 1);
        window.StoreDB.persist();
        renderCartBadge();
        renderCartDrawerBody();
      });
    });
  }

  // ---------- 4. LOGIN / REGISTER VIEW ----------
  function renderLoginView() {
    const authImg = document.getElementById("authHeroImg");
    if (authImg) authImg.src = window.StoreDB.heroImage;
  }

  // ---------- 5. ABOUT / INFO & ACCOUNT VIEW ----------
  function renderAboutView() {
    document.querySelectorAll("[data-about-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-about-tab") === state.aboutTab);
    });
    const brandPane = document.getElementById("aboutPaneBrand");
    const accPane = document.getElementById("aboutPaneAccount");
    if (brandPane) brandPane.classList.toggle("d-none", state.aboutTab !== "brand");
    if (accPane) accPane.classList.toggle("d-none", state.aboutTab !== "account");

    if (state.aboutTab === "account") {
      renderAccountPanel();
    }
  }

  function renderAccountPanel() {
    const box = document.getElementById("accountProfileContent");
    if (!box) return;
    const user = window.StoreDB.currentUser;
    if (!user) {
      box.innerHTML = `
        <div class="surface-card p-5 text-center">
          <i class="bi bi-person-lock fs-1 text-muted"></i>
          <h5 class="mt-3">Bạn chưa đăng nhập</h5>
          <p class="text-muted small mb-3">Đăng nhập để xem thông tin tài khoản, địa chỉ giao hàng và lịch sử đơn hàng của bạn.</p>
          <button type="button" class="btn btn-net-primary" id="btnAccGoLogin">Đi tới trang Đăng nhập</button>
        </div>`;
      document.getElementById("btnAccGoLogin").addEventListener("click", () => navigateTo("login"));
      return;
    }

    const myOrders = window.StoreDB.orders.filter(
      (o) => o.customer_email.toLowerCase() === user.email.toLowerCase() || user.role === "admin"
    );

    box.innerHTML = `
      <div class="row g-4">
        <div class="col-lg-4">
          <div class="surface-card p-4">
            <div class="d-flex align-items-center gap-3 mb-3">
              <div class="rounded-circle bg-dark text-white d-flex align-items-center justify-content-center fw-bold" style="width:52px;height:52px;font-size:1.2rem;">
                ${escapeHtml(user.name.charAt(0).toUpperCase())}
              </div>
              <div>
                <h6 class="mb-0 fw-bold">${escapeHtml(user.name)}</h6>
                <span class="badge ${user.role === "admin" ? "text-bg-dark" : "text-bg-secondary"} mt-1">
                  ${user.role === "admin" ? "Quản trị viên" : "Khách hàng thành viên"}
                </span>
              </div>
            </div>
            <form id="profileUpdateForm" class="small">
              <div class="mb-2">
                <label class="form-label fw-medium">Họ và tên</label>
                <input type="text" class="form-control form-control-sm" name="fullname" id="profName" value="${escapeHtml(user.name)}" required>
              </div>
              <div class="mb-2">
                <label class="form-label fw-medium">Email</label>
                <input type="email" class="form-control form-control-sm" value="${escapeHtml(user.email)}" disabled>
              </div>
              <div class="mb-2">
                <label class="form-label fw-medium">Số điện thoại</label>
                <input type="text" class="form-control form-control-sm" name="phone" id="profPhone" value="${escapeHtml(user.phone || "")}">
              </div>
              <div class="mb-3">
                <label class="form-label fw-medium">Địa chỉ mặc định</label>
                <textarea class="form-control form-control-sm" name="address" id="profAddress" rows="2">${escapeHtml(user.address || "")}</textarea>
              </div>
              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-net-primary btn-sm flex-grow-1">Lưu thông tin</button>
                <button type="button" class="btn btn-outline-danger btn-sm" id="btnLogoutAccount">Đăng xuất</button>
              </div>
            </form>
          </div>
        </div>
        <div class="col-lg-8">
          <div class="surface-card p-4">
            <h5 class="font-serif fw-bold mb-3">Đơn hàng của bạn (${myOrders.length})</h5>
            ${
              myOrders.length
                ? `<div class="table-responsive">
                    <table class="table table-hover small mb-0">
                      <thead class="table-light">
                        <tr><th>Mã đơn</th><th>Ngày đặt</th><th>Sản phẩm</th><th class="text-end">Tổng tiền</th><th>Trạng thái</th></tr>
                      </thead>
                      <tbody>
                        ${myOrders
                          .map(
                            (o) => `
                            <tr>
                              <td class="fw-semibold">${escapeHtml(o.id)}</td>
                              <td>${escapeHtml(o.created_at)}</td>
                              <td>${o.items.map((it) => `${escapeHtml(it.name)} (x${it.qty})`).join("<br>")}</td>
                              <td class="text-end fw-bold">${formatVND(o.total)}</td>
                              <td>${renderOrderStatusBadge(o.status)}</td>
                            </tr>`
                          )
                          .join("")}
                      </tbody>
                    </table>
                  </div>`
                : `<p class="text-muted small mb-0">Chưa có đơn hàng nào. Hãy khám phá cửa hàng NÉT nhé!</p>`
            }
          </div>
        </div>
      </div>`;

    document.getElementById("profileUpdateForm").addEventListener("submit", (e) => {
      e.preventDefault();
      user.name = document.getElementById("profName").value.trim() || user.name;
      user.phone = document.getElementById("profPhone").value.trim();
      user.address = document.getElementById("profAddress").value.trim();
      window.StoreDB.persist();
      renderNavbarUser();
      showToast("Đã cập nhật thông tin tài khoản!", "success");
    });

    document.getElementById("btnLogoutAccount").addEventListener("click", () => {
      window.StoreDB.currentUser = null;
      window.StoreDB.persist();
      renderNavbarUser();
      renderAccountPanel();
      showToast("Bạn đã đăng xuất.", "dark");
    });
  }

  function renderOrderStatusBadge(status) {
    const map = {
      "Hoàn thành": "text-bg-success",
      "Đang giao": "text-bg-primary",
      "Chờ xác nhận": "text-bg-warning",
      "Đã hủy": "text-bg-danger"
    };
    return `<span class="badge ${map[status] || "text-bg-secondary"}">${escapeHtml(status)}</span>`;
  }

  // ---------- 6. ADMIN / MANAGEMENT VIEW ----------
  function renderAdminView() {
    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-admin-tab") === state.adminTab);
    });

    const content = document.getElementById("adminTabContent");
    if (!content) return;

    if (state.adminTab === "dashboard") renderAdminDashboard(content);
    if (state.adminTab === "products") renderAdminProducts(content);
    if (state.adminTab === "categories") renderAdminCategories(content);
    if (state.adminTab === "orders") renderAdminOrders(content);
  }

  function renderAdminDashboard(container) {
    const activeProds = getActiveProducts();
    const activeCats = getActiveCategories();
    const orders = window.StoreDB.orders;
    const revenue = orders
      .filter((o) => o.status !== "Đã hủy")
      .reduce((sum, o) => sum + Number(o.total || 0), 0);

    const catBreakdown = activeCats.map((c) => {
      const items = activeProds.filter((p) => Number(p.category_id) === Number(c.id));
      const totalStock = items.reduce((s, p) => s + Number(p.stock || 0), 0);
      const pct = activeProds.length ? Math.round((items.length / activeProds.length) * 100) : 0;
      return { name: c.name, count: items.length, stock: totalStock, pct };
    });

    container.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h4 class="font-serif fw-bold mb-1">Tổng quan quản trị NetShop_MVC</h4>
          <p class="text-muted small mb-0">Theo dõi doanh thu, tồn kho 20 sản phẩm và trạng thái đơn hàng theo thời gian thực.</p>
        </div>
        <button type="button" class="btn btn-net-outline btn-sm" id="btnResetDemoData">
          <i class="bi bi-arrow-counterclockwise me-1"></i>Khôi phục dữ liệu mẫu
        </button>
      </div>

      <div class="row g-3 mb-4">
        <div class="col-6 col-xl-3">
          <div class="kpi-card">
            <div class="small text-muted mb-1">Doanh thu (tạm tính)</div>
            <div class="fs-5 fw-bold">${formatVND(revenue)}</div>
            <div class="small text-success mt-1"><i class="bi bi-graph-up-arrow me-1"></i>Từ ${orders.length} đơn hàng</div>
          </div>
        </div>
        <div class="col-6 col-xl-3">
          <div class="kpi-card">
            <div class="small text-muted mb-1">Sản phẩm đang bán</div>
            <div class="fs-5 fw-bold">${activeProds.length} / ${window.StoreDB.products.length}</div>
            <div class="small text-muted mt-1">Soft-delete: deleted = 0</div>
          </div>
        </div>
        <div class="col-6 col-xl-3">
          <div class="kpi-card">
            <div class="small text-muted mb-1">Danh mục hoạt động</div>
            <div class="fs-5 fw-bold">${activeCats.length}</div>
            <div class="small text-muted mt-1">Bảng MySQL: category</div>
          </div>
        </div>
        <div class="col-6 col-xl-3">
          <div class="kpi-card">
            <div class="small text-muted mb-1">Đơn chờ xác nhận</div>
            <div class="fs-5 fw-bold">${orders.filter((o) => o.status === "Chờ xác nhận").length}</div>
            <div class="small text-warning mt-1"><i class="bi bi-clock me-1"></i>Cần xử lý sớm</div>
          </div>
        </div>
      </div>

      <div class="row g-4">
        <div class="col-lg-7">
          <div class="border rounded-4 p-3 h-100">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h6 class="fw-bold mb-0">Đơn hàng gần đây</h6>
              <button type="button" class="btn btn-link btn-sm text-decoration-none p-0" id="btnDashGoOrders">Xem tất cả</button>
            </div>
            <div class="table-responsive">
              <table class="table table-sm small mb-0">
                <thead class="table-light">
                  <tr><th>Mã đơn</th><th>Khách hàng</th><th class="text-end">Tổng tiền</th><th>Trạng thái</th></tr>
                </thead>
                <tbody>
                  ${orders
                    .slice(0, 5)
                    .map(
                      (o) => `
                      <tr>
                        <td class="fw-semibold">${escapeHtml(o.id)}</td>
                        <td>${escapeHtml(o.customer_name)}</td>
                        <td class="text-end fw-semibold">${formatVND(o.total)}</td>
                        <td>${renderOrderStatusBadge(o.status)}</td>
                      </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div class="col-lg-5">
          <div class="border rounded-4 p-3 h-100">
            <h6 class="fw-bold mb-3">Phân bổ sản phẩm theo danh mục</h6>
            ${catBreakdown
              .map(
                (c) => `
                <div class="mb-3">
                  <div class="d-flex justify-content-between small mb-1">
                    <span class="fw-medium">${escapeHtml(c.name)}</span>
                    <span class="text-muted">${c.count} SP • Tồn ${c.stock}</span>
                  </div>
                  <div class="progress" style="height:7px;">
                    <div class="progress-bar bg-dark" style="width:${c.pct}%"></div>
                  </div>
                </div>`
              )
              .join("")}
          </div>
        </div>
      </div>`;

    document.getElementById("btnDashGoOrders").addEventListener("click", () => {
      state.adminTab = "orders";
      renderAdminView();
    });
    document.getElementById("btnResetDemoData").addEventListener("click", () => {
      window.StoreDB.resetDemo();
      renderAdminView();
      showToast("Đã khôi phục toàn bộ 20 sản phẩm & 5 danh mục mẫu!", "success");
    });
  }

  function renderAdminProducts(container) {
    const categories = getActiveCategories();
    let list = window.StoreDB.products.slice();

    if (state.adminProductCat !== "all") {
      list = list.filter((p) => String(p.category_id) === String(state.adminProductCat));
    }
    if (state.adminProductSearch.trim()) {
      const q = state.adminProductSearch.trim().toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
    }

    container.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <div>
          <h4 class="font-serif fw-bold mb-0">Quản lý sản phẩm (${list.length})</h4>
          <span class="small text-muted">Thêm, sửa và xóa mềm (deleted = 0/1) đồng bộ trực tiếp với giao diện Shop.</span>
        </div>
        <button type="button" class="btn btn-net-primary btn-sm" id="btnOpenAddProduct">
          <i class="bi bi-plus-lg me-1"></i>Thêm sản phẩm
        </button>
      </div>

      <div class="row g-2 mb-3">
        <div class="col-md-6">
          <input type="search" class="form-control form-control-sm" id="adminProdSearch" placeholder="Tìm theo tên hoặc mã SKU..." value="${escapeHtml(state.adminProductSearch)}">
        </div>
        <div class="col-md-4">
          <select class="form-select form-select-sm" id="adminProdCatFilter">
            <option value="all">Tất cả danh mục</option>
            ${categories
              .map(
                (c) => `<option value="${c.id}" ${String(state.adminProductCat) === String(c.id) ? "selected" : ""}>${escapeHtml(c.name)}</option>`
              )
              .join("")}
          </select>
        </div>
      </div>

      <div class="table-responsive border rounded-4">
        <table class="table table-hover small mb-0">
          <thead class="table-light">
            <tr>
              <th>Sản phẩm</th>
              <th>Danh mục</th>
              <th class="text-end">Giá bán</th>
              <th class="text-center">Tồn kho</th>
              <th>Trạng thái</th>
              <th class="text-end">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map(
                (p) => `
                <tr class="${Number(p.deleted) === 1 ? "table-secondary opacity-75" : ""}">
                  <td>
                    <div class="d-flex align-items-center gap-2">
                      <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" class="admin-thumb">
                      <div>
                        <div class="fw-semibold">${escapeHtml(p.name)}</div>
                        <div class="text-muted" style="font-size:0.74rem;">${escapeHtml(p.sku)} • ${escapeHtml(p.color)}</div>
                      </div>
                    </div>
                  </td>
                  <td>${escapeHtml(getCategoryName(p.category_id))}</td>
                  <td class="text-end fw-semibold">${formatVND(p.price)}</td>
                  <td class="text-center">${p.stock}</td>
                  <td>
                    ${
                      Number(p.deleted) === 0
                        ? '<span class="badge text-bg-success">Đang bán</span>'
                        : '<span class="badge text-bg-secondary">Đã ẩn (deleted=1)</span>'
                    }
                  </td>
                  <td class="text-end text-nowrap">
                    <button type="button" class="btn btn-outline-dark btn-sm py-0 px-2 me-1" data-edit-prod="${p.id}" title="Sửa">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button type="button" class="btn ${Number(p.deleted) === 0 ? "btn-outline-danger" : "btn-outline-success"} btn-sm py-0 px-2" data-toggle-del="${p.id}" title="${Number(p.deleted) === 0 ? "Ẩn sản phẩm" : "Khôi phục"}">
                      <i class="bi ${Number(p.deleted) === 0 ? "bi-eye-slash" : "bi-arrow-clockwise"}"></i>
                    </button>
                  </td>
                </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`;

    document.getElementById("adminProdSearch").addEventListener("input", (e) => {
      state.adminProductSearch = e.target.value;
      renderAdminProducts(container);
    });
    document.getElementById("adminProdCatFilter").addEventListener("change", (e) => {
      state.adminProductCat = e.target.value;
      renderAdminProducts(container);
    });
    document.getElementById("btnOpenAddProduct").addEventListener("click", () => openProductModal(null));

    container.querySelectorAll("[data-edit-prod]").forEach((btn) => {
      btn.addEventListener("click", () => openProductModal(Number(btn.getAttribute("data-edit-prod"))));
    });
    container.querySelectorAll("[data-toggle-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = Number(btn.getAttribute("data-toggle-del"));
        const prod = window.StoreDB.products.find((x) => x.id === pid);
        if (!prod) return;
        prod.deleted = Number(prod.deleted) === 0 ? 1 : 0;
        window.StoreDB.persist();
        renderAdminProducts(container);
        showToast(prod.deleted ? `Đã ẩn "${prod.name}" khỏi Shop` : `Đã khôi phục "${prod.name}"`, "dark");
      });
    });
  }

  function openProductModal(productId) {
    const titleEl = document.getElementById("productModalTitle");
    const catSelect = document.getElementById("prodCategoryInput");
    catSelect.innerHTML = getActiveCategories()
      .map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`)
      .join("");

    const prod = productId ? window.StoreDB.products.find((p) => p.id === productId) : null;
    document.getElementById("prodIdInput").value = prod ? prod.id : "";
    document.getElementById("prodNameInput").value = prod ? prod.name : "";
    document.getElementById("prodSkuInput").value = prod ? prod.sku : `NET-SP${window.StoreDB.products.length + 1}`;
    catSelect.value = prod ? prod.category_id : (getActiveCategories()[0]?.id || 1);
    document.getElementById("prodPriceInput").value = prod ? prod.price : 390000;
    document.getElementById("prodStockInput").value = prod ? prod.stock : 20;
    document.getElementById("prodColorInput").value = prod ? prod.color : "Đen";
    document.getElementById("prodMaterialInput").value = prod ? prod.material : "100% Cotton";
    document.getElementById("prodDescInput").value = prod ? prod.description : "";

    titleEl.textContent = prod ? `Chỉnh sửa: ${prod.name}` : "Thêm sản phẩm mới";
    showModalById("productCrudModal");
  }

  function renderAdminCategories(container) {
    const cats = window.StoreDB.categories;
    container.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <div>
          <h4 class="font-serif fw-bold mb-0">Quản lý danh mục (${cats.length})</h4>
          <span class="small text-muted">Cấu trúc bảng <code>category</code> (id, name, slug, description, deleted).</span>
        </div>
        <button type="button" class="btn btn-net-primary btn-sm" id="btnOpenAddCategory">
          <i class="bi bi-plus-lg me-1"></i>Thêm danh mục
        </button>
      </div>

      <div class="table-responsive border rounded-4">
        <table class="table table-hover small mb-0">
          <thead class="table-light">
            <tr><th>ID</th><th>Tên danh mục</th><th>Slug</th><th>Mô tả</th><th class="text-center">Số SP</th><th class="text-end">Thao tác</th></tr>
          </thead>
          <tbody>
            ${cats
              .map((c) => {
                const count = window.StoreDB.products.filter((p) => Number(p.category_id) === Number(c.id) && Number(p.deleted) === 0).length;
                return `
                  <tr>
                    <td class="fw-semibold">#${c.id}</td>
                    <td class="fw-semibold">${escapeHtml(c.name)}</td>
                    <td><code>${escapeHtml(c.slug)}</code></td>
                    <td class="text-muted">${escapeHtml(c.description)}</td>
                    <td class="text-center"><span class="badge text-bg-light border">${count}</span></td>
                    <td class="text-end text-nowrap">
                      <button type="button" class="btn btn-outline-dark btn-sm py-0 px-2 me-1" data-edit-cat="${c.id}"><i class="bi bi-pencil"></i></button>
                      <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2" data-del-cat="${c.id}"><i class="bi bi-trash"></i></button>
                    </td>
                  </tr>`;
              })
              .join("")}
          </tbody>
        </table>
      </div>`;

    document.getElementById("btnOpenAddCategory").addEventListener("click", () => openCategoryModal(null));
    container.querySelectorAll("[data-edit-cat]").forEach((btn) => {
      btn.addEventListener("click", () => openCategoryModal(Number(btn.getAttribute("data-edit-cat"))));
    });
    container.querySelectorAll("[data-del-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cid = Number(btn.getAttribute("data-del-cat"));
        const used = window.StoreDB.products.some((p) => Number(p.category_id) === cid && Number(p.deleted) === 0);
        if (used) {
          showToast("Không thể xóa danh mục đang có sản phẩm hoạt động!", "warning");
          return;
        }
        window.StoreDB.categories = window.StoreDB.categories.filter((c) => Number(c.id) !== cid);
        window.StoreDB.persist();
        renderAdminCategories(container);
        showToast("Đã xóa danh mục.", "dark");
      });
    });
  }

  function openCategoryModal(catId) {
    const cat = catId ? window.StoreDB.categories.find((c) => Number(c.id) === catId) : null;
    document.getElementById("catIdInput").value = cat ? cat.id : "";
    document.getElementById("catNameInput").value = cat ? cat.name : "";
    document.getElementById("catSlugInput").value = cat ? cat.slug : "";
    document.getElementById("catDescInput").value = cat ? cat.description : "";
    document.getElementById("categoryModalTitle").textContent = cat ? "Sửa danh mục" : "Thêm danh mục mới";
    showModalById("categoryCrudModal");
  }

  function renderAdminOrders(container) {
    const orders = window.StoreDB.orders;
    container.innerHTML = `
      <div class="mb-3">
        <h4 class="font-serif fw-bold mb-0">Quản lý đơn hàng (${orders.length})</h4>
        <span class="small text-muted">Cập nhật trạng thái đơn hàng trực tiếp và xem chi tiết sản phẩm trong từng đơn.</span>
      </div>
      <div class="table-responsive border rounded-4">
        <table class="table table-hover small mb-0">
          <thead class="table-light">
            <tr><th>Mã đơn</th><th>Khách hàng</th><th>Ngày đặt</th><th class="text-end">Tổng tiền</th><th>Trạng thái</th><th class="text-end">Chi tiết</th></tr>
          </thead>
          <tbody>
            ${orders
              .map(
                (o, idx) => `
                <tr>
                  <td class="fw-semibold">${escapeHtml(o.id)}</td>
                  <td>
                    <div class="fw-medium">${escapeHtml(o.customer_name)}</div>
                    <div class="text-muted" style="font-size:0.74rem;">${escapeHtml(o.customer_phone)}</div>
                  </td>
                  <td>${escapeHtml(o.created_at)}</td>
                  <td class="text-end fw-bold">${formatVND(o.total)}</td>
                  <td style="min-width:145px;">
                    <select class="form-select form-select-sm" data-order-status="${idx}">
                      ${["Chờ xác nhận", "Đang giao", "Hoàn thành", "Đã hủy"]
                        .map((st) => `<option value="${st}" ${o.status === st ? "selected" : ""}>${st}</option>`)
                        .join("")}
                    </select>
                  </td>
                  <td class="text-end">
                    <button type="button" class="btn btn-outline-dark btn-sm py-0 px-2" data-view-order="${idx}">
                      <i class="bi bi-eye"></i>
                    </button>
                  </td>
                </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`;

    container.querySelectorAll("[data-order-status]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const idx = Number(sel.getAttribute("data-order-status"));
        window.StoreDB.orders[idx].status = sel.value;
        window.StoreDB.persist();
        showToast(`Đã chuyển đơn ${window.StoreDB.orders[idx].id} sang "${sel.value}"`, "success");
      });
    });

    container.querySelectorAll("[data-view-order]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-view-order"));
        const o = window.StoreDB.orders[idx];
        if (!o) return;
        document.getElementById("orderDetailModalTitle").textContent = `Chi tiết đơn hàng ${o.id}`;
        document.getElementById("orderDetailModalBody").innerHTML = `
          <div class="small mb-3">
            <div><strong>Khách hàng:</strong> ${escapeHtml(o.customer_name)} (${escapeHtml(o.customer_phone)})</div>
            <div><strong>Email:</strong> ${escapeHtml(o.customer_email)}</div>
            <div><strong>Địa chỉ:</strong> ${escapeHtml(o.shipping_address)}</div>
            <div><strong>Thanh toán:</strong> ${escapeHtml(o.payment_method)}</div>
            <div><strong>Trạng thái:</strong> ${renderOrderStatusBadge(o.status)}</div>
          </div>
          <table class="table table-sm table-bordered small mb-0">
            <thead class="table-light">
              <tr><th>Sản phẩm</th><th>Size</th><th class="text-center">SL</th><th class="text-end">Thành tiền</th></tr>
            </thead>
            <tbody>
              ${o.items
                .map(
                  (it) => `
                  <tr>
                    <td>${escapeHtml(it.name)}</td>
                    <td>${escapeHtml(it.size || "FreeSize")}</td>
                    <td class="text-center">${it.qty}</td>
                    <td class="text-end">${formatVND(it.price * it.qty)}</td>
                  </tr>`
                )
                .join("")}
              <tr class="table-light fw-bold">
                <td colspan="3" class="text-end">Tổng cộng</td>
                <td class="text-end">${formatVND(o.total)}</td>
              </tr>
            </tbody>
          </table>`;
        showModalById("orderDetailModal");
      });
    });
  }

  // ---------- Global Event Wiring ----------
  function bindEvents() {
    // Top nav links
    document.querySelectorAll("[data-nav]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        navigateTo(el.getAttribute("data-nav"));
      });
    });

    // Hero CTA
    const heroBtn = document.getElementById("btnHeroExplore");
    if (heroBtn) {
      heroBtn.addEventListener("click", () => {
        const catalog = document.getElementById("shopCatalogAnchor");
        if (catalog) catalog.scrollIntoView({ behavior: "smooth" });
      });
    }

    // Shop search & sort
    const searchInput = document.getElementById("shopSearchInput");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.searchQuery = e.target.value;
        renderShopView();
      });
    }
    const sortSelect = document.getElementById("shopSortSelect");
    if (sortSelect) {
      sortSelect.addEventListener("change", (e) => {
        state.sortBy = e.target.value;
        renderShopView();
      });
    }

    // Open cart
    const btnCart = document.getElementById("btnOpenCart");
    if (btnCart) btnCart.addEventListener("click", openCartDrawer);

    // Checkout flow
    const btnOpenCheckout = document.getElementById("btnOpenCheckout");
    if (btnOpenCheckout) {
      btnOpenCheckout.addEventListener("click", () => {
        const user = window.StoreDB.currentUser;
        if (user) {
          document.getElementById("chkName").value = user.name || "";
          document.getElementById("chkEmail").value = user.email || "";
          document.getElementById("chkPhone").value = user.phone || "";
          document.getElementById("chkAddress").value = user.address || "";
        }
        const subtotal = window.StoreDB.cart.reduce((s, i) => s + i.price * i.qty, 0);
        const ship = subtotal >= 500000 ? 0 : 30000;
        document.getElementById("chkSummaryTotal").textContent = formatVND(subtotal + ship);

        const offcanvasEl = document.getElementById("cartOffcanvas");
        if (offcanvasEl && window.bootstrap) {
          const inst = window.bootstrap.Offcanvas.getInstance(offcanvasEl);
          if (inst) inst.hide();
        }
        showModalById("checkoutModal");
      });
    }

    const checkoutForm = document.getElementById("checkoutForm");
    if (checkoutForm) {
      checkoutForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!window.StoreDB.cart.length) return;
        const subtotal = window.StoreDB.cart.reduce((s, i) => s + i.price * i.qty, 0);
        const ship = subtotal >= 500000 ? 0 : 30000;
        const now = new Date();
        const pad = (n) => String(n).padStart(2, "0");
        const orderId = `DH-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(window.StoreDB.orders.length + 1)}`;
        const newOrder = {
          id: orderId,
          customer_name: document.getElementById("chkName").value.trim(),
          customer_email: document.getElementById("chkEmail").value.trim(),
          customer_phone: document.getElementById("chkPhone").value.trim(),
          shipping_address: document.getElementById("chkAddress").value.trim(),
          payment_method: document.getElementById("chkPayment").value,
          status: "Chờ xác nhận",
          created_at: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`,
          items: window.StoreDB.cart.map((i) => ({ ...i })),
          total: subtotal + ship
        };
        window.StoreDB.orders.unshift(newOrder);
        window.StoreDB.cart = [];
        window.StoreDB.persist();
        renderCartBadge();
        hideModalById("checkoutModal");
        checkoutForm.reset();
        showToast(`Đặt hàng thành công! Mã đơn ${orderId}`, "success");
      });
    }

    // Login / Register forms
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const found = window.StoreDB.users.find((u) => u.email.toLowerCase() === email);
        if (found) {
          window.StoreDB.currentUser = found;
          window.StoreDB.persist();
          showToast(`Chào mừng quay lại, ${found.name}!`, "success");
          navigateTo(found.role === "admin" ? "admin" : "shop");
        } else {
          const guestUser = {
            id: Date.now(),
            name: email.split("@")[0],
            email: email,
            phone: "",
            address: "",
            role: "customer"
          };
          window.StoreDB.users.push(guestUser);
          window.StoreDB.currentUser = guestUser;
          window.StoreDB.persist();
          showToast(`Đăng nhập thành công (${guestUser.email})`, "success");
          navigateTo("shop");
        }
      });
    }

    const regForm = document.getElementById("registerForm");
    if (regForm) {
      regForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("regName").value.trim();
        const email = document.getElementById("regEmail").value.trim().toLowerCase();
        const phone = document.getElementById("regPhone").value.trim();
        const newUser = {
          id: Date.now(),
          name,
          email,
          phone,
          address: "",
          role: "customer"
        };
        window.StoreDB.users.push(newUser);
        window.StoreDB.currentUser = newUser;
        window.StoreDB.persist();
        regForm.reset();
        showToast(`Tạo tài khoản thành công! Chào ${name}`, "success");
        navigateTo("about", "account");
      });
    }

    const btnDemoCustomer = document.getElementById("btnDemoCustomer");
    if (btnDemoCustomer) {
      btnDemoCustomer.addEventListener("click", () => {
        window.StoreDB.currentUser = window.StoreDB.users.find((u) => u.role === "customer") || window.StoreDB.users[1];
        window.StoreDB.persist();
        showToast("Đã đăng nhập nhanh tài khoản Khách hàng!", "success");
        navigateTo("shop");
      });
    }

    const btnDemoAdmin = document.getElementById("btnDemoAdmin");
    if (btnDemoAdmin) {
      btnDemoAdmin.addEventListener("click", () => {
        window.StoreDB.currentUser = window.StoreDB.users.find((u) => u.role === "admin") || window.StoreDB.users[0];
        window.StoreDB.persist();
        showToast("Đã đăng nhập nhanh tài khoản Quản trị viên!", "success");
        navigateTo("admin");
      });
    }

    const togglePwdBtn = document.getElementById("btnToggleLoginPwd");
    if (togglePwdBtn) {
      togglePwdBtn.addEventListener("click", () => {
        const pwd = document.getElementById("loginPassword");
        if (!pwd) return;
        const isPass = pwd.type === "password";
        pwd.type = isPass ? "text" : "password";
        togglePwdBtn.innerHTML = isPass ? '<i class="bi bi-eye-slash"></i>' : '<i class="bi bi-eye"></i>';
      });
    }

    // About tabs & Contact form
    document.querySelectorAll("[data-about-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.aboutTab = btn.getAttribute("data-about-tab");
        renderAboutView();
      });
    });

    const contactForm = document.getElementById("contactForm");
    if (contactForm) {
      contactForm.addEventListener("submit", (e) => {
        e.preventDefault();
        contactForm.reset();
        showToast("Cảm ơn bạn đã gửi liên hệ! Đội ngũ NÉT sẽ phản hồi sớm.", "success");
      });
    }

    // Admin tabs
    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.adminTab = btn.getAttribute("data-admin-tab");
        renderAdminView();
      });
    });

    // Admin Product CRUD submit
    const prodForm = document.getElementById("productCrudForm");
    if (prodForm) {
      prodForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const idVal = document.getElementById("prodIdInput").value;
        const payload = {
          name: document.getElementById("prodNameInput").value.trim(),
          sku: document.getElementById("prodSkuInput").value.trim(),
          category_id: Number(document.getElementById("prodCategoryInput").value),
          price: Number(document.getElementById("prodPriceInput").value),
          stock: Number(document.getElementById("prodStockInput").value),
          color: document.getElementById("prodColorInput").value.trim() || "Đen",
          material: document.getElementById("prodMaterialInput").value.trim() || "Cotton",
          description: document.getElementById("prodDescInput").value.trim()
        };

        if (idVal) {
          const prod = window.StoreDB.products.find((p) => p.id === Number(idVal));
          if (prod) Object.assign(prod, payload);
          showToast(`Đã cập nhật "${payload.name}"`, "success");
        } else {
          const nextId = Math.max(0, ...window.StoreDB.products.map((p) => p.id)) + 1;
          const fallbackImg = window.StoreDB.products[0]?.image || "images/products/p01.jpg";
          window.StoreDB.products.unshift({
            id: nextId,
            ...payload,
            old_price: 0,
            image: fallbackImg,
            color_hex: "#18181B",
            sizes: ["S", "M", "L", "XL"],
            sold: 0,
            badge: "Mới",
            deleted: 0
          });
          showToast(`Đã thêm sản phẩm "${payload.name}"`, "success");
        }
        window.StoreDB.persist();
        hideModalById("productCrudModal");
        renderAdminView();
      });
    }

    // Admin Category CRUD submit
    const catForm = document.getElementById("categoryCrudForm");
    if (catForm) {
      catForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const idVal = document.getElementById("catIdInput").value;
        const name = document.getElementById("catNameInput").value.trim();
        const slug =
          document.getElementById("catSlugInput").value.trim() ||
          name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-");
        const description = document.getElementById("catDescInput").value.trim();

        if (idVal) {
          const cat = window.StoreDB.categories.find((c) => Number(c.id) === Number(idVal));
          if (cat) Object.assign(cat, { name, slug, description });
          showToast(`Đã cập nhật danh mục "${name}"`, "success");
        } else {
          const nextId = Math.max(0, ...window.StoreDB.categories.map((c) => Number(c.id))) + 1;
          window.StoreDB.categories.push({ id: nextId, name, slug, description, deleted: 0 });
          showToast(`Đã thêm danh mục "${name}"`, "success");
        }
        window.StoreDB.persist();
        hideModalById("categoryCrudModal");
        renderAdminView();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    renderCurrentView();
  });
})();
