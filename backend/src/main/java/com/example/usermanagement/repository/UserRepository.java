
package com.example.usermanagement.repository;

import com.example.usermanagement.model.User;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class UserRepository {

    private final JdbcTemplate jdbcTemplate;

    public UserRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<User> rowMapper = (rs, rowNum) ->
            new User(
                    rs.getString("id"),
                    rs.getString("name"),
                    rs.getString("email"),
                    rs.getTimestamp("created_at").toLocalDateTime(),
                    rs.getTimestamp("updated_at").toLocalDateTime()
            );

    public User save(User user) {
        String sql = """
                INSERT INTO users (id, name, email)
                VALUES (?, ?, ?)
                RETURNING id, name, email, created_at, updated_at
                """;

        return jdbcTemplate.queryForObject(
                sql, rowMapper,
                user.getId(), user.getName(), user.getEmail()
        );
    }

    public List<User> findAll() {
        String sql = """
                SELECT id, name, email, created_at, updated_at
                FROM users
                ORDER BY created_at DESC
                """;

        return jdbcTemplate.query(sql, rowMapper);
    }

    public Optional<User> findById(String id) {
        String sql = """
                SELECT id, name, email, created_at, updated_at
                FROM users WHERE id = ?
                """;

        return jdbcTemplate.query(sql, rowMapper, id)
                .stream().findFirst();
    }

    public User update(String id, String name, String email) {
        String sql = """
                UPDATE users
                SET name = ?, email = ?, updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
                RETURNING id, name, email, created_at, updated_at
                """;

        return jdbcTemplate.queryForObject(
                sql, rowMapper, name, email, id
        );
    }

    public int delete(String id) {
        return jdbcTemplate.update(
                "DELETE FROM users WHERE id = ?", id
        );
    }

    public boolean existsByEmail(String email) {
        Boolean exists = jdbcTemplate.queryForObject(
                "SELECT EXISTS(SELECT 1 FROM users WHERE email = ?)",
                Boolean.class,
                email
        );

        return Boolean.TRUE.equals(exists);
    }

    public boolean existsByEmailAndNotId(String email, String id) {
        Boolean exists = jdbcTemplate.queryForObject(
                "SELECT EXISTS(SELECT 1 FROM users WHERE email = ? AND id <> ?)",
                Boolean.class,
                email, id
        );

        return Boolean.TRUE.equals(exists);
    }
}
