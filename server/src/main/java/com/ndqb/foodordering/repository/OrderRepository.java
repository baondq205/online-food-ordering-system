package com.ndqb.foodordering.repository;

import java.util.Collection;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ndqb.foodordering.enums.OrderStatus;
import com.ndqb.foodordering.pojo.Customer;
import com.ndqb.foodordering.pojo.Order;

public interface OrderRepository extends JpaRepository<Order, Long> {
    boolean existsByCustomerAndStatusNotIn(Customer customer, Collection<OrderStatus> statuses);

}
