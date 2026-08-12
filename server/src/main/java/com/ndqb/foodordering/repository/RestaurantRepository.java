package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.Restaurant;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RestaurantRepository extends JpaRepository<Restaurant, Long> {
}
