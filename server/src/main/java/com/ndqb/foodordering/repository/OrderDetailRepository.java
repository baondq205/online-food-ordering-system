package com.ndqb.foodordering.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ndqb.foodordering.pojo.OrderDetail;

public interface OrderDetailRepository extends JpaRepository<OrderDetail, Long> {

}
