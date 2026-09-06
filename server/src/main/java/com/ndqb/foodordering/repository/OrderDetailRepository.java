package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.Dish;
import org.springframework.data.jpa.repository.JpaRepository;

import com.ndqb.foodordering.pojo.OrderDetail;

public interface OrderDetailRepository extends JpaRepository<OrderDetail, Long> {
    boolean existsByDish(Dish dish);
}
