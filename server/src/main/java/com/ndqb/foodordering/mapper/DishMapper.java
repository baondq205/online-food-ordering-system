package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.DishResponse;
import com.ndqb.foodordering.pojo.Dish;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface DishMapper {
    DishResponse toResponse(Dish dish);
}
