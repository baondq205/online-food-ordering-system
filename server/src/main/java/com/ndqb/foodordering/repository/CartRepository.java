package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.Cart;
import com.ndqb.foodordering.pojo.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CartRepository extends JpaRepository<Cart, Long> {
    Optional<Cart> findByCustomer(Customer customer);
    Optional<Cart> findByCustomer_User_Username(String username);
}
