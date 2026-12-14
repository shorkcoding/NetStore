/* =========================================================
   NetShop_MVC — js/app.js (Bản tích hợp PHP MVC)
   Giữ nguyên HTML/ảnh do PHP render — chỉ xử lý tương tác UI:
   tìm kiếm, sắp xếp, chọn size, giỏ hàng Offcanvas & Toast
   ========================================================= */

(function () {
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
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
      const t = new window.bootstrap.Toast(toastEl, { delay: 2600 });
      t.show();
      toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove());
    } else {
      setTimeout(() => toastEl.remove(), 2800);
    }
  }
  window.showToast = showToast;

  // ---------- 1. Tìm kiếm & Sắp xếp trực tiếp trên danh sách PHP render ----------
  function initShopFilterAndSort() {
    const grid = document.getElementById("shopProductGrid");
    const searchInput = document.getElementById("shopSearchInput");
    const sortSelect = document.getElementById("shopSortSelect");
    const countEl = document.getElementById("shopResultCount");
    if (!grid) return;

    const cards = Array.from(grid.children);
    cards.forEach((col, idx) => {
      col.dataset.origIndex = String(idx);
    });

    function applyFilterAndSort() {
      const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
      const sortBy = sortSelect ? sortSelect.value : "default";

      let visibleCount = 0;
      cards.forEach((col) => {
        const text = (
          (col.dataset.name || "") + " " +
          (col.dataset.sku || "") + " " +
          (col.dataset.cat || "") + " " +
          col.textContent
        ).toLowerCase();
        const match = !q || text.includes(q);
        col.classList.toggle("d-none", !match);
        if (match) visibleCount++;
      });

      const sorted = cards.slice().sort((a, b) => {
        if (sortBy === "price-asc") {
          return Number(a.dataset.price || 0) - Number(b.dataset.price || 0);
        }
        if (sortBy === "price-desc") {
          return Number(b.dataset.price || 0) - Number(a.dataset.price || 0);
        }
        return Number(a.dataset.origIndex || 0) - Number(b.dataset.origIndex || 0);
      });

      sorted.forEach((col) => grid.appendChild(col));

      if (countEl) {
        countEl.textContent = `Hiển thị ${visibleCount} / ${cards.length} sản phẩm`;
      }
    }

    if (searchInput) searchInput.addEventListener("input", applyFilterAndSort);
    if (sortSelect) sortSelect.addEventListener("change", applyFilterAndSort);
  }

  // ---------- 2. Giỏ hàng Offcanvas ----------
  function renderCart() {
    if (!window.StoreDB) return;
    const { count, subtotal, shipping, total } = window.StoreDB.getCartTotals();

    const badge = document.getElementById("cartCountBadge");
    if (badge) {
      badge.textContent = String(count);
      badge.classList.toggle("d-none", count === 0);
    }

    const listEl = document.getElementById("cartItemsList");
    const subEl = document.getElementById("cartSubtotal");
    const shipEl = document.getElementById("cartShipping");
    const totalEl = document.getElementById("cartTotal");
    const btnCheckout = document.getElementById("btnOpenCheckout");
    const hiddenCartInput = document.getElementById("checkoutCartJson");

    if (hiddenCartInput) {
      hiddenCartInput.value = JSON.stringify(window.StoreDB.cart);
    }
    if (!listEl) return;

    if (!window.StoreDB.cart.length) {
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

    if (subEl) subEl.textContent = window.StoreDB.formatVND(subtotal);
    if (shipEl) shipEl.textContent = shipping === 0 ? "Miễn phí" : window.StoreDB.formatVND(shipping);
    if (totalEl) totalEl.textContent = window.StoreDB.formatVND(total);
    if (btnCheckout) btnCheckout.disabled = false;

    listEl.innerHTML = window.StoreDB.cart
      .map(
        (item, idx) => `
        <div class="d-flex gap-3 py-3 border-bottom align-items-center">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" class="admin-thumb" style="width:60px;height:60px;">
          <div class="flex-grow-1 min-w-0">
            <div class="fw-semibold small text-truncate">${escapeHtml(item.name)}</div>
            <div class="text-muted" style="font-size:0.78rem;">
              Size: ${escapeHtml(item.size)} • ${window.StoreDB.formatVND(item.price)}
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

  function openCartDrawer() {
    renderCart();
    const el = document.getElementById("cartOffcanvas");
    if (el && window.bootstrap) {
      const inst = window.bootstrap.Offcanvas.getInstance(el) || new window.bootstrap.Offcanvas(el);
      inst.show();
    }
  }

  // ---------- 3. Sự kiện chung (Event Delegation — hoạt động với mọi HTML PHP render) ----------
  function bindEvents() {
    // Cuộn xuống danh mục từ nút Hero
    const heroBtn = document.getElementById("btnHeroExplore");
    if (heroBtn) {
      heroBtn.addEventListener("click", () => {
        const anchor = document.getElementById("shopCatalogAnchor");
        if (anchor) anchor.scrollIntoView({ behavior: "smooth" });
      });
    }

    // Mở giỏ hàng
    const btnCart = document.getElementById("btnOpenCart");
    if (btnCart) btnCart.addEventListener("click", openCartDrawer);

    // Chuyển từ giỏ hàng sang Modal đặt hàng
    const btnOpenCheckout = document.getElementById("btnOpenCheckout");
    if (btnOpenCheckout) {
      btnOpenCheckout.addEventListener("click", () => {
        const { total } = window.StoreDB.getCartTotals();
        const totalEl = document.getElementById("chkSummaryTotal");
        if (totalEl) totalEl.textContent = window.StoreDB.formatVND(total);

        const hiddenCartInput = document.getElementById("checkoutCartJson");
        if (hiddenCartInput) hiddenCartInput.value = JSON.stringify(window.StoreDB.cart);

        const offEl = document.getElementById("cartOffcanvas");
        if (offEl && window.bootstrap) {
          const inst = window.bootstrap.Offcanvas.getInstance(offEl);
          if (inst) inst.hide();
        }
        const modalEl = document.getElementById("checkoutModal");
        if (modalEl && window.bootstrap) {
          const m = window.bootstrap.Modal.getInstance(modalEl) || new window.bootstrap.Modal(modalEl);
          m.show();
        }
      });
    }

    // Hiện / ẩn mật khẩu ở trang đăng nhập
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

    // Delegation cho nút Thêm vào giỏ, tăng/giảm/xóa giỏ hàng, chọn size & số lượng ở trang chi tiết
    document.addEventListener("click", (e) => {
      // Nút thêm vào giỏ trên card sản phẩm hoặc trang chi tiết:
      // Dùng data-add-cart data-id="..." data-name="..." data-price="..." data-image="..." data-size="M"
      const addBtn = e.target.closest("[data-add-cart]");
      if (addBtn && window.StoreDB) {
        const activeSizeBtn = document.querySelector(".size-btn.active");
        const qtyInput = document.getElementById("detailQtyInput");
        const item = {
          product_id: addBtn.dataset.id,
          name: addBtn.dataset.name,
          price: addBtn.dataset.price,
          image: addBtn.dataset.image,
          size: addBtn.dataset.size || (activeSizeBtn ? activeSizeBtn.dataset.selectSize : "M"),
          qty: addBtn.dataset.qty || (qtyInput ? qtyInput.value : 1)
        };
        window.StoreDB.addToCart(item);
        renderCart();
        showToast(`Đã thêm "${item.name}" (Size ${item.size}) vào giỏ hàng`, "success");
        if (addBtn.dataset.buyNow === "true") openCartDrawer();
        return;
      }

      // Chọn size ở trang chi tiết sản phẩm
      const sizeBtn = e.target.closest(".size-btn");
      if (sizeBtn) {
        document.querySelectorAll(".size-btn").forEach((b) => b.classList.remove("active"));
        sizeBtn.classList.add("active");
        const sizeLabel = document.getElementById("selectedSizeText");
        if (sizeLabel) sizeLabel.textContent = sizeBtn.dataset.selectSize || sizeBtn.textContent.trim();
        return;
      }

      // Tăng / giảm số lượng ở trang chi tiết
      if (e.target.closest("#btnDetailQtyMinus")) {
        const inp = document.getElementById("detailQtyInput");
        if (inp) inp.value = Math.max(1, Number(inp.value || 1) - 1);
        return;
      }
      if (e.target.closest("#btnDetailQtyPlus")) {
        const inp = document.getElementById("detailQtyInput");
        const max = inp ? Number(inp.dataset.max || 99) : 99;
        if (inp) inp.value = Math.min(max, Number(inp.value || 1) + 1);
        return;
      }

      // Điều khiển trong giỏ hàng Offcanvas
      const decBtn = e.target.closest("[data-cart-dec]");
      if (decBtn && window.StoreDB) {
        window.StoreDB.updateCartQty(Number(decBtn.dataset.cartDec), -1);
        renderCart();
        return;
      }
      const incBtn = e.target.closest("[data-cart-inc]");
      if (incBtn && window.StoreDB) {
        window.StoreDB.updateCartQty(Number(incBtn.dataset.cartInc), 1);
        renderCart();
        return;
      }
      const delBtn = e.target.closest("[data-cart-del]");
      if (delBtn && window.StoreDB) {
        window.StoreDB.removeFromCart(Number(delBtn.dataset.cartDel));
        renderCart();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initShopFilterAndSort();
    bindEvents();
    renderCart();
  });
})();