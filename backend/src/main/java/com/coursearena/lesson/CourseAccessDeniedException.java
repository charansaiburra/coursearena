package com.coursearena.lesson;

public class CourseAccessDeniedException extends RuntimeException {

    public CourseAccessDeniedException(String message) {
        super(message);
    }
}
