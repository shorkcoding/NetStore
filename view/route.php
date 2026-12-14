<?php
require_once "controller/{$controller}.php";

switch ($controller) {
    case "Home":
        $controller = new Home();
        break;
    case "About":
        $controller = new About();
        break;
    case "Contact":
        $controller = new Contact();
        break;
    default:
        echo "<h2>404 Not Found</h2>";
        exit;
}

$controller->{$action}();