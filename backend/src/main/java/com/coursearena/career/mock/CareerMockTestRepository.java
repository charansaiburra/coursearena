package com.coursearena.career.mock;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CareerMockTestRepository extends JpaRepository<CareerMockTest, Long> {
    Optional<CareerMockTest> findBySlug(String slug);
}
