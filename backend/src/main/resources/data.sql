MERGE INTO courses (title, slug, description, thumbnail_url, is_published)
KEY(slug)
VALUES
    ('Java Fundamentals', 'java-fundamentals', 'Build a strong foundation in Java syntax, object-oriented programming, and collections.', NULL, TRUE),
    ('Spring Boot Foundations', 'spring-boot-foundations', 'Learn the fundamentals of building RESTful services with Spring Boot.', NULL, TRUE),
    ('React Fundamentals', 'react-fundamentals', 'Learn component-based user interface development with React and JavaScript.', NULL, TRUE),
    ('SQL for Developers', 'sql-for-developers', 'Learn relational database concepts and practical SQL for application development.', NULL, TRUE);

INSERT INTO lessons (course_id, title, content, lesson_order, created_at, updated_at)
SELECT c.id, 'Java and the JVM', 'Understand Java, the Java Virtual Machine, and how a Java program runs.', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM courses c
WHERE c.slug = 'java-fundamentals'
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.course_id = c.id AND l.lesson_order = 1);

INSERT INTO lessons (course_id, title, content, lesson_order, created_at, updated_at)
SELECT c.id, 'Variables and Data Types', 'Learn how Java represents values using variables and built-in data types.', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM courses c
WHERE c.slug = 'java-fundamentals'
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.course_id = c.id AND l.lesson_order = 2);

INSERT INTO lessons (course_id, title, content, lesson_order, created_at, updated_at)
SELECT c.id, 'Classes and Objects', 'Learn how to model a domain using classes, objects, fields, and methods.', 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM courses c
WHERE c.slug = 'java-fundamentals'
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.course_id = c.id AND l.lesson_order = 3);

INSERT INTO lessons (course_id, title, content, lesson_order, created_at, updated_at)
SELECT c.id, 'Introduction to Spring Boot', 'Learn what Spring Boot provides and how it simplifies Java application setup.', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM courses c
WHERE c.slug = 'spring-boot-foundations'
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.course_id = c.id AND l.lesson_order = 1);

INSERT INTO lessons (course_id, title, content, lesson_order, created_at, updated_at)
SELECT c.id, 'Building a REST Controller', 'Create a REST controller and return data through an HTTP endpoint.', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM courses c
WHERE c.slug = 'spring-boot-foundations'
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.course_id = c.id AND l.lesson_order = 2);

INSERT INTO lessons (course_id, title, content, lesson_order, created_at, updated_at)
SELECT c.id, 'Dependency Injection', 'Understand how Spring manages dependencies and why constructor injection is preferred.', 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM courses c
WHERE c.slug = 'spring-boot-foundations'
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.course_id = c.id AND l.lesson_order = 3);

INSERT INTO lessons (course_id, title, content, lesson_order, created_at, updated_at)
SELECT c.id, 'React Components', 'Learn how React components describe reusable pieces of a user interface.', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM courses c
WHERE c.slug = 'react-fundamentals'
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.course_id = c.id AND l.lesson_order = 1);

INSERT INTO lessons (course_id, title, content, lesson_order, created_at, updated_at)
SELECT c.id, 'Props and State', 'Learn how properties pass data and state manages changing user interface data.', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM courses c
WHERE c.slug = 'react-fundamentals'
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.course_id = c.id AND l.lesson_order = 2);

INSERT INTO lessons (course_id, title, content, lesson_order, created_at, updated_at)
SELECT c.id, 'Handling Events', 'Learn how users interact with React applications through event handlers.', 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM courses c
WHERE c.slug = 'react-fundamentals'
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.course_id = c.id AND l.lesson_order = 3);

INSERT INTO lessons (course_id, title, content, lesson_order, created_at, updated_at)
SELECT c.id, 'Relational Data Basics', 'Learn tables, rows, columns, keys, and relationships in relational databases.', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM courses c
WHERE c.slug = 'sql-for-developers'
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.course_id = c.id AND l.lesson_order = 1);

INSERT INTO lessons (course_id, title, content, lesson_order, created_at, updated_at)
SELECT c.id, 'Querying with SELECT', 'Retrieve and filter data using SELECT, WHERE, ORDER BY, and LIMIT.', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM courses c
WHERE c.slug = 'sql-for-developers'
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.course_id = c.id AND l.lesson_order = 2);

INSERT INTO lessons (course_id, title, content, lesson_order, created_at, updated_at)
SELECT c.id, 'Joining Tables', 'Combine related data using INNER JOIN and understand join conditions.', 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM courses c
WHERE c.slug = 'sql-for-developers'
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.course_id = c.id AND l.lesson_order = 3);
