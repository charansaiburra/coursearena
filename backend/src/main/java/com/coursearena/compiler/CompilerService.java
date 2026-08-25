package com.coursearena.compiler;

import org.springframework.stereotype.Service;

import com.coursearena.compiler.dto.CompilerExecutionRequest;
import com.coursearena.compiler.dto.CompilerExecutionResponse;
import com.coursearena.practice.coding.DockerCodeExecutionService;

@Service
public class CompilerService {

    private final DockerCodeExecutionService dockerCodeExecutionService;

    public CompilerService(DockerCodeExecutionService dockerCodeExecutionService) {
        this.dockerCodeExecutionService = dockerCodeExecutionService;
    }

    public CompilerExecutionResponse execute(CompilerExecutionRequest request) {
        return dockerCodeExecutionService.executeArbitraryCode(
                request.language(),
                request.code(),
                request.input() != null ? request.input() : ""
        );
    }
}
