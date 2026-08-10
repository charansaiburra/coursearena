package com.coursearena.practice;

import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

    private final QuizRepository quizRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final UserRepository userRepository;

    public QuizService(QuizRepository quizRepository,
                       QuizAttemptRepository quizAttemptRepository,
                       UserRepository userRepository) {
        this.quizRepository = quizRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.userRepository = userRepository;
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

    @Transactional
    public QuizAttemptResponse submitQuizAttempt(Long quizId, String userEmail, QuizAttemptRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new IllegalArgumentException("Quiz not found"));

        int correctCount = 0;
        List<QuizQuestion> questions = quiz.getQuestions();
        Map<Long, String> userAnswers = request.answers();

        for (QuizQuestion q : questions) {
            String submittedAnswer = userAnswers.get(q.getId());
            if (submittedAnswer != null && submittedAnswer.equalsIgnoreCase(q.getCorrectOption())) {
                correctCount++;
            }
        }

        QuizAttempt attempt = new QuizAttempt(user, quiz, correctCount, questions.size());
        QuizAttempt savedAttempt = quizAttemptRepository.save(attempt);

        double pct = questions.size() > 0 ? ((double) correctCount / questions.size()) * 100.0 : 0.0;

        return new QuizAttemptResponse(
                savedAttempt.getId(),
                quiz.getId(),
                quiz.getTitle(),
                correctCount,
                questions.size(),
                Math.round(pct * 10.0) / 10.0,
                savedAttempt.getCompletedAt()
        );
    }
}
