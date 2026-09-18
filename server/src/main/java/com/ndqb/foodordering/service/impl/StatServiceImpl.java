package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.response.BestSellerDishResponse;
import com.ndqb.foodordering.dto.response.DailyOrderResponse;
import com.ndqb.foodordering.dto.response.MonthlyRevenueResponse;
import com.ndqb.foodordering.enums.OrderStatus;
import com.ndqb.foodordering.pojo.Dish;
import com.ndqb.foodordering.pojo.FoodReview;
import com.ndqb.foodordering.pojo.Invoice;
import com.ndqb.foodordering.pojo.Order;
import com.ndqb.foodordering.pojo.OrderDetail;
import com.ndqb.foodordering.service.InvoiceService;
import com.ndqb.foodordering.service.OrderService;
import com.ndqb.foodordering.service.StatService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.criteria.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class StatServiceImpl implements StatService {

    private final OrderService orderService;
    private final InvoiceService invoiceService;

    @PersistenceContext
    private EntityManager entityManager;

    public StatServiceImpl(OrderService orderService, InvoiceService invoiceService) {
        this.orderService = orderService;
        this.invoiceService = invoiceService;
    }

    @Override
    public Long statTotalOrder(Map<String, String> params) {
        return orderService.countOrderByRestaurantId(params);
    }

    @Override
    public BigDecimal statRevenue(Map<String, String> params) {
        return invoiceService.calTotalRevenue(params);
    }

    @Override
    public Double stataverageRating(Long restaurantId) {
        CriteriaBuilder cb =  entityManager.getCriteriaBuilder();
        CriteriaQuery<Double> cq = cb.createQuery(Double.class);
        Root<FoodReview> root = cq.from(FoodReview.class);
        List<Predicate> predicates = new ArrayList<>();
        Join<FoodReview, OrderDetail> orderDetailJoin = root.join("orderDetail");
        Join<OrderDetail, Dish> dishJoin = orderDetailJoin.join("dish");

        predicates.add(cb.equal(dishJoin
                                        .get("category")
                                        .get("restaurant")
                                        .get("id"), restaurantId));

        cq.select(cb.avg(root.get("rating")));
        cq.where(predicates.toArray(new Predicate[0]));

        return entityManager.createQuery(cq)
                .getSingleResult();
    }

    @Override
    public List<DailyOrderResponse> statDailyOrder(Long restaurantId, int mount, int year) {
        CriteriaBuilder cb = entityManager.getCriteriaBuilder();
        CriteriaQuery<Object[]> cq = cb.createQuery(Object[].class);
        Root<Order> root = cq.from(Order.class);

        Join<Order, OrderDetail> orderDetailJoin = root.join("orderDetails");
        Join<OrderDetail, Dish> dishJoin = orderDetailJoin.join("dish");

        Expression<Double> dayExpr = cb.function("date_part", Double.class, cb.literal("day"), root.get("orderedAt"));
        Expression<Long> countExpr = cb.countDistinct(root.get("id"));

        List<Predicate> predicates = new ArrayList<>();

        predicates.add(cb.equal(dishJoin.get("category").get("restaurant").get("id"), restaurantId));
        LocalDateTime startOfMonth = LocalDate.of(year, mount, 1).atStartOfDay();
        LocalDateTime startOfNextMonth = startOfMonth.plusMonths(1);

        predicates.add(cb.greaterThanOrEqualTo(root.get("orderedAt"), startOfMonth));
        predicates.add(cb.lessThan(root.get("orderedAt"), startOfNextMonth));

        cq.select(cb.array(dayExpr, countExpr));

        cq.where(predicates.toArray(new Predicate[0]));

        cq.groupBy(dayExpr);

        cq.orderBy(cb.asc(dayExpr));

        List<Object[]> results = entityManager.createQuery(cq).getResultList();

        int daysInMonth = LocalDate.of(year, mount, 1).lengthOfMonth();
        Map<Integer, Long> dayCountMap = new HashMap<>();
        for (Object[] row : results) {
            Integer day = ((Number) row[0]).intValue();
            Long count = ((Number) row[1]).longValue();
            dayCountMap.put(day, count);
        }

        List<DailyOrderResponse> responseList = new ArrayList<>();
        for (int d = 1; d <= daysInMonth; d++) {
            responseList.add(new DailyOrderResponse(d, dayCountMap.getOrDefault(d, 0L)));
        }
        return responseList;
    }

    @Override
    public List<BestSellerDishResponse> statBestSellerDish(Long restaurantId) {
        CriteriaBuilder cb = entityManager.getCriteriaBuilder();
        CriteriaQuery<Object[]> cq = cb.createQuery(Object[].class);
        Root<Dish> root = cq.from(Dish.class);

        List<Predicate> predicates = new ArrayList<>();

        predicates.add(cb.equal(root.get("category")
                                    .get("restaurant")
                                    .get("id"), restaurantId));
        cq.select(cb.array(
                root.get("name"),
                root.get("quantitySold"),
                root.get("imageUrl")
        ));

        cq.where(predicates.toArray(new Predicate[0]));

        cq.orderBy(cb.desc(root.get("quantitySold")));

        List<Object[]> results = entityManager.createQuery(cq)
                .setMaxResults(5)
                .getResultList();

        List<BestSellerDishResponse> responseList = new ArrayList<>();
        for (Object[] row : results) {
            String name = (String) row[0];
            int soldCount = row[1] != null ? ((Number) row[1]).intValue() : 0;
            String imageUrl = (String) row[2];
            responseList.add(new BestSellerDishResponse(name, soldCount, imageUrl));
        }

        return responseList;
    }

    @Override
    public List<MonthlyRevenueResponse> statMonthlyRevenue(Long restaurantId, int year) {
        CriteriaBuilder cb = entityManager.getCriteriaBuilder();
        CriteriaQuery<Object[]> cq = cb.createQuery(Object[].class);
        Root<Invoice> root = cq.from(Invoice.class);

        Subquery<Long> subquery = cq.subquery(Long.class);
        Root<OrderDetail> odRoot = subquery.from(OrderDetail.class);
        subquery.select(odRoot.get("order").get("id"))
                .where(cb.equal(odRoot.get("dish").get("category").get("restaurant").get("id"), restaurantId));

        Expression<Double> monthExpr = cb.function("date_part", Double.class, cb.literal("month"), root.get("createdAt"));
        Expression<BigDecimal> sumExpr = cb.sum(root.get("amount"));

        LocalDateTime startOfYear = LocalDate.of(year, 1, 1).atStartOfDay();
        LocalDateTime startOfNextYear = startOfYear.plusYears(1);

        List<Predicate> predicates = new ArrayList<>();
        predicates.add(root.get("order").get("id").in(subquery));
        predicates.add(cb.greaterThanOrEqualTo(root.get("createdAt"), startOfYear));
        predicates.add(cb.lessThan(root.get("createdAt"), startOfNextYear));
        predicates.add(cb.notEqual(root.get("order").get("status"), OrderStatus.CANCELLED));

        cq.select(cb.array(monthExpr, sumExpr));
        cq.where(predicates.toArray(new Predicate[0]));
        cq.groupBy(monthExpr);
        cq.orderBy(cb.asc(monthExpr));

        List<Object[]> results = entityManager.createQuery(cq).getResultList();

        Map<Integer, BigDecimal> monthRevMap = new HashMap<>();
        for (Object[] row : results) {
            Integer month = ((Number) row[0]).intValue();
            BigDecimal rev = BigDecimal.ZERO;
            if (row[1] instanceof BigDecimal b) {
                rev = b;
            } else if (row[1] instanceof Number n) {
                rev = BigDecimal.valueOf(n.doubleValue());
            }
            monthRevMap.put(month, rev);
        }

        List<MonthlyRevenueResponse> responseList = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            responseList.add(new MonthlyRevenueResponse(m, monthRevMap.getOrDefault(m, BigDecimal.ZERO)));
        }
        return responseList;
    }
}
