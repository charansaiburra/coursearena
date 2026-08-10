package com.coursearena.progress;

import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.coursearena.auth.dto.LoginRequest;
import com.coursearena.course.Course;
import com.coursearena.course.CourseRepository;
import com.coursearena.enrollment.EnrollmentRepository;
import com.coursearena.enrollment.dto.CreateEnrollmentRequest;
import com.coursearena.lesson.Lesson;
import com.coursearena.lesson.LessonRepository;
import com.coursearena.user.User;
import com.coursearena.user.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
@ActiveProfiles("test")
class LessonProgressControllerIntegrationTest {

    private static final String TEST_PASSWORD = "Password123!";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private LessonRepository lessonRepository;

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    @Autowired
    private LessonProgressRepository progressRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setUp() {
        progressRepository.deleteAll();
        lessonRepository.deleteAll();
        enrollmentRepository.deleteAll();
        courseRepository.deleteAll();
        userRepository.deleteAll();
    }

    private String loginAndGetToken(String email, String password) throws Exception {
        LoginRequest loginRequest = new LoginRequest(email, password);
        String loginResponse = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode loginJson = objectMapper.readTree(loginResponse);
        return loginJson.get("accessToken").asText();
    }

    @Test
    void enrolledUserCanCompleteLessonAndPersist() throws Exception {
        User user = userRepository.save(User.builder()
                .name("Ada Lovelace")
                .email("ada@example.com")
                .passwordHash(passwordEncoder.encode(TEST_PASSWORD))
                .build());

        Course course = courseRepository.save(Course.builder()
                .title("Java Fundamentals")
                .slug("java-fundamentals")
                .description("Core Java topics")
                .published(true)
                .build());

        Lesson lesson = lessonRepository.save(new Lesson(course, "Java and the JVM", "Understand Java", 1));

        String token = loginAndGetToken("ada@example.com", TEST_PASSWORD);

        mockMvc.perform(post("/api/enrollments")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateEnrollmentRequest(course.getSlug()))))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/courses/java-fundamentals/lessons/" + lesson.getId() + "/complete")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.lessonId").value(lesson.getId()))
                .andExpect(jsonPath("$.courseSlug").value("java-fundamentals"));

        assertEquals(1, progressRepository.count());
    }

    @Test
    void duplicateCompletionIsIdempotentAndSafe() throws Exception {
        User user = userRepository.save(User.builder()
                .name("Ada Lovelace")
                .email("ada@example.com")
                .passwordHash(passwordEncoder.encode(TEST_PASSWORD))
                .build());

        Course course = courseRepository.save(Course.builder()
                .title("Java Fundamentals")
                .slug("java-fundamentals")
                .description("Core Java topics")
                .published(true)
                .build());

        Lesson lesson = lessonRepository.save(new Lesson(course, "Java and the JVM", "Understand Java", 1));

        String token = loginAndGetToken("ada@example.com", TEST_PASSWORD);

        mockMvc.perform(post("/api/enrollments")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateEnrollmentRequest(course.getSlug()))))
                .andExpect(status().isCreated());

        // First completion
        mockMvc.perform(post("/api/courses/java-fundamentals/lessons/" + lesson.getId() + "/complete")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        // Second completion (duplicate)
        mockMvc.perform(post("/api/courses/java-fundamentals/lessons/" + lesson.getId() + "/complete")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        assertEquals(1, progressRepository.count());
    }

    @Test
    void nonEnrolledUserGetsForbidden() throws Exception {
        userRepository.save(User.builder()
                .name("Bob Builder")
                .email("bob@example.com")
                .passwordHash(passwordEncoder.encode(TEST_PASSWORD))
                .build());

        Course course = courseRepository.save(Course.builder()
                .title("Java Fundamentals")
                .slug("java-fundamentals")
                .description("Core Java topics")
                .published(true)
                .build());

        Lesson lesson = lessonRepository.save(new Lesson(course, "Java and the JVM", "Understand Java", 1));

        String token = loginAndGetToken("bob@example.com", TEST_PASSWORD);

        mockMvc.perform(post("/api/courses/java-fundamentals/lessons/" + lesson.getId() + "/complete")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void unauthenticatedUserGetsForbiddenOrUnauthorized() throws Exception {
        Course course = courseRepository.save(Course.builder()
                .title("Java Fundamentals")
                .slug("java-fundamentals")
                .description("Core Java topics")
                .published(true)
                .build());

        Lesson lesson = lessonRepository.save(new Lesson(course, "Java and the JVM", "Understand Java", 1));

        mockMvc.perform(post("/api/courses/java-fundamentals/lessons/" + lesson.getId() + "/complete"))
                .andExpect(status().isForbidden());
    }

    @Test
    void invalidCourseOrLessonReturnsNotFound() throws Exception {
        userRepository.save(User.builder()
                .name("Ada Lovelace")
                .email("ada@example.com")
                .passwordHash(passwordEncoder.encode(TEST_PASSWORD))
                .build());

        Course course = courseRepository.save(Course.builder()
                .title("Java Fundamentals")
                .slug("java-fundamentals")
                .description("Core Java topics")
                .published(true)
                .build());

        String token = loginAndGetToken("ada@example.com", TEST_PASSWORD);

        mockMvc.perform(post("/api/enrollments")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateEnrollmentRequest(course.getSlug()))))
                .andExpect(status().isCreated());

        // Invalid lesson id
        mockMvc.perform(post("/api/courses/java-fundamentals/lessons/99999/complete")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNotFound());

        // Invalid course slug
        mockMvc.perform(post("/api/courses/invalid-course/lessons/1/complete")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNotFound());
    }

    @Test
    void enrolledUserCanGetCourseProgress() throws Exception {
        userRepository.save(User.builder()
                .name("Ada Lovelace")
                .email("ada@example.com")
                .passwordHash(passwordEncoder.encode(TEST_PASSWORD))
                .build());

        Course course = courseRepository.save(Course.builder()
                .title("Java Fundamentals")
                .slug("java-fundamentals")
                .description("Core Java topics")
                .published(true)
                .build());

        Lesson lesson1 = lessonRepository.save(new Lesson(course, "Java Overview", "Intro", 1));
        Lesson lesson2 = lessonRepository.save(new Lesson(course, "Variables", "Vars", 2));

        String token = loginAndGetToken("ada@example.com", TEST_PASSWORD);

        mockMvc.perform(post("/api/enrollments")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateEnrollmentRequest(course.getSlug()))))
                .andExpect(status().isCreated());

        // Complete 1 of 2 lessons
        mockMvc.perform(post("/api/courses/java-fundamentals/lessons/" + lesson1.getId() + "/complete")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/courses/java-fundamentals/progress")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.courseSlug").value("java-fundamentals"))
                .andExpect(jsonPath("$.totalLessons").value(2))
                .andExpect(jsonPath("$.completedLessons").value(1))
                .andExpect(jsonPath("$.completionPercentage").value(50.0))
                .andExpect(jsonPath("$.completedLessonIds", hasSize(1)));
    }

    @Test
    void userCannotAccessAnotherUsersProgress() throws Exception {
        // User 1 enrolled
        userRepository.save(User.builder()
                .name("Ada Lovelace")
                .email("ada@example.com")
                .passwordHash(passwordEncoder.encode(TEST_PASSWORD))
                .build());

        // User 2 not enrolled
        userRepository.save(User.builder()
                .name("Charles Babbage")
                .email("charles@example.com")
                .passwordHash(passwordEncoder.encode(TEST_PASSWORD))
                .build());

        Course course = courseRepository.save(Course.builder()
                .title("Java Fundamentals")
                .slug("java-fundamentals")
                .description("Core Java topics")
                .published(true)
                .build());

        String adaToken = loginAndGetToken("ada@example.com", TEST_PASSWORD);
        String charlesToken = loginAndGetToken("charles@example.com", TEST_PASSWORD);

        mockMvc.perform(post("/api/enrollments")
                        .header("Authorization", "Bearer " + adaToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateEnrollmentRequest(course.getSlug()))))
                .andExpect(status().isCreated());

        // Charles tries to access progress for java-fundamentals
        mockMvc.perform(get("/api/courses/java-fundamentals/progress")
                        .header("Authorization", "Bearer " + charlesToken))
                .andExpect(status().isForbidden());
    }
}
