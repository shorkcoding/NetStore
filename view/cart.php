<div class="offcanvas offcanvas-end" tabindex="-1" id="cartOffcanvas" aria-labelledby="cartOffcanvasLabel">
<div class="offcanvas-header border-bottom">
    <h5 class="offcanvas-title font-serif fw-bold" id="cartOffcanvasLabel">Giỏ hàng của bạn</h5>
    <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Đóng"></button>
</div>
<div class="offcanvas-body d-flex flex-column">
    <div id="cartItemsList" class="flex-grow-1 overflow-auto"></div>
    <div class="border-top pt-3 mt-3 small">
    <div class="d-flex justify-content-between mb-1">
        <span class="text-muted">Tạm tính</span>
        <span id="cartSubtotal" class="fw-medium">0₫</span>
    </div>
    <div class="d-flex justify-content-between mb-2">
        <span class="text-muted">Phí vận chuyển</span>
        <span id="cartShipping" class="fw-medium">0₫</span>
    </div>
    <div class="d-flex justify-content-between fs-6 fw-bold mb-3">
        <span>Tổng cộng</span>
        <span id="cartTotal">0₫</span>
    </div>
    <button type="button" class="btn btn-net-primary w-100 py-2" id="btnOpenCheckout" disabled>
        Tiến hành đặt hàng
    </button>
    </div>
</div>
</div>