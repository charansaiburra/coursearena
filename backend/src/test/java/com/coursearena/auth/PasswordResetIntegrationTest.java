package com.coursearena.auth;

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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.coursearena.auth.dto.ForgotPasswordRequest;
import com.coursearena.auth.dto.LoginRequest;
import com.coursearena.auth.dto.ResetPasswordRequest;
import com.coursearena.auth.dto.VerifyResetCodeRequest;
import com.coursearena.user.User;
import com.coursearena.user.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest(properties = "spring.profiles.active=test")
@AutoConfigureMockMvc
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
@ActiveProfiles("test")
class PasswordResetIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordResetRepository passwordResetRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private PasswordResetService passwordResetService;

    private User testUser;

    @BeforeEach
    void setUp() {
        passwordResetRepository.deleteAll();
        userRepository.deleteAll();

        testUser = userRepository.save(User.builder()
                .name("Test Learner")
                .email("learner@example.com")
                .passwordHash(passwordEncoder.encode("OldPassword123!"))
                .active(true)
                .build());
    }

    @Test
    void validForgotPasswordRequestShouldGenerateToken() throws Exception {
        ForgotPasswordRequest request = new ForgotPasswordRequest("learner@example.com");

        mockMvc.perform(post("/api/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").exists());

        assertThat(passwordResetRepository.findByUserOrderByCreatedAtDesc(testUser)).hasSize(1);
    }

    @Test
    void invalidEmailForgotPasswordShouldReturnNotFound() throws Exception {
        ForgotPasswordRequest request = new ForgotPasswordRequest("unknown@example.com");

        mockMvc.perform(post("/api/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isNotFound());
    }

    @Test
    void fullPasswordResetFlowShouldUpdatePasswordAndDisableOldPassword() throws Exception {
        // Step 1: Request reset code
        String actualCode = passwordResetService.requestResetCode("learner@example.com");
        assertThat(actualCode).isNotNull();

        // Step 2: Verify reset code
        VerifyResetCodeRequest verifyRequest = new VerifyResetCodeRequest("learner@example.com", actualCode);
        mockMvc.perform(post("/api/auth/verify-reset-code")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(verifyRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valid").value(true));

        // Step 3: Perform password reset
        ResetPasswordRequest resetRequest = new ResetPasswordRequest("learner@example.com", actualCode, "BrandNewPassword123!");
        mockMvc.perform(post("/api/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(resetRequest)))
                .andExpect(status().isOk());

        // Step 4: Verify old password no longer works
        LoginRequest oldLogin = new LoginRequest("learner@example.com", "OldPassword123!");
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(oldLogin)))
                .andExpect(status().isUnauthorized());

        // Step 5: Verify new password works cleanly
        LoginRequest newLogin = new LoginRequest("learner@example.com", "BrandNewPassword123!");
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(newLogin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isString());
    }

    @Test
    void invalidVerificationCodeShouldBeRejected() throws Exception {
        passwordResetService.requestResetCode("learner@example.com");

        VerifyResetCodeRequest verifyRequest = new VerifyResetCodeRequest("learner@example.com", "000000");
        mockMvc.perform(post("/api/auth/verify-reset-code")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(verifyRequest)))
                .andExpect(status().isBadRequest());
    }
}
