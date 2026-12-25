CREATE DATABASE IF NOT EXISTS ppdk_learning
    CHARACTER SET utf8mb4;

USE ppdk_learning;

CREATE TABLE IF NOT EXISTS users (
                                     user_id INT AUTO_INCREMENT PRIMARY KEY,
                                     username VARCHAR(50) NOT NULL UNIQUE,
                                     password_hash VARCHAR(255) NOT NULL,
                                     full_name VARCHAR(100) NOT NULL,
                                     role ENUM ('child', 'teacher') NOT NULL,
                                     teacher_id INT NULL,
                                     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                                     FOREIGN KEY (teacher_id)
                                         REFERENCES users (user_id)
                                 );

CREATE TABLE IF NOT EXISTS activities (
                                          activity_id INT AUTO_INCREMENT PRIMARY KEY,
                                          title VARCHAR(100) NOT NULL,
                                          description VARCHAR(255),
                                          category ENUM (
                                              'literacy',
                                              'numeracy',
                                              'cognitive',
                                              'communication',
                                              'living_social'
                                              ) NOT NULL,
                                          difficulty ENUM (
                                              'easy',
                                              'medium',
                                              'hard'
                                              ) NOT NULL DEFAULT 'easy',
                                          is_active BOOLEAN NOT NULL DEFAULT TRUE
                                      );

CREATE TABLE IF NOT EXISTS questions (
                                         question_id INT AUTO_INCREMENT PRIMARY KEY,
                                         activity_id INT NOT NULL,
                                         question_text VARCHAR(500) NOT NULL,
                                         image_url VARCHAR(255),
                                         audio_url VARCHAR(255),
                                         display_order INT NOT NULL,

                                         UNIQUE (activity_id, display_order),

                                         FOREIGN KEY (activity_id)
                                             REFERENCES activities(activity_id)
                                     );

CREATE TABLE IF NOT EXISTS answer_options (
                                              option_id INT AUTO_INCREMENT PRIMARY KEY,
                                              question_id INT NOT NULL,
                                              option_text VARCHAR(255) NOT NULL,
                                              image_url VARCHAR(255),
                                              is_correct BOOLEAN NOT NULL DEFAULT FALSE,

                                              UNIQUE (question_id, option_id),

                                              FOREIGN KEY (question_id)
                                                  REFERENCES questions(question_id)
                                          );

CREATE TABLE IF NOT EXISTS activity_results (
                                                result_id INT AUTO_INCREMENT PRIMARY KEY,
                                                child_id INT NOT NULL,
                                                activity_id INT NOT NULL,
                                                attempt_token CHAR(36) NOT NULL UNIQUE,
                                                total_questions INT NOT NULL,
                                                correct_answers INT NOT NULL,
                                                completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                                                CHECK (total_questions > 0),
                                                CHECK (
                                                    correct_answers >= 0
                                                        AND correct_answers <= total_questions
                                                    ),

                                                FOREIGN KEY (child_id)
                                                    REFERENCES users(user_id),

                                                FOREIGN KEY (activity_id)
                                                    REFERENCES activities(activity_id)
                                            );

CREATE TABLE IF NOT EXISTS activity_answers (
                                                answer_id INT AUTO_INCREMENT PRIMARY KEY,
                                                result_id INT NOT NULL,
                                                question_id INT NOT NULL,
                                                selected_option_id INT NOT NULL,
                                                is_correct BOOLEAN NOT NULL,

                                                UNIQUE (result_id, question_id),

                                                FOREIGN KEY (result_id)
                                                    REFERENCES activity_results(result_id),

                                                FOREIGN KEY (question_id, selected_option_id)
                                                    REFERENCES answer_options(question_id, option_id)
                                            );

CREATE TABLE IF NOT EXISTS rewards (
                                       reward_id INT AUTO_INCREMENT PRIMARY KEY,
                                       result_id INT NOT NULL UNIQUE,
                                       points INT NOT NULL DEFAULT 0,
                                       earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                                       CHECK (points >= 0),

                                       FOREIGN KEY (result_id)
                                           REFERENCES activity_results(result_id)
                                   );