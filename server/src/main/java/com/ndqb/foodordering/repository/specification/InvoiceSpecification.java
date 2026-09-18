package com.ndqb.foodordering.repository.specification;

import com.ndqb.foodordering.pojo.Dish;
import com.ndqb.foodordering.pojo.Invoice;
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

public class InvoiceSpecification {
    public static Specification<Invoice> getInvoices(Map<String, String> params) {
        return(root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            String restaurantId = params.get("restaurantId");
            if (restaurantId != null && !restaurantId.isEmpty()) {

                Join<Invoice, Order> orderJoin = root.join("order");
                Join<Order, OrderDetail> orderDetailJoin = orderJoin.join("orderDetails");
                Join<OrderDetail, Dish> dishJoin = orderDetailJoin.join("dish");

                predicates.add(cb.equal(dishJoin.
                                get("category").get("restaurant").get("id"),
                                Long.parseLong(restaurantId)));
            }

            String today = params.get("today");

            if ("true".equalsIgnoreCase(today)) {

                LocalDate now = LocalDate.now();

                LocalDateTime startOfDay = now.atStartOfDay();
                LocalDateTime endOfDay = now.plusDays(1).atStartOfDay();

                predicates.add(
                        cb.greaterThanOrEqualTo(
                                root.get("createdAt"),
                                startOfDay
                        )
                );

                predicates.add(
                        cb.lessThan(
                                root.get("createdAt"),
                                endOfDay
                        )
                );
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
