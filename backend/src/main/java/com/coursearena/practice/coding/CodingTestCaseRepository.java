package com.coursearena.practice.coding;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CodingTestCaseRepository extends JpaRepository<CodingTestCase, Long> {
    List<CodingTestCase> findByProblem(CodingProblem problem);
    List<CodingTestCase> findByProblemAndIsHiddenFalse(CodingProblem problem);
}
