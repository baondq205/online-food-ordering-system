package com.ndqb.foodordering.repository.specification;

import com.ndqb.foodordering.enums.OrderStatus;
import com.ndqb.foodordering.pojo.Dish;
import com.ndqb.foodordering.pojo.Order;
import com.ndqb.foodordering.pojo.OrderDetail;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;
import java.time.LocalDateTime;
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

            String idParam = params.get("id");
            if (idParam != null && !idParam.trim().isEmpty()) {
                try {
                    Long specificOrderId = Long.parseLong(idParam.trim());
                    predicates.add(criteriaBuilder.equal(root.get("id"), specificOrderId));
                } catch (NumberFormatException ignored) {
                }
            }

            String shipperIdParam = params.get("shipperId");
            if (shipperIdParam != null && !shipperIdParam.trim().isEmpty()) {
                try {
                    Long sId = Long.parseLong(shipperIdParam.trim());
                    predicates.add(criteriaBuilder.equal(root.get("shipper").get("id"), sId));
                } catch (NumberFormatException ignored) {
                }
            }

            String notCompleted = params.get("notCompleted");
            if ("true".equalsIgnoreCase(notCompleted)) {
                predicates.add(root.get("status").in(List.of(OrderStatus.COMPLETED, OrderStatus.CANCELLED)).not());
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
                    query.distinct(true);
                    Join<Order, OrderDetail> orderDetailJoin = root.join("orderDetails");
                    Join<OrderDetail, Dish> dishJoin = orderDetailJoin.join("dish");

                    predicates.add(
                            criteriaBuilder.equal(
                                    dishJoin.get("category")
                                            .get("restaurant")
                                            .get("id"),
                                    resId
                            )
                    );

                } catch (NumberFormatException ignored) {

                }
            }

            String today = params.get("today");

            if ("true".equalsIgnoreCase(today)) {

                LocalDate now = LocalDate.now();

                LocalDateTime startOfDay = now.atStartOfDay();
                LocalDateTime endOfDay = now.plusDays(1).atStartOfDay();

                predicates.add(
                        criteriaBuilder.greaterThanOrEqualTo(
                                root.get("orderedAt"),
                                startOfDay
                        )
                );

                predicates.add(
                        criteriaBuilder.lessThan(
                                root.get("orderedAt"),
                                endOfDay
                        )
                );
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }
}
