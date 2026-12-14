<?php
function formatCurrency($price)
{
    return number_format((float)$price, 0, ",", ".") . " &#8363;";
}

function flash($name, $message)
{
    if (isset($_SESSION["FLASH"][$name])) {
        unset($_SESSION["FLASH"][$name]);
    }
    $_SESSION["FLASH"][$name] = $message;
}

function display_flash_message($name)
{
    if (isset($_SESSION["FLASH"][$name])) {
        echo $_SESSION["FLASH"][$name];
        unset($_SESSION["FLASH"][$name]);
    }
}