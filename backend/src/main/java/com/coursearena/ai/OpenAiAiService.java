package com.coursearena.ai;

import com.coursearena.ai.dto.AiChatRequest;
import com.coursearena.ai.dto.AiChatResponse;
import com.coursearena.ai.dto.AiContext;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class OpenAiAiService implements AiService {

    private static final Logger log = LoggerFactory.getLogger(OpenAiAiService.class);

    @Value("${ai.api.key:}")
    private String apiKey;

    @Value("${ai.model:gpt-4o-mini}")
    private String model;

    @Value("${ai.provider.url:https://api.openai.com/v1/chat/completions}")
    private String providerUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    @Override
    public AiChatResponse processChat(String userEmail, AiChatRequest request) {
        String message = request.getMessage() != null ? request.getMessage().trim() : "";
        AiContext ctx = request.getContext();
        String mode = ctx != null && ctx.getMode() != null ? ctx.getMode() : "GENERAL";

        // 1. Assessment Protection Rules
        if ("ASSESSMENT".equalsIgnoreCase(mode) || (message.toLowerCase().contains("answer") && message.toLowerCase().contains("question"))) {
            if (message.toLowerCase().contains("what is the answer") || message.toLowerCase().contains("give me the answer") || message.toLowerCase().contains("direct solution")) {
                return new AiChatResponse(
                    "I can help you understand the concept or give you a conceptual hint, but I cannot reveal direct answers during an active course assessment.",
                    true,
                    mode
                );
            }
        }

        // 2. Check API Key Configuration
        String envKey = System.getenv("AI_API_KEY");
        String activeKey = (apiKey != null && !apiKey.isBlank()) ? apiKey : envKey;

        if (activeKey == null || activeKey.isBlank() || activeKey.equals("none") || activeKey.startsWith("YOUR_")) {
            log.info("AI_API_KEY is not configured. Returning status notification.");
            return new AiChatResponse(
                "CourseArena AI is not configured yet. Please configure AI_API_KEY in the backend environment to enable live AI responses.",
                false,
                mode
            );
        }

        // 3. Live AI Request
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(activeKey);

            String systemInstruction = buildSystemInstruction(ctx);

            List<Map<String, String>> messages = new ArrayList<>();
            messages.add(Map.of("role", "system", "content", systemInstruction));
            messages.add(Map.of("role", "user", "content", message));

            Map<String, Object> body = new HashMap<>();
            body.put("model", model);
            body.put("messages", messages);
            body.put("max_tokens", 1000);
            body.put("temperature", 0.7);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(providerUrl, entity, Map.class);

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                List choices = (List) response.getBody().get("choices");
                if (choices != null && !choices.isEmpty()) {
                    Map firstChoice = (Map) choices.get(0);
                    Map msg = (Map) firstChoice.get("message");
                    if (msg != null && msg.containsKey("content")) {
                        String replyContent = (String) msg.get("content");
                        return new AiChatResponse(replyContent, true, mode);
                    }
                }
            }

            return new AiChatResponse("Received empty response from AI provider.", true, mode);

        } catch (Exception e) {
            log.error("AI Provider Request Failed: {}", e.getMessage());
            return new AiChatResponse("CourseArena AI is currently experiencing connectivity issues. Please try again shortly.", false, mode);
        }
    }

    private String buildSystemInstruction(AiContext ctx) {
        StringBuilder sb = new StringBuilder("You are CourseArena AI, an expert technical educational assistant for students.\n");
        sb.append("Rules:\n");
        sb.append("- Teach concepts clearly and concisely with code demonstrations.\n");
        sb.append("- Never reveal active assessment answer keys.\n");
        sb.append("- Provide progressive coding hints.\n");
        sb.append("- Explain compiler errors and SQL query logic without executing unauthorized code.\n");

        if (ctx != null) {
            if (ctx.getCourseTitle() != null) sb.append("Current Course: ").append(ctx.getCourseTitle()).append("\n");
            if (ctx.getLessonTitle() != null) sb.append("Current Lesson: ").append(ctx.getLessonTitle()).append("\n");
            if (ctx.getLanguage() != null) sb.append("Programming Language: ").append(ctx.getLanguage()).append("\n");
            if (ctx.getErrorMessage() != null) sb.append("Error Output: ").append(ctx.getErrorMessage()).append("\n");
            if (ctx.getCodeSnippet() != null) sb.append("Code Context:\n").append(ctx.getCodeSnippet()).append("\n");
        }

        return sb.toString();
    }
}
