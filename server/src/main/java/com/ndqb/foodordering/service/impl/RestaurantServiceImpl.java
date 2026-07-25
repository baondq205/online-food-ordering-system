package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.RestaurantRequest;
import com.ndqb.foodordering.dto.response.RestaurantResponse;
import com.ndqb.foodordering.enums.ApprovalStatus;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.mapper.RestaurantMapper;
import com.ndqb.foodordering.pojo.Merchant;
import com.ndqb.foodordering.pojo.Restaurant;
import com.ndqb.foodordering.repository.RestaurantRepository;
import com.ndqb.foodordering.service.MerchantService;
import com.ndqb.foodordering.service.RestaurantService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Date;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RestaurantServiceImpl implements RestaurantService {

    private final RestaurantRepository restaurantRepository;
    private final MerchantService merchantService;
    private final RestaurantMapper restaurantMapper;

    @Override
    public List<RestaurantResponse> getRestaurants() {
        return List.of();
    }

    @Override
    public Restaurant getRestaurantById(Integer restaurantId) {
        return restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException("Quán không tồn tại"));
    }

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

    @Override
    public RestaurantResponse approvalRestaurant(Integer restaurantId, ApprovalStatus status) {
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException("Quán không tồn tại"));
        restaurant.setApprovalStatus(status);
        if (status == ApprovalStatus.APPROVED) {
            restaurant.setCreatedAt(LocalDate.now());
        }

        Restaurant savedRestaurant = restaurantRepository.save(restaurant);
        return restaurantMapper.toResponse(savedRestaurant);
    }
}
