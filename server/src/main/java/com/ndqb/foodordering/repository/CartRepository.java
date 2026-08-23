package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.Cart;
import com.ndqb.foodordering.pojo.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CartRepository extends JpaRepository<Cart, Long> {
    Optional<Cart> findByCustomer(Customer customer);
    Optional<Cart> findByCustomer_User_Username(String username);
    Optional<Cart> findByCustomerIdAndRestaurantId(Long customerId, Long restaurantId);
    boolean existsByCustomerIdAndRestaurantId(Long customerId, Long restaurantId);
    List<Cart> findByCustomerId(Long customerId);
}
