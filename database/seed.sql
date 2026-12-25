USE ppdk_learning;

START TRANSACTION;

-- Demo teacher account
INSERT INTO users
(user_id, username, password_hash, full_name, role, teacher_id)
VALUES
    (1, 'teacher01',
     'scrypt$d79c357996003966909b25dabdb11643$af130931f7caa52bb0a4e74c5cfda3967110aec0915a45324067e7bbefe065f8808ce43cc24e160f9c0208693517bb3f5ec09a9d986795b71d56a23666c31894',
     'Demo Teacher', 'teacher', NULL);

-- Demo child accounts
INSERT INTO users
(user_id, username, password_hash, full_name, role, teacher_id)
VALUES
    (2, 'child01',
     'scrypt$7728f3f1cc058177c6aa032875d54108$2e56b5cbfbb458358561b12b42b2c1b26d6c19d5030d5646bb02fc0fc99f0fcb2533ddc4b07958b5ad67f0d23f73d7adfbe67b1aabeb18b4aacc7278e8afc778',
     'Demo Child A', 'child', 1),
    (3, 'child02',
     'scrypt$43fdbcd22deaf9ee0f9e3cdca61d9ad1$f396c887b12b0ed63ef34816a608b4592a2b8154a6b36b4dc1c15c3abb177532db8dbca69ea0b9a6198664e5a9c11350a6a7d7ac0a83f4891244e65e309e9573',
     'Demo Child B', 'child', 1);

-- Learning activities
INSERT INTO activities
(activity_id, title, description, category, difficulty, is_active)
VALUES
    (1, 'Basic Addition',
     'Practice simple addition.',
     'numeracy', 'easy', TRUE),

    (2, 'Pattern Recognition',
     'Recognise and complete simple patterns.',
     'cognitive', 'easy', TRUE);

-- Numeracy questions
INSERT INTO questions
(question_id, activity_id, question_text, display_order)
VALUES
    (1, 1, 'What is 1 + 1?', 1),
    (2, 1, 'What is 2 + 1?', 2),
    (3, 1, 'What is 2 + 2?', 3);

-- Cognitive skills questions
INSERT INTO questions
(question_id, activity_id, question_text, display_order)
VALUES
    (4, 2, 'What comes next? Red, Blue, Red, Blue, ?', 1),
    (5, 2, 'What comes next? Circle, Square, Circle, Square, ?', 2),
    (6, 2, 'Which one is different? Apple, Banana, Car?', 3);

-- Answer options
INSERT INTO answer_options
(option_id, question_id, option_text, is_correct)
VALUES
    (1, 1, '1', FALSE),
    (2, 1, '2', TRUE),
    (3, 1, '3', FALSE),

    (4, 2, '2', FALSE),
    (5, 2, '3', TRUE),
    (6, 2, '4', FALSE),

    (7, 3, '3', FALSE),
    (8, 3, '4', TRUE),
    (9, 3, '5', FALSE),

    (10, 4, 'Red', TRUE),
    (11, 4, 'Blue', FALSE),
    (12, 4, 'Green', FALSE),

    (13, 5, 'Triangle', FALSE),
    (14, 5, 'Square', FALSE),
    (15, 5, 'Circle', TRUE),

    (16, 6, 'Apple', FALSE),
    (17, 6, 'Banana', FALSE),
    (18, 6, 'Car', TRUE);

COMMIT;