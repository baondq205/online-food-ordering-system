package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.MenuCategoryRequest;
import com.ndqb.foodordering.dto.response.MenuCategoryResponse;
import com.ndqb.foodordering.exception.CategoryNotEmptyException;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.mapper.MenuCategoryMapper;
import com.ndqb.foodordering.pojo.MenuCategory;
import com.ndqb.foodordering.pojo.Restaurant;
import com.ndqb.foodordering.repository.DishRepository;
import com.ndqb.foodordering.repository.MenuCategoryRepository;
import com.ndqb.foodordering.service.MenuCategoryService;
import com.ndqb.foodordering.service.RestaurantService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MenuCategoryServiceImpl implements MenuCategoryService {

    private final RestaurantService restaurantService;
    private final MenuCategoryRepository menuCategoryRepository;
    private final MenuCategoryMapper menuCategoryMapper;
    private final DishRepository dishRepository;

    @Override
    public MenuCategoryResponse createCategory(MenuCategoryRequest request) {
        Restaurant restaurant = restaurantService.getRestaurantById(request.getRestaurantId());

        MenuCategory category = new MenuCategory();
        category.setName(request.getName());
        category.setRestaurant(restaurant);

        MenuCategory savedCate = menuCategoryRepository.save(category);
        return menuCategoryMapper.toResponse(savedCate);
    }

    @Override
    @Transactional
    public void deleteCategory(Long cateId) {
        MenuCategory cate = menuCategoryRepository.findById(cateId)
                .orElseThrow(() -> new ResourceNotFoundException("Danh mục không tồn tại"));

        boolean hasDishes = dishRepository.existsByCategory(cate);

        if (hasDishes) {
            throw new CategoryNotEmptyException("Không thể xóa danh mục có món ăn!");
        } else {
            menuCategoryRepository.delete(cate);
        }
    }

    @Override
    public MenuCategory getCategoryById(Long cateId) {
        return menuCategoryRepository.findById(cateId)
                .orElseThrow(()->new ResourceNotFoundException("Danh mục không tồn tại"));
    }

    @Override
    @Transactional
    public List<MenuCategoryResponse> getCategoryByRestaurantId(Long restaurantId) {
        List<MenuCategory> category = menuCategoryRepository.findByRestaurant_Id(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException(""));
        return category.stream().map(menuCategoryMapper::toResponse).toList();
    }

    @Override
    @Transactional
    public MenuCategoryResponse updateCategory(Long cateId, MenuCategoryRequest request) {
        MenuCategory category = menuCategoryRepository.findById(cateId)
                .orElseThrow(() -> new ResourceNotFoundException("Danh mục không tồn tại"));
        category.setName(request.getName());
        return  menuCategoryMapper.toResponse(category);
    }
}
