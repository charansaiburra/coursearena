package com.coursearena.dashboard;

import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertEquals;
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
import com.coursearena.progress.LessonProgressRepository;
import com.coursearena.user.User;
import com.coursearena.user.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
@ActiveProfiles("test")
class DashboardControllerIntegrationTest {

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
    void unauthenticatedDashboardRequestIsRejected() throws Exception {
        mockMvc.perform(get("/api/dashboard"))
                .andExpect(status().isForbidden());
    }

    @Test
    void authenticatedUserGetsDashboardWithZeroProgress() throws Exception {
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

        lessonRepository.save(new Lesson(course, "Intro", "Content 1", 1));
        lessonRepository.save(new Lesson(course, "Vars", "Content 2", 2));

        String token = loginAndGetToken("ada@example.com", TEST_PASSWORD);

        mockMvc.perform(post("/api/enrollments")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateEnrollmentRequest(course.getSlug()))))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/dashboard")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.email").value("ada@example.com"))
                .andExpect(jsonPath("$.totalEnrolledCourses").value(1))
                .andExpect(jsonPath("$.totalCompletedLessons").value(0))
                .andExpect(jsonPath("$.enrolledCourses", hasSize(1)))
                .andExpect(jsonPath("$.enrolledCourses[0].courseSlug").value("java-fundamentals"))
                .andExpect(jsonPath("$.enrolledCourses[0].totalLessons").value(2))
                .andExpect(jsonPath("$.enrolledCourses[0].completedLessons").value(0))
                .andExpect(jsonPath("$.enrolledCourses[0].completionPercentage").value(0.0));
    }

    @Test
    void dashboardShowsCorrectProgressCounts() throws Exception {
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

        Lesson lesson1 = lessonRepository.save(new Lesson(course, "Intro", "Content 1", 1));
        Lesson lesson2 = lessonRepository.save(new Lesson(course, "Vars", "Content 2", 2));

        String token = loginAndGetToken("ada@example.com", TEST_PASSWORD);

        mockMvc.perform(post("/api/enrollments")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateEnrollmentRequest(course.getSlug()))))
                .andExpect(status().isCreated());

        // Complete lesson 1
        mockMvc.perform(post("/api/courses/java-fundamentals/lessons/" + lesson1.getId() + "/complete")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/dashboard")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalEnrolledCourses").value(1))
                .andExpect(jsonPath("$.totalCompletedLessons").value(1))
                .andExpect(jsonPath("$.enrolledCourses[0].completedLessons").value(1))
                .andExpect(jsonPath("$.enrolledCourses[0].completionPercentage").value(50.0));
    }
}
