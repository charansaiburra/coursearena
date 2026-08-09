MERGE INTO courses KEY (slug) (title, slug, description, thumbnail_url, is_published) VALUES
    ('Java Fundamentals', 'java-fundamentals', 'Build a strong foundation in Java syntax, object-oriented programming, and collections.', NULL, TRUE),
    ('Spring Boot Foundations', 'spring-boot-foundations', 'Learn the fundamentals of building RESTful services with Spring Boot.', NULL, TRUE),
    ('React Fundamentals', 'react-fundamentals', 'Learn component-based user interface development with React and JavaScript.', NULL, TRUE),
    ('SQL for Developers', 'sql-for-developers', 'Learn relational database concepts and practical SQL for application development.', NULL, TRUE);
