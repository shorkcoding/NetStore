<main class="container py-4">   
    <section id="view-shop" class="app-view active">
        <!-- Hero Banner -->
        <div class="hero-banner mb-4 shadow-sm">
            <img id="shopHeroImg" src="/NetShop_MVC/public/images/hero.jpg" alt="Bộ sưu tập NÉT Minimalist">
            <div class="hero-overlay">
            <span class="hero-eyebrow">Bộ Sưu Tập Thu Đông 2026 • NetShop</span>
            <h1 class="font-serif display-5 fw-bold mb-2" style="max-width:600px;">Tối giản từng đường nét, chuẩn phom mỗi ngày.</h1>
            <p class="mb-3 opacity-75" style="max-width:520px;">20 thiết kế chủ lực chia theo 5 dòng sản phẩm tinh gọn — chất liệu Cotton Compact, Linen tự nhiên và da bò nguyên tấm.</p>
            <div class="d-flex flex-wrap gap-2">
                <button type="button" class="btn btn-light fw-semibold px-4 py-2 rounded-3" id="btnHeroExplore">Khám phá 20 sản phẩm</button>
                <button type="button" class="btn btn-outline-light px-3 py-2 rounded-3" data-nav="about">Về thương hiệu NÉT</button>
            </div>
            </div>
        </div>

        <!-- Filter & Search Bar -->
        <div id="shopCatalogAnchor" class="surface-card p-3 p-md-4 mb-4">
            <div class="d-flex flex-wrap gap-2 mb-3" id="shopCategoryPills"></div>
            <div class="row g-2 align-items-center">
            <div class="col-md-5">
                <div class="input-group input-group-sm">
                <span class="input-group-text bg-white border-end-0"><i class="bi bi-search text-muted"></i></span>
                <input type="search" class="form-control border-start-0" id="shopSearchInput" placeholder="Tìm sản phẩm, mã SKU hoặc danh mục...">
                </div>
            </div>
            <div class="col-md-3">
                <select class="form-select form-select-sm" id="shopSortSelect" aria-label="Sắp xếp sản phẩm">
                <option value="default">Sắp xếp: Mặc định</option>
                <option value="best-seller">Bán chạy nhất</option>
                <option value="price-asc">Giá: Thấp đến Cao</option>
                <option value="price-desc">Giá: Cao đến Thấp</option>
                </select>
            </div>
            <div class="col-md-4 text-md-end small text-muted" id="shopResultCount">
                Hiển thị <?= !empty($result) ? $result->rowCount() : 0 ?> sản phẩm
            </div>
            </div>
        </div>

        <!-- Product Grid -->
        <div class="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4" id="shopProductGrid">
        <?php if (!empty($result)): 
            foreach ($result as $row): ?>
                <div class="col">
                <article class="product-card">
                    <a href="index.php?controller=product&action=detail&id=<?= (int)$row['id'] ?>" class="product-img-wrap d-block">
                    <img src="/NetShop_MVC/public/<?= htmlspecialchars($row['image_url']) ?>" alt="<?= htmlspecialchars($row['name']) ?>" loading="lazy">
                    </a>
                    <div class="p-3 d-flex flex-column flex-grow-1">
                    <div class="text-uppercase small text-muted fw-semibold mb-1" style="font-size:0.72rem;letter-spacing:0.04em;">
                        <?= htmlspecialchars($row['cat_name'] ?? '') ?>
                    </div>
                    <h6 class="fw-semibold mb-2" style="line-height:1.4;">
                        <a href="index.php?controller=product&action=detail&id=<?= (int)$row['id'] ?>" class="text-decoration-none text-dark">
                        <?= htmlspecialchars($row['name']) ?>
                        </a>
                    </h6>
                    <div class="mt-auto pt-2 d-flex align-items-center justify-content-between gap-2">
                        <span class="product-price"><?= formatCurrency($row['price']) ?></span>
                        <button type="button" class="btn btn-net-primary btn-sm px-2 py-1" title="Thêm vào giỏ">
                        <i class="bi bi-cart-plus"></i>
                        </button>
                    </div>
                    </div>
                </article>
                </div>
            <?php endforeach; 
        endif; ?>
        </div>
    </section>
</main> 