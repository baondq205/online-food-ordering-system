package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.pojo.Dish;
import com.ndqb.foodordering.pojo.FoodReview;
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
import java.util.ArrayList;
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
}
