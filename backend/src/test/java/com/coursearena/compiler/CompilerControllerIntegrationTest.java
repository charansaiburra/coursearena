package com.coursearena.compiler;

import org.junit.jupiter.api.Assumptions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.coursearena.compiler.dto.CompilerExecutionRequest;
import com.coursearena.practice.coding.DockerCodeExecutionService;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
@ActiveProfiles("test")
class CompilerControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private DockerCodeExecutionService dockerCodeExecutionService;

    @Test
    void executeJavaHelloWorld() throws Exception {
        String javaCode = "public class Main {\n    public static void main(String[] args) {\n        System.out.println(\"Hello CourseArena\");\n    }\n}";
        CompilerExecutionRequest request = new CompilerExecutionRequest("Java", javaCode, "");

        mockMvc.perform(post("/api/compiler/execute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").exists());
    }

    @Test
    void executeJavaScannerInput() throws Exception {
        Assumptions.assumeTrue(dockerCodeExecutionService.isDockerAvailable(), "Docker required for container execution test");
        String javaCode = "import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int sum = 0;\n        for (int i = 0; i < n; i++) {\n            sum += sc.nextInt();\n        }\n        System.out.println(sum);\n    }\n}";
        CompilerExecutionRequest request = new CompilerExecutionRequest("Java", javaCode, "5\n10 20 30 40 50");

        mockMvc.perform(post("/api/compiler/execute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SUCCESS"))
                .andExpect(jsonPath("$.stdout").value("150\n"));
    }

    @Test
    void executeJavaCompilationError() throws Exception {
        String badJavaCode = "public class Main {\n    public static void main(String[] args) {\n        System.out.println(\"Broken Code\") // Missing semicolon\n    }\n}";
        CompilerExecutionRequest request = new CompilerExecutionRequest("Java", badJavaCode, "");

        mockMvc.perform(post("/api/compiler/execute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").exists());
    }

    @Test
    void executeJavaRuntimeError() throws Exception {
        Assumptions.assumeTrue(dockerCodeExecutionService.isDockerAvailable(), "Docker required for container execution test");
        String runtimeErrCode = "public class Main {\n    public static void main(String[] args) {\n        int x = 10 / 0;\n    }\n}";
        CompilerExecutionRequest request = new CompilerExecutionRequest("Java", runtimeErrCode, "");

        mockMvc.perform(post("/api/compiler/execute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RUNTIME_ERROR"))
                .andExpect(jsonPath("$.stderr").exists());
    }

    @Test
    void executeJavaTimeout() throws Exception {
        Assumptions.assumeTrue(dockerCodeExecutionService.isDockerAvailable(), "Docker required for container execution test");
        String infiniteLoopCode = "public class Main {\n    public static void main(String[] args) {\n        while (true) {}\n    }\n}";
        CompilerExecutionRequest request = new CompilerExecutionRequest("Java", infiniteLoopCode, "");

        mockMvc.perform(post("/api/compiler/execute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("TIME_LIMIT_EXCEEDED"));
    }

    @Test
    void executePythonHelloWorld() throws Exception {
        String pythonCode = "print(\"Hello CourseArena\")";
        CompilerExecutionRequest request = new CompilerExecutionRequest("Python", pythonCode, "");

        mockMvc.perform(post("/api/compiler/execute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").exists());
    }

    @Test
    void executePythonInputAndArithmetic() throws Exception {
        Assumptions.assumeTrue(dockerCodeExecutionService.isDockerAvailable(), "Docker required for container execution test");
        String pythonCode = "n = int(input())\nnumbers = list(map(int, input().split()))\nprint(sum(numbers))";
        CompilerExecutionRequest request = new CompilerExecutionRequest("Python", pythonCode, "5\n10 20 30 40 50");

        mockMvc.perform(post("/api/compiler/execute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SUCCESS"))
                .andExpect(jsonPath("$.stdout").value("150\n"));
    }

    @Test
    void executePythonRuntimeError() throws Exception {
        Assumptions.assumeTrue(dockerCodeExecutionService.isDockerAvailable(), "Docker required for container execution test");
        String pythonCode = "x = 10 / 0";
        CompilerExecutionRequest request = new CompilerExecutionRequest("Python", pythonCode, "");

        mockMvc.perform(post("/api/compiler/execute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RUNTIME_ERROR"))
                .andExpect(jsonPath("$.stderr").exists());
    }

    @Test
    void executePythonTimeout() throws Exception {
        Assumptions.assumeTrue(dockerCodeExecutionService.isDockerAvailable(), "Docker required for container execution test");
        String pythonCode = "while True:\n    pass";
        CompilerExecutionRequest request = new CompilerExecutionRequest("Python", pythonCode, "");

        mockMvc.perform(post("/api/compiler/execute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("TIME_LIMIT_EXCEEDED"));
    }

    @Test
    void oversizedSourcePayloadIsRejected() throws Exception {
        String hugeCode = "print('" + "A".repeat(55000) + "')";
        CompilerExecutionRequest request = new CompilerExecutionRequest("Python", hugeCode, "");

        mockMvc.perform(post("/api/compiler/execute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void oversizedInputPayloadIsRejected() throws Exception {
        String code = "print('Hello')";
        String hugeInput = "10\n".repeat(4000);
        CompilerExecutionRequest request = new CompilerExecutionRequest("Python", code, hugeInput);

        mockMvc.perform(post("/api/compiler/execute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }
}

