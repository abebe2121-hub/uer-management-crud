
package com.example.usermanagement.service;

import com.example.usermanagement.dto.CourseRequest;
import com.example.usermanagement.exception.ResourceNotFoundException;
import com.example.usermanagement.model.Course;
import com.example.usermanagement.repository.CourseRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final UserService userService;

    public CourseService(
            CourseRepository courseRepository,
            UserService userService) {
        this.courseRepository = courseRepository;
        this.userService = userService;
    }

    public Course createCourse(String userId, CourseRequest request) {

        userService.getUserById(userId);

        Course course = new Course();
        course.setCourseName(request.courseName());
        course.setDescription(request.description());
        course.setDuration(request.duration());
        course.setCategory(request.category());

        return courseRepository.save(userId, course);
    }

    public List<Course> getCoursesByUser(String userId) {
        userService.getUserById(userId);
        return courseRepository.findByUserId(userId);
    }

    public Course getCourseById(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Course not found with ID: " + id
                        )
                );
    }

    public Course updateCourse(Long id, CourseRequest request) {

        getCourseById(id);

        Course course = new Course();
        course.setCourseName(request.courseName());
        course.setDescription(request.description());
        course.setDuration(request.duration());
        course.setCategory(request.category());

        return courseRepository.update(id, course);
    }

    public void deleteCourse(Long id) {
        getCourseById(id);
        courseRepository.delete(id);
    }
}
