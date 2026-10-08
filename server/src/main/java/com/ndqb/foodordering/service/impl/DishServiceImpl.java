package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.DiscountRequest;
import com.ndqb.foodordering.dto.request.DishRequest;
import com.ndqb.foodordering.dto.response.DishResponse;
import com.ndqb.foodordering.exception.DishNotFoundException;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.mapper.DishMapper;
import com.ndqb.foodordering.pojo.Dish;
import com.ndqb.foodordering.pojo.MenuCategory;
import com.ndqb.foodordering.repository.DishRepository;
import com.ndqb.foodordering.repository.ComboRepository;
import com.ndqb.foodordering.repository.OrderDetailRepository;
import com.ndqb.foodordering.repository.specification.DishSpecification;
import com.ndqb.foodordering.service.CloudinaryService;
import com.ndqb.foodordering.service.DishService;
import com.ndqb.foodordering.service.MenuCategoryService;
import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DishServiceImpl implements DishService {

    private final DishRepository dishRepository;
    private final MenuCategoryService menuCategoryService;
    private final DishMapper dishMapper;
    private final CloudinaryService cloudinaryService;
    private final OrderDetailRepository orderDetailRepository;
    private final ComboRepository comboRepository;

    @Override
    public Dish getDishById(Long dishId) {
        return dishRepository.findById(dishId)
                .orElseThrow(() -> new DishNotFoundException("Món không tồn tại"));
    }

    @Override
    @Transactional(readOnly = true)
    public DishResponse getDishDTOById(Long id) {
        Dish dish = dishRepository.findById(id)
                .orElseThrow(() -> new DishNotFoundException("Món ăn không tôn tại"));
        return dishMapper.toResponse(dish);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DishResponse> getDishesByCateId(Long cateId) {
        MenuCategory category = menuCategoryService.getCategoryById(cateId);
        List<Dish> dishes = dishRepository.findByCategory_Id(category.getId());
        return dishes.stream().map(dishMapper::toResponse).toList();
    }

    @Override
    @Transactional
    public DishResponse createDish(DishRequest request, MultipartFile image) {
        MenuCategory category = menuCategoryService.getCategoryById(request.getCategoryId());
        Dish dish = new Dish();
        dish.setName(request.getName());
        if (request.getDescription() != null && !request.getDescription().isEmpty()) {
            dish.setDescription(request.getDescription());
        }
        dish.setPrice(request.getPrice());

        dish.setCategory(category);
        if (image != null && !image.isEmpty()) {
            try {
                dish.setImageUrl(cloudinaryService.upLoadImage(image));
            } catch (IOException exception) {
                throw new RuntimeException("Không thể tải ảnh món ăn", exception);
            }
        }

        Dish savedDish = dishRepository.save(dish);
        return dishMapper.toResponse(savedDish);
    }

    @Override
    @Transactional
    public DishResponse updateDish(Long dishId, DishRequest request, MultipartFile image) {
        Dish dish = dishRepository.findById(dishId)
                .orElseThrow(() -> new ResourceNotFoundException("Món ăn không tồn tại"));
        if (request.getName() != null && !request.getName().isEmpty()) {
            dish.setName(request.getName());
        }
        if (request.getDescription() != null && !request.getDescription().isEmpty()) {
            dish.setDescription(request.getDescription());
        }
        if (request.getPrice() != null) {
            dish.setPrice(request.getPrice());
        }

        if (request.getIsAvailable() != null) {
            dish.setIsAvailable(request.getIsAvailable());
        }
        if (request.getCategoryId() != null &&
                !request.getCategoryId().equals(dish.getCategory().getId())) {
            MenuCategory cate = menuCategoryService.getCategoryById(request.getCategoryId());
            dish.setCategory(cate);
        }
        if (image != null && !image.isEmpty()) {
            try {
                dish.setImageUrl(cloudinaryService.upLoadImage(image));
            } catch (IOException exception) {
                throw new RuntimeException("Không thể tải ảnh món ăn", exception);
            }
        }

        return dishMapper.toResponse(dish);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DishResponse> getDishesByRestaurantId(Long restaurantId) {
        List<Dish> dishes = dishRepository.findByCategory_Restaurant_Id(restaurantId);
        return dishes.stream().map(dishMapper::toResponse).toList();
    }

    @Override
    @Transactional
    public void deleteDishById(Long id) {
        Dish dish = getDishById(id);
        if (comboRepository.existsByComboItems_Dish_IdAndIsActiveTrue(id)) {
            throw new IllegalStateException("Không thể xóa món đang được sử dụng trong combo");
        }
        if (!orderDetailRepository.existsByDish(dish)
                && !comboRepository.existsByComboItems_Dish_Id(id)) {
            dishRepository.hardDelete(dish.getId());
        } else {
            dishRepository.delete(dish);
        }
    }

    @Override
    @Transactional
    public void updateQuantitySold(Long dishId, Integer quantity) {
        Dish dish = getDishById(dishId);
        dish.setQuantitySold(dish.getQuantitySold() + quantity);
    }

    @Override
    @Transactional
    public DishResponse discountDish(Long dishId, DiscountRequest request) {
        Dish dish = getDishById(dishId);
        if(!request.getIsDiscount()) {
            dish.setIsDiscount(false);
            dish.setDiscountAmount(BigDecimal.ZERO);
        } else {
            dish.setIsDiscount(true);
            if (dish.getPrice().compareTo(request.getDiscountAmount()) < 0)
                throw new IllegalArgumentException("Giá khuyến mãi không thể lớn hơn giá món ăn");
            dish.setDiscountAmount(request.getDiscountAmount());
        }
        return dishMapper.toResponse(dish);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<DishResponse> getDishes(Map<String, String> params, Pageable pageable) {
        Specification<Dish> spec = DishSpecification.getDishes(params);
        return dishRepository.findAll(spec, pageable).map(dishMapper::toResponse);
    }
}
