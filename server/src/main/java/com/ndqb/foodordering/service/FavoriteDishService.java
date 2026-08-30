package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.response.FavoriteDishResponse;
import com.ndqb.foodordering.pojo.FavoriteDish;

import java.util.List;
import java.util.Set;

public interface FavoriteDishService {
    FavoriteDishResponse addToFavorite(Long dishId, String username);
    List<FavoriteDishResponse> getFavoriteDishesByCustomerId(Long customerId);
    void deleteFavoriteDishByDishId(String username, Long dishId);
}
