package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.FavoriteDishResponse;
import com.ndqb.foodordering.pojo.FavoriteDish;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring", uses = DishMapper.class)
public interface FavoriteDishMapper {
    FavoriteDishResponse toResponse(FavoriteDish favoriteDish);
}
