(function () {
    // 1. Chuyển tab trên bản Front-End (khi tách sang PHP MVC, bạn đổi thành link <a href="...">)
    const navBtns = document.querySelectorAll("[data-pane]");
    const panes = document.querySelectorAll(".admin-pane");

    function switchPane(name) {
    navBtns.forEach((b) => b.classList.toggle("active", b.dataset.pane === name));
    panes.forEach((p) => p.classList.toggle("active", p.id === "pane-" + name));
    }

    navBtns.forEach((btn) => {
    btn.addEventListener("click", () => switchPane(btn.dataset.pane));
    });

    document.querySelectorAll("[data-jump-pane]").forEach((btn) => {
    btn.addEventListener("click", () => switchPane(btn.dataset.jumpPane));
    });

    // 2. Dữ liệu biểu đồ mẫu (Khi ghép PHP: thay các mảng này bằng <?= json_encode(...) ?>)
    const catLabels = ["Áo Thun", "Áo Sơ Mi", "Quần Dài & Shorts", "Áo Khoác", "Phụ Kiện"];
    const catStocks = [130, 105, 115, 66, 125];
    const catCounts = [4, 4, 4, 4, 4];

    new Chart(document.getElementById("categoryBarChart"), {
    type: "bar",
    data: {
        labels: catLabels,
        datasets: [
        { label: "Tổng tồn kho", data: catStocks, backgroundColor: "#9A7B56", borderRadius: 6 },
        { label: "Số mẫu sản phẩm", data: catCounts, backgroundColor: "#18181B", borderRadius: 6 }
        ]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: "bottom" } },
        scales: { y: { beginAtZero: true } }
    }
    });

    new Chart(document.getElementById("orderStatusChart"), {
    type: "doughnut",
    data: {
        labels: ["Hoàn thành", "Đang giao", "Chờ xác nhận"],
        datasets: [{
        data: [1, 1, 1],
        backgroundColor: ["#15803D", "#2563EB", "#D97706"],
        borderWidth: 2,
        borderColor: "#FFFFFF"
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "62%",
        plugins: { legend: { position: "bottom" } }
    }
    });
})();