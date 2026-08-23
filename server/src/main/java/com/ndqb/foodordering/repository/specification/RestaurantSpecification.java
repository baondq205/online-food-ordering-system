package com.ndqb.foodordering.repository.specification;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.data.jpa.domain.Specification;

import com.ndqb.foodordering.enums.ApprovalStatus;
import com.ndqb.foodordering.pojo.Restaurant;

import jakarta.persistence.criteria.Predicate;

public class RestaurantSpecification {
    public static Specification<Restaurant> getRestaurants(Map<String, String> params) {
        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            String name = params.get("name");
            if (name != null && !name.isEmpty()) {
                predicates.add(criteriaBuilder.like(
                    criteriaBuilder.lower(root.get("name")),
                    "%" + name.toLowerCase() + "%"
                ));
            }

            String statusString = params.get("status");
            if (statusString != null && !statusString.isEmpty()) {
                try {
                    ApprovalStatus status = ApprovalStatus.valueOf(statusString.toUpperCase());
                    predicates.add(criteriaBuilder.equal(root.get("approvalStatus"), status));
                } catch (IllegalArgumentException e) {
                    System.err.println("Invalid status: " + statusString);
                }
            }

            if (params.get("isOpen") != null && !params.get("isOpen").isEmpty()) {
                predicates.add(criteriaBuilder.equal(root.get("isOpen"), Boolean.parseBoolean(params.get("isOpen"))));
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }

}
