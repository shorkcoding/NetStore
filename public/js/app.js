/* =========================================================================
   NetShop_MVC — Client-Side UI Controller (PHP MVC / Multi-Page Ready)
   -------------------------------------------------------------------------
   Nguyên tắc thiết kế khi tách sang PHP MVC:
   1. PHP chịu trách nhiệm: Routing (?controller=...&action=...), truy vấn
      MySQL (PDO), render HTML ban đầu và xử lý form POST (Auth, Order, CRUD).
   2. JS chịu trách nhiệm: Tương tác mượt trên trình duyệt (lọc/tìm/sắp xếp
      trên DOM sẵn có, chọn size/số lượng, giỏ hàng Offcanvas, Toast, Modal,
      ẩn/hiện mật khẩu, xác nhận xóa) — KHÔNG ghi đè HTML do PHP render và
      KHÔNG chặn link chuyển trang hay form gửi về PHP.
   ========================================================================= */

(function () {
  "use strict";

  const CART_STORAGE_KEY = "netshop_mvc_cart_v1";
  const FREE_SHIP_THRESHOLD = 500000;
  const SHIPPING_FEE = 30000;

  // =========================================================================
  // 1. TIỆN ÍCH CHUNG (Helpers)
  // =========================================================================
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

  function normalizeText(str) {
    return String(str ?? "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  }

  function ensureToastContainer() {
    let container = document.getElementById("netToastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "netToastContainer";
      container.className = "toast-container position-fixed bottom-0 end-0 p-3";
      container.style.zIndex = "1090";
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, type = "dark") {
    const container = ensureToastContainer();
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

  function showModalById(id) {
    const el = document.getElementById(id);
    if (!el || !window.bootstrap || !window.bootstrap.Modal) return;
    const inst = window.bootstrap.Modal.getInstance(el) || new window.bootstrap.Modal(el);
    inst.show();
  }

  function hideModalById(id) {
    const el = document.getElementById(id);
    if (!el || !window.bootstrap || !window.bootstrap.Modal) return;
    const inst = window.bootstrap.Modal.getInstance(el);
    if (inst) inst.hide();
  }

  // =========================================================================
  // 2. GIỎ HÀNG (Cart Offcanvas — Lưu localStorage, sẵn sàng gửi về PHP)
  // =========================================================================
  function getCart() {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {
      // Bỏ qua nếu trình duyệt chặn storage
    }
  }

  function calcCartTotals(cart) {
    const subtotal = cart.reduce((sum, item) => sum + Number(item.price) * Number(item.qty), 0);
    const shipping = cart.length === 0 ? 0 : subtotal >= FREE_SHIP_THRESHOLD ? 0 : SHIPPING_FEE;
    return {
      subtotal,
      shipping,
      total: subtotal + shipping,
      count: cart.reduce((sum, item) => sum + Number(item.qty), 0)
    };
  }

  function renderCartBadge() {
    const badge = document.getElementById("cartCountBadge");
    if (!badge) return;
    const { count } = calcCartTotals(getCart());
    badge.textContent = String(count);
    badge.classList.toggle("d-none", count === 0);
  }

  function renderCartDrawer() {
    const listEl = document.getElementById("cartItemsList");
    const subEl = document.getElementById("cartSubtotal");
    const shipEl = document.getElementById("cartShipping");
    const totalEl = document.getElementById("cartTotal");
    const btnCheckout = document.getElementById("btnOpenCheckout");
    if (!listEl) return;

    const cart = getCart();
    const { subtotal, shipping, total } = calcCartTotals(cart);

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

    if (subEl) subEl.textContent = formatVND(subtotal);
    if (shipEl) shipEl.textContent = shipping === 0 ? "Miễn phí" : formatVND(shipping);
    if (totalEl) totalEl.textContent = formatVND(total);
    if (btnCheckout) btnCheckout.disabled = false;

    listEl.innerHTML = cart
      .map(
        (item, idx) => `
          <div class="d-flex gap-3 py-3 border-bottom align-items-center">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" class="admin-thumb" style="width:60px;height:60px;object-fit:cover;">
            <div class="flex-grow-1 min-w-0">
              <div class="fw-semibold small text-truncate">${escapeHtml(item.name)}</div>
              <div class="text-muted" style="font-size:0.78rem;">
                Size: ${escapeHtml(item.size)} • ${formatVND(item.price)}
              </div>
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
  }

  function addToCart(product, notify = true) {
    if (!product || !product.id) return;
    const cart = getCart();
    const id = Number(product.id);
    const size = product.size || "M";
    const qty = Math.max(1, Number(product.qty) || 1);

    const existing = cart.find((item) => Number(item.product_id) === id && item.size === size);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({
        product_id: id,
        name: product.name || "Sản phẩm",
        image: product.image || "",
        price: Number(product.price) || 0,
        size,
        qty
      });
    }

    saveCart(cart);
    renderCartBadge();
    renderCartDrawer();
    if (notify) {
      showToast(`Đã thêm "${product.name}" (Size ${size}) vào giỏ hàng`, "success");
    }
  }

  function openCartDrawer() {
    renderCartDrawer();
    const el = document.getElementById("cartOffcanvas");
    if (el && window.bootstrap && window.bootstrap.Offcanvas) {
      const inst = window.bootstrap.Offcanvas.getInstance(el) || new window.bootstrap.Offcanvas(el);
      inst.show();
    }
  }

  function initCartEvents() {
    renderCartBadge();
    renderCartDrawer();

    // Nút mở giỏ hàng trên Header
    const btnOpenCart = document.getElementById("btnOpenCart");
    if (btnOpenCart) {
      btnOpenCart.addEventListener("click", openCartDrawer);
    }

    // Event delegation cho mọi nút thêm giỏ hàng [data-add-cart] trên toàn trang
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-add-cart]");
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();

      const product = {
        id: btn.dataset.id || btn.dataset.addCart,
        name: btn.dataset.name,
        price: Number(btn.dataset.price || 0),
        image: btn.dataset.image || "",
        size: btn.dataset.size || "M",
        qty: Number(btn.dataset.qty || 1)
      };

      addToCart(product, true);
    });

    // Event delegation cho nút +, -, xóa bên trong giỏ hàng
    const cartList = document.getElementById("cartItemsList");
    if (cartList) {
      cartList.addEventListener("click", (e) => {
        const decBtn = e.target.closest("[data-cart-dec]");
        const incBtn = e.target.closest("[data-cart-inc]");
        const delBtn = e.target.closest("[data-cart-del]");
        if (!decBtn && !incBtn && !delBtn) return;

        const cart = getCart();
        if (decBtn) {
          const idx = Number(decBtn.dataset.cartDec);
          if (cart[idx]) {
            if (cart[idx].qty > 1) cart[idx].qty--;
            else cart.splice(idx, 1);
          }
        } else if (incBtn) {
          const idx = Number(incBtn.dataset.cartInc);
          if (cart[idx]) cart[idx].qty++;
        } else if (delBtn) {
          const idx = Number(delBtn.dataset.cartDel);
          cart.splice(idx, 1);
        }

        saveCart(cart);
        renderCartBadge();
        renderCartDrawer();
      });
    }

    // Mở modal thanh toán từ Offcanvas
    const btnOpenCheckout = document.getElementById("btnOpenCheckout");
    if (btnOpenCheckout) {
      btnOpenCheckout.addEventListener("click", () => {
        const cart = getCart();
        if (!cart.length) return;

        // Nếu dự án dùng trang Checkout riêng của PHP (qua data-checkout-url)
        const checkoutUrl = btnOpenCheckout.dataset.checkoutUrl;
        if (checkoutUrl) {
          window.location.href = checkoutUrl;
          return;
        }

        const { total } = calcCartTotals(cart);
        const totalEl = document.getElementById("chkSummaryTotal");
        if (totalEl) totalEl.textContent = formatVND(total);

        const cartJsonInput = document.getElementById("chkCartJson");
        if (cartJsonInput) cartJsonInput.value = JSON.stringify(cart);

        const offcanvasEl = document.getElementById("cartOffcanvas");
        if (offcanvasEl && window.bootstrap && window.bootstrap.Offcanvas) {
          const inst = window.bootstrap.Offcanvas.getInstance(offcanvasEl);
          if (inst) inst.hide();
        }
        showModalById("checkoutModal");
      });
    }

    // Form thanh toán: tự động đính kèm cart_json khi submit sang PHP Controller
    const checkoutForm = document.getElementById("checkoutForm");
    if (checkoutForm) {
      checkoutForm.addEventListener("submit", (e) => {
        const cart = getCart();
        if (!cart.length) {
          e.preventDefault();
          showToast("Giỏ hàng đang trống!", "warning");
          return;
        }

        let cartJsonInput = checkoutForm.querySelector('input[name="cart_json"]');
        if (!cartJsonInput) {
          cartJsonInput = document.createElement("input");
          cartJsonInput.type = "hidden";
          cartJsonInput.name = "cart_json";
          checkoutForm.appendChild(cartJsonInput);
        }
        cartJsonInput.value = JSON.stringify(cart);

        const actionAttr = (checkoutForm.getAttribute("action") || "").trim();
        // Nếu form ĐÃ gắn action PHP (vd: index.php?controller=Order&action=store) -> cho submit thật!
        if (actionAttr && actionAttr !== "#") {
          return;
        }

        // Nếu chưa viết Controller Order -> chạy thử chế độ demo để kiểm tra UI
        e.preventDefault();
        saveCart([]);
        renderCartBadge();
        renderCartDrawer();
        hideModalById("checkoutModal");
        checkoutForm.reset();
        showToast("Đã mô phỏng đặt hàng! Hãy gắn action PHP vào #checkoutForm để lưu MySQL.", "success");
      });
    }
  }

  // =========================================================================
  // 3. TRANG CỬA HÀNG (Lọc danh mục, tìm kiếm, sắp xếp trên DOM do PHP render)
  // =========================================================================
  function initShopCatalog() {
    const grid = document.getElementById("shopProductGrid");
    if (!grid) return;

    // Nút cuộn xuống danh sách sản phẩm từ Hero Banner
    const heroBtn = document.getElementById("btnHeroExplore");
    if (heroBtn) {
      heroBtn.addEventListener("click", () => {
        const anchor = document.getElementById("shopCatalogAnchor");
        if (anchor) anchor.scrollIntoView({ behavior: "smooth" });
      });
    }

    const items = Array.from(grid.querySelectorAll(".product-item"));
    if (!items.length) return;

    // Lưu thứ tự mặc định ban đầu từ MySQL
    items.forEach((el, index) => {
      el.dataset.originalIndex = String(index);
    });

    const catWrap = document.getElementById("shopCategoryPills");
    const searchInput = document.getElementById("shopSearchInput");
    const sortSelect = document.getElementById("shopSortSelect");
    const resultCount = document.getElementById("shopResultCount");

    const filterState = {
      cat: "all",
      search: "",
      sort: "default"
    };

    // Nếu PHP chưa render các nút pill trong #shopCategoryPills, JS tự tổng hợp từ data-cat của sản phẩm
    if (catWrap && catWrap.children.length === 0) {
      const catMap = new Map();
      items.forEach((el) => {
        const catId = el.dataset.cat || "";
        const catName = el.dataset.catName || catId;
        if (!catId) return;
        if (!catMap.has(catId)) {
          catMap.set(catId, { id: catId, name: catName, count: 0 });
        }
        catMap.get(catId).count++;
      });

      const allPill = `
        <button type="button" class="cat-pill active" data-cat="all">
          <span>Tất cả</span>
          <span class="cat-count">${items.length}</span>
        </button>`;
      const catPills = Array.from(catMap.values())
        .map(
          (c) => `
            <button type="button" class="cat-pill" data-cat="${escapeHtml(c.id)}">
              <span>${escapeHtml(c.name)}</span>
              <span class="cat-count">${c.count}</span>
            </button>`
        )
        .join("");

      catWrap.innerHTML = allPill + catPills;
    }

    // Tạo thông báo trống dùng chung (ẩn mặc định)
    let emptyBox = document.getElementById("shopEmptyState");
    if (!emptyBox) {
      emptyBox = document.createElement("div");
      emptyBox.id = "shopEmptyState";
      emptyBox.className = "col-12 d-none";
      emptyBox.innerHTML = `
        <div class="surface-card p-5 text-center">
          <i class="bi bi-search fs-2 text-muted"></i>
          <h5 class="mt-3 mb-2">Không tìm thấy sản phẩm phù hợp</h5>
          <p class="text-muted small mb-3">Thử đổi từ khóa tìm kiếm hoặc chọn danh mục khác.</p>
          <button type="button" class="btn btn-net-outline btn-sm" id="btnResetShopFilter">Xem tất cả sản phẩm</button>
        </div>`;
      grid.appendChild(emptyBox);
    }

    function applyShopFilter() {
      const q = normalizeText(filterState.search);
      let visibleCount = 0;

      // 1. Sắp xếp mảng phần tử DOM
      const sorted = items.slice().sort((a, b) => {
        const priceA = Number(a.dataset.price || 0);
        const priceB = Number(b.dataset.price || 0);
        if (filterState.sort === "price-asc") return priceA - priceB;
        if (filterState.sort === "price-desc") return priceB - priceA;
        return Number(a.dataset.originalIndex) - Number(b.dataset.originalIndex);
      });

      // 2. Ẩn/hiện theo danh mục và từ khóa (KHÔNG xóa DOM của PHP)
      sorted.forEach((el) => {
        const matchCat = filterState.cat === "all" || el.dataset.cat === filterState.cat;
        const searchable = normalizeText(
          `${el.dataset.name || ""} ${el.dataset.sku || ""} ${el.dataset.catName || ""}`
        );
        const matchSearch = !q || searchable.includes(q);
        const isVisible = matchCat && matchSearch;

        el.classList.toggle("d-none", !isVisible);
        if (isVisible) visibleCount++;
        grid.appendChild(el);
      });

      grid.appendChild(emptyBox);
      emptyBox.classList.toggle("d-none", visibleCount > 0);

      if (resultCount) {
        resultCount.textContent = `Hiển thị ${visibleCount} / ${items.length} sản phẩm`;
      }
    }

    // Bắt sự kiện click pill danh mục (hỗ trợ cả nút <button data-cat> do JS hoặc PHP tạo)
    if (catWrap) {
      catWrap.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-cat]");
        if (!btn) return;
        // Nếu là thẻ <a href="index.php?..."> để lọc bằng PHP phía server thì không chặn
        if (btn.tagName === "A" && btn.getAttribute("href") && !btn.getAttribute("href").startsWith("#")) {
          return;
        }
        e.preventDefault();
        filterState.cat = btn.dataset.cat || "all";
        catWrap.querySelectorAll("[data-cat]").forEach((p) => {
          p.classList.toggle("active", p === btn);
        });
        applyShopFilter();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        filterState.search = e.target.value;
        applyShopFilter();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", (e) => {
        filterState.sort = e.target.value;
        applyShopFilter();
      });
    }

    const resetBtn = document.getElementById("btnResetShopFilter");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        filterState.cat = "all";
        filterState.search = "";
        filterState.sort = "default";
        if (searchInput) searchInput.value = "";
        if (sortSelect) sortSelect.value = "default";
        if (catWrap) {
          catWrap.querySelectorAll("[data-cat]").forEach((p) => {
            p.classList.toggle("active", p.dataset.cat === "all");
          });
        }
        applyShopFilter();
      });
    }
  }

  // =========================================================================
  // 4. TRANG CHI TIẾT SẢN PHẨM (Chọn size, tăng/giảm số lượng, Mua ngay)
  // =========================================================================
  function initProductDetail() {
    const detailRoot = document.getElementById("productDetailContent");
    if (!detailRoot) return;

    const sizeInput = document.getElementById("detailSizeInput");
    const sizeLabel = document.getElementById("selectedSizeText");
    const qtyInput = document.getElementById("detailQtyInput");
    const btnMinus = document.getElementById("btnDetailQtyMinus");
    const btnPlus = document.getElementById("btnDetailQtyPlus");
    const btnAdd = document.getElementById("btnDetailAddCart");
    const btnBuyNow = document.getElementById("btnDetailBuyNow");

    // Chọn size
    detailRoot.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-select-size]");
      if (!btn) return;
      const chosenSize = btn.dataset.selectSize;
      detailRoot.querySelectorAll("[data-select-size]").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });
      if (sizeInput) sizeInput.value = chosenSize;
      if (sizeLabel) sizeLabel.textContent = chosenSize;
      if (btnAdd) btnAdd.dataset.size = chosenSize;
      if (btnBuyNow) btnBuyNow.dataset.size = chosenSize;
    });

    // Tăng / giảm số lượng
    if (qtyInput && btnMinus && btnPlus) {
      const maxStock = Math.max(1, Number(qtyInput.dataset.maxStock || 99));
      const syncQty = (val) => {
        const safeVal = Math.min(maxStock, Math.max(1, val));
        qtyInput.value = String(safeVal);
        if (btnAdd) btnAdd.dataset.qty = String(safeVal);
        if (btnBuyNow) btnBuyNow.dataset.qty = String(safeVal);
      };

      btnMinus.addEventListener("click", () => syncQty(Number(qtyInput.value || 1) - 1));
      btnPlus.addEventListener("click", () => syncQty(Number(qtyInput.value || 1) + 1));
    }

    // Nút Mua ngay -> thêm vào giỏ và mở Offcanvas giỏ hàng
    if (btnBuyNow) {
      btnBuyNow.addEventListener("click", () => {
        addToCart(
          {
            id: btnBuyNow.dataset.id,
            name: btnBuyNow.dataset.name,
            price: Number(btnBuyNow.dataset.price || 0),
            image: btnBuyNow.dataset.image || "",
            size: btnBuyNow.dataset.size || (sizeInput ? sizeInput.value : "M"),
            qty: Number(qtyInput ? qtyInput.value : 1)
          },
          false
        );
        openCartDrawer();
      });
    }
  }

  // =========================================================================
  // 5. TIỆN ÍCH CHO CÁC TRANG KHÁC (Login, About, Admin CRUD PHP)
  // =========================================================================
  function initCommonUI() {
    // Ẩn / hiện mật khẩu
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

    // Chuyển tab trong trang Giới thiệu / Tài khoản (nếu dùng chung 1 view)
    const aboutTabs = document.querySelectorAll("[data-about-tab]");
    if (aboutTabs.length) {
      aboutTabs.forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = btn.dataset.aboutTab;
          aboutTabs.forEach((b) => b.classList.toggle("active", b === btn));
          const brandPane = document.getElementById("aboutPaneBrand");
          const accPane = document.getElementById("aboutPaneAccount");
          if (brandPane) brandPane.classList.toggle("d-none", target !== "brand");
          if (accPane) accPane.classList.toggle("d-none", target !== "account");
        });
      });
    }

    // Hộp thoại xác nhận cho các nút Xóa / Ẩn sản phẩm trong Admin PHP (gắn data-confirm="...")
    document.addEventListener("click", (e) => {
      const target = e.target.closest("[data-confirm]");
      if (!target) return;
      const msg = target.dataset.confirm || "Bạn có chắc chắn muốn thực hiện thao tác này?";
      if (!window.confirm(msg)) {
        e.preventDefault();
      }
    });
  }

  // Cho phép PHP (vd: flash message) gọi window.NetShop.showToast(...) hoặc xóa giỏ sau khi đặt hàng thành công
  window.NetShop = {
    showToast,
    openCartDrawer,
    clearCart() {
      saveCart([]);
      renderCartBadge();
      renderCartDrawer();
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    initCartEvents();
    initShopCatalog();
    initProductDetail();
    initCommonUI();
  });
})();