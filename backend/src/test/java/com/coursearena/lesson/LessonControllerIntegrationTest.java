package com.coursearena.lesson;

import static org.hamcrest.Matchers.hasSize;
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
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.coursearena.auth.dto.LoginRequest;
import com.coursearena.course.Course;
import com.coursearena.course.CourseRepository;
import com.coursearena.enrollment.EnrollmentRepository;
import com.coursearena.user.User;
import com.coursearena.user.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
@ActiveProfiles("test")
class LessonControllerIntegrationTest {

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
    private com.coursearena.progress.LessonProgressRepository progressRepository;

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
        String loginResponse = mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/auth/login")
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
    void enrolledStudentCanListLessons() throws Exception {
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

        lessonRepository.save(new Lesson(course, "Java and the JVM", "Understand Java and the JVM.", 1));
        lessonRepository.save(new Lesson(course, "Variables and Data Types", "Java variable types.", 2));
        lessonRepository.save(new Lesson(course, "Classes and Objects", "Java objects.", 3));

        String token = loginAndGetToken("ada@example.com", TEST_PASSWORD);
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/enrollments")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new com.coursearena.enrollment.dto.CreateEnrollmentRequest(course.getSlug()))))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/courses/java-fundamentals/lessons")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)))
                .andExpect(jsonPath("$[0].lessonOrder").value(1))
                .andExpect(jsonPath("$[1].lessonOrder").value(2))
                .andExpect(jsonPath("$[2].lessonOrder").value(3));
    }

    @Test
    void enrolledStudentCanRetrieveLesson() throws Exception {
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

        Lesson lesson = lessonRepository.save(new Lesson(course, "Java and the JVM", "Understand Java and the JVM.", 1));

        String token = loginAndGetToken("ada@example.com", TEST_PASSWORD);
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/enrollments")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new com.coursearena.enrollment.dto.CreateEnrollmentRequest(course.getSlug()))))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/courses/java-fundamentals/lessons/" + lesson.getId())
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Java and the JVM"))
                .andExpect(jsonPath("$.lessonOrder").value(1));
    }

    @Test
    void nonEnrolledStudentCannotListLessons() throws Exception {
        userRepository.save(User.builder()
                .name("Bob Builder")
                .email("bob@example.com")
                .passwordHash(passwordEncoder.encode(TEST_PASSWORD))
                .build());

        courseRepository.save(Course.builder()
                .title("Java Fundamentals")
                .slug("java-fundamentals")
                .description("Core Java topics")
                .published(true)
                .build());

        String token = loginAndGetToken("bob@example.com", TEST_PASSWORD);

        mockMvc.perform(get("/api/courses/java-fundamentals/lessons")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void nonEnrolledStudentCannotRetrieveLesson() throws Exception {
        userRepository.save(User.builder()
                .name("Bob Builder")
                .email("bob@example.com")
                .passwordHash(passwordEncoder.encode(TEST_PASSWORD))
                .build());

        courseRepository.save(Course.builder()
                .title("Java Fundamentals")
                .slug("java-fundamentals")
                .description("Core Java topics")
                .published(true)
                .build());

        String token = loginAndGetToken("bob@example.com", TEST_PASSWORD);

        mockMvc.perform(get("/api/courses/java-fundamentals/lessons/1")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void unauthenticatedRequestIsRejected() throws Exception {
        courseRepository.save(Course.builder()
                .title("Java Fundamentals")
                .slug("java-fundamentals")
                .description("Core Java topics")
                .published(true)
                .build());

        mockMvc.perform(get("/api/courses/java-fundamentals/lessons"))
                .andExpect(status().isForbidden());
    }

    @Test
    void invalidCourseReturns404() throws Exception {
        userRepository.save(User.builder()
                .name("Bob Builder")
                .email("bob@example.com")
                .passwordHash(passwordEncoder.encode(TEST_PASSWORD))
                .build());

        String token = loginAndGetToken("bob@example.com", TEST_PASSWORD);

        mockMvc.perform(get("/api/courses/invalid-course/lessons")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNotFound());
    }

    @Test
    void invalidLessonReturns404() throws Exception {
        userRepository.save(User.builder()
                .name("Ada Lovelace")
                .email("ada@example.com")
                .passwordHash(passwordEncoder.encode(TEST_PASSWORD))
                .build());

        courseRepository.save(Course.builder()
                .title("Java Fundamentals")
                .slug("java-fundamentals")
                .description("Core Java topics")
                .published(true)
                .build());

        String token = loginAndGetToken("ada@example.com", TEST_PASSWORD);
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/enrollments")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new com.coursearena.enrollment.dto.CreateEnrollmentRequest("java-fundamentals"))))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/courses/java-fundamentals/lessons/99999")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNotFound());
    }

    @Test
    void lessonFromAnotherCourseCannotBeAccessed() throws Exception {
        userRepository.save(User.builder()
                .name("Ada Lovelace")
                .email("ada@example.com")
                .passwordHash(passwordEncoder.encode(TEST_PASSWORD))
                .build());

        courseRepository.save(Course.builder()
                .title("Java Fundamentals")
                .slug("java-fundamentals")
                .description("Core Java topics")
                .published(true)
                .build());

        courseRepository.save(Course.builder()
                .title("Spring Boot Foundations")
                .slug("spring-boot-foundations")
                .description("Spring Boot topics")
                .published(true)
                .build());

        String token = loginAndGetToken("ada@example.com", TEST_PASSWORD);
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/enrollments")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new com.coursearena.enrollment.dto.CreateEnrollmentRequest("java-fundamentals"))))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/courses/spring-boot-foundations/lessons/1")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }
}
