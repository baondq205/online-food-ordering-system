package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.RestaurantResponse;
import com.ndqb.foodordering.pojo.Restaurant;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface RestaurantMapper {

    @Mapping(target = "ownerName", source = "owner.user.fullName")
    RestaurantResponse toResponse(Restaurant restaurant);
}
