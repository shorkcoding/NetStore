# NetShop_MVC — Front-End Prototype (Phần 1)

Bộ giao diện tĩnh HTML5 + CSS3 (Bootstrap 5.3) + Vanilla JS + Google Fonts (`Playfair Display` & `Be Vietnam Pro`) gồm **5 danh mục** và **20 sản phẩm** kèm ảnh studio tạo sẵn, thiết kế đồng bộ để ghép nhanh vào dự án PHP MVC + MySQL.

## Cấu trúc thư mục
- `index.html`: Toàn bộ giao diện (Shop, Chi tiết sản phẩm, Đăng nhập/Đăng ký, Thông tin & Tài khoản, Trang Admin/Quản trị, Giỏ hàng & Thanh toán).
- `css/style.css`: Tùy biến màu sắc, typography và responsive trên nền Bootstrap 5.
- `js/data.js`: Cấu trúc `window.StoreDB` tương thích các bảng `category`, `products`, `orders`, `order_items` (hỗ trợ `deleted = 0/1` và tự nhận `window.SERVER_CATEGORIES`, `window.SERVER_PRODUCTS` từ PHP).
- `js/app.js`: Logic lọc danh mục, tìm kiếm, sắp xếp, giỏ hàng, đặt hàng và CRUD quản trị.
- `images/hero.jpg` & `images/products/p01.jpg` .. `p20.jpg`: Bộ 21 ảnh sản phẩm & banner.

## Gợi ý ghép vào PHP MVC (Phần 2)
1. Copy thư mục `css/`, `js/`, `images/` vào `public/` trong `NetShop_MVC`.
2. Trong `app/Views/home/index.php`, in dữ liệu MySQL ra `window.SERVER_CATEGORIES` và `window.SERVER_PRODUCTS` trước khi nạp `js/data.js`.
3. Tách các `<section id="view-...">` thành từng file View PHP riêng (`home/index.php`, `product/detail.php`, `auth/login.php`, `about/index.php`, `admin/index.php`) và trỏ `action` của các `<form>` về Controller PHP tương ứng.
