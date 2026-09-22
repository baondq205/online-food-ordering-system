package com.ndqb.foodordering.service;

import com.ndqb.foodordering.enums.ItemType;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Component

public class OrderItemStrategyRegistry {
    private final Map<ItemType, OrderItemStrategy> strategies;

    public OrderItemStrategyRegistry(
            List<OrderItemStrategy> strategyList
    ) {
        strategies = strategyList.stream()
                .collect(Collectors.toMap(
                        OrderItemStrategy::getType,
                        Function.identity()
                ));
    }

    public OrderItemStrategy get(ItemType type) {
        OrderItemStrategy strategy = strategies.get(type);

        if (strategy == null) {
            throw new IllegalStateException("Không thể chọn loại sản phẩm này " + type);
        }
        return strategy;
    }
}
