
package com.example.usermanagement.repository;

import com.example.usermanagement.model.Course;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class CourseRepository {

    private final JdbcTemplate jdbcTemplate;

    public CourseRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<Course> rowMapper = (rs, rowNum) ->
            new Course(
                    rs.getLong("id"),
                    rs.getString("user_id"),
                    rs.getString("course_name"),
                    rs.getString("description"),
                    rs.getString("duration"),
                    rs.getString("category"),
                    rs.getTimestamp("created_at").toLocalDateTime()
            );

    public Course save(String userId, Course course) {
        String sql = """
                INSERT INTO courses
                (user_id, course_name, description, duration, category)
                VALUES (?, ?, ?, ?, ?)
                RETURNING id, user_id, course_name, description,
                          duration, category, created_at
                """;

        return jdbcTemplate.queryForObject(
                sql,
                rowMapper,
                userId,
                course.getCourseName(),
                course.getDescription(),
                course.getDuration(),
                course.getCategory()
        );
    }

    public List<Course> findByUserId(String userId) {
        String sql = """
                SELECT id, user_id, course_name, description,
                       duration, category, created_at
                FROM courses
                WHERE user_id = ?
                ORDER BY created_at DESC
                """;

        return jdbcTemplate.query(sql, rowMapper, userId);
    }

    public Optional<Course> findById(Long id) {
        String sql = """
                SELECT id, user_id, course_name, description,
                       duration, category, created_at
                FROM courses WHERE id = ?
                """;

        return jdbcTemplate.query(sql, rowMapper, id)
                .stream().findFirst();
    }

    public Course update(Long id, Course course) {
        String sql = """
                UPDATE courses
                SET course_name = ?, description = ?,
                    duration = ?, category = ?
                WHERE id = ?
                RETURNING id, user_id, course_name, description,
                          duration, category, created_at
                """;

        return jdbcTemplate.queryForObject(
                sql,
                rowMapper,
                course.getCourseName(),
                course.getDescription(),
                course.getDuration(),
                course.getCategory(),
                id
        );
    }

    public int delete(Long id) {
        return jdbcTemplate.update(
                "DELETE FROM courses WHERE id = ?", id
        );
    }
}
