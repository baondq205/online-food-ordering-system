package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.User;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long>, JpaSpecificationExecutor<User> {
    Optional<User> findByUsername(String username);
    boolean existsByUsername(String username);

    @Query("""
                SELECT DISTINCT u
                FROM User u
                LEFT JOIN u.roles r
                WHERE LOWER(COALESCE(u.fullName, ''))
                                        LIKE CONCAT(
                                        '%',
                                        LOWER(COALESCE(:fullName, '')),
                                        '%'
                                       )
                  AND (u.isActive = true)
                  AND (:roleId IS NULL OR r.id = :roleId)
            """)
    Page<User> searchUsers(
            @Param("fullName") String fullName,
            @Param("roleId") Long roleId,
            Pageable pageable
    );

    @EntityGraph(attributePaths = {"roles", "roles.permissions"})
    @Query("""
        SELECT DISTINCT u
        FROM User u
        WHERE u.username = :username
        """)
    Optional<User> findByUsernameWithPermissions(@Param("username") String username);
}
