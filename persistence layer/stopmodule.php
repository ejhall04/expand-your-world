<?php

class Stops {
    // db stuff
    private $conn;
    private $table = 'stops';

    public function __construct($db) {
        $this->conn = $db;
    }

    public function create_stop($session_id, $object_id) {
        $query = 'INSERT INTO ' . $this->table . ' (session_id, object_id, time_of_stop) VALUES (?, ?, NOW())';
        $stmt = $this->conn->prepare($query);
        $stmt->execute([$session_id, $object_id]);
        return $stmt;
    }
    public function update_feedback($session_id, $object_id, $feedback) {
        $query = 'UPDATE ' . $this->table . '
            SET feedback_text = ?
            WHERE session_id = ? AND object_id = ?';
        $stmt = $this->conn->prepare($query);
        $stmt->execute([$feedback, $session_id, $object_id]);
        return $stmt;
    }
    
    public function get_latest_stop($session_id) {
        $query = 'SELECT * FROM ' . $this->table . '
            WHERE session_id = ?
            ORDER BY time_of_stop DESC
            LIMIT 1';
        $stmt = $this->conn->prepare($query);
        $stmt->execute([$session_id]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
    public function get_session_stops_in_tour_order($session_id) {
        $tourQuery = 'SELECT tours_objects.object_id, tours_objects.position
            FROM sessions
            JOIN tours_objects ON tours_objects.tour_id = sessions.tour_id
            WHERE sessions.session_id = ?
            ORDER BY tours_objects.position';
        $tourStmt = $this->conn->prepare($tourQuery);
        $tourStmt->execute([$session_id]);
        $tourObjects = $tourStmt->fetchAll(PDO::FETCH_ASSOC);

        $stopQuery = 'SELECT object_id, time_of_stop, read_more
            FROM ' . $this->table . '
            WHERE session_id = ?';
        $stopStmt = $this->conn->prepare($stopQuery);
        $stopStmt->execute([$session_id]);
        $stopsByObject = [];
        foreach ($stopStmt->fetchAll(PDO::FETCH_ASSOC) as $stop) {
            $stopsByObject[$stop['object_id']] = $stop;
        }

        $orderedStops = [];
        foreach ($tourObjects as $tourObject) {
            $objectId = $tourObject['object_id'];
            if (isset($stopsByObject[$objectId])) {
                $orderedStops[] = array_merge(
                    $stopsByObject[$objectId],
                    ['position' => $tourObject['position']]
                );
            }
        }

        return $orderedStops;
    }
    public function mark_read_more($session_id, $object_id) {
        $query = 'UPDATE ' . $this->table . '
            SET read_more = 1
            WHERE session_id = ? AND object_id = ?';
        $stmt = $this->conn->prepare($query);
        $stmt->execute([$session_id, $object_id]);
        return $stmt;
    }
}
?>