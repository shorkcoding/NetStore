<?php
class ModelProduct extends MasterModel
{
    public function getDuLieu()
    {
        $sql = "SELECT p.*, c.cat_name 
        FROM products p 
        INNER JOIN category c ON p.cat_id = c.cat_id 
        WHERE p.deleted = 0";
        return $this->connect->getList($sql);
    }
}