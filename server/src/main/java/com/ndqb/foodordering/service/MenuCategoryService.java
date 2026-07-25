package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.MenuCategoryRequest;
import com.ndqb.foodordering.dto.response.MenuCategoryResponse;

public interface MenuCategoryService {
    MenuCategoryResponse createCategory(MenuCategoryRequest request);
    void deleteCategory(Integer cateId);
}
