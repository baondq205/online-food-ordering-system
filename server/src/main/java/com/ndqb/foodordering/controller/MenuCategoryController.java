package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.MenuCategoryRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.MenuCategoryResponse;
import com.ndqb.foodordering.service.MenuCategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class MenuCategoryController {
    private final MenuCategoryService menuCategoryService;

    @PostMapping("/secure/categories")
    public ApiResponse<MenuCategoryResponse> create(@RequestBody MenuCategoryRequest request) {
        return ApiResponse.created("Thêm danh mục thành công",
                menuCategoryService.createCategory(request));
    }

    @DeleteMapping("/secure/categories/{id}")
    public ResponseEntity<Void> delete(@PathVariable("id") Integer id) {
        menuCategoryService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }
}
