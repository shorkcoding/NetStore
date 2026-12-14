<?php
class MasterModel
{
    protected $connect;
    public function __construct(){
        $this->connect = $GLOBALS['connect'];
    }
    public function get_all_from($table){
        $sql = "SELECT * FROM {$table}";
        return $this->connect->getList($sql);
    }
}