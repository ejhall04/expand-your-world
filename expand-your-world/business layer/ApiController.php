<?php

class ApiController{
    private $db;

    public function __construct(PDO $db){
        $this->db = $db;
    }
    public function handle($method, $action, $user_Id, array $query){
        if ($method === 'POST') {
            switch ($action) {
                case 'createUser':
                    return $this->createUser($user_Id);
                case 'scan':
                    return $this->scan($user_Id, $query['object_id'] ?? null);
                case 'startSession':
                    return $this->startSession($user_Id, $query['tour_id'] ?? null);
                case 'endSession':
                    return $this->endSession($user_Id);
                case 'submitStopFeedback':
                    return $this->submitStopFeedback($user_Id, $query['feedback'] ?? null);
                case 'setArchetype':
                    return $this->setArchetype($user_Id);
                case 'readMore':
                    return $this->readMore($user_Id);
                default:
                    return ['exception' => 'Unknown action'];
            }
        }else if ($method === 'GET') {
            switch ($action) {
                case 'listTours':
                    return $this->listTours();
                case 'getSession':
                    return $this->getActiveSession($user_Id);
                default:
                    return ['exception' => 'Unknown action'];
            }
        }
    }
    private function readMore($user_id){
        if($user_id == NULL) {
            return ['exception' => 'No user id supplied'];
        }
        $sessions = new Sessions($this->db);
        $active_session = $sessions->get_active_session($user_id);
        if($active_session == NULL){
            return ['exception' => 'No active session'];
        }
        $stops = new Stops($this->db);
        $stop = $stops->get_latest_stop($active_session['session_id']);
        if($stop){
            $stops->mark_read_more($active_session['session_id'], $stop['object_id']);
            $objects = new Objects($this->db);
            $extended_description = $objects->read($stop['object_id']);

            return ['body' => $extended_description['extended_description']];
        }else{
            return ['exception' => 'No current stop'];
        }
    }
    private function scan($user_id, $object_id){
        
        if($user_id == NULL) {
            return ['exception' => 'No user id supplied'];
        }
        if($object_id == NULL){ return ['exception' => 'Nothing scanned'];}
        
        $sessions = new Sessions($this->db);
        $active_session = $sessions->get_active_session($user_id);
        if($active_session == NULL){
            return ['exception' => 'No active session'];
        }
        $stops = new Stops($this->db);
        $stop = $stops->get_latest_stop($active_session['session_id']);

        $tour_id = $active_session['tour_id'];
        if($stop){
            $tours = new Tours($this->db);
            $current_object_id = $stop['object_id'];
            $next_object = $tours->get_next_object($tour_id, $current_object_id);
        }else{
            $tours = new Tours($this->db);
            $next_object = $tours->get_object_by_position($tour_id, 1);
        }
        if($next_object == NULL){
            return ['exception' => 'No next object found'];
        }
        if( $next_object['object_id'] == $object_id) {
            $objects = new Objects($this->db);
            $stops->create_stop($active_session['session_id'], $object_id);
            $object = $objects->read($object_id);
            return ['body' => ['name' => $object['name'], 'description' => $object['description']]];

        } else{
            return ['exception' => 'That is not the next item in your tour ' . $next_object['object_id'] . ' is'];
        }
        
    }
            
    private function createUser($user_id){
        if($user_id == NULL){
            $users = new Users($this->db);
            $user_id = $users->create()['id'];
            return ['cookie' => $user_id];
        }else{
            return ['exception' => 'User already exists'];
        }
        
    }
    private function startSession($user_id, $tour_id){
        if($user_id == NULL || $tour_id == NULL) {
            return ['exception' => 'user id or tour id not set'];
        }
        if($tour_id != NULL){
            $sessions = new Sessions($this->db);
            $session = $sessions->get_active_session($user_id);
            if(!$session){
                $sessions->start_new_session($user_id, $tour_id);
                return ['body' => 'Created successfully'];
            } else{
                return ['exception' => 'You are already in a tour'];
            }
        }else{
            return ['exception' => 'No tour ID'];
        }
        
    }
    private function endSession($user_id){
        if($user_id == NULL){
            return ['exception' => 'No user ID'];
        }
        $sessions = new Sessions($this->db);
        $session = $sessions->get_active_session($user_id);
        if($session){
            $sessions->end_active_session($user_id);
            return ['body' => 'Session ended successfully'];
        }else{
            return ['body' => 'There are no active sessions'];
        }
    }
    private function listTours(){
        $tours = new Tours($this->db);
        return ['body' => $tours->list()];
    }
    private function getActiveSession($user_id){
        $sessions = new Sessions($this->db);
        return ['body' => $sessions->get_active_session($user_id)];
    }
    private function submitStopFeedback($user_id, $feedback){
        if($user_id == false){
            return ['exception' => 'No user id'];
        }
        $sessions = new Sessions($this->db);
        $session = $sessions->get_active_session($user_id);
        if($session == false){
            return ['exception' => 'No active session'];
        }
        $stops = new Stops($this->db);
        $stop = $stops->get_latest_stop($session['session_id']);
        if($stop == false){
            return ['exception' => 'No active stop'];
        }
        $stops->update_feedback($session['session_id'], $stop['object_id'], $feedback);
        return ['body' => 'Feedback submitted successfully'];
    }

    private function setArchetype($userId)
    {
        if ($userId === null || $userId === '') {
            return ['exception' => 'No user id'];
        }

        $sessions = new Sessions($this->db);
        if ($sessions->get_active_session($userId)) {
            return ['exception' => 'End the session before calculating an archetype'];
        }
        $session = $sessions->get_latest_ended_session($userId);
        if (!$session) {
            return ['exception' => 'No completed session to calculate an archetype'];
        }

        $tourId = (int) $session['tour_id'];
        $sessionId = (int) $session['session_id'];
        $tours = new Tours($this->db);
        $tourObjectCount = $tours->count_objects($tourId);
        if ($tourObjectCount === 0) {
            return ['exception' => 'The tour has no objects'];
        }

        $stops = (new Stops($this->db))->get_session_stops_in_tour_order($sessionId);
        $stops = $this->addStopDurations($stops, $session['ended_at']);
        $positions = array_map(
            static function ($stop) {
                return (int) $stop['position'];
            },
            $stops
        );
        if ($positions !== range(1, $tourObjectCount)) {
            return ['exception' => 'The tour must be completed before calculating an archetype'];
        }

        $archetypeModule = new Archetypes($this->db);
        $archetypeNames = array_map(
            static function ($archetype) {
                return $archetype['name'];
            },
            array_filter(
                $archetypeModule->list(),
                static function ($archetype) {
                    return $archetype['name'] !== 'Research Student';
                }
            )
        );
        if (!$archetypeNames) {
            return ['exception' => 'No scored archetypes are configured'];
        }

        $rankings = $archetypeModule->get_interest_rankings($tourId);
        if (!$rankings) {
            return ['exception' => 'No archetype interest rankings are configured for this tour'];
        }

        $scores = array_fill_keys($archetypeNames, 0);
        $interestByObject = [];
        $rankingCounts = [];
        foreach ($rankings as $ranking) {
            $archetypeName = $ranking['archetype'];
            if (!array_key_exists($archetypeName, $scores)) {
                return ['exception' => 'Unexpected archetype interest rankings are configured for this tour'];
            }

            $objectId = (int) $ranking['object'];
            $rankingCounts[$archetypeName] = ($rankingCounts[$archetypeName] ?? 0) + 1;
            $interestByObject[$objectId][$archetypeName] = (int) $ranking['interest'];
        }

        foreach ($archetypeNames as $archetypeName) {
            if (($rankingCounts[$archetypeName] ?? 0) !== $tourObjectCount) {
                return ['exception' => 'Archetype rankings must cover every object in the tour'];
            }
        }

        foreach ($stops as $stop) {
            // Learn More is the stronger signal (2 points); spending at least
            // 90 seconds at the object adds 1 point. Scores per object: 0-3.
            $readMorePoints = ((int) $stop['read_more'] === 1) ? 2 : 0;
            $timePoints = ((int) $stop['duration_seconds'] >= 90) ? 1 : 0;
            $engagementPoints = $readMorePoints + $timePoints;
            $objectId = (int) $stop['object_id'];

            foreach ($interestByObject[$objectId] ?? [] as $archetypeName => $interestRank) {
                $scores[$archetypeName] += $engagementPoints * $interestRank;
            }
        }

        $highestScore = max($scores);
        $winners = array_keys($scores, $highestScore, true);
        // No engagement or an exact tie means there is no clear archetype match.
        $archetypeName = ($highestScore === 0 || count($winners) > 1)
            ? 'Research Student'
            : $winners[0];
        $archetype = (new Archetypes($this->db))->read($archetypeName);
        if (!$archetype) {
            return ['exception' => 'The selected archetype is not configured'];
        }

        $sessions->set_archetype($sessionId, $archetypeName);

        return [
            'body' => [
                'archetype' => $archetype,
                'scores' => $scores,
                'highest_score' => $highestScore,
                'tie' => count($winners) > 1,
                'used_dummy_profile' => $archetypeName === 'Research Student',
            ],
        ];
    }

    private function addStopDurations($stops, $sessionEndedAt)
    {
        $utc = new DateTimeZone('UTC');
        foreach ($stops as $index => $stop) {
            $nextStop = $stops[$index + 1] ?? null;
            $endTime = $nextStop['time_of_stop'] ?? $sessionEndedAt;
            $start = new DateTimeImmutable($stop['time_of_stop'], $utc);
            $end = new DateTimeImmutable($endTime, $utc);
            $stops[$index]['duration_seconds'] = $end->getTimestamp() - $start->getTimestamp();
        }

        return $stops;
    }
    }