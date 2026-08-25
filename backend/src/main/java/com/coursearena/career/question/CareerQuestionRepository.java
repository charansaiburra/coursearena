package com.coursearena.career.question;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CareerQuestionRepository extends JpaRepository<CareerQuestion, Long> {
    List<CareerQuestion> findByCategory(String category);
    List<CareerQuestion> findByCategoryAndTopic(String category, String topic);
    List<CareerQuestion> findByCompanyTrack(String companyTrack);
}
