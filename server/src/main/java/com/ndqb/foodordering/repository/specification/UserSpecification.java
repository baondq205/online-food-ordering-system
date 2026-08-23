package com.ndqb.foodordering.repository.specification;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.data.jpa.domain.Specification;

import com.ndqb.foodordering.pojo.User;

import jakarta.persistence.criteria.Predicate;

public class UserSpecification {
    public static Specification<User> getUsers(Map<String, String> params) {
        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            String name = params.get("fullName");
            if (name != null && !name.isEmpty()) {
                predicates.add(criteriaBuilder.like(
                    criteriaBuilder.lower(root.get("fullName")),
                    "%" + name.toLowerCase() + "%"
                ));
            }

            String roleId = params.get("roleId");
            if (roleId != null && !roleId.isEmpty() && !roleId.equals("0")) {
                predicates.add(criteriaBuilder.equal(root.get("role").get("id"), Long.parseLong(roleId)));
            }

            predicates.add(criteriaBuilder.isTrue(root.get("isActive")));

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }
    
}
