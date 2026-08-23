package com.ndqb.foodordering.repository.specification;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.data.jpa.domain.Specification;

import com.ndqb.foodordering.pojo.Dish;

import jakarta.persistence.criteria.Predicate;

public class DishSpecification {
    public static Specification<Dish> getDishes(Map<String, String> params) {
        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            String name = params.get("name");
            if (name != null && !name.isEmpty()) {
                predicates.add(criteriaBuilder.like(
                        criteriaBuilder.lower(root.get("name")),
                        "%" + name.toLowerCase() + "%"));
            }

            String roleId = params.get("categoryId");
            if (roleId != null && !roleId.isEmpty() && !roleId.equals("0")) {
                predicates.add(criteriaBuilder.equal(root.get("category")
                                                        .get("id"),
                                                        Long.parseLong(roleId)));
            }

            String restaurantId = params.get("restaurantId");
            if (restaurantId != null && !restaurantId.isEmpty()) {
                predicates.add(criteriaBuilder.equal(root.get("category")
                                                        .get("restaurant")
                                                        .get("id"),
                                                        Long.parseLong(restaurantId)));
            }

            String isAvailable = params.get("isAvailable");
            if (isAvailable != null && !isAvailable.isEmpty()) {
                predicates.add(criteriaBuilder.equal(root.get("isAvailable"),
                        Boolean.parseBoolean(isAvailable)));
            }

            String isDiscount = params.get("isDiscount");
            if (isDiscount != null && !isDiscount.isEmpty()) {
                predicates.add(criteriaBuilder.equal(root.get("isDiscount"),
                        Boolean.parseBoolean(isDiscount)));
            }
            
            String isOpen =  params.get("isOpen");
            if (isOpen != null && !isOpen.isEmpty()) {
                predicates.add(criteriaBuilder.equal(root.get("category").get("restaurant").get("isOpen"),
                        Boolean.parseBoolean(isOpen)));
            }


            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }
}
