<?php
require_once "controller/{$controller}.php";

switch ($controller) {
    case "Admin":
        $controller = new Admin();
        break;
    case "AdminCategory":
        $controller = new AdminCategory();
        break;
    default:
        echo "<h3>404 - Không tìm thấy trang quản trị</h3>";
        exit;
}

$controller->{$action}();