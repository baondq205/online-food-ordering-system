package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.MenuCategoryRequest;
import com.ndqb.foodordering.dto.response.MenuCategoryResponse;
import com.ndqb.foodordering.pojo.MenuCategory;

public interface MenuCategoryService {
    MenuCategoryResponse createCategory(MenuCategoryRequest request);
    void deleteCategory(Long cateId);
    MenuCategory getCategoryById(Long cateId);
}
