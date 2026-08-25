package com.coursearena.arenapro.dto;

import java.time.LocalDateTime;

import com.coursearena.arenapro.ArenaProSession;

public record ArenaProSessionResponse(
        Long id,
        Long courseId,
        String courseTitle,
        String courseSlug,
        String title,
        String description,
        String instructor,
        LocalDateTime startTime,
        LocalDateTime endTime,
        String sessionStatus,
        String meetingUrl,
        String meetingStatusNotice
) {
    public static ArenaProSessionResponse fromEntity(ArenaProSession session, boolean includeMeetingUrl) {
        String effectiveUrl = null;
        String notice = "Online meeting link will be available before the session.";

        if (includeMeetingUrl && session.getMeetingUrl() != null && !session.getMeetingUrl().isBlank()) {
            effectiveUrl = session.getMeetingUrl();
            notice = "Meeting link is ready. Join live session when active.";
        }

        return new ArenaProSessionResponse(
                session.getId(),
                session.getCourse().getId(),
                session.getCourse().getTitle(),
                session.getCourse().getSlug(),
                session.getTitle(),
                session.getDescription(),
                session.getInstructor(),
                session.getStartTime(),
                session.getEndTime(),
                session.getSessionStatus(),
                effectiveUrl,
                notice
        );
    }
}
