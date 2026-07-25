package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.RestaurantResponse;
import com.ndqb.foodordering.pojo.Restaurant;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface RestaurantMapper {
    RestaurantResponse toResponse(Restaurant restaurant);
}
