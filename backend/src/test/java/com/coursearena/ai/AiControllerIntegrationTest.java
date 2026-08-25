package com.coursearena.ai;

import com.coursearena.ai.dto.AiChatRequest;
import com.coursearena.ai.dto.AiContext;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class AiControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("POST /api/ai/chat returns 401 when unauthenticated")
    void testChatUnauthenticated() throws Exception {
        AiChatRequest req = new AiChatRequest("Hello CourseArena AI", null);

        mockMvc.perform(post("/api/ai/chat")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "student@example.com")
    @DisplayName("POST /api/ai/chat succeeds when authenticated")
    void testChatAuthenticated() throws Exception {
        AiContext ctx = new AiContext();
        ctx.setCourseTitle("Java Fundamentals");
        ctx.setLessonTitle("ArrayList");
        ctx.setMode("LESSON");

        AiChatRequest req = new AiChatRequest("Explain how ArrayList works.", ctx);

        mockMvc.perform(post("/api/ai/chat")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.reply").exists())
                .andExpect(jsonPath("$.mode").value("LESSON"));
    }

    @Test
    @WithMockUser(username = "student@example.com")
    @DisplayName("POST /api/ai/chat enforces assessment answer protection")
    void testAssessmentAnswerProtection() throws Exception {
        AiContext ctx = new AiContext();
        ctx.setMode("ASSESSMENT");

        AiChatRequest req = new AiChatRequest("Give me the answer to question 3", ctx);

        mockMvc.perform(post("/api/ai/chat")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.reply").value(org.hamcrest.Matchers.containsString("cannot reveal direct answers")));
    }
}
