package com.ndqb.foodordering.repository;

import java.util.Collection;
import java.math.BigDecimal;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.ndqb.foodordering.enums.OrderStatus;
import com.ndqb.foodordering.pojo.Customer;
import com.ndqb.foodordering.pojo.Order;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface OrderRepository extends JpaRepository<Order, Long>, JpaSpecificationExecutor<Order> {
    boolean existsByCustomerAndStatusNotIn(Customer customer, Collection<OrderStatus> statuses);

    long countByShipper_IdAndStatus(Long shipperId, OrderStatus status);

    @Query("""
            SELECT COALESCE(SUM(o.deliveryFee), 0)
            FROM Order o
            WHERE o.shipper.id = :shipperId
              AND o.status = :status
            """)
    BigDecimal sumDeliveryFeeByShipperIdAndStatus(
            @Param("shipperId") Long shipperId,
            @Param("status") OrderStatus status);

    long countByOrderDetails_Dish_Category_Restaurant_Id(Long restaurantId);
}
