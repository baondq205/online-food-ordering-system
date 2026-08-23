package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.MenuCategoryResponse;
import com.ndqb.foodordering.pojo.MenuCategory;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface MenuCategoryMapper {
    @Mapping(source = "restaurant.name", target = "restaurantName")
    @Mapping(source = "restaurant.id", target = "restaurantId")
    MenuCategoryResponse toResponse(MenuCategory menuCategory);
}
