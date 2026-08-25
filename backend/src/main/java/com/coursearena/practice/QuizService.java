package com.coursearena.practice;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.coursearena.enrollment.EnrollmentRepository;
import com.coursearena.practice.dto.QuizAttemptRequest;
import com.coursearena.practice.dto.QuizAttemptResponse;
import com.coursearena.practice.quiz.Quiz;
import com.coursearena.practice.quiz.QuizAttempt;
import com.coursearena.practice.quiz.QuizAttemptRepository;
import com.coursearena.practice.quiz.QuizQuestion;
import com.coursearena.practice.quiz.QuizRepository;
import com.coursearena.user.User;
import com.coursearena.user.UserRepository;

@Service
public class QuizService {

    private static final double PASSING_SCORE_PERCENTAGE = 70.0;

    private final QuizRepository quizRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final UserRepository userRepository;
    private final EnrollmentRepository enrollmentRepository;

    public QuizService(QuizRepository quizRepository,
                       QuizAttemptRepository quizAttemptRepository,
                       UserRepository userRepository,
                       EnrollmentRepository enrollmentRepository) {
        this.quizRepository = quizRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.userRepository = userRepository;
        this.enrollmentRepository = enrollmentRepository;
    }

    @Transactional(readOnly = true)
    public List<Quiz> findAllQuizzes() {
        return quizRepository.findAllByOrderByTitleAsc();
    }

    @Transactional(readOnly = true)
    public Quiz findQuizById(Long quizId) {
        return quizRepository.findById(quizId)
                .orElseThrow(() -> new IllegalArgumentException("Quiz not found"));
    }

    @Transactional(readOnly = true)
    public Quiz findQuizByCourseSlug(String courseSlug) {
        return quizRepository.findByCourseSlug(courseSlug)
                .orElse(null);
    }

    @Transactional(readOnly = true)
    public QuizAttemptResponse getLatestAttemptForCourse(String courseSlug, String userEmail) {
        if (userEmail == null || courseSlug == null) return null;

        User user = userRepository.findByEmail(userEmail).orElse(null);
        Quiz quiz = quizRepository.findByCourseSlug(courseSlug).orElse(null);
        if (user == null || quiz == null) return null;

        List<QuizAttempt> attempts = quizAttemptRepository.findByUserAndQuizOrderByCompletedAtDesc(user, quiz);
        if (attempts.isEmpty()) return null;

        QuizAttempt latest = attempts.get(0);
        int total = latest.getTotalQuestions();
        int score = latest.getScore();
        double pct = total > 0 ? ((double) score / total) * 100.0 : 0.0;
        double roundPct = Math.round(pct * 10.0) / 10.0;
        boolean passed = (roundPct >= PASSING_SCORE_PERCENTAGE);

        return new QuizAttemptResponse(
                latest.getId(),
                quiz.getId(),
                quiz.getTitle(),
                score,
                total,
                roundPct,
                passed,
                PASSING_SCORE_PERCENTAGE,
                latest.getCompletedAt(),
                List.of(),
                passed ? "Great job! You have passed the assessment for " + quiz.getTitle() + "."
                       : "We recommend reviewing the Curriculum lessons in " + quiz.getTitle() + " before retaking."
        );
    }

    @Transactional
    public QuizAttemptResponse submitQuizAttempt(Long quizId, String userEmail, QuizAttemptRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));

        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Quiz not found"));

        // Enrollment Protection for Course Assessments
        if (quiz.getCourseSlug() != null && !quiz.getCourseSlug().isBlank()) {
            boolean isEnrolled = enrollmentRepository.existsByUserEmailAndCourseSlug(userEmail, quiz.getCourseSlug());
            if (!isEnrolled) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Enrollment required to take this course assessment");
            }
        }

        int correctCount = 0;
        List<QuizQuestion> questions = quiz.getQuestions();
        Map<Long, String> userAnswers = request.answers() != null ? request.answers() : Map.of();

        List<QuizAttemptResponse.QuestionResultDto> resultDtos = new ArrayList<>();

        for (QuizQuestion q : questions) {
            String submittedAnswer = userAnswers.get(q.getId());
            boolean isCorrect = (submittedAnswer != null && submittedAnswer.trim().equalsIgnoreCase(q.getCorrectOption().trim()));
            if (isCorrect) {
                correctCount++;
            }

            resultDtos.add(new QuizAttemptResponse.QuestionResultDto(
                    q.getId(),
                    q.getQuestion(),
                    q.getOptionA(),
                    q.getOptionB(),
                    q.getOptionC(),
                    q.getOptionD(),
                    submittedAnswer != null ? submittedAnswer.trim() : "",
                    q.getCorrectOption(),
                    q.getExplanation(),
                    isCorrect
            ));
        }

        QuizAttempt attempt = new QuizAttempt(user, quiz, correctCount, questions.size());
        QuizAttempt savedAttempt = quizAttemptRepository.save(attempt);

        double pct = questions.size() > 0 ? ((double) correctCount / questions.size()) * 100.0 : 0.0;
        double roundPct = Math.round(pct * 10.0) / 10.0;
        boolean passed = (roundPct >= PASSING_SCORE_PERCENTAGE);

        String aiRec = passed
                ? "Excellent performance! You scored " + roundPct + "% and passed the " + quiz.getTitle() + " assessment."
                : "CourseArena AI Advice: You scored " + roundPct + "%. We recommend reviewing the foundational concepts and code examples in the Curriculum section before retaking this assessment.";

        return new QuizAttemptResponse(
                savedAttempt.getId(),
                quiz.getId(),
                quiz.getTitle(),
                correctCount,
                questions.size(),
                roundPct,
                passed,
                PASSING_SCORE_PERCENTAGE,
                savedAttempt.getCompletedAt(),
                resultDtos,
                aiRec
        );
    }
}
