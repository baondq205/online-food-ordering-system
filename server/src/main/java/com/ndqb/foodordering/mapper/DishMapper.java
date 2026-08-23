package com.ndqb.foodordering.mapper;

import com.ndqb.foodordering.dto.response.DishResponse;
import com.ndqb.foodordering.dto.response.MenuCategoryResponse;
import com.ndqb.foodordering.pojo.Dish;
import com.ndqb.foodordering.pojo.FoodReview;
import com.ndqb.foodordering.pojo.OrderDetail;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Objects;

@Mapper(componentModel = "spring", uses = {MenuCategoryMapper.class})
public interface DishMapper {

    @Mapping(target = "rating", expression = "java(calculateRating(dish))")
    DishResponse toResponse(Dish dish);

    default BigDecimal calculateRating(Dish dish) {
        if (dish == null || dish.getOrderDetails() == null || dish.getOrderDetails().isEmpty()) {
            return null;
        }

        List<Short> ratings = dish.getOrderDetails().stream()
                .filter(Objects::nonNull)
                .map(OrderDetail::getFoodReview)
                .filter(Objects::nonNull)
                .map(FoodReview::getRating)
                .filter(Objects::nonNull)
                .toList();

        if (ratings.isEmpty()) {
            return null;
        }

        double average = ratings.stream()
                .mapToInt(Short::intValue)
                .average()
                .orElse(0.0);

        return BigDecimal.valueOf(average).setScale(1, RoundingMode.HALF_UP);
    }
}
