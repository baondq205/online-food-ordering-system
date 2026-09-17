package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.response.CartResponse;
import com.ndqb.foodordering.exception.*;
import com.ndqb.foodordering.mapper.CartMapper;
import com.ndqb.foodordering.pojo.*;
import com.ndqb.foodordering.repository.CartRepository;
import com.ndqb.foodordering.repository.CustomerRepository;
import com.ndqb.foodordering.repository.RestaurantRepository;
import com.ndqb.foodordering.repository.UserRepository;
import com.ndqb.foodordering.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {
    private final CartRepository cartRepository;
    private final CustomerService customerService;
    private final DishService dishService;
    private final CartItemService cartItemService;
    private final CartMapper cartMapper;
    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final CustomerRepository customerRepository;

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
    public CartResponse addOrUpdateCart(String username, Long restaurantId, Long dishId, Integer quantity) {
        Cart cart = this.getOrCreateCart(username, restaurantId);

        this.addOrUpdateItem(cart, dishId, quantity);

        Cart savedCart = cartRepository.save(cart);

        return cartMapper.toResponse(savedCart);
    }

    @Override
    @Transactional
    public void deleteCartItem(Long cartId, Long cartItemId) {
        Cart cart = this.getCartById(cartId);
        cart.getCartItems().removeIf(cartItem ->
                cartItem.getId().equals(cartItemId));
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

    private void addOrUpdateItem(Cart cart, Long dishId, Integer quantity) {
        cart.getCartItems().stream()
                .filter(cartItem -> cartItem.getDish().getId().equals(dishId))
                .findFirst()
                .ifPresentOrElse(cartItem -> {
                            if (quantity == 0) {
                                cart.getCartItems().remove(cartItem);
                                cartRepository.save(cart);
                            }
                            cartItem.setQuantity(quantity);
                            },
                        () -> {
                            Dish dish = dishService.getDishById(dishId);
                            CartItem newItem = cartItemService.addCartItemToCart(dish, cart, quantity);
                            cart.getCartItems().add(newItem);
                        });
    }

    @Override
    @Transactional
    public CartResponse updateCart(String username, Long cartId, Long dishId, Integer quantity) {
        Cart cart = cartRepository.findById(cartId)
                .orElseThrow(() -> new CartNotFoundException("Giỏ hàng không tồn tại"));
        if (isOwnerCart(username, cart)) {
            throw new ForbiddenExcepition("Giỏ hàng không thuộc sỡ hữu của khách hàng này");
        }
        this.addOrUpdateItem(cart, dishId, quantity);
        return cartMapper.toResponse(cart);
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
        Cart cart= cartRepository.findById(cartId)
                .orElseThrow(() -> new CartNotFoundException("Giỏ hàng không tồn tại"));

        if (isOwnerCart(username, cart)) {
            throw new ForbiddenExcepition("Giỏ hàng không thuộc sỡ hữu của khách hàng này");
        }

        cartRepository.delete(cart);
    }

    private boolean isOwnerCart(String username, Cart cart) {
        Customer customer = customerRepository.findByUser_Username(username)
                .orElseThrow(() -> new CustomerNotFoundException("Khách hàng không tồn tại"));

        List<Cart> customerCarts = customer.getCarts();
        return !customerCarts.contains(cart);
    }
}
