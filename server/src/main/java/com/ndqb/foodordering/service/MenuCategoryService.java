package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.MenuCategoryRequest;
import com.ndqb.foodordering.dto.response.MenuCategoryResponse;
import com.ndqb.foodordering.pojo.MenuCategory;

import java.util.List;

public interface MenuCategoryService {
    MenuCategoryResponse createCategory(MenuCategoryRequest request);
    void deleteCategory(Long cateId);
    MenuCategory getCategoryById(Long cateId);
    List<MenuCategoryResponse> getCategoryByRestaurantId(Long restaurantId);
    MenuCategoryResponse updateCategory(Long cateId, MenuCategoryRequest request);
}
