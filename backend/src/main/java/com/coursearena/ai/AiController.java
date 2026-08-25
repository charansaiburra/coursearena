package com.coursearena.ai;

import com.coursearena.ai.dto.AiChatRequest;
import com.coursearena.ai.dto.AiChatResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiService aiService;

    public AiController(AiService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/chat")
    public ResponseEntity<AiChatResponse> chat(
            @Valid @RequestBody AiChatRequest request,
            Authentication authentication
    ) {
        String userEmail = authentication != null ? authentication.getName() : "anonymous@coursearena.com";
        AiChatResponse response = aiService.processChat(userEmail, request);
        return ResponseEntity.ok(response);
    }
}
