package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.RegisterRestaurantRequest;
import com.ndqb.foodordering.dto.response.RestaurantResponse;
import com.ndqb.foodordering.enums.ApprovalStatus;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.exception.RestaurantNotFoundException;
import com.ndqb.foodordering.mapper.RestaurantMapper;
import com.ndqb.foodordering.pojo.Merchant;
import com.ndqb.foodordering.pojo.Restaurant;
import com.ndqb.foodordering.repository.RestaurantRepository;
import com.ndqb.foodordering.repository.specification.RestaurantSpecification;
import com.ndqb.foodordering.service.MerchantService;
import com.ndqb.foodordering.service.RestaurantService;
import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.Map;

import com.ndqb.foodordering.dto.request.RestaurantUpdateRequest;
import com.ndqb.foodordering.service.CloudinaryService;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class RestaurantServiceImpl implements RestaurantService {

    private final RestaurantRepository restaurantRepository;
    private final MerchantService merchantService;
    private final RestaurantMapper restaurantMapper;
    private final CloudinaryService cloudinaryService;

    @Override
    @Transactional(readOnly = true)
    public Page<RestaurantResponse> getRestaurants(Map<String, String> params, Pageable pageable) {
        Specification<Restaurant> spec = RestaurantSpecification.getRestaurants(params);
        return restaurantRepository.findAll(spec, pageable)
                .map(restaurantMapper::toResponse);
    }

    @Override
    public Restaurant getRestaurantById(Long restaurantId) {
        return restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new RestaurantNotFoundException("Quán không tồn tại"));
    }

    @Override
    @Transactional
    public RestaurantResponse getRestaurantId(Long id) {
        Restaurant restaurant = restaurantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quán không tồn tại"));
        return restaurantMapper.toResponse(restaurant);
    }

    @Override
    @Transactional
    public RestaurantResponse createRestaurant(RegisterRestaurantRequest request) {
        return createRestaurant(request, null);
    }

    @Override
    @Transactional
    public RestaurantResponse createRestaurant(RegisterRestaurantRequest request, MultipartFile image) {
        Merchant owner = merchantService.createMerchant(request.getOwner());
        Restaurant restaurant = restaurantMapper.toEntity(request, owner);

        if (image != null && !image.isEmpty()) {
            try {
                restaurant.setImageUrl(cloudinaryService.upLoadImage(image));
            } catch (Exception exception) {
                throw new RuntimeException("Không thể tải ảnh đại diện quán ăn", exception);
            }
        }

        return restaurantMapper.toResponse(restaurantRepository.save(restaurant));
    }

    @Override
    @Transactional
    public RestaurantResponse approvalRestaurant(Long restaurantId, String status) {
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new RestaurantNotFoundException("Quán không tồn tại"));
        restaurant.setApprovalStatus(ApprovalStatus.valueOf(status));
        if (ApprovalStatus.valueOf(status) == ApprovalStatus.APPROVED) {
            restaurant.setCreatedAt(LocalDate.now());
        }
        return restaurantMapper.toResponse(restaurant);
    }

    @Override
    @Transactional
    public RestaurantResponse getRestaurantByUsername(String username) {
        Restaurant restaurant = restaurantRepository.findByOwner_User_Username(username)
                .orElseThrow(() -> new RestaurantNotFoundException("Quán không tồn tại"));
        return restaurantMapper.toResponse(restaurant);
    }

    @Override
    @Transactional
    public RestaurantResponse updateRestaurant(String username, RestaurantUpdateRequest request, MultipartFile image) {
        Restaurant restaurant = restaurantRepository.findByOwner_User_Username(username)
                .orElseThrow(() -> new RestaurantNotFoundException("Quán không tồn tại"));

        if (request != null) {
            if (request.getName() != null && !request.getName().isBlank()) {
                restaurant.setName(request.getName().trim());
            }
            if (request.getAddress() != null && !request.getAddress().isBlank()) {
                restaurant.setAddress(request.getAddress().trim());
            }
            if (request.getLatitude() != null) {
                restaurant.setLatitude(request.getLatitude());
            }
            if (request.getLongitude() != null) {
                restaurant.setLongitude(request.getLongitude());
            }
            if (request.getIsOpen() != null) {
                restaurant.setIsOpen(request.getIsOpen());
            }
        }

        if (image != null && !image.isEmpty()) {
            try {
                restaurant.setImageUrl(cloudinaryService.upLoadImage(image));
            } catch (Exception exception) {
                throw new RuntimeException("Không thể tải ảnh đại diện quán ăn", exception);
            }
        }

        return restaurantMapper.toResponse(restaurantRepository.save(restaurant));
    }

    @Override
    @Transactional
    public RestaurantResponse updateStatus(String username, Boolean isOpen) {
        Restaurant restaurant = restaurantRepository.findByOwner_User_Username(username)
                .orElseThrow(() -> new RestaurantNotFoundException("Quán không tồn tại"));

        restaurant.setIsOpen(Boolean.TRUE.equals(isOpen));
        return restaurantMapper.toResponse(restaurantRepository.save(restaurant));
    }
}
