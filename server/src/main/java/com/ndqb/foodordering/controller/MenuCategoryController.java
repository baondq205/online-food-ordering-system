package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.MenuCategoryRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.DishResponse;
import com.ndqb.foodordering.dto.response.MenuCategoryResponse;
import com.ndqb.foodordering.service.DishService;
import com.ndqb.foodordering.service.MenuCategoryService;
import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
@CrossOrigin
public class MenuCategoryController {
    private final MenuCategoryService menuCategoryService;
    private final DishService dishService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<MenuCategoryResponse> create(@RequestBody MenuCategoryRequest request) {
        return ApiResponse.created("Thêm danh mục thành công",
                menuCategoryService.createCategory(request));
    }

    @GetMapping("/{id}/dishes")
    public ApiResponse<List<DishResponse>> list(@PathVariable Long id) {
        return ApiResponse.success(dishService.getDishesByCateId(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        menuCategoryService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}")
    public ApiResponse<MenuCategoryResponse> update(@PathVariable Long id, @RequestBody MenuCategoryRequest request) {
        return ApiResponse.success(menuCategoryService.updateCategory(id, request));
    }
}
