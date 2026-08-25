package com.coursearena.ai;

import com.coursearena.ai.dto.AiChatRequest;
import com.coursearena.ai.dto.AiChatResponse;

public interface AiService {
    AiChatResponse processChat(String userEmail, AiChatRequest request);
}
