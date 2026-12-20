<?php
class ModelCategory extends MasterModel
{
    public function getDuLieu()
    {
        $sql = "SELECT * FROM category WHERE deleted = 0";
        return $this->connect->getList($sql);
    }  
}