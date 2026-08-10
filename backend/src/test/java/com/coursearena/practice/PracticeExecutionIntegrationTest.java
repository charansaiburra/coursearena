package com.coursearena.practice;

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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.coursearena.auth.dto.LoginRequest;
import com.coursearena.practice.coding.CodingProblem;
import com.coursearena.practice.coding.CodingProblemRepository;
import com.coursearena.practice.coding.CodingSubmissionRepository;
import com.coursearena.practice.dto.CodingExecutionRequest;
import com.coursearena.practice.dto.SqlExecutionRequest;
import com.coursearena.practice.sql.SqlProblem;
import com.coursearena.practice.sql.SqlProblemRepository;
import com.coursearena.practice.sql.SqlSubmissionRepository;
import com.coursearena.user.User;
import com.coursearena.user.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
@ActiveProfiles("test")
class PracticeExecutionIntegrationTest {

    private static final String TEST_PASSWORD = "Password123!";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CodingProblemRepository codingProblemRepository;

    @Autowired
    private CodingSubmissionRepository codingSubmissionRepository;

    @Autowired
    private SqlProblemRepository sqlProblemRepository;

    @Autowired
    private SqlSubmissionRepository sqlSubmissionRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setUp() {
        codingSubmissionRepository.deleteAll();
        sqlSubmissionRepository.deleteAll();
        codingProblemRepository.deleteAll();
        sqlProblemRepository.deleteAll();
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
    void runCodingProblemReturnsExecutionResponse() throws Exception {
        codingProblemRepository.save(new CodingProblem(
                "Reverse Array", "reverse-array", "Reverse array in place", "Easy", "Arrays",
                "N <= 100", "Arr", "Arr", "1 2", "2 1", "Swap pointers", "code", "Java"
        ));

        CodingExecutionRequest request = new CodingExecutionRequest("Java", "public class Solution {}");

        mockMvc.perform(post("/api/practice/coding/reverse-array/run")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").exists());
    }

    @Test
    void unauthenticatedCodingSubmissionFails() throws Exception {
        codingProblemRepository.save(new CodingProblem(
                "Reverse Array", "reverse-array", "Reverse array in place", "Easy", "Arrays",
                "N <= 100", "Arr", "Arr", "1 2", "2 1", "Swap pointers", "code", "Java"
        ));

        CodingExecutionRequest request = new CodingExecutionRequest("Java", "public class Solution {}");

        mockMvc.perform(post("/api/practice/coding/reverse-array/submit")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());
    }

    @Test
    void executeValidSqlQueryReturnsCorrectStatus() throws Exception {
        sqlProblemRepository.save(new SqlProblem(
                "Select Published", "select-published", "Query published courses", "Easy", "SELECT",
                "courses(id, title)", "courses", "Select all", "WHERE is_published = TRUE", "Explanation"
        ));

        SqlExecutionRequest request = new SqlExecutionRequest("SELECT * FROM courses;");

        mockMvc.perform(post("/api/practice/sql/select-published/execute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CORRECT"))
                .andExpect(jsonPath("$.result").exists());
    }

    @Test
    void executeForbiddenSqlQueryReturnsForbiddenStatementStatus() throws Exception {
        sqlProblemRepository.save(new SqlProblem(
                "Select Published", "select-published", "Query published courses", "Easy", "SELECT",
                "courses(id, title)", "courses", "Select all", "WHERE is_published = TRUE", "Explanation"
        ));

        SqlExecutionRequest request = new SqlExecutionRequest("DROP TABLE courses;");

        mockMvc.perform(post("/api/practice/sql/select-published/execute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("FORBIDDEN_STATEMENT"))
                .andExpect(jsonPath("$.message").value("Forbidden statement: Only SELECT queries are permitted in SQL Practice."));
    }

    @Test
    void oversizedSqlRequestIsRejected() throws Exception {
        sqlProblemRepository.save(new SqlProblem(
                "Select Published", "select-published", "Query published courses", "Easy", "SELECT",
                "courses(id, title)", "courses", "Select all", "WHERE is_published = TRUE", "Explanation"
        ));

        String hugeQuery = "SELECT " + "a".repeat(6000);
        SqlExecutionRequest request = new SqlExecutionRequest(hugeQuery);

        mockMvc.perform(post("/api/practice/sql/select-published/execute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }
}
