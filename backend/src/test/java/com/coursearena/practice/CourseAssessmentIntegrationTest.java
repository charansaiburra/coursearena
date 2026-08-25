package com.coursearena.practice;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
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
import com.coursearena.enrollment.Enrollment;
import com.coursearena.enrollment.EnrollmentRepository;
import com.coursearena.practice.dto.QuizAttemptRequest;
import com.coursearena.practice.quiz.Quiz;
import com.coursearena.practice.quiz.QuizAttemptRepository;
import com.coursearena.practice.quiz.QuizQuestion;
import com.coursearena.practice.quiz.QuizRepository;
import com.coursearena.user.User;
import com.coursearena.user.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
@ActiveProfiles("test")
class CourseAssessmentIntegrationTest {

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
    private QuizRepository quizRepository;

    @Autowired
    private QuizAttemptRepository quizAttemptRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private User testUser;
    private Course javaCourse;
    private Course pythonCourse;
    private Quiz javaQuiz;

    @BeforeEach
    void setUp() {
        quizAttemptRepository.deleteAll();
        quizRepository.deleteAll();
        enrollmentRepository.deleteAll();
        courseRepository.deleteAll();
        userRepository.deleteAll();

        testUser = userRepository.save(User.builder()
                .name("Alice Developer")
                .email("alice@example.com")
                .passwordHash(passwordEncoder.encode(TEST_PASSWORD))
                .active(true)
                .build());

        javaCourse = courseRepository.save(Course.builder()
                .title("Java Fundamentals")
                .slug("java-fundamentals")
                .description("Learn Java syntax")
                .category("Programming")
                .difficulty("Beginner")
                .published(true)
                .build());

        pythonCourse = courseRepository.save(Course.builder()
                .title("Python Fundamentals")
                .slug("python-fundamentals")
                .description("Learn Python syntax")
                .category("Programming")
                .difficulty("Beginner")
                .published(true)
                .build());

        javaQuiz = new Quiz("Java Fundamentals Assessment", "java-fundamentals", "Assess core Java syntax & OOP");
        javaQuiz.getQuestions().add(new QuizQuestion(javaQuiz, "Parent class of all objects?", "Class", "Object", "System", "Base", "B", "Object is root class", 1));
        javaQuiz.getQuestions().add(new QuizQuestion(javaQuiz, "Keyword to prevent method override?", "static", "final", "private", "abstract", "B", "final prevents overriding", 2));
        javaQuiz = quizRepository.save(javaQuiz);
    }

    private String getAuthToken(String email, String password) throws Exception {
        LoginRequest loginRequest = new LoginRequest(email, password);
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
    void getQuizByCourseSlugReturnsCorrectCourseAssessment() throws Exception {
        mockMvc.perform(get("/api/quizzes")
                        .param("courseSlug", "java-fundamentals"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].courseSlug").value("java-fundamentals"))
                .andExpect(jsonPath("$[0].title").value("Java Fundamentals Assessment"));
    }

    @Test
    void submittingAssessmentWithoutEnrollmentReturnsForbidden() throws Exception {
        String token = getAuthToken("alice@example.com", TEST_PASSWORD);

        mockMvc.perform(post("/api/quizzes/" + javaQuiz.getId() + "/attempt")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new QuizAttemptRequest(Map.of()))))
                .andExpect(status().isForbidden());
    }

    @Test
    void enrolledStudentSubmitsAssessmentPassesAndPersistsAttempt() throws Exception {
        enrollmentRepository.save(new Enrollment(testUser, javaCourse));
        String token = getAuthToken("alice@example.com", TEST_PASSWORD);

        Long q1Id = javaQuiz.getQuestions().get(0).getId();
        Long q2Id = javaQuiz.getQuestions().get(1).getId();

        QuizAttemptRequest request = new QuizAttemptRequest(Map.of(
                q1Id, "B", // Correct
                q2Id, "B"  // Correct
        ));

        mockMvc.perform(post("/api/quizzes/" + javaQuiz.getId() + "/attempt")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.score").value(2))
                .andExpect(jsonPath("$.totalQuestions").value(2))
                .andExpect(jsonPath("$.percentage").value(100.0))
                .andExpect(jsonPath("$.passed").value(true))
                .andExpect(jsonPath("$.questionResults.length()").value(2))
                .andExpect(jsonPath("$.questionResults[0].isCorrect").value(true));

        assertThat(quizAttemptRepository.countByUser(testUser)).isEqualTo(1);

        mockMvc.perform(get("/api/quizzes/course/java-fundamentals/my-latest-attempt")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.percentage").value(100.0))
                .andExpect(jsonPath("$.passed").value(true));
    }
}
