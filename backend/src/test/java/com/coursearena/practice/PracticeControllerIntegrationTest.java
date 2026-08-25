package com.coursearena.practice;

import java.util.Map;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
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
import com.coursearena.practice.coding.CodingProblem;
import com.coursearena.practice.coding.CodingProblemRepository;
import com.coursearena.practice.dto.QuizAttemptRequest;
import com.coursearena.practice.mcq.McqQuestion;
import com.coursearena.practice.mcq.McqQuestionRepository;
import com.coursearena.practice.quiz.Quiz;
import com.coursearena.practice.quiz.QuizAttemptRepository;
import com.coursearena.practice.quiz.QuizQuestion;
import com.coursearena.practice.quiz.QuizRepository;
import com.coursearena.practice.sql.SqlProblem;
import com.coursearena.practice.sql.SqlProblemRepository;
import com.coursearena.user.User;
import com.coursearena.user.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.coursearena.course.Course;
import com.coursearena.course.CourseRepository;
import com.coursearena.enrollment.Enrollment;
import com.coursearena.enrollment.EnrollmentRepository;

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
@ActiveProfiles("test")
class PracticeControllerIntegrationTest {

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
    private CodingProblemRepository codingProblemRepository;

    @Autowired
    private SqlProblemRepository sqlProblemRepository;

    @Autowired
    private McqQuestionRepository mcqQuestionRepository;

    @Autowired
    private QuizRepository quizRepository;

    @Autowired
    private QuizAttemptRepository quizAttemptRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setUp() {
        quizAttemptRepository.deleteAll();
        quizRepository.deleteAll();
        enrollmentRepository.deleteAll();
        courseRepository.deleteAll();
        codingProblemRepository.deleteAll();
        sqlProblemRepository.deleteAll();
        mcqQuestionRepository.deleteAll();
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
    void getCodingProblemsReturnsList() throws Exception {
        codingProblemRepository.save(new CodingProblem(
                "Reverse Array", "reverse-array", "Reverse in-place", "Easy", "Arrays",
                "N <= 100", "Arr", "Arr", "1 2", "2 1", "Swap", "code", "Java"
        ));

        mockMvc.perform(get("/api/practice/coding"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$[0].slug").value("reverse-array"));
    }

    @Test
    void getSqlProblemsReturnsList() throws Exception {
        sqlProblemRepository.save(new SqlProblem(
                "Select Published", "select-published", "Query published courses", "Easy", "SELECT",
                "courses(id, title)", "courses", "Select all", "WHERE is_published = TRUE", "Explanation"
        ));

        mockMvc.perform(get("/api/practice/sql"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$[0].slug").value("select-published"));
    }

    @Test
    void getMcqQuestionsReturnsList() throws Exception {
        mcqQuestionRepository.save(new McqQuestion(
                "What keyword defines a final class in Java?", "Java", "Easy",
                "static", "final", "abstract", "private", "B", "Final prevents inheritance"
        ));

        mockMvc.perform(get("/api/practice/mcq"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$[0].correctOption").value("B"));
    }

    @Test
    void unauthenticatedQuizAttemptSubmissionFails() throws Exception {
        Quiz quiz = quizRepository.save(new Quiz("HTML Quiz", "html", "Test HTML"));

        mockMvc.perform(post("/api/quizzes/" + quiz.getId() + "/attempt")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new QuizAttemptRequest(Map.of()))))
                .andExpect(status().isForbidden());
    }

    @Test
    void authenticatedUserSubmitsQuizAttemptAndCalculatesScore() throws Exception {
        User user = userRepository.save(User.builder()
                .name("Ada Lovelace")
                .email("ada@example.com")
                .passwordHash(passwordEncoder.encode(TEST_PASSWORD))
                .build());

        Course course = courseRepository.save(Course.builder()
                .title("Java Fundamentals")
                .slug("java-fundamentals")
                .description("Java course")
                .category("Programming")
                .difficulty("Beginner")
                .published(true)
                .build());
        enrollmentRepository.save(new Enrollment(user, course));

        Quiz quiz = new Quiz("Java Core Quiz", "java-fundamentals", "Test Java");
        QuizQuestion q1 = new QuizQuestion(quiz, "Q1?", "A", "B", "C", "D", "B", "Exp 1", 1);
        QuizQuestion q2 = new QuizQuestion(quiz, "Q2?", "A", "B", "C", "D", "C", "Exp 2", 2);
        quiz.getQuestions().add(q1);
        quiz.getQuestions().add(q2);
        Quiz savedQuiz = quizRepository.save(quiz);

        String token = loginAndGetToken("ada@example.com", TEST_PASSWORD);

        Long q1Id = savedQuiz.getQuestions().get(0).getId();
        Long q2Id = savedQuiz.getQuestions().get(1).getId();

        QuizAttemptRequest request = new QuizAttemptRequest(Map.of(
                q1Id, "B", // Correct
                q2Id, "A"  // Incorrect
        ));

        mockMvc.perform(post("/api/quizzes/" + savedQuiz.getId() + "/attempt")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.score").value(1))
                .andExpect(jsonPath("$.totalQuestions").value(2))
                .andExpect(jsonPath("$.percentage").value(50.0));

        mockMvc.perform(get("/api/practice/stats")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.quizAttempts").value(1))
                .andExpect(jsonPath("$.averageQuizScorePercentage").value(50.0));
    }
}
