package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.response.CartResponse;
import com.ndqb.foodordering.enums.ItemType;
import com.ndqb.foodordering.exception.CartNotFoundException;
import com.ndqb.foodordering.exception.CustomerNotFoundException;
import com.ndqb.foodordering.exception.ForbiddenExcepition;
import com.ndqb.foodordering.exception.RestaurantNotFoundException;
import com.ndqb.foodordering.mapper.CartMapper;
import com.ndqb.foodordering.pojo.Cart;
import com.ndqb.foodordering.pojo.CartItem;
import com.ndqb.foodordering.pojo.Customer;
import com.ndqb.foodordering.pojo.Restaurant;
import com.ndqb.foodordering.repository.CartRepository;
import com.ndqb.foodordering.repository.CustomerRepository;
import com.ndqb.foodordering.repository.RestaurantRepository;
import com.ndqb.foodordering.service.CartService;
import com.ndqb.foodordering.service.OrderItemStrategy;
import com.ndqb.foodordering.service.OrderItemStrategyRegistry;
import com.ndqb.foodordering.service.OrderableItem;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {
    private final CartRepository cartRepository;
    private final CartMapper cartMapper;
    private final RestaurantRepository restaurantRepository;
    private final CustomerRepository customerRepository;
    private final OrderItemStrategyRegistry strategyRegistry;

    @Override
    @Transactional
    public List<CartResponse> getCartsByCustomer(Customer customer) {
        List<Cart> carts = cartRepository.findByCustomerId(customer.getId());
        return carts.stream().map(cartMapper::toResponse).toList();
    }

    @Override
    public Cart getCartById(Long cartId) {
        return cartRepository.findById(cartId)
                .orElseThrow(() -> new CartNotFoundException("Giỏ hàng không tồn tại"));
    }

    @Override
    public Cart getCartByUsername(String username) {
        return cartRepository.findByCustomer_User_Username(username)
                .orElseThrow(() -> new CartNotFoundException("Giỏ hàng không tồn tại"));
    }

    @Override
    @Transactional
    public CartResponse addOrUpdateCart(
            String username,
            Long restaurantId,
            ItemType itemType,
            Long itemId,
            Integer quantity
    ) {
        OrderItemStrategy strategy = strategyRegistry.get(itemType);
        OrderableItem item = strategy.findItem(itemId);
        validateItemRestaurant(strategy, item, restaurantId);

        Cart cart = getOrCreateCart(username, restaurantId);
        addOrUpdateItem(cart, strategy, item, itemId, quantity);

        return cartMapper.toResponse(cartRepository.save(cart));
    }

    @Override
    @Transactional
    public void deleteCartItem(Long cartId, Long cartItemId) {
        Cart cart = getCartById(cartId);
        cart.getCartItems().removeIf(cartItem -> cartItem.getId().equals(cartItemId));
        if (cart.getCartItems().isEmpty()) {
            cartRepository.delete(cart);
        }
    }

    private Cart getOrCreateCart(String username, Long restaurantId) {
        Customer customer = customerRepository.findByUser_Username(username)
                .orElseThrow(() -> new CustomerNotFoundException("Khách hàng không tồn tại"));

        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new RestaurantNotFoundException("Quán ăn không tồn tại"));

        return cartRepository.findByCustomerIdAndRestaurantId(customer.getId(), restaurantId)
                .orElseGet(() -> {
                    Cart newCart = new Cart();
                    newCart.setCustomer(customer);
                    newCart.setRestaurant(restaurant);
                    return cartRepository.save(newCart);
                });
    }

    private void addOrUpdateItem(
            Cart cart,
            OrderItemStrategy strategy,
            OrderableItem item,
            Long itemId,
            Integer quantity
    ) {
        cart.getCartItems().stream()
                .filter(cartItem -> strategy.matches(cartItem, itemId))
                .findFirst()
                .ifPresentOrElse(
                        cartItem -> updateQuantity(cart, cartItem, quantity),
                        () -> addItem(cart, strategy, item, quantity)
                );
    }

    private void updateQuantity(Cart cart, CartItem cartItem, Integer quantity) {
        if (quantity <= 0) {
            cart.getCartItems().remove(cartItem);
            return;
        }
        cartItem.setQuantity(quantity);
    }

    private void addItem(
            Cart cart,
            OrderItemStrategy strategy,
            OrderableItem item,
            Integer quantity
    ) {
        if (quantity <= 0) {
            return;
        }

        CartItem cartItem = new CartItem();
        cartItem.setCart(cart);
        cartItem.setQuantity(quantity);
        strategy.attachToCartItem(cartItem, item);
        cart.getCartItems().add(cartItem);
    }

    @Override
    @Transactional
    public CartResponse updateCart(
            String username,
            Long cartId,
            ItemType itemType,
            Long itemId,
            Integer quantity
    ) {
        Cart cart = cartRepository.findById(cartId)
                .orElseThrow(() -> new CartNotFoundException("Giỏ hàng không tồn tại"));
        if (isOwnerCart(username, cart)) {
            throw new ForbiddenExcepition("Giỏ hàng không thuộc sở hữu của khách hàng này");
        }

        OrderItemStrategy strategy = strategyRegistry.get(itemType);
        OrderableItem item = strategy.findItem(itemId);
        validateItemRestaurant(strategy, item, cart.getRestaurant().getId());
        addOrUpdateItem(cart, strategy, item, itemId, quantity);

        return cartMapper.toResponse(cartRepository.save(cart));
    }

    @Override
    public void deleteAllCart(String username) {
        Customer customer = customerRepository.findByUser_Username(username)
                .orElseThrow(() -> new CustomerNotFoundException("Khách hàng không tồn tại"));
        List<Cart> carts = cartRepository.findByCustomerId(customer.getId());
        cartRepository.deleteAll(carts);
    }

    @Override
    @Transactional
    public void deleteCart(String username, Long cartId) {
        Cart cart = cartRepository.findById(cartId)
                .orElseThrow(() -> new CartNotFoundException("Giỏ hàng không tồn tại"));

        if (isOwnerCart(username, cart)) {
            throw new ForbiddenExcepition("Giỏ hàng không thuộc sở hữu của khách hàng này");
        }

        cartRepository.delete(cart);
    }

    private boolean isOwnerCart(String username, Cart cart) {
        Customer customer = customerRepository.findByUser_Username(username)
                .orElseThrow(() -> new CustomerNotFoundException("Khách hàng không tồn tại"));
        return !customer.getCarts().contains(cart);
    }

    private void validateItemRestaurant(
            OrderItemStrategy strategy,
            OrderableItem item,
            Long restaurantId
    ) {
        Restaurant restaurant = strategy.getRestaurant(item);
        if (restaurant == null || !restaurant.getId().equals(restaurantId)) {
            throw new IllegalArgumentException("Sản phẩm không thuộc nhà hàng của giỏ hàng");
        }
    }
}
