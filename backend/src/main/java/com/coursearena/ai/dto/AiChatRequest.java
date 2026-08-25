package com.coursearena.ai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AiChatRequest {

    @NotBlank(message = "Message is required")
    @Size(max = 2000, message = "Message must not exceed 2000 characters")
    private String message;

    private AiContext context;

    public AiChatRequest() {}

    public AiChatRequest(String message, AiContext context) {
        this.message = message;
        this.context = context;
    }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public AiContext getContext() { return context; }
    public void setContext(AiContext context) { this.context = context; }
}
