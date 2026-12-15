/* =========================================================
   NetShop_MVC — StoreDB Mock Data & PHP MVC Integration Layer
   Tương thích cấu trúc bảng MySQL: category, products, orders, order_items
   Hỗ trợ nhận dữ liệu từ PHP qua window.SERVER_CATEGORIES & window.SERVER_PRODUCTS
   ========================================================= */

(function () {
  const DEFAULT_CATEGORIES = [
    {
      id: 1,
      name: "Áo Thun",
      slug: "ao-thun",
      description: "Cotton 2 chiều định lượng dày, form Oversize và Boxy chuẩn dáng hiện đại.",
      deleted: 0
    },
    {
      id: 2,
      name: "Áo Sơ Mi",
      slug: "ao-so-mi",
      description: "Chất liệu Oxford và Linen thoáng khí, thanh lịch cho công sở lẫn dạo phố.",
      deleted: 0
    },
    {
      id: 3,
      name: "Quần Dài & Shorts",
      slug: "quan-dai-shorts",
      description: "Quần tây xếp ly, kaki chinos và raw denim cắt may tối giản dễ phối đồ.",
      deleted: 0
    },
    {
      id: 4,
      name: "Áo Khoác",
      slug: "ao-khoac",
      description: "Layer linh hoạt bốn mùa: Bomber Nylon, Denim Trucker, Blazer Linen & Hoodie.",
      deleted: 0
    },
    {
      id: 5,
      name: "Phụ Kiện",
      slug: "phu-kien",
      description: "Hoàn thiện tổng thể với túi tote canvas, mũ lưỡi trai và đồ da bò thật.",
      deleted: 0
    }
  ];

  const DEFAULT_PRODUCTS = [
    // Category 1: Áo Thun (4 sản phẩm)
    {
      id: 1,
      sku: "NET-AT01",
      category_id: 1,
      name: "Áo Thun Oversize NÉT Essential Trắng",
      price: 290000,
      old_price: 350000,
      image: "images/products/p01.jpg",
      color: "Trắng tinh",
      color_hex: "#F8F8F6",
      sizes: ["S", "M", "L", "XL"],
      material: "100% Cotton Compact 260gsm",
      stock: 42,
      sold: 186,
      badge: "Bán chạy",
      description: "Mẫu áo thun chủ lực của NÉT với định lượng vải 260gsm đứng form, bo cổ dày dặn hạn chế bai dão sau nhiều lần giặt. Phù hợp mặc đơn hoặc layer cùng sơ mi/blazer.",
      deleted: 0
    },
    {
      id: 2,
      sku: "NET-AT02",
      category_id: 1,
      name: "Áo Thun Boxy Heavyweight Đen",
      price: 320000,
      old_price: 0,
      image: "images/products/p02.jpg",
      color: "Đen tuyền",
      color_hex: "#1C1C1E",
      sizes: ["S", "M", "L", "XL"],
      material: "100% Heavyweight Cotton 280gsm",
      stock: 35,
      sold: 142,
      badge: "Mới",
      description: "Dáng Boxy cắt ngang hông giúp tôn tỷ lệ chân, bề mặt vải xử lý chống xù lông và giữ màu đen sâu bền bỉ.",
      deleted: 0
    },
    {
      id: 3,
      sku: "NET-AT03",
      category_id: 1,
      name: "Áo Thun Polo Dệt Kim Xanh Navy",
      price: 450000,
      old_price: 520000,
      image: "images/products/p03.jpg",
      color: "Xanh Navy",
      color_hex: "#233249",
      sizes: ["M", "L", "XL"],
      material: "Cotton Knit Dệt Mắt Chim",
      stock: 24,
      sold: 98,
      badge: "Sale",
      description: "Thiết kế cổ mở không khuy thanh lịch theo phong cách Smart Casual, chất dệt kim mềm mại và thoáng khí vượt trội.",
      deleted: 0
    },
    {
      id: 4,
      sku: "NET-AT04",
      category_id: 1,
      name: "Áo Thun Thêu Minimalist Be Cát",
      price: 350000,
      old_price: 0,
      image: "images/products/p04.jpg",
      color: "Be cát",
      color_hex: "#D5C3AA",
      sizes: ["S", "M", "L", "XL"],
      material: "100% Cotton Organic 250gsm",
      stock: 29,
      sold: 76,
      badge: "Mới",
      description: "Điểm nhấn họa tiết hình học thêu nổi cùng tông màu ở ngực áo, mang lại nét nghệ thuật tinh tế mà vẫn giữ trọn tinh thần tối giản.",
      deleted: 0
    },

    // Category 2: Áo Sơ Mi (4 sản phẩm)
    {
      id: 5,
      sku: "NET-SM01",
      category_id: 2,
      name: "Áo Sơ Mi Oxford Trắng Cổ Đứng",
      price: 490000,
      old_price: 0,
      image: "images/products/p05.jpg",
      color: "Trắng Oxford",
      color_hex: "#FFFFFF",
      sizes: ["S", "M", "L", "XL"],
      material: "Cotton Oxford Dệt Chéo",
      stock: 38,
      sold: 164,
      badge: "Bán chạy",
      description: "Phom Regular-Fit gọn gàng với cổ cài nút Button-Down đặc trưng và nút xà cừ tự nhiên, ít nhăn khi mặc cả ngày.",
      deleted: 0
    },
    {
      id: 6,
      sku: "NET-SM02",
      category_id: 2,
      name: "Áo Sơ Mi Linen Tay Ngắn Be Cát",
      price: 460000,
      old_price: 540000,
      image: "images/products/p06.jpg",
      color: "Be Linen",
      color_hex: "#D6CBB8",
      sizes: ["S", "M", "L", "XL"],
      material: "70% Linen Tự Nhiên, 30% Cotton",
      stock: 21,
      sold: 112,
      badge: "Sale",
      description: "Lựa chọn lý tưởng cho thời tiết nóng ẩm Sài Gòn. Sợi lanh pha cotton giúp giảm nhăn mà vẫn giữ cảm giác mát nhẹ trên da.",
      deleted: 0
    },
    {
      id: 7,
      sku: "NET-SM03",
      category_id: 2,
      name: "Áo Sơ Mi Cuban Cổ Vest Xanh Rêu",
      price: 440000,
      old_price: 0,
      image: "images/products/p07.jpg",
      color: "Xanh Rêu",
      color_hex: "#616C4E",
      sizes: ["M", "L", "XL"],
      material: "Tencel Linen Mềm Mịn",
      stock: 19,
      sold: 84,
      badge: "Mới",
      description: "Cổ Cuban phóng khoáng kết hợp hàng cúc đen nhám tương phản, dễ dàng mặc khoác ngoài áo thun trắng hoặc cài kín.",
      deleted: 0
    },
    {
      id: 8,
      sku: "NET-SM04",
      category_id: 2,
      name: "Áo Sơ Mi Kẻ Sọc Xanh Dương Nhạt",
      price: 520000,
      old_price: 0,
      image: "images/products/p08.jpg",
      color: "Sọc Xanh Nhạt",
      color_hex: "#A8C3DC",
      sizes: ["S", "M", "L", "XL"],
      material: "100% Cotton Poplin Cao Cấp",
      stock: 27,
      sold: 91,
      badge: "",
      description: "Họa tiết sọc mảnh dọc thân giúp tạo hiệu ứng thon gọn, bề mặt vải Poplin mịn mượt chuẩn phong cách công sở hiện đại.",
      deleted: 0
    },

    // Category 3: Quần Dài & Shorts (4 sản phẩm)
    {
      id: 9,
      sku: "NET-Q01",
      category_id: 3,
      name: "Quần Tây Ống Suông Xếp Ly Đen",
      price: 680000,
      old_price: 790000,
      image: "images/products/p09.jpg",
      color: "Đen Than",
      color_hex: "#262628",
      sizes: ["29", "30", "31", "32", "34"],
      material: "Poly-Wool Co Giãn 2 Chiều",
      stock: 31,
      sold: 155,
      badge: "Bán chạy",
      description: "Xếp ly đôi mặt trước kết hợp ống suông đứng dáng, giữ nếp ly sắc nét cả ngày mà không gây gò bó khi di chuyển.",
      deleted: 0
    },
    {
      id: 10,
      sku: "NET-Q02",
      category_id: 3,
      name: "Quần Kaki Chinos Slim-Fit Nâu Khaki",
      price: 590000,
      old_price: 0,
      image: "images/products/p10.jpg",
      color: "Nâu Khaki",
      color_hex: "#B8A283",
      sizes: ["29", "30", "31", "32", "34"],
      material: "97% Cotton Twill, 3% Spandex",
      stock: 26,
      sold: 103,
      badge: "",
      description: "Chất kaki chéo dày vừa phải có độ đàn hồi nhẹ, đường may tỉ mỉ và tông màu nâu cát cực kỳ dễ phối cùng áo trắng hoặc navy.",
      deleted: 0
    },
    {
      id: 11,
      sku: "NET-Q03",
      category_id: 3,
      name: "Quần Jean Straight Raw Denim Chàm",
      price: 750000,
      old_price: 0,
      image: "images/products/p11.jpg",
      color: "Xanh Chàm",
      color_hex: "#232F42",
      sizes: ["29", "30", "31", "32", "34"],
      material: "100% Raw Selvedge Denim 13.5oz",
      stock: 18,
      sold: 79,
      badge: "Mới",
      description: "Chất denim thô biên vải đỏ cao cấp, càng mặc lâu càng lên hiệu ứng phai màu tự nhiên theo chuyển động của người mặc.",
      deleted: 0
    },
    {
      id: 12,
      sku: "NET-Q04",
      category_id: 3,
      name: "Quần Short Kaki Lưng Thun Xám Ghi",
      price: 380000,
      old_price: 430000,
      image: "images/products/p12.jpg",
      color: "Xám Ghi",
      color_hex: "#6F7378",
      sizes: ["S", "M", "L", "XL"],
      material: "Cotton Twill Wash Mềm",
      stock: 40,
      sold: 134,
      badge: "Sale",
      description: "Chiều dài trên gối năng động, lưng thun dây rút ẩn tinh tế cùng túi sâu tiện lợi cho các hoạt động cuối tuần.",
      deleted: 0
    },

    // Category 4: Áo Khoác (4 sản phẩm)
    {
      id: 13,
      sku: "NET-AK01",
      category_id: 4,
      name: "Áo Khoác Bomber Nylon Xanh Olive",
      price: 890000,
      old_price: 990000,
      image: "images/products/p13.jpg",
      color: "Xanh Olive",
      color_hex: "#525B44",
      sizes: ["M", "L", "XL"],
      material: "Nylon Dù Trượt Nước 2 Lớp",
      stock: 16,
      sold: 88,
      badge: "Bán chạy",
      description: "Form bomber tối giản không logo cầu kỳ, khóa kéo kim loại YKK mượt mà, cản gió và trượt nước nhẹ hiệu quả.",
      deleted: 0
    },
    {
      id: 14,
      sku: "NET-AK02",
      category_id: 4,
      name: "Áo Khoác Denim Trucker Xanh Wash",
      price: 950000,
      old_price: 0,
      image: "images/products/p14.jpg",
      color: "Xanh Denim Wash",
      color_hex: "#456384",
      sizes: ["M", "L", "XL"],
      material: "100% Cotton Denim 14oz Wash Enzyme",
      stock: 14,
      sold: 65,
      badge: "",
      description: "Kỹ thuật wash enzyme tạo độ bạc tự nhiên mềm tay ngay từ lần mặc đầu tiên, trang bị 2 túi ngực và 2 túi hông tiện dụng.",
      deleted: 0
    },
    {
      id: 15,
      sku: "NET-AK03",
      category_id: 4,
      name: "Áo Khoác Blazer Linen 1 Hàng Cúc Be",
      price: 1290000,
      old_price: 1490000,
      image: "images/products/p15.jpg",
      color: "Be Kem",
      color_hex: "#D7CCB9",
      sizes: ["M", "L", "XL"],
      material: "Linen Blend Dệt Thưa Cao Cấp",
      stock: 11,
      sold: 52,
      badge: "Sale",
      description: "Cấu trúc vai mềm không độn dày giúp chiếc blazer giữ được vẻ chỉn chu nhưng vẫn nhẹ nhàng, thoải mái suốt sự kiện.",
      deleted: 0
    },
    {
      id: 16,
      sku: "NET-AK04",
      category_id: 4,
      name: "Áo Khoác Hoodie Zip Nỉ Bông Xám Tiêu",
      price: 650000,
      old_price: 0,
      image: "images/products/p16.jpg",
      color: "Xám Tiêu",
      color_hex: "#9B9EA3",
      sizes: ["S", "M", "L", "XL"],
      material: "Cotton French Terry 380gsm",
      stock: 25,
      sold: 119,
      badge: "Mới",
      description: "Nỉ chân cua 380gsm dày dặn, mũ 2 lớp đứng phom không xẹp, khóa kéo kim loại bền bỉ phù hợp mặc khoác hằng ngày.",
      deleted: 0
    },

    // Category 5: Phụ Kiện (4 sản phẩm)
    {
      id: 17,
      sku: "NET-PK01",
      category_id: 5,
      name: "Túi Tote Canvas NÉT Phối Da Bò",
      price: 420000,
      old_price: 0,
      image: "images/products/p17.jpg",
      color: "Kem Phối Nâu",
      color_hex: "#E6DFD3",
      sizes: ["FreeSize"],
      material: "Canvas 16oz & Quai Da Bò Thật",
      stock: 30,
      sold: 147,
      badge: "Bán chạy",
      description: "Đựng vừa laptop 15 inch và tài liệu A4, đáy túi gia cố cứng cáp giữ phom hộp thanh lịch, quai da bò tán đinh đồng chắc chắn.",
      deleted: 0
    },
    {
      id: 18,
      sku: "NET-PK02",
      category_id: 5,
      name: "Mũ Lưỡi Trai Cotton Wash Đen",
      price: 250000,
      old_price: 290000,
      image: "images/products/p18.jpg",
      color: "Đen Wash",
      color_hex: "#3A3B3D",
      sizes: ["FreeSize"],
      material: "100% Cotton Washed 6-Panel",
      stock: 45,
      sold: 173,
      badge: "Sale",
      description: "Phom mũ ôm đầu tự nhiên, chất vải wash bạc nhẹ vintage cùng khóa gài kim loại điều chỉnh kích cỡ phía sau.",
      deleted: 0
    },
    {
      id: 19,
      sku: "NET-PK03",
      category_id: 5,
      name: "Thắt Lưng Da Bò Khóa Kim Bạc",
      price: 540000,
      old_price: 0,
      image: "images/products/p19.jpg",
      color: "Nâu Socola",
      color_hex: "#4B3025",
      sizes: ["FreeSize"],
      material: "Da Bò Nguyên Tấm Full-Grain",
      stock: 22,
      sold: 81,
      badge: "",
      description: "Bản dây 3.2cm đa dụng cho cả quần tây lẫn quần kaki, mặt khóa hợp kim chải xước mờ sang trọng chống trầy.",
      deleted: 0
    },
    {
      id: 20,
      sku: "NET-PK04",
      category_id: 5,
      name: "Ví Da Mini Gập Đôi Nâu Espresso",
      price: 480000,
      old_price: 0,
      image: "images/products/p20.jpg",
      color: "Nâu Espresso",
      color_hex: "#4A2E23",
      sizes: ["FreeSize"],
      material: "Da Bò Full-Grain Khâu Viền",
      stock: 28,
      sold: 94,
      badge: "Mới",
      description: "Thiết kế mỏng gọn với 6 khe thẻ và 2 ngăn tiền mặt rộng rãi, đường chỉ khâu tay đều nét theo phong cách tối giản.",
      deleted: 0
    }
  ];

  const DEFAULT_ORDERS = [
    {
      id: "DH-20261212-01",
      customer_name: "Nguyễn Minh Khôi",
      customer_email: "khoi.nguyen@netshop.vn",
      customer_phone: "0908 412 390",
      shipping_address: "227 Nguyễn Văn Cừ, P.4, Q.5, TP.HCM",
      payment_method: "COD (Thanh toán khi nhận hàng)",
      status: "Hoàn thành",
      created_at: "2026-12-10 14:25",
      items: [
        { product_id: 1, name: "Áo Thun Oversize NÉT Essential Trắng", size: "L", price: 290000, qty: 2 },
        { product_id: 9, name: "Quần Tây Ống Suông Xếp Ly Đen", size: "31", price: 680000, qty: 1 }
      ],
      total: 1260000
    },
    {
      id: "DH-20261212-02",
      customer_name: "Trần Thảo Vy",
      customer_email: "vy.tran@example.com",
      customer_phone: "0912 889 104",
      shipping_address: "184 Lê Văn Sỹ, P.10, Q.Phú Nhuận, TP.HCM",
      payment_method: "Chuyển khoản VietQR",
      status: "Đang giao",
      created_at: "2026-12-11 09:40",
      items: [
        { product_id: 15, name: "Áo Khoác Blazer Linen 1 Hàng Cúc Be", size: "M", price: 1290000, qty: 1 },
        { product_id: 17, name: "Túi Tote Canvas NÉT Phối Da Bò", size: "FreeSize", price: 420000, qty: 1 }
      ],
      total: 1710000
    },
    {
      id: "DH-20261212-03",
      customer_name: "Lê Hoàng Nam",
      customer_email: "nam.le@example.com",
      customer_phone: "0934 551 772",
      shipping_address: "55 Cách Mạng Tháng 8, Q.1, TP.HCM",
      payment_method: "COD (Thanh toán khi nhận hàng)",
      status: "Chờ xác nhận",
      created_at: "2026-12-12 11:15",
      items: [
        { product_id: 13, name: "Áo Khoác Bomber Nylon Xanh Olive", size: "L", price: 890000, qty: 1 }
      ],
      total: 890000
    }
  ];

  const DEFAULT_USERS = [
    {
      id: 1,
      name: "Quản trị viên NÉT",
      email: "admin@netshop.vn",
      phone: "0900 123 456",
      address: "Showroom NÉT Flagship, Quận 1, TP.HCM",
      role: "admin"
    },
    {
      id: 2,
      name: "Nguyễn Minh Khôi",
      email: "khoi.nguyen@netshop.vn",
      phone: "0908 412 390",
      address: "227 Nguyễn Văn Cừ, P.4, Q.5, TP.HCM",
      role: "customer"
    }
  ];

  function loadStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return JSON.parse(JSON.stringify(fallback));
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  // Cho phép PHP MVC truyền dữ liệu trực tiếp qua window.SERVER_CATEGORIES / window.SERVER_PRODUCTS
  const initialCategories = Array.isArray(window.SERVER_CATEGORIES) && window.SERVER_CATEGORIES.length
    ? window.SERVER_CATEGORIES
    : loadStorage("netshop_categories_v1", DEFAULT_CATEGORIES);

  const initialProducts = Array.isArray(window.SERVER_PRODUCTS) && window.SERVER_PRODUCTS.length
    ? window.SERVER_PRODUCTS
    : loadStorage("netshop_products_v1", DEFAULT_PRODUCTS);

  window.StoreDB = {
    heroImage: "images/hero.jpg",
    categories: initialCategories,
    products: initialProducts,
    orders: loadStorage("netshop_orders_v1", DEFAULT_ORDERS),
    users: loadStorage("netshop_users_v1", DEFAULT_USERS),
    cart: loadStorage("netshop_cart_v1", []),
    currentUser: loadStorage("netshop_user_v1", null),

    persist() {
      saveStorage("netshop_categories_v1", this.categories);
      saveStorage("netshop_products_v1", this.products);
      saveStorage("netshop_orders_v1", this.orders);
      saveStorage("netshop_users_v1", this.users);
      saveStorage("netshop_cart_v1", this.cart);
      saveStorage("netshop_user_v1", this.currentUser);
    },

    resetDemo() {
      this.categories = JSON.parse(JSON.stringify(DEFAULT_CATEGORIES));
      this.products = JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
      this.orders = JSON.parse(JSON.stringify(DEFAULT_ORDERS));
      this.users = JSON.parse(JSON.stringify(DEFAULT_USERS));
      this.cart = [];
      this.persist();
    }
  };
})();
