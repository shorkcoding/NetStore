/* =========================================================
   NetShop_MVC — js/data.js (Bản tích hợp PHP MVC + MySQL)
   Không chứa dữ liệu giả — ưu tiên dữ liệu do PHP đổ ra
   ========================================================= */

(function () {
  const CART_KEY = "netshop_mvc_cart_v1";

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (e) {}
  }

  window.StoreDB = {
    // Có thể truyền từ PHP: <script>window.BASE_URL = "/NetShop_MVC/public/";</script>
    baseUrl: typeof window.BASE_URL === "string" ? window.BASE_URL : "/NetShop_MVC/public/",

    // Nhận dữ liệu từ PHP nếu Controller có truyền JSON xuống View (tùy chọn)
    categories: Array.isArray(window.SERVER_CATEGORIES) ? window.SERVER_CATEGORIES : [],
    products: Array.isArray(window.SERVER_PRODUCTS) ? window.SERVER_PRODUCTS : [],

    // Giỏ hàng lưu trên trình duyệt (đồng bộ sẵn để submit sang PHP Checkout)
    cart: loadCart(),

    formatVND(amount) {
      return Number(amount || 0).toLocaleString("vi-VN") + "₫";
    },

    persistCart() {
      saveCart(this.cart);
    },

    addToCart(item) {
      if (!item || !item.product_id) return;
      const size = item.size || "M";
      const qty = Math.max(1, Number(item.qty) || 1);
      const existing = this.cart.find(
        (x) => Number(x.product_id) === Number(item.product_id) && x.size === size
      );

      if (existing) {
        existing.qty += qty;
      } else {
        this.cart.push({
          product_id: Number(item.product_id),
          name: String(item.name || "Sản phẩm"),
          price: Number(item.price || 0),
          image: String(item.image || ""),
          size,
          qty
        });
      }
      this.persistCart();
    },

    updateCartQty(index, delta) {
      const item = this.cart[index];
      if (!item) return;
      item.qty += delta;
      if (item.qty <= 0) {
        this.cart.splice(index, 1);
      }
      this.persistCart();
    },

    removeFromCart(index) {
      if (index >= 0 && index < this.cart.length) {
        this.cart.splice(index, 1);
        this.persistCart();
      }
    },

    clearCart() {
      this.cart = [];
      this.persistCart();
    },

    getCartTotals() {
      const count = this.cart.reduce((sum, i) => sum + Number(i.qty || 0), 0);
      const subtotal = this.cart.reduce((sum, i) => sum + Number(i.price || 0) * Number(i.qty || 0), 0);
      const shipping = subtotal === 0 || subtotal >= 500000 ? 0 : 30000;
      return { count, subtotal, shipping, total: subtotal + shipping };
    }
  };
})();