package com.coursearena.career.dto;

import java.util.Map;

public record CareerAttemptRequest(
    Map<Long, String> answers
) {}
