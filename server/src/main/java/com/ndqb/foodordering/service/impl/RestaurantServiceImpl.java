package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.RestaurantRequest;
import com.ndqb.foodordering.dto.response.RestaurantResponse;
import com.ndqb.foodordering.enums.ApprovalStatus;
import com.ndqb.foodordering.mapper.RestaurantMapper;
import com.ndqb.foodordering.pojo.Merchant;
import com.ndqb.foodordering.pojo.Restaurant;
import com.ndqb.foodordering.repository.RestaurantRepository;
import com.ndqb.foodordering.service.MerchantService;
import com.ndqb.foodordering.service.RestaurantService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class RestaurantServiceImpl implements RestaurantService {

    private final RestaurantRepository restaurantRepository;
    private final MerchantService merchantService;
    private final RestaurantMapper restaurantMapper;

    @Override
    @Transactional
    public RestaurantResponse createRestaurant(RestaurantRequest request) {
        Merchant owner = merchantService.createMerchant(request.getOwner());

        Restaurant restaurant = new Restaurant();

        restaurant.setName(request.getName());
        restaurant.setStreet(request.getStreet());
        restaurant.setDistrict(request.getDistrict());
        restaurant.setCity(request.getCity());
        restaurant.setOwner(owner);
        restaurant.setApprovalStatus(ApprovalStatus.PENDING);

        restaurant = restaurantRepository.save(restaurant);
        return restaurantMapper.toResponse(restaurant);
    }
}
