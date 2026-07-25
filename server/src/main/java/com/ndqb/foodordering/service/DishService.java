package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.DishRequest;
import com.ndqb.foodordering.dto.response.DishResponse;

import java.util.List;

public interface DishService {
    List<DishResponse> getDishesByCateId(Integer cateId);
    DishResponse createDish(DishRequest request);
}
