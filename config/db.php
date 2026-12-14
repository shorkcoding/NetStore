<?php
class connect
{
    private $host = "localhost";
    private $dbname = "clothing_store";
    private $username = "root";
    private $password = "";

    public $db = null;

    public function __construct()
    {
        $this->db = new PDO(
            "mysql:host={$this->host};dbname={$this->dbname};charset=utf8mb4",
            $this->username,
            $this->password,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
            ]
        );
    }

    public function getList($sql)
    {
        return $this->db->query($sql);
    }

    public function getInstance($sql)
    {
        return $this->db->query($sql)->fetch();
    }

    public function exec($sql)
    {
        return $this->db->exec($sql);
    }
}