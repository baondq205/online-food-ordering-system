package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.response.FavoriteDishResponse;
import com.ndqb.foodordering.pojo.FavoriteDish;

public interface FavoriteDishService {
    FavoriteDishResponse addToFavorite(Long dishId, String username);
}
