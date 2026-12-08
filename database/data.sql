-- Seed data for a fresh database created with tables.sql.
-- The sample tours contain four and three objects to exercise both rank ranges.

INSERT INTO Objects (name, description, extended_description) VALUES
('Cincinnati city Fossil', 'This fossil was chosen as the city fossil during a public vote', 'This animal was related to starfish and lived in Cincinnati’s ancient sea roughly 450 million years ago. What would you look for to spot an ancient relative of a starfish?'),
('Outgrowing a Skeleton', 'Check out the cast right next to the slab to get a feel for molting!', 'Why might a slab contain so many apparently “headless” trilobite bodies? They weren’t headless bodies after all. Trilobites grew by molting—crawling out of an old outer skeleton. While soft, they were especially vulnerable.'),
('Ordovician Donuts', 'What do you think caused the hole in this fossil?', 'The mystery is real. This colony may have grown around another object—but the object left no trace. Scientists still do not know exactly what happened.'),
('Silurian-Devonian Case', 'How do you think life on Earth would recover if there was a change in temperature?', 'After a cold spell, the Earth warmed, seas rose, and ecosytems took millions of years to recover, but returned with greater diversity than before.'),
('Ancient Greek Astrolabe', 'An instrument used to model the sky and solve astronomical problems.', 'Astrolabes helped astronomers and navigators locate celestial objects.');

INSERT INTO Objects_Images (object_id, image_url) VALUES
(1, 'https://picsum.photos/id/1015/400/300'),
(2, 'https://picsum.photos/id/1025/400/300'),
(3, 'https://picsum.photos/id/1035/400/300'),
(4, 'https://picsum.photos/id/1045/400/300'),
(4, 'https://picsum.photos/id/1055/400/300'),
(5, 'https://picsum.photos/id/1065/400/300');

INSERT INTO Tours (name, description) VALUES
('Museum Highlights Tour', 'A quick walkthrough of the museum''s most famous artifacts and exhibits.'),
('Space and Science Tour', 'Explore objects connected to science, astronomy, and space exploration.');

-- Tour 1 has four objects at unique positions 1 through 4.
-- Tour 2 has three objects at unique positions 1 through 3.
INSERT INTO Tours_Objects (tour_id, position, object_id) VALUES
(1, 1, 1),
(1, 2, 2),
(1, 3, 3),
(1, 4, 4),
(2, 1, 5),
(2, 2, 2),
(2, 3, 3);

-- Replace these placeholder URLs with the real archetype interactive links.
INSERT INTO Archetypes (name, icon, interactive) VALUES
('Storyteller', 'expand-your-world/games/CMC_Togepi.jpg', 'expand-your-world/games/madlib.html'),
('Lab Specialist', 'expand-your-world/games/CMC_Koffing.jpg', 'expand-your-world/games/clicker.html'),
('Researcher', 'expand-your-world/games/CMC_Alakazam.jpg', 'expand-your-world/games/fact-fiction.html'),
('Mapper', 'expand-your-world/games/CMC_Pachirisu.jpg', 'expand-your-world/games/would-you-rather.html'),
('Field Recorder', 'expand-your-world/games/CMC_Ditto.jpg', 'expand-your-world/games/break-the-code.html'),
('Scout', 'expand-your-world/games/CMC_Haxorous.jpg', 'expand-your-world/games/word-search.html'),
('Research Student', 'expand-your-world/games/CMC_Pikachu.jpg', NULL);

-- Each archetype ranks every object in each tour exactly once, from N down to 1.
-- Tour 1 has N=4; Tour 2 has N=3.
INSERT INTO Archetype_Interest (archetype, object, tour, interest, position) VALUES
-- The Scholar: Tour 1
('Storyteller', 1, 1, 4, 1),
('Storyteller', 2, 1, 2, 2),
('Storyteller', 3, 1, 1, 3),
('Storyteller', 4, 1, 3, 4),

('Lab Specialist', 1, 1, 1, 1),
('Lab Specialist', 2, 1, 3, 2),
('Lab Specialist', 3, 1, 4, 3),
('Lab Specialist', 4, 1, 2, 4),

('Researcher', 1, 1, 4, 1),
('Researcher', 2, 1, 1, 2),
('Researcher', 3, 1, 2, 3),
('Researcher', 4, 1, 3, 4),

('Mapper', 1, 1, 3, 1),
('Mapper', 2, 1, 2, 2),
('Mapper', 3, 1, 1, 3),
('Mapper', 4, 1, 4, 4),

('Field Recorder', 1, 1, 2, 1),
('Field Recorder', 2, 1, 3, 2),
('Field Recorder', 3, 1, 4, 3),
('Field Recorder', 4, 1, 1, 4),

('Scout', 1, 1, 2, 1),
('Scout', 2, 1, 4, 2),
('Scout', 3, 1, 3, 3),
('Scout', 4, 1, 1, 4)


INSERT INTO Users (id, is_guest) VALUES
('550e8400-e29b-41d4-a716-446655440000', 1),
('a3b8c4d2-f9e1-4589-b271-9c8d7e6f5a4b', 1),
('c8f9b2a1-e4d7-4632-9018-f2b3c4d5e6f7', 1);

-- User 1 has one completed session and one active session; only one is active.
--INSERT INTO Sessions (user_id, ended_at, active, tour_id, archetype, feedback_text) VALUES
--('550e8400-e29b-41d4-a716-446655440000', DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 60 MINUTE), NULL, 1, 'Storyteller', 'The tour was informative and easy to follow.'),
--('550e8400-e29b-41d4-a716-446655440000', NULL, 1, 2, 'Lab Specialist', NULL),
--('a3b8c4d2-f9e1-4589-b271-9c8d7e6f5a4b', NULL, 1, 1, 'Research Student', NULL),
--('c8f9b2a1-e4d7-4632-9018-f2b3c4d5e6f7', DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 20 HOUR), NULL, 2, 'Mapper', NULL);

INSERT INTO Sessions_Pictures (session_id, image_url) VALUES
(1, 'https://picsum.photos/id/1075/400/300');

-- Stops reference objects that belong to each session's tour.
INSERT INTO Stops (session_id, object_id, time_of_stop, read_more, feedback_text) VALUES
-- Completed highlights tour
(1, 1, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 115 MINUTE), 1, 'Fascinating to see the real translation key.'),
(1, 4, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 100 MINUTE), 0, 'The colors are much more vibrant in person.'),
(1, 2, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 85 MINUTE), 1, NULL),
(1, 3, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 70 MINUTE), 0, 'Massive! The kids would love this.'),
-- Active space and science tour
(2, 5, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 12 MINUTE), 0, 'I would like to learn more about how this was used.'),
(2, 2, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 5 MINUTE), 1, 'Incredible that this actually went to space.'),
-- Active highlights tour
(3, 1, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 27 MINUTE), 0, 'A bit crowded around this exhibit.'),
(3, 4, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 20 MINUTE), 0, 'Beautiful brush strokes.'),
-- Completed space and science tour
(4, 5, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 23 HOUR), 0, NULL),
(4, 2, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 22 HOUR), 1, 'An amazing piece of space history.'),
(4, 3, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 21 HOUR), 0, 'The scale is impressive.');
