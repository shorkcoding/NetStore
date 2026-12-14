<?php
require_once "model/ModelProduct.php";

class Home
{
    public function index(){
        $model = new ModelProduct();
        $result = $model->getDuLieu();
        require_once "view/home/index.php";
    }
}