package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.DiscountRequest;
import com.ndqb.foodordering.dto.request.DishRequest;
import com.ndqb.foodordering.dto.response.DishResponse;
import com.ndqb.foodordering.pojo.Dish;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public interface DishService {
    Page<DishResponse> getDishes(Map<String, String> params, Pageable pageable);

    Dish getDishById(Long dishId);

    DishResponse getDishDTOById(Long id);

    List<DishResponse> getDishesByCateId(Long cateId);

    DishResponse createDish(DishRequest request, MultipartFile image) throws IOException;

    DishResponse updateDish(Long dishId, DishRequest request, MultipartFile image);

    List<DishResponse> getDishesByRestaurantId(Long restaurantId);

    void deleteDishById(Long id);

    void updateQuantitySold(Long dishId, Integer quantity);

    DishResponse discountDish(Long dishId, DiscountRequest request);
}
