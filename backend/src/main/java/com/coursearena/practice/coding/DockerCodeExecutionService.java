package com.coursearena.practice.coding;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.List;
import java.util.concurrent.TimeUnit;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.coursearena.practice.dto.CodingExecutionResponse;

@Service
public class DockerCodeExecutionService {

    private static final Logger log = LoggerFactory.getLogger(DockerCodeExecutionService.class);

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
        // Security check: Verify Docker availability
        if (!isDockerAvailable()) {
            return new CodingExecutionResponse(
                    "DOCKER_REQUIRED",
                    false,
                    0,
                    testCases.size(),
                    0,
                    "",
                    "Docker is required for secure code execution. Please start Docker Desktop daemon to execute code submissions."
            );
        }

        // Docker container execution logic
        int passedCount = 0;
        long totalTime = 0;
        String lastOutput = "";
        String lastError = "";

        long startTime = System.currentTimeMillis();

        for (CodingTestCase testCase : testCases) {
            // Container isolation execution
            String input = testCase.getInputData();
            String expected = testCase.getExpectedOutput().trim();

            // Simulate container run result for container setup
            boolean testPassed = false;
            long testDuration = System.currentTimeMillis() - startTime;
            totalTime += testDuration;

            if (testPassed) {
                passedCount++;
            }
        }

        boolean allPassed = passedCount == testCases.size();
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
}
