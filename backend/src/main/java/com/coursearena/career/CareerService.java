package com.coursearena.career;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.coursearena.career.attempt.CareerAttempt;
import com.coursearena.career.attempt.CareerAttemptRepository;
import com.coursearena.career.dto.CareerAttemptRequest;
import com.coursearena.career.dto.CareerAttemptResponse;
import com.coursearena.career.dto.CareerProgressResponse;
import com.coursearena.career.mock.CareerMockTest;
import com.coursearena.career.mock.CareerMockTestRepository;
import com.coursearena.career.question.CareerQuestion;
import com.coursearena.career.question.CareerQuestionRepository;
import com.coursearena.user.User;
import com.coursearena.user.UserRepository;

@Service
public class CareerService {

    private final CareerQuestionRepository questionRepository;
    private final CareerMockTestRepository mockTestRepository;
    private final CareerAttemptRepository attemptRepository;
    private final UserRepository userRepository;

    public CareerService(CareerQuestionRepository questionRepository,
                         CareerMockTestRepository mockTestRepository,
                         CareerAttemptRepository attemptRepository,
                         UserRepository userRepository) {
        this.questionRepository = questionRepository;
        this.mockTestRepository = mockTestRepository;
        this.attemptRepository = attemptRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<CareerQuestion> findQuestions(String category, String topic, String difficulty, String search) {
        List<CareerQuestion> list;
        if (category != null && !category.isBlank()) {
            list = questionRepository.findByCategory(category);
        } else {
            list = questionRepository.findAll();
        }

        return list.stream().filter(q -> {
            boolean matchTopic = (topic == null || topic.isBlank() || "All".equalsIgnoreCase(topic) || q.getTopic().equalsIgnoreCase(topic));
            boolean matchDiff = (difficulty == null || difficulty.isBlank() || "All".equalsIgnoreCase(difficulty) || q.getDifficulty().equalsIgnoreCase(difficulty));
            boolean matchSearch = (search == null || search.isBlank() || q.getQuestionText().toLowerCase().contains(search.toLowerCase()) || q.getTopic().toLowerCase().contains(search.toLowerCase()));
            return matchTopic && matchDiff && matchSearch;
        }).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CareerQuestion> findQuestionsByCompanyTrack(String companyTrack) {
        return questionRepository.findByCompanyTrack(companyTrack);
    }

    @Transactional(readOnly = true)
    public List<CareerMockTest> findMockTests(String testType) {
        List<CareerMockTest> all = mockTestRepository.findAll();
        if (testType != null && !testType.isBlank() && !"All".equalsIgnoreCase(testType)) {
            return all.stream()
                    .filter(m -> m.getTestType().equalsIgnoreCase(testType))
                    .collect(Collectors.toList());
        }
        return all;
    }

    @Transactional
    public CareerMockTest findMockTestBySlug(String slug) {
        CareerMockTest test = mockTestRepository.findBySlug(slug)
                .orElseThrow(() -> new IllegalArgumentException("Mock test not found"));

        // If test questions list is empty in DB table, populate with matching category questions dynamically
        if (test.getQuestions() == null || test.getQuestions().isEmpty()) {
            List<CareerQuestion> pool;
            if ("FullPlacement".equalsIgnoreCase(test.getTestType())) {
                pool = questionRepository.findAll();
            } else {
                pool = questionRepository.findByCategory(test.getTestType());
                if (pool.isEmpty()) {
                    pool = questionRepository.findAll();
                }
            }
            int limit = Math.min(test.getTotalQuestions(), pool.size());
            List<CareerQuestion> selected = pool.stream().limit(limit).collect(Collectors.toList());
            test.setQuestions(selected);
            mockTestRepository.save(test);
        }

        return test;
    }

    @Transactional
    public CareerAttemptResponse submitMockTest(String slug, String userEmail, CareerAttemptRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        CareerMockTest test = findMockTestBySlug(slug);
        List<CareerQuestion> questions = test.getQuestions();

        int score = 0;
        int total = questions.size();
        Map<Long, String> userAnswers = request.answers() != null ? request.answers() : Map.of();

        for (CareerQuestion q : questions) {
            String selected = userAnswers.get(q.getId());
            if (selected != null && selected.trim().equalsIgnoreCase(q.getCorrectOption())) {
                score++;
            }
        }

        double percentage = total > 0 ? ((double) score / total) * 100.0 : 0.0;
        percentage = Math.round(percentage * 10.0) / 10.0;

        CareerAttempt attempt = new CareerAttempt(
                user,
                test.getTitle(),
                test.getTestType(),
                score,
                total,
                percentage
        );
        CareerAttempt saved = attemptRepository.save(attempt);

        return new CareerAttemptResponse(
                saved.getId(),
                saved.getTestTitle(),
                saved.getScore(),
                saved.getTotalQuestions(),
                saved.getPercentage(),
                saved.getCompletedAt()
        );
    }

    @Transactional(readOnly = true)
    public CareerProgressResponse getCareerProgress(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        List<CareerAttempt> attempts = attemptRepository.findByUserOrderByCompletedAtDesc(user);
        int totalAttempted = attempts.size();

        if (totalAttempted == 0) {
            return new CareerProgressResponse(0, 0, 0.0, 0.0, List.of(), List.of(), List.of());
        }

        int totalSolved = 0;
        double sumPct = 0.0;
        double maxPct = 0.0;

        Map<String, Double> categorySums = new HashMap<>();
        Map<String, Integer> categoryCounts = new HashMap<>();

        for (CareerAttempt a : attempts) {
            totalSolved += a.getScore();
            sumPct += a.getPercentage();
            if (a.getPercentage() > maxPct) {
                maxPct = a.getPercentage();
            }

            String cat = a.getCategory();
            categorySums.put(cat, categorySums.getOrDefault(cat, 0.0) + a.getPercentage());
            categoryCounts.put(cat, categoryCounts.getOrDefault(cat, 0) + 1);
        }

        double avgPct = Math.round((sumPct / totalAttempted) * 10.0) / 10.0;
        maxPct = Math.round(maxPct * 10.0) / 10.0;

        List<String> strongTopics = new ArrayList<>();
        List<String> weakTopics = new ArrayList<>();
        List<Map<String, String>> recommendedCourses = new ArrayList<>();

        categorySums.forEach((cat, totalScore) -> {
            int count = categoryCounts.get(cat);
            double avg = totalScore / count;
            if (avg >= 70.0) {
                strongTopics.add(cat);
            } else {
                weakTopics.add(cat);
            }
        });

        if (weakTopics.contains("Aptitude") || weakTopics.contains("FullPlacement")) {
            recommendedCourses.add(Map.of("title", "Java Fundamentals", "slug", "java-fundamentals", "reason", "Strengthen core programming & algorithmic logic."));
        }
        if (weakTopics.contains("Technical") || weakTopics.contains("CoreCS") || weakTopics.contains("Coding")) {
            recommendedCourses.add(Map.of("title", "Data Structures & Algorithms", "slug", "data-structures-algorithms", "reason", "Master core computer science algorithms for technical interview rounds."));
        }
        if (weakTopics.contains("SQL")) {
            recommendedCourses.add(Map.of("title", "SQL for Developers", "slug", "sql-for-developers", "reason", "Improve database querying, JOINs, and schema normalization accuracy."));
        }

        return new CareerProgressResponse(
                totalAttempted,
                totalSolved,
                avgPct,
                maxPct,
                strongTopics,
                weakTopics,
                recommendedCourses
        );
    }
}
