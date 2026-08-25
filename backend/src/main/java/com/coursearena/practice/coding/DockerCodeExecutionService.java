package com.coursearena.practice.coding;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.coursearena.compiler.dto.CompilerExecutionResponse;
import com.coursearena.practice.dto.CodingExecutionResponse;

@Service
public class DockerCodeExecutionService {

    private static final Logger log = LoggerFactory.getLogger(DockerCodeExecutionService.class);
    private static final String JAVA_IMAGE = "eclipse-temurin:21-jdk";
    private static final String PYTHON_IMAGE = "python:3.12-slim";
    private static final int TIMEOUT_SECONDS = 10;

    public boolean isDockerAvailable() {
        try {
            Process process = new ProcessBuilder("docker", "info").start();
            boolean finished = process.waitFor(3, TimeUnit.SECONDS);
            if (finished && process.exitValue() == 0) {
                return true;
            }
        } catch (Exception e) {
            log.warn("Docker daemon check failed: {}", e.getMessage());
        }
        return false;
    }

    public CodingExecutionResponse executeCode(String language, String code, List<CodingTestCase> testCases, boolean isSubmit) {
        if (!isDockerAvailable()) {
            return new CodingExecutionResponse(
                    "DOCKER_REQUIRED",
                    false,
                    0,
                    testCases.size(),
                    0,
                    "",
                    "Secure code execution requires Docker Desktop to be running."
            );
        }

        int passedCount = 0;
        long totalTime = 0;
        String lastOutput = "";
        String lastError = "";

        for (CodingTestCase testCase : testCases) {
            CompilerExecutionResponse res = executeArbitraryCode(language, code, testCase.getInputData());
            totalTime += res.executionTimeMs();

            if ("SUCCESS".equals(res.status())) {
                String actualOutput = res.stdout() != null ? res.stdout().trim() : "";
                String expectedOutput = testCase.getExpectedOutput() != null ? testCase.getExpectedOutput().trim() : "";

                if (actualOutput.equals(expectedOutput)) {
                    passedCount++;
                } else {
                    lastOutput = actualOutput;
                    lastError = "Expected: [" + expectedOutput + "], Got: [" + actualOutput + "]";
                }
            } else {
                lastError = res.stderr() != null ? res.stderr() : res.status();
            }
        }

        boolean allPassed = (passedCount == testCases.size());
        String status = allPassed ? "ACCEPTED" : "WRONG_ANSWER";

        return new CodingExecutionResponse(
                status,
                allPassed,
                passedCount,
                testCases.size(),
                totalTime,
                lastOutput,
                lastError
        );
    }

    public CompilerExecutionResponse executeArbitraryCode(String language, String code, String input) {
        if (!isDockerAvailable()) {
            return new CompilerExecutionResponse(
                    "DOCKER_REQUIRED",
                    "",
                    "Secure execution is temporarily unavailable. Please start Docker Desktop.",
                    0,
                    -1
            );
        }

        String normLang = language != null ? language.trim().toLowerCase() : "java";
        if (!normLang.equals("java") && !normLang.equals("python")) {
            return new CompilerExecutionResponse(
                    "INVALID_REQUEST",
                    "",
                    "Language not supported. Supported languages: Java, Python.",
                    0,
                    -1
            );
        }

        Path tempDir = null;
        long startTime = System.currentTimeMillis();

        try {
            // Create temporary execution directory
            tempDir = Files.createTempDirectory("ca_exec_" + UUID.randomUUID().toString().substring(0, 8));
            File workspaceDir = tempDir.toFile();

            // Write stdin input file
            Path inputPath = tempDir.resolve("input.txt");
            Files.writeString(inputPath, input != null ? input : "");

            String dockerImage;
            String containerCmd;

            if ("java".equals(normLang)) {
                dockerImage = JAVA_IMAGE;
                Path codePath = tempDir.resolve("Main.java");
                Files.writeString(codePath, code != null ? code : "");

                // Java compile and run shell command
                containerCmd = "javac Main.java 2> compile_err.txt && java Main < input.txt > stdout.txt 2> runtime_err.txt";
            } else {
                dockerImage = PYTHON_IMAGE;
                Path codePath = tempDir.resolve("program.py");
                Files.writeString(codePath, code != null ? code : "");

                // Python run shell command
                containerCmd = "python3 program.py < input.txt > stdout.txt 2> runtime_err.txt";
            }

            // Docker run process with security parameters
            String hostPath = workspaceDir.getAbsolutePath();
            ProcessBuilder pb = new ProcessBuilder(
                    "docker", "run", "--rm",
                    "--network", "none",
                    "--cpus", "1.0",
                    "-m", "256m",
                    "-v", hostPath + ":/workspace",
                    "-w", "/workspace",
                    dockerImage,
                    "sh", "-c", containerCmd
            );

            Process process = pb.start();
            boolean completed = process.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS);
            long executionTime = System.currentTimeMillis() - startTime;

            if (!completed) {
                process.destroyForcibly();
                return new CompilerExecutionResponse(
                        "TIME_LIMIT_EXCEEDED",
                        "",
                        "Your program exceeded the 5-second execution limit.",
                        executionTime,
                        -1
                );
            }

            int exitCode = process.exitValue();

            // Read output files safely
            Path stdoutPath = tempDir.resolve("stdout.txt");
            Path compileErrPath = tempDir.resolve("compile_err.txt");
            Path runtimeErrPath = tempDir.resolve("runtime_err.txt");

            String stdout = Files.exists(stdoutPath) ? Files.readString(stdoutPath) : "";
            String compileErr = Files.exists(compileErrPath) ? Files.readString(compileErrPath) : "";
            String runtimeErr = Files.exists(runtimeErrPath) ? Files.readString(runtimeErrPath) : "";

            if (!compileErr.isBlank()) {
                return new CompilerExecutionResponse(
                        "COMPILE_ERROR",
                        stdout,
                        "Your program could not be compiled.\n\n" + compileErr,
                        executionTime,
                        exitCode
                );
            }

            if (exitCode != 0 || !runtimeErr.isBlank()) {
                return new CompilerExecutionResponse(
                        "RUNTIME_ERROR",
                        stdout,
                        !runtimeErr.isBlank() ? "Your program started but encountered an error:\n\n" + runtimeErr : "Program exited with error code " + exitCode,
                        executionTime,
                        exitCode
                );
            }

            return new CompilerExecutionResponse(
                    "SUCCESS",
                    stdout,
                    "",
                    executionTime,
                    0
            );

        } catch (Exception e) {
            log.error("Execution error:", e);
            return new CompilerExecutionResponse(
                    "RUNTIME_ERROR",
                    "",
                    "Execution error: " + e.getMessage(),
                    System.currentTimeMillis() - startTime,
                    -1
            );
        } finally {
            // Clean up temporary workspace directory
            if (tempDir != null && Files.exists(tempDir)) {
                try (var stream = Files.walk(tempDir)) {
                    stream.sorted(Comparator.reverseOrder())
                            .map(Path::toFile)
                            .forEach(File::delete);
                } catch (IOException e) {
                    log.warn("Failed to clean up temp directory: {}", e.getMessage());
                }
            }
        }
    }
}
