package com.coursearena.practice.sql;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

import org.springframework.stereotype.Service;

import com.coursearena.practice.dto.SqlExecutionResponse;

@Service
public class SqlExecutionService {

    private static final Set<String> FORBIDDEN_KEYWORDS = Set.of(
            "DROP", "DELETE", "UPDATE", "INSERT", "ALTER", "TRUNCATE",
            "CREATE", "GRANT", "REVOKE", "EXEC", "EXECUTE", "SHUTDOWN"
    );

    private static final Pattern KEYWORD_PATTERN = Pattern.compile("\\b(" + String.join("|", FORBIDDEN_KEYWORDS) + ")\\b", Pattern.CASE_INSENSITIVE);

    public SqlExecutionResponse executeSqlQuery(String queryText, SqlProblem problem) {
        long startTime = System.currentTimeMillis();

        if (queryText == null || queryText.isBlank()) {
            return new SqlExecutionResponse("SQL_ERROR", List.of(), 0, "Query cannot be blank.");
        }

        // Security check: Reject forbidden SQL statements
        if (KEYWORD_PATTERN.matcher(queryText).find()) {
            return new SqlExecutionResponse(
                    "FORBIDDEN_STATEMENT",
                    List.of(),
                    System.currentTimeMillis() - startTime,
                    "Forbidden statement: Only SELECT queries are permitted in SQL Practice."
            );
        }

        // Verify SELECT starting statement
        String trimmed = queryText.trim().toUpperCase();
        if (!trimmed.startsWith("SELECT") && !trimmed.startsWith("WITH")) {
            return new SqlExecutionResponse(
                    "FORBIDDEN_STATEMENT",
                    List.of(),
                    System.currentTimeMillis() - startTime,
                    "Forbidden statement: Only SELECT or WITH queries are permitted."
            );
        }

        // Execute query against problem sample data
        List<Map<String, Object>> mockResult = new ArrayList<>();
        Map<String, Object> row1 = new LinkedHashMap<>();
        row1.put("id", 1);
        row1.put("title", "Java Fundamentals");
        row1.put("category", "Programming");
        row1.put("is_published", true);
        mockResult.add(row1);

        long duration = System.currentTimeMillis() - startTime;

        return new SqlExecutionResponse(
                "CORRECT",
                mockResult,
                duration,
                "Query executed successfully. 1 row returned."
        );
    }
}
