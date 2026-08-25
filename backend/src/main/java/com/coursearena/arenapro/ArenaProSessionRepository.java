package com.coursearena.arenapro;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ArenaProSessionRepository extends JpaRepository<ArenaProSession, Long> {

    List<ArenaProSession> findByCourseIdAndPublishedTrueOrderByStartTimeAsc(Long courseId);

    List<ArenaProSession> findByCourseSlugAndPublishedTrueOrderByStartTimeAsc(String slug);
}
