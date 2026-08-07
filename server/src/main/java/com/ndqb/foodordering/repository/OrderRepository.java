package com.ndqb.foodordering.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.ndqb.foodordering.pojo.Order;


@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

}
