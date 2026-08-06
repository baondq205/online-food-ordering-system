package com.ndqb.foodordering.service.impl;

import org.hibernate.boot.model.naming.IllegalIdentifierException;
import org.springframework.stereotype.Service;

import com.ndqb.foodordering.dto.request.DeliveryRouteRequest;
import com.ndqb.foodordering.dto.response.Coordinate;
import com.ndqb.foodordering.dto.response.DeliveryRouteResponse;
import com.ndqb.foodordering.dto.response.GoogleRouteResult;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.exception.RestaurantNotFoundException;
import com.ndqb.foodordering.pojo.Restaurant;
import com.ndqb.foodordering.repository.RestaurantRepository;
import com.ndqb.foodordering.service.DeliveryService;
import com.ndqb.foodordering.service.GoogleRoutesService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DeliveryServiceImpl implements DeliveryService {

    private final RestaurantRepository restaurantRepository;
    private final GoogleRoutesService googleRoutesService;

    @Override
    public DeliveryRouteResponse caculateDeliveryRoute(DeliveryRouteRequest request) {
        Restaurant restaurant = findRestaurant(request.getRestaurantId());

        Coordinate restaurantLocation = getRestaurantLocation(restaurant);

        GoogleRouteResult routeResult = googleRoutesService.caculateRoute(restaurantLocation, request.getCustomerLocation());

        return buildResponse(
                restaurant,
                restaurantLocation,
                request.getCustomerLocation(),
                routeResult
        );
    }

    private Restaurant findRestaurant(Long restaurantId) {
        if (restaurantId == null) {
            throw new IllegalIdentifierException("Id nhà hàng không được để trống");
        }
        return restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new RestaurantNotFoundException("Không tìm thấy nhà hàng"));
    }

    private Coordinate getRestaurantLocation(Restaurant restaurant) {
        if (restaurant.getLatitude() == null || restaurant.getLongitude() == null) {
            throw new ResourceNotFoundException("Không tìm thấy vị trí nhà hàng");
        }

        return new Coordinate(
                restaurant.getLatitude().doubleValue(),
                restaurant.getLongitude().doubleValue());
    }

    private DeliveryRouteResponse buildResponse(
            Restaurant restaurant,
            Coordinate restaurantLocation,
            Coordinate customerLocation,
            GoogleRouteResult routeResult) {
        return new DeliveryRouteResponse(
                restaurant.getId(),
                restaurant.getName(),
                restaurantLocation,
                customerLocation,
                routeResult.getDistanceMeters(),
                routeResult.getDurationSeconds(),
                routeResult.getEncodedPolyline());
    }

}
