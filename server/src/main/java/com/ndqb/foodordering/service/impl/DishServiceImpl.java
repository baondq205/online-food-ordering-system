package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.DishRequest;
import com.ndqb.foodordering.dto.response.DishResponse;
import com.ndqb.foodordering.mapper.DishMapper;
import com.ndqb.foodordering.pojo.Dish;
import com.ndqb.foodordering.pojo.MenuCategory;
import com.ndqb.foodordering.repository.DishRepository;
import com.ndqb.foodordering.service.DishService;
import com.ndqb.foodordering.service.MenuCategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DishServiceImpl implements DishService {

    private final DishRepository dishRepository;
    private final MenuCategoryService menuCategoryService;
    private final DishMapper dishMapper;

    @Override
    public List<DishResponse> getDishesByCateId(Integer cateId) {
        MenuCategory category = menuCategoryService.getCategoryById(cateId);
        List<Dish> dishes = dishRepository.findByCategory_Id(category.getId());
        return dishes.stream().map(dishMapper::toResponse).toList();
    }

    @Override
    public DishResponse createDish(DishRequest request) {
        MenuCategory category = menuCategoryService.getCategoryById(request.getCategoryId());
        Dish dish = new Dish();
        dish.setName(request.getName());
        if (request.getDescription() != null && !request.getDescription().isEmpty()) {
            dish.setDescription(request.getDescription());
        }
        dish.setPrice(request.getPrice());
        dish.setCreatedAt(LocalDateTime.now());
        dish.setCategory(category);

        Dish savedDish = dishRepository.save(dish);
        return dishMapper.toResponse(savedDish);
    }
}
