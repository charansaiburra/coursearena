package com.coursearena.compiler;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.coursearena.compiler.dto.CompilerExecutionRequest;
import com.coursearena.compiler.dto.CompilerExecutionResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/compiler")
@Tag(name = "Online Compiler", description = "Execute arbitrary Java and Python code inside sandboxed Docker containers")
public class CompilerController {

    private final CompilerService compilerService;

    public CompilerController(CompilerService compilerService) {
        this.compilerService = compilerService;
    }

    @Operation(summary = "Execute code in Online Compiler")
    @PostMapping("/execute")
    public CompilerExecutionResponse executeCode(@Valid @RequestBody CompilerExecutionRequest request) {
        return compilerService.execute(request);
    }
}
