package com.ndqb.foodordering.service;

import com.ndqb.foodordering.enums.ItemType;
import com.ndqb.foodordering.pojo.CartItem;
import com.ndqb.foodordering.pojo.Combo;
import com.ndqb.foodordering.pojo.ComboItem;
import com.ndqb.foodordering.pojo.Dish;
import com.ndqb.foodordering.pojo.MenuCategory;
import com.ndqb.foodordering.pojo.Order;
import com.ndqb.foodordering.pojo.OrderDetail;
import com.ndqb.foodordering.pojo.Restaurant;
import com.ndqb.foodordering.repository.ComboRepository;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

class OrderItemStrategyTest {

    @Test
    void dishStrategySupportsLegacyCartItems() {
        DishOrderItemStrategy strategy = new DishOrderItemStrategy(mock(DishService.class));
        Restaurant restaurant = new Restaurant();
        MenuCategory category = new MenuCategory();
        category.setRestaurant(restaurant);
        Dish dish = new Dish();
        dish.setId(1L);
        dish.setPrice(new BigDecimal("50000"));
        dish.setCategory(category);
        CartItem cartItem = new CartItem();
        cartItem.setDish(dish);
        cartItem.setQuantity(2);
        cartItem.setItemType(null);

        assertThat(strategy.matches(cartItem, 1L)).isTrue();
        assertThat(strategy.getRestaurant(dish)).isSameAs(restaurant);
        assertThat(strategy.getCartItemPrice(cartItem)).isEqualByComparingTo("50000");
    }

    @Test
    void comboStrategyCreatesDetailAndUpdatesContainedDishSales() {
        DishService dishService = mock(DishService.class);
        ComboOrderStrategy strategy = new ComboOrderStrategy(mock(ComboRepository.class), dishService);
        Restaurant restaurant = new Restaurant();
        Dish dish = new Dish();
        dish.setId(10L);
        Combo combo = new Combo();
        combo.setId(2L);
        combo.setName("Combo trưa");
        combo.setPrice(new BigDecimal("90000"));
        combo.setRestaurant(restaurant);
        ComboItem comboItem = new ComboItem();
        comboItem.setCombo(combo);
        comboItem.setDish(dish);
        comboItem.setQuantity(2);
        combo.setComboItems(List.of(comboItem));
        CartItem cartItem = new CartItem();
        cartItem.setCombo(combo);
        cartItem.setItemType(ItemType.COMBO);
        cartItem.setQuantity(3);

        OrderDetail detail = strategy.createOrderDetail(cartItem, new Order());
        strategy.updateQuantitySold(detail);

        assertThat(detail.getItemType()).isEqualTo(ItemType.COMBO);
        assertThat(detail.getCombo()).isSameAs(combo);
        assertThat(detail.getDish()).isNull();
        assertThat(detail.getUnitPrice()).isEqualByComparingTo("90000");
        assertThat(strategy.getRestaurant(detail)).isSameAs(restaurant);
        verify(dishService).updateQuantitySold(10L, 6);
    }
}
