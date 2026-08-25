package com.coursearena.career;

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
import com.coursearena.career.attempt.CareerAttemptRepository;
import com.coursearena.career.dto.CareerAttemptRequest;
import com.coursearena.career.mock.CareerMockTest;
import com.coursearena.career.mock.CareerMockTestRepository;
import com.coursearena.career.question.CareerQuestion;
import com.coursearena.career.question.CareerQuestionRepository;
import com.coursearena.user.User;
import com.coursearena.user.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
@ActiveProfiles("test")
class CareerControllerIntegrationTest {

    private static final String TEST_PASSWORD = "Password123!";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CareerQuestionRepository questionRepository;

    @Autowired
    private CareerMockTestRepository mockTestRepository;

    @Autowired
    private CareerAttemptRepository attemptRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setUp() {
        attemptRepository.deleteAll();
        mockTestRepository.deleteAll();
        questionRepository.deleteAll();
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
    void getProjectInterviewQuestionsReturnsList() throws Exception {
        questionRepository.save(new CareerQuestion(
                "ProjectInterview", "Project Architecture", "Intermediate", "Explain project architecture?",
                "Evaluation goals", "Structure", "Example answer", "Mistakes", "Follow ups", "Amazon"
        ));

        mockMvc.perform(get("/api/career/questions?category=ProjectInterview"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$[0].category").value("ProjectInterview"))
                .andExpect(jsonPath("$[0].evaluationCriteria").exists())
                .andExpect(jsonPath("$[0].exampleAnswer").exists());
    }

    @Test
    void getAptitudeQuestionsWithFiltersReturnsList() throws Exception {
        questionRepository.save(new CareerQuestion(
                "Aptitude", "Percentages", "Easy", "What is 20% of 100?",
                "10", "20", "30", "40", "B", "Explanation", null, "TCS"
        ));

        mockMvc.perform(get("/api/career/questions?category=Aptitude&difficulty=Easy&search=What"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$[0].category").value("Aptitude"));
    }

    @Test
    void getCompanyTrackQuestionsReturnsList() throws Exception {
        questionRepository.save(new CareerQuestion(
                "Aptitude", "Percentages", "Easy", "Amazon question text",
                "A", "B", "C", "D", "A", "Exp", null, "Amazon"
        ));

        mockMvc.perform(get("/api/career/questions/company/Amazon"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$[0].companyTrack").value("Amazon"));
    }

    @Test
    void unauthenticatedMockTestSubmissionFails() throws Exception {
        CareerMockTest test = mockTestRepository.save(new CareerMockTest("Mock 1", "mock-1", "Aptitude", 30, "Desc", 5));

        mockMvc.perform(post("/api/career/mock-tests/" + test.getSlug() + "/attempt")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CareerAttemptRequest(Map.of()))))
                .andExpect(status().isForbidden());
    }

    @Test
    void authenticatedUserSubmitsMockTestAndCalculatesScore() throws Exception {
        User user = userRepository.save(User.builder()
                .name("Margaret Hamilton")
                .email("margaret@example.com")
                .passwordHash(passwordEncoder.encode(TEST_PASSWORD))
                .build());

        CareerQuestion q1 = questionRepository.save(new CareerQuestion(
                "Aptitude", "Percentages", "Easy", "Q1?", "A", "B", "C", "D", "A", "Exp1", null, "TCS"
        ));
        CareerQuestion q2 = questionRepository.save(new CareerQuestion(
                "Aptitude", "Ratios", "Easy", "Q2?", "A", "B", "C", "D", "B", "Exp2", null, "TCS"
        ));

        CareerMockTest test = new CareerMockTest("Quant Placement Mock", "quant-placement-mock", "Aptitude", 30, "Desc", 2);
        test.getQuestions().add(q1);
        test.getQuestions().add(q2);
        CareerMockTest savedTest = mockTestRepository.save(test);

        String token = loginAndGetToken("margaret@example.com", TEST_PASSWORD);

        CareerAttemptRequest request = new CareerAttemptRequest(Map.of(
                q1.getId(), "A", // Correct
                q2.getId(), "C"  // Incorrect
        ));

        mockMvc.perform(post("/api/career/mock-tests/" + savedTest.getSlug() + "/attempt")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.score").value(1))
                .andExpect(jsonPath("$.totalQuestions").value(2))
                .andExpect(jsonPath("$.percentage").value(50.0));

        mockMvc.perform(get("/api/career/progress")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalTestsAttempted").value(1))
                .andExpect(jsonPath("$.averageScorePercentage").value(50.0));
    }
}
