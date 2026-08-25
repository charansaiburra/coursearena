package com.coursearena.arenapro;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.coursearena.auth.dto.LoginRequest;
import com.coursearena.user.User;
import com.coursearena.user.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest(properties = "spring.profiles.active=test")
@AutoConfigureMockMvc
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
@ActiveProfiles("test")
class ArenaProControllerIntegrationTest {

    private static final String PASSWORD = "Password123!";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ArenaProCourseRepository courseRepository;

    @Autowired
    private ArenaProSessionRepository sessionRepository;

    @Autowired
    private ArenaProEnrollmentRepository enrollmentRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private User testUser1;
    private User testUser2;
    private ArenaProCourse testCourse;

    @BeforeEach
    void setUp() {
        enrollmentRepository.deleteAll();
        sessionRepository.deleteAll();
        courseRepository.deleteAll();
        userRepository.deleteAll();

        testUser1 = userRepository.save(User.builder()
                .name("Student One")
                .email("student1@example.com")
                .passwordHash(passwordEncoder.encode(PASSWORD))
                .active(true)
                .build());

        testUser2 = userRepository.save(User.builder()
                .name("Student Two")
                .email("student2@example.com")
                .passwordHash(passwordEncoder.encode(PASSWORD))
                .active(true)
                .build());

        testCourse = courseRepository.save(new ArenaProCourse(
                "Distributed Cloud Architecture",
                "distributed-cloud-arch",
                "Learn scalable cloud architecture with live cohort reviews.",
                "Dr. Sarah Jenkins",
                "System Architecture",
                "Advanced",
                "8 Weeks",
                "Premium",
                true
        ));

        sessionRepository.save(new ArenaProSession(
                testCourse,
                "Session 1: Consistent Hashing & Sharding",
                "Deep dive into ring topology.",
                "Dr. Sarah Jenkins",
                LocalDateTime.now().plusDays(1),
                LocalDateTime.now().plusDays(1).plusHours(2),
                "UPCOMING",
                "https://meet.coursearena.internal/live-session-1",
                true
        ));
    }

    private String getAuthToken(String email) throws Exception {
        LoginRequest loginRequest = new LoginRequest(email, PASSWORD);
        String response = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode json = objectMapper.readTree(response);
        return json.get("accessToken").asText();
    }

    @Test
    void test1_PublicArenaProCourseListing() throws Exception {
        mockMvc.perform(get("/api/arenapro/courses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].slug").value("distributed-cloud-arch"))
                .andExpect(jsonPath("$[0].instructor").value("Dr. Sarah Jenkins"));
    }

    @Test
    void test2_PublicArenaProCourseDetail() throws Exception {
        mockMvc.perform(get("/api/arenapro/courses/distributed-cloud-arch"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Distributed Cloud Architecture"))
                .andExpect(jsonPath("$.paymentNotice").exists());
    }

    @Test
    void test3_AuthenticatedEnrollment() throws Exception {
        String token = getAuthToken("student1@example.com");

        mockMvc.perform(post("/api/arenapro/courses/distributed-cloud-arch/enroll")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.courseSlug").value("distributed-cloud-arch"))
                .andExpect(jsonPath("$.paymentNotice").value("Premium access active. Payment integration coming soon."));

        assertThat(enrollmentRepository.existsByUserEmailAndArenaProCourseSlug("student1@example.com", "distributed-cloud-arch")).isTrue();
    }

    @Test
    void test4_DuplicateEnrollmentRejection() throws Exception {
        String token = getAuthToken("student1@example.com");

        // First registration
        mockMvc.perform(post("/api/arenapro/courses/distributed-cloud-arch/enroll")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isCreated());

        // Duplicate registration attempt
        mockMvc.perform(post("/api/arenapro/courses/distributed-cloud-arch/enroll")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isConflict());
    }

    @Test
    void test5_UnauthenticatedEnrollmentRejection() throws Exception {
        mockMvc.perform(post("/api/arenapro/courses/distributed-cloud-arch/enroll"))
                .andExpect(status().isForbidden());
    }

    @Test
    void test6_UserSpecificDashboard() throws Exception {
        String token1 = getAuthToken("student1@example.com");
        String token2 = getAuthToken("student2@example.com");

        // User 1 registers
        mockMvc.perform(post("/api/arenapro/courses/distributed-cloud-arch/enroll")
                        .header("Authorization", "Bearer " + token1))
                .andExpect(status().isCreated());

        // User 1 sees course in dashboard
        mockMvc.perform(get("/api/arenapro/my-courses")
                        .header("Authorization", "Bearer " + token1))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        // User 2 (not registered) sees empty dashboard
        mockMvc.perform(get("/api/arenapro/my-courses")
                        .header("Authorization", "Bearer " + token2))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void test7_UnauthorizedAccessToAnotherUsersSessions() throws Exception {
        String token1 = getAuthToken("student1@example.com");
        String token2 = getAuthToken("student2@example.com");

        // User 1 registers
        mockMvc.perform(post("/api/arenapro/courses/distributed-cloud-arch/enroll")
                        .header("Authorization", "Bearer " + token1))
                .andExpect(status().isCreated());

        // User 1 can view private sessions & meeting URL
        mockMvc.perform(get("/api/arenapro/my-courses/distributed-cloud-arch/sessions")
                        .header("Authorization", "Bearer " + token1))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].meetingUrl").value("https://meet.coursearena.internal/live-session-1"));

        // User 2 (not registered) is forbidden
        mockMvc.perform(get("/api/arenapro/my-courses/distributed-cloud-arch/sessions")
                        .header("Authorization", "Bearer " + token2))
                .andExpect(status().isForbidden());
    }

    @Test
    void test8_PublicSessionListingSchedule() throws Exception {
        mockMvc.perform(get("/api/arenapro/courses/distributed-cloud-arch/sessions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].title").value("Session 1: Consistent Hashing & Sharding"))
                // Public list should not expose private meeting URL
                .andExpect(jsonPath("$[0].meetingUrl").doesNotExist());
    }

    @Test
    void test9_PaymentNotConfiguredBehavior() throws Exception {
        mockMvc.perform(get("/api/arenapro/courses/distributed-cloud-arch"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paymentNotice").value("Premium access requires payment. Payment integration coming soon."));
    }

    @Test
    void test10_CourseNotFound() throws Exception {
        mockMvc.perform(get("/api/arenapro/courses/non-existent-cohort"))
                .andExpect(status().isNotFound());
    }

    @Test
    void test11_SessionCourseRelationshipIntegrityAndUnenrollment() throws Exception {
        String token = getAuthToken("student1@example.com");

        // Register
        mockMvc.perform(post("/api/arenapro/courses/distributed-cloud-arch/enroll")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isCreated());

        // Unenroll
        mockMvc.perform(delete("/api/arenapro/courses/distributed-cloud-arch/enroll")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        // Verify registration removed
        mockMvc.perform(get("/api/arenapro/my-courses")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }
}
