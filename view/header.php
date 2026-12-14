  <header class="net-navbar sticky-top">
    <nav class="navbar navbar-expand-lg py-2">
      <div class="container">
        <a class="brand-mark" href="#view-shop" data-nav="shop">
          NÉT<span class="brand-dot"></span>
          <span class="fs-6 fw-normal text-muted d-none d-sm-inline" style="font-family:var(--font-sans);letter-spacing:0;">NetShop</span>
        </a>

        <div class="d-flex align-items-center gap-2 order-lg-3">
          <button type="button" class="btn btn-net-outline btn-sm position-relative" id="btnOpenCart" aria-label="Giỏ hàng">
            <i class="bi bi-bag"></i>
            <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-dark d-none" id="cartCountBadge">0</span>
          </button>
          <div id="navUserSlot"></div>
          <button class="navbar-toggler border-0 shadow-none" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavbar" aria-label="Mở menu">
            <span class="navbar-toggler-icon"></span>
          </button>
        </div>

        <div class="collapse navbar-collapse order-lg-2 justify-content-center" id="mainNavbar">
          <ul class="navbar-nav gap-1 my-2 my-lg-0">
            <li class="nav-item"><a class="nav-link net-nav-link active" href="#view-shop" data-nav="shop">Cửa hàng</a></li>
            <li class="nav-item"><a class="nav-link net-nav-link" href="#view-detail" data-nav="detail">Chi tiết SP</a></li>
            <li class="nav-item"><a class="nav-link net-nav-link" href="#view-about" data-nav="about">Thông tin</a></li>
            <li class="nav-item"><a class="nav-link net-nav-link" href="#view-login" data-nav="login">Đăng nhập</a></li>
            <li class="nav-item">
              <a class="nav-link net-nav-link" href="#view-admin" data-nav="admin">
                <i class="bi bi-speedometer2 me-1"></i>Quản trị (Admin)
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  </header>