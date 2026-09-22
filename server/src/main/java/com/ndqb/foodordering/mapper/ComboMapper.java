package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.ComboResponse;
import com.ndqb.foodordering.dto.response.ComboItemResponse;
import com.ndqb.foodordering.pojo.Combo;
import com.ndqb.foodordering.pojo.ComboItem;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.Objects;

@Mapper(componentModel = "spring", uses = DishMapper.class)
public interface ComboMapper {
    @Mapping(source = "restaurant.id", target = "restaurantId")
    @Mapping(source = "restaurant.name", target = "restaurantName")
    @Mapping(source = "comboItems", target = "items")
    @Mapping(target = "imageUrl", expression = "java(resolveImageUrl(combo))")
    @Mapping(target = "isAvailable", expression = "java(resolveAvailability(combo))")
    ComboResponse toResponse(Combo combo);

    @Mapping(source = "dish.id", target = "dishId")
    ComboItemResponse toResponse(ComboItem comboItem);

    default String resolveImageUrl(Combo combo) {
        if (combo == null || combo.getComboItems() == null) return null;
        return combo.getComboItems().stream()
                .filter(Objects::nonNull)
                .map(ComboItem::getDish)
                .filter(Objects::nonNull)
                .map(dish -> dish.getImageUrl())
                .filter(Objects::nonNull)
                .findFirst()
                .orElse(null);
    }

    default boolean resolveAvailability(Combo combo) {
        return combo != null
                && Boolean.TRUE.equals(combo.getIsActive())
                && combo.getComboItems() != null
                && !combo.getComboItems().isEmpty()
                && combo.getComboItems().stream()
                .map(ComboItem::getDish)
                .filter(Objects::nonNull)
                .allMatch(dish -> Boolean.TRUE.equals(dish.getIsAvailable()));
    }
}
