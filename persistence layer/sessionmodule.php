<?php

class Sessions {
    // db stuff
    private $conn;
    private $table = 'sessions';

    public function __construct($db) {
        $this->conn = $db;
    }

    public function start_new_session($user_id, $tour_id) {
        $query = 'INSERT INTO ' . $this->table . ' (tour_id, user_id, active) VALUES (?, ?, TRUE)';
        $stmt = $this->conn->prepare($query);
        $stmt->execute([$tour_id, $user_id]);
        return $stmt;
    }
    public function end_active_session($user_id) {
        $query = 'UPDATE ' . $this->table . '
            SET active = NULL, ended_at = NOW()
            WHERE user_id = ? AND active = TRUE';
        $stmt = $this->conn->prepare($query);
        $stmt->execute([$user_id]);
        return $stmt;
    }
    public function set_archetype($session_id, $archetype) {
        $query = 'UPDATE ' . $this->table . '
            SET archetype = ?
            WHERE session_id = ? AND ended_at IS NOT NULL';
        $stmt = $this->conn->prepare($query);
        $stmt->execute([$archetype, $session_id]);
        return $stmt;
    }
    public function get_latest_ended_session($user_id) {
        $query = 'SELECT * FROM ' . $this->table . '
            WHERE user_id = ? AND active IS NULL AND ended_at IS NOT NULL
            ORDER BY ended_at DESC
            LIMIT 1';
        $stmt = $this->conn->prepare($query);
        $stmt->execute([$user_id]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
    public function get_active_session($user_id) {
        $query = 'SELECT * FROM ' . $this->table . ' WHERE user_id = ? AND active = TRUE';
        $stmt = $this->conn->prepare($query);
        $stmt->execute([$user_id]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
    
}
?>