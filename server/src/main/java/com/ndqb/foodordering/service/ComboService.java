package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.ComboRequest;
import com.ndqb.foodordering.dto.response.ComboResponse;

import java.util.List;

public interface ComboService {
    List<ComboResponse> getByRestaurantId(Long restaurantId);

    ComboResponse create(ComboRequest request);

    ComboResponse update(Long comboId, ComboRequest request);

    void delete(Long comboId);
}
