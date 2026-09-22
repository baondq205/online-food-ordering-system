package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.ComboItemRequest;
import com.ndqb.foodordering.dto.request.ComboRequest;
import com.ndqb.foodordering.dto.response.ComboResponse;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.mapper.ComboMapper;
import com.ndqb.foodordering.pojo.Combo;
import com.ndqb.foodordering.pojo.ComboItem;
import com.ndqb.foodordering.pojo.Dish;
import com.ndqb.foodordering.pojo.Restaurant;
import com.ndqb.foodordering.repository.ComboRepository;
import com.ndqb.foodordering.repository.DishRepository;
import com.ndqb.foodordering.repository.RestaurantRepository;
import com.ndqb.foodordering.service.ComboService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ComboServiceImpl implements ComboService {
    private final ComboRepository comboRepository;
    private final RestaurantRepository restaurantRepository;
    private final DishRepository dishRepository;
    private final ComboMapper comboMapper;

    @Override
    @Transactional(readOnly = true)
    public List<ComboResponse> getByRestaurantId(Long restaurantId) {
        return comboRepository.findByRestaurant_IdAndIsActiveTrueOrderByIdDesc(restaurantId)
                .stream()
                .map(comboMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public ComboResponse create(ComboRequest request) {
        Restaurant restaurant = getRestaurant(request.getRestaurantId());
        Combo combo = new Combo();
        combo.setRestaurant(restaurant);
        combo.setIsActive(true);
        applyRequest(combo, request);
        return comboMapper.toResponse(comboRepository.save(combo));
    }

    @Override
    @Transactional
    public ComboResponse update(Long comboId, ComboRequest request) {
        Combo combo = getActiveCombo(comboId);
        if (!combo.getRestaurant().getId().equals(request.getRestaurantId())) {
            throw new IllegalArgumentException("Không thể chuyển combo sang nhà hàng khác");
        }
        applyRequest(combo, request);
        return comboMapper.toResponse(comboRepository.save(combo));
    }

    @Override
    @Transactional
    public void delete(Long comboId) {
        Combo combo = getActiveCombo(comboId);
        combo.setIsActive(false);
    }

    private void applyRequest(Combo combo, ComboRequest request) {
        combo.setName(request.getName().trim());
        combo.setPrice(request.getPrice());

        Set<Long> dishIds = new HashSet<>();
        for (ComboItemRequest itemRequest : request.getItems()) {
            if (!dishIds.add(itemRequest.getDishId())) {
                throw new IllegalArgumentException("Mỗi món chỉ được chọn một lần trong combo");
            }
        }

        Map<Long, ComboItem> existingItems = combo.getComboItems().stream()
                .collect(Collectors.toMap(item -> item.getDish().getId(), Function.identity()));
        combo.getComboItems().removeIf(item -> !dishIds.contains(item.getDish().getId()));

        for (ComboItemRequest itemRequest : request.getItems()) {
            Dish dish = dishRepository.findById(itemRequest.getDishId())
                    .orElseThrow(() -> new ResourceNotFoundException("Món ăn không tồn tại"));
            Long dishRestaurantId = dish.getCategory().getRestaurant().getId();
            if (!dishRestaurantId.equals(combo.getRestaurant().getId())) {
                throw new IllegalArgumentException("Combo chỉ được chứa món của cùng nhà hàng");
            }

            ComboItem comboItem = existingItems.get(itemRequest.getDishId());
            if (comboItem == null) {
                comboItem = new ComboItem();
                comboItem.setCombo(combo);
                combo.getComboItems().add(comboItem);
            }
            comboItem.setDish(dish);
            comboItem.setQuantity(itemRequest.getQuantity());
        }
    }

    private Combo getActiveCombo(Long comboId) {
        return comboRepository.findByIdAndIsActiveTrue(comboId)
                .orElseThrow(() -> new ResourceNotFoundException("Combo không tồn tại"));
    }

    private Restaurant getRestaurant(Long restaurantId) {
        return restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException("Nhà hàng không tồn tại"));
    }
}
