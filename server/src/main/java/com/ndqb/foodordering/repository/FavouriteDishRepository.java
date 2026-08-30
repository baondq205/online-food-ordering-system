package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.dto.response.FavoriteDishResponse;
import com.ndqb.foodordering.pojo.Customer;
import com.ndqb.foodordering.pojo.Dish;
import com.ndqb.foodordering.pojo.FavoriteDish;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FavouriteDishRepository extends JpaRepository<FavoriteDish, Long> {
    List<FavoriteDish> findByCustomerId(Long customerId);
    void deleteByCustomerIdAndDishId(Long customerId, Long dishId);
    boolean existsByCustomerAndDish(Customer customer, Dish dish);
}
