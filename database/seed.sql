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

-- Additional learning activities

USE ppdk_learning;

START TRANSACTION;

-- Add Basic Subtraction
INSERT INTO activities (
    title,
    description,
    category,
    difficulty,
    is_active
)
SELECT
    'Basic Subtraction',
    'Practice simple subtraction.',
    'numeracy',
    'easy',
    TRUE
WHERE NOT EXISTS (
    SELECT 1
    FROM activities
    WHERE title = 'Basic Subtraction'
);

-- Add Shape Recognition
INSERT INTO activities (
    title,
    description,
    category,
    difficulty,
    is_active
)
SELECT
    'Shape Recognition',
    'Recognise simple shapes.',
    'cognitive',
    'easy',
    TRUE
WHERE NOT EXISTS (
    SELECT 1
    FROM activities
    WHERE title = 'Shape Recognition'
);

-- Add questions
INSERT INTO questions (
    activity_id,
    question_text,
    display_order
)
SELECT
    a.activity_id,
    q.question_text,
    q.display_order
FROM activities a
         JOIN (
    SELECT
        'Basic Subtraction' AS activity_title,
        'What is 3 - 1?' AS question_text,
        1 AS display_order

    UNION ALL

    SELECT 'Basic Subtraction',
           'What is 4 - 1?', 2

    UNION ALL

    SELECT 'Basic Subtraction',
           'What is 5 - 2?', 3

    UNION ALL

    SELECT 'Shape Recognition',
           'Which shape has three sides?', 1

    UNION ALL

    SELECT 'Shape Recognition',
           'Which shape has no corners?', 2

    UNION ALL

    SELECT 'Shape Recognition',
           'Which shape has four equal sides?', 3

) q ON a.title = q.activity_title

WHERE NOT EXISTS (
    SELECT 1
    FROM questions existing
    WHERE existing.activity_id = a.activity_id
      AND existing.display_order = q.display_order
);

-- Add answer options
INSERT INTO answer_options (
    question_id,
    option_text,
    is_correct
)
SELECT
    q.question_id,
    o.option_text,
    o.is_correct
FROM activities a
         JOIN questions q
              ON a.activity_id = q.activity_id
         JOIN (
    SELECT
        'Basic Subtraction' AS activity_title,
        1 AS question_order,
        '1' AS option_text,
        0 AS is_correct

    UNION ALL SELECT 'Basic Subtraction', 1, '2', 1
    UNION ALL SELECT 'Basic Subtraction', 1, '3', 0

    UNION ALL SELECT 'Basic Subtraction', 2, '2', 0
    UNION ALL SELECT 'Basic Subtraction', 2, '3', 1
    UNION ALL SELECT 'Basic Subtraction', 2, '4', 0

    UNION ALL SELECT 'Basic Subtraction', 3, '3', 1
    UNION ALL SELECT 'Basic Subtraction', 3, '4', 0
    UNION ALL SELECT 'Basic Subtraction', 3, '5', 0

    UNION ALL SELECT 'Shape Recognition', 1, 'Circle', 0
    UNION ALL SELECT 'Shape Recognition', 1, 'Square', 0
    UNION ALL SELECT 'Shape Recognition', 1, 'Triangle', 1

    UNION ALL SELECT 'Shape Recognition', 2, 'Circle', 1
    UNION ALL SELECT 'Shape Recognition', 2, 'Square', 0
    UNION ALL SELECT 'Shape Recognition', 2, 'Triangle', 0

    UNION ALL SELECT 'Shape Recognition', 3, 'Circle', 0
    UNION ALL SELECT 'Shape Recognition', 3, 'Square', 1
    UNION ALL SELECT 'Shape Recognition', 3, 'Triangle', 0

) o ON a.title = o.activity_title
    AND q.display_order = o.question_order

WHERE NOT EXISTS (
    SELECT 1
    FROM answer_options existing
    WHERE existing.question_id = q.question_id
      AND existing.option_text = o.option_text
);

COMMIT;