
package com.example.usermanagement.controller;

import com.example.usermanagement.dto.CourseRequest;
import com.example.usermanagement.model.Course;
import com.example.usermanagement.service.CourseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    @PostMapping("/api/users/{userId}/courses")
    public ResponseEntity<Course> createCourse(
            @PathVariable String userId,
            @Valid @RequestBody CourseRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(courseService.createCourse(userId, request));
    }

    @GetMapping("/api/users/{userId}/courses")
    public ResponseEntity<List<Course>> getCoursesByUser(
            @PathVariable String userId) {

        return ResponseEntity.ok(
                courseService.getCoursesByUser(userId)
        );
    }

    @GetMapping("/api/courses/{id}")
    public ResponseEntity<Course> getCourseById(
            @PathVariable Long id) {

        return ResponseEntity.ok(courseService.getCourseById(id));
    }

    @PutMapping("/api/courses/{id}")
    public ResponseEntity<Course> updateCourse(
            @PathVariable Long id,
            @Valid @RequestBody CourseRequest request) {

        return ResponseEntity.ok(
                courseService.updateCourse(id, request)
        );
    }

    @DeleteMapping("/api/courses/{id}")
    public ResponseEntity<Void> deleteCourse(
            @PathVariable Long id) {

        courseService.deleteCourse(id);
        return ResponseEntity.noContent().build();
    }
}
