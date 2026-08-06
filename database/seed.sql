-- CourseArena 2.0 MVP seed data
-- Run schema.sql first. These statements are safe to run again.

USE coursearena;

INSERT INTO roles (name)
VALUES ('STUDENT')
ON DUPLICATE KEY UPDATE id = id;

INSERT INTO courses (title, slug, description, thumbnail_url)
VALUES
    ('Java Fundamentals', 'java-fundamentals', 'Build a strong foundation in Java syntax, object-oriented programming, and collections.', NULL),
    ('Spring Boot Foundations', 'spring-boot-foundations', 'Learn the fundamentals of building RESTful services with Spring Boot.', NULL),
    ('React Fundamentals', 'react-fundamentals', 'Learn component-based user interface development with React and JavaScript.', NULL),
    ('SQL for Developers', 'sql-for-developers', 'Learn relational database concepts and practical SQL for application development.', NULL)
ON DUPLICATE KEY UPDATE id = id;

INSERT INTO lessons (course_id, title, content, lesson_order)
SELECT c.id, lesson_seed.title, lesson_seed.content, lesson_seed.lesson_order
FROM courses AS c
JOIN (
    SELECT 'java-fundamentals' AS course_slug, 'Java and the JVM' AS title, 'Understand Java, the Java Virtual Machine, and how a Java program runs.' AS content, 1 AS lesson_order
    UNION ALL SELECT 'java-fundamentals', 'Variables and Data Types', 'Learn how Java represents values using variables and built-in data types.', 2
    UNION ALL SELECT 'java-fundamentals', 'Classes and Objects', 'Learn how to model a domain using classes, objects, fields, and methods.', 3
    UNION ALL SELECT 'spring-boot-foundations', 'Introduction to Spring Boot', 'Learn what Spring Boot provides and how it simplifies Java application setup.', 1
    UNION ALL SELECT 'spring-boot-foundations', 'Building a REST Controller', 'Create a REST controller and return data through an HTTP endpoint.', 2
    UNION ALL SELECT 'spring-boot-foundations', 'Dependency Injection', 'Understand how Spring manages dependencies and why constructor injection is preferred.', 3
    UNION ALL SELECT 'react-fundamentals', 'React Components', 'Learn how React components describe reusable pieces of a user interface.', 1
    UNION ALL SELECT 'react-fundamentals', 'Props and State', 'Learn how properties pass data and state manages changing user interface data.', 2
    UNION ALL SELECT 'react-fundamentals', 'Handling Events', 'Learn how users interact with React applications through event handlers.', 3
    UNION ALL SELECT 'sql-for-developers', 'Relational Data Basics', 'Learn tables, rows, columns, keys, and relationships in relational databases.', 1
    UNION ALL SELECT 'sql-for-developers', 'Querying with SELECT', 'Retrieve and filter data using SELECT, WHERE, ORDER BY, and LIMIT.', 2
    UNION ALL SELECT 'sql-for-developers', 'Joining Tables', 'Combine related data using INNER JOIN and understand join conditions.', 3
) AS lesson_seed ON lesson_seed.course_slug = c.slug
ON DUPLICATE KEY UPDATE id = id;
