package com.ndqb.foodordering.repository.specification;

import com.ndqb.foodordering.enums.OrderStatus;
import com.ndqb.foodordering.pojo.Order;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class OrderSpecification {
    public static Specification<Order> getOrders(Map<String, String> params) {
        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            String orderStatus = params.get("status");
            if (orderStatus != null && !orderStatus.isEmpty()) {
                predicates.add(criteriaBuilder.equal(root.get("status"), OrderStatus.valueOf(orderStatus)));
            }

            String kw = params.get("kw") != null ? params.get("kw") : params.get("search");
            if (kw != null && !kw.trim().isEmpty()) {
                String kwTrim = kw.trim();
                List<Predicate> kwPredicates = new ArrayList<>();
                try {
                    String idStr = kwTrim.startsWith("#") ? kwTrim.substring(1) : kwTrim;
                    Long orderId = Long.parseLong(idStr);
                    kwPredicates.add(criteriaBuilder.equal(root.get("id"), orderId));
                } catch (NumberFormatException ignored) {
                }
                kwPredicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("note")), "%" + kwTrim.toLowerCase() + "%"));
                kwPredicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.join("customer").join("user").get("fullName")), "%" + kwTrim.toLowerCase() + "%"));
                predicates.add(criteriaBuilder.or(kwPredicates.toArray(new Predicate[0])));
            }

            String restaurantId = params.get("restaurantId");
            if (restaurantId != null && !restaurantId.isEmpty()) {
                try {
                    Long resId = Long.parseLong(restaurantId);
                    if (query != null) {
                        query.distinct(true);
                    }
                    predicates.add(criteriaBuilder.equal(
                            root.join("orderDetails")
                                    .join("dish")
                                    .join("category")
                                    .get("restaurant")
                                    .get("id"),
                            resId
                    ));
                } catch (NumberFormatException ignored) {
                }
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }
}
