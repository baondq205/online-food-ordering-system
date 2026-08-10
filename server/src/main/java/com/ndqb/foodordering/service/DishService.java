package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.DishRequest;
import com.ndqb.foodordering.dto.response.DishResponse;
import com.ndqb.foodordering.pojo.Dish;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface DishService {
    Dish getDishById(Long dishId);
    List<DishResponse> getDishesByCateId(Long cateId);
    DishResponse createDish(DishRequest request, MultipartFile image);
    DishResponse updateDish(Long dishId, DishRequest request, MultipartFile image);
}
