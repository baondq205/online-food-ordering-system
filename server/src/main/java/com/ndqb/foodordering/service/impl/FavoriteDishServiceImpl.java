package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.response.FavoriteDishResponse;
import com.ndqb.foodordering.mapper.FavoriteDishMapper;
import com.ndqb.foodordering.pojo.Customer;
import com.ndqb.foodordering.pojo.Dish;
import com.ndqb.foodordering.pojo.FavoriteDish;
import com.ndqb.foodordering.repository.DishRepository;
import com.ndqb.foodordering.repository.FavouriteDishRepository;
import com.ndqb.foodordering.service.CustomerService;
import com.ndqb.foodordering.service.DishService;
import com.ndqb.foodordering.service.FavoriteDishService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class FavoriteDishServiceImpl implements FavoriteDishService {


    private final DishService dishService;
    private final CustomerService customerService;
    private final FavoriteDishMapper favoriteDishMapper;
    private final FavouriteDishRepository favouriteDishRepository;

    @Override
    @Transactional
    public FavoriteDishResponse addToFavorite(Long dishId, String username) {
        Dish dish = dishService.getDishById(dishId);
        Customer customer = customerService.getCustomerByUserName(username);
        FavoriteDish newFavorite = new FavoriteDish();
        newFavorite.setDish(dish);
        newFavorite.setCustomer(customer);
        newFavorite.setAddedAt(LocalDateTime.now());
        return favoriteDishMapper.toResponse(favouriteDishRepository.save(newFavorite));
    }
}
