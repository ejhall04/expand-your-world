<?php

class Archetypes {
    // db stuff
    private $conn;
    private $table = 'archetypes';

    public function __construct($db) {
        $this->conn = $db;
    }

    public function read($archetype_name) {
        $query = 'SELECT name, icon, interactive FROM ' . $this->table . ' WHERE name = ?';
        $stmt = $this->conn->prepare($query);
        $stmt->execute([$archetype_name]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
    public function list() {
        $query = 'SELECT name, icon, interactive FROM ' . $this->table . ' ORDER BY name';
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    public function get_interest_rankings($tour_id) {
        $query = 'SELECT archetype, object, interest FROM Archetype_Interest WHERE tour = ?';
        $stmt = $this->conn->prepare($query);
        $stmt->execute([$tour_id]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

}