package com.coursearena.enrollment;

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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.coursearena.auth.dto.LoginRequest;
import com.coursearena.course.Course;
import com.coursearena.course.CourseRepository;
import com.coursearena.user.User;
import com.coursearena.user.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
@ActiveProfiles("test")
class EnrollmentControllerIntegrationTest {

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
    private EnrollmentRepository enrollmentRepository;

    @Autowired
    private com.coursearena.lesson.LessonRepository lessonRepository;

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

    @Test
    void shouldAllowAuthenticatedUserToEnrollInCourse() throws Exception {
        userRepository.save(User.builder()
                .name("Ada Lovelace")
                .email("ada@example.com")
                .passwordHash(passwordEncoder.encode(TEST_PASSWORD))
                .build());

        courseRepository.save(Course.builder()
                .title("Spring Boot Basics")
                .slug("spring-boot-basics")
                .description("Learn Spring Boot")
                .published(true)
                .build());

        LoginRequest loginRequest = new LoginRequest("ada@example.com", "Password123!");
        String loginResponse = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode loginJson = objectMapper.readTree(loginResponse);
        String token = loginJson.get("accessToken").asText();

        mockMvc.perform(post("/api/enrollments")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new com.coursearena.enrollment.dto.CreateEnrollmentRequest("spring-boot-basics"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.courseSlug").value("spring-boot-basics"));
    }

    @Test
    void shouldReturnConflictWhenUserEnrollsTwiceInSameCourse() throws Exception {
        userRepository.save(User.builder()
                .name("Charles Babbage")
                .email("charles@example.com")
                .passwordHash(passwordEncoder.encode(TEST_PASSWORD))
                .build());

        courseRepository.save(Course.builder()
                .title("Spring Security")
                .slug("spring-security")
                .description("Secure Spring applications")
                .published(true)
                .build());

        LoginRequest loginRequest = new LoginRequest("charles@example.com", "Password123!");
        String loginResponse = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode loginJson = objectMapper.readTree(loginResponse);
        String token = loginJson.get("accessToken").asText();

        mockMvc.perform(post("/api/enrollments")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new com.coursearena.enrollment.dto.CreateEnrollmentRequest("spring-security"))))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/enrollments")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new com.coursearena.enrollment.dto.CreateEnrollmentRequest("spring-security"))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("User is already enrolled in this course"));
    }

    @Test
    void shouldListUserEnrollments() throws Exception {
        userRepository.save(User.builder()
                .name("Alan Turing")
                .email("alan@example.com")
                .passwordHash(passwordEncoder.encode(TEST_PASSWORD))
                .build());

        courseRepository.save(Course.builder()
                .title("Algorithms 101")
                .slug("algorithms-101")
                .description("Intro to algorithms")
                .published(true)
                .build());

        LoginRequest loginRequest = new LoginRequest("alan@example.com", "Password123!");
        String loginResponse = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode loginJson = objectMapper.readTree(loginResponse);
        String token = loginJson.get("accessToken").asText();

        mockMvc.perform(post("/api/enrollments")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new com.coursearena.enrollment.dto.CreateEnrollmentRequest("algorithms-101"))))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/enrollments")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].courseSlug").value("algorithms-101"));
    }

    @Test
    void shouldAllowUserToUnenrollFromCourse() throws Exception {
        User user = userRepository.save(User.builder()
                .name("Margaret Hamilton")
                .email("margaret@example.com")
                .passwordHash(passwordEncoder.encode(TEST_PASSWORD))
                .build());

        Course course = courseRepository.save(Course.builder()
                .title("Apollo Software")
                .slug("apollo-software")
                .description("Flight software design")
                .published(true)
                .build());

        LoginRequest loginRequest = new LoginRequest("margaret@example.com", "Password123!");
        String loginResponse = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode loginJson = objectMapper.readTree(loginResponse);
        String token = loginJson.get("accessToken").asText();

        // Enroll
        mockMvc.perform(post("/api/enrollments")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new com.coursearena.enrollment.dto.CreateEnrollmentRequest("apollo-software"))))
                .andExpect(status().isCreated());

        // Unenroll
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete("/api/enrollments/course/apollo-software")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        // Verify enrollments list is now empty
        mockMvc.perform(get("/api/enrollments")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }
}
