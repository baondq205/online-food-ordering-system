package com.ndqb.foodordering.service.impl;

import java.util.List;
import java.util.Set;
import com.ndqb.foodordering.dto.response.ShipperLocationResponse;
import org.springframework.dao.DataAccessException;
import java.math.BigDecimal;

import com.ndqb.foodordering.dto.request.ShipperRequest;
import com.ndqb.foodordering.dto.response.ShipperResponse;
import com.ndqb.foodordering.dto.response.ShipperIncomeResponse;
import com.ndqb.foodordering.enums.OrderStatus;
import com.ndqb.foodordering.enums.ShipperStatus;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.mapper.ShipperMapper;
import com.ndqb.foodordering.pojo.Shipper;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.repository.ShipperRepository;
import com.ndqb.foodordering.repository.OrderRepository;
import com.ndqb.foodordering.repository.ShipperRatingRepository;
import com.ndqb.foodordering.service.CloudinaryService;
import com.ndqb.foodordering.service.RoleService;
import com.ndqb.foodordering.service.UserService;
import org.springframework.data.geo.Distance;
import org.springframework.data.geo.GeoResult;
import org.springframework.data.geo.GeoResults;
import org.springframework.data.geo.Metrics;
import org.springframework.data.geo.Point;
import org.springframework.data.redis.connection.RedisGeoCommands;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.domain.geo.GeoReference;
import org.springframework.stereotype.Service;

import com.ndqb.foodordering.service.ShipperService;

import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class ShipperServiceImpl implements ShipperService {
    private static final String LOCATION_KEY = "shipper:locations";
    private static final String HEARBEAT_KEY = "shipper:location-updated-at";

    private final StringRedisTemplate redisTemplate;
    private final UserService userService;
    private final RoleService roleService;
    private final CloudinaryService cloudinaryService;
    private final ShipperRepository shipperRepository;
    private final OrderRepository orderRepository;
    private final ShipperMapper shipperMapper;
    private final ShipperRatingRepository shipperRatingRepository;

    @Override
    @Transactional
    public ShipperResponse registerShipper(String username, ShipperRequest shipperRequest, MultipartFile avatar) {
        User user =  userService.getUserEntityByUsername(username);
        user.getRoles().add(roleService.getRoleByName("SHIPPER"));
        user.setAddress(shipperRequest.getAddress());
        if (avatar != null && !avatar.isEmpty()) {
            try {
                user.setAvatar(cloudinaryService.upLoadImage(avatar));
            } catch (Exception exception) {
                throw new RuntimeException("Không thể tải ảnh đại diện", exception);
            }
        }

        Shipper shipper = new Shipper();
        shipper.setUser(user);
        shipper.setCccd(shipperRequest.getCccd());
        shipper.setPlateNumber(shipperRequest.getPlateNumber());

        shipper = shipperRepository.save(shipper);
        ShipperResponse response = shipperMapper.toResponse(shipper);
        Double avg = shipperRatingRepository.getAverageRatingByShipperId(shipper.getId());
        response.setAverageRating(avg == null ? null : Math.round(avg * 10.0) / 10.0);
        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ShipperResponse> getShippers() {
        return shipperRepository.findAll().stream()
                .map(shipper -> {
                    ShipperResponse r = shipperMapper.toResponse(shipper);
                    Double avg = shipperRatingRepository.getAverageRatingByShipperId(shipper.getId());
                    r.setAverageRating(avg == null ? null : Math.round(avg * 10.0) / 10.0);
                    return r;
                })
                .toList();
    }

    @Override
    @Transactional
    public ShipperResponse updateApproval(Long id) {
        Shipper shipper = shipperRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Shipper không tồn tại"));
        shipper.setIsActive(!shipper.getIsActive());
        Shipper saved = shipperRepository.save(shipper);
        ShipperResponse response = shipperMapper.toResponse(saved);
        Double avg = shipperRatingRepository.getAverageRatingByShipperId(saved.getId());
        response.setAverageRating(avg == null ? null : Math.round(avg * 10.0) / 10.0);
        return response;
    }

    @Override
    public ShipperLocationResponse getLocation(Long shipperId) {
        if (shipperId == null) return null;
        try {
            String id = shipperId.toString();
            Double updatedAt = redisTemplate.opsForZSet().score(HEARBEAT_KEY, id);
            if (updatedAt == null || System.currentTimeMillis() - updatedAt > 120_000) return null;
            List<Point> positions = redisTemplate.opsForGeo().position(LOCATION_KEY, id);
            if (positions == null || positions.isEmpty() || positions.get(0) == null) return null;
            Point point = positions.get(0);
            return new ShipperLocationResponse(point.getY(), point.getX(), updatedAt.longValue());
        } catch (DataAccessException unavailable) {
            return null;
        }
    }

    @Override
    public void updateLocation(Long shipperId, double latitude, double longitude) {
        String id = shipperId.toString();

        redisTemplate.opsForGeo().add(
                LOCATION_KEY,
                new Point(longitude, latitude),
                id);

        redisTemplate.opsForZSet().add(
                HEARBEAT_KEY,
                id,
                System.currentTimeMillis());
    }

    @Override
    public List<Long> findNearByAvailableShippers(double restaurantLatitude, double restaurantLongitude, double radiusKm) {
        GeoResults<RedisGeoCommands.GeoLocation<String>> results = 
            redisTemplate.opsForGeo().search(
                LOCATION_KEY,
                GeoReference.fromCoordinate(new Point(restaurantLongitude, restaurantLatitude)),
                new Distance(radiusKm, Metrics.KILOMETERS),
                RedisGeoCommands.GeoSearchCommandArgs.newGeoSearchArgs()
                                    .includeDistance()
                                    .sortAscending()
                                    .limit(30)
            );
        if (results == null) return List.of();

        long validSince = System.currentTimeMillis() - 300_000;

        return results.getContent().stream()
            .map(GeoResult::getContent)
            .map(RedisGeoCommands.GeoLocation::getName)
            .filter(id -> {
                Double lastUpdated = redisTemplate.opsForZSet()
                    .score(HEARBEAT_KEY, id);
                    return lastUpdated != null && lastUpdated >= validSince;
            })
            .map(Long::valueOf)
            .toList();
        
    }

    @Override
    @Transactional
    public ShipperResponse updateStatus(Long shipperId, String status) {
        Shipper shipper = shipperRepository.findById(shipperId)
                        .orElseThrow(() -> new ResourceNotFoundException("Tài xế không tồn tại"));
        shipper.setStatus(ShipperStatus.valueOf(status));
        String id = shipperId.toString();
        redisTemplate.opsForGeo().remove(LOCATION_KEY, id);
        redisTemplate.opsForZSet().remove(HEARBEAT_KEY, id);
        Shipper saved = shipperRepository.save(shipper);
        ShipperResponse response = shipperMapper.toResponse(saved);
        Double avg = shipperRatingRepository.getAverageRatingByShipperId(saved.getId());
        response.setAverageRating(avg == null ? null : Math.round(avg * 10.0) / 10.0);
        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public ShipperResponse getCurrentShipper(String username) {
        User user = userService.getUserEntityByUsername(username);
        Shipper shipper = shipperRepository.findById(user.getId()).orElse(null);
        if (shipper != null) {
            ShipperResponse response = shipperMapper.toResponse(shipper);
            Double avg = shipperRatingRepository.getAverageRatingByShipperId(shipper.getId());
            response.setAverageRating(avg == null ? null : Math.round(avg * 10.0) / 10.0);
            return response;
        }
        ShipperResponse response = new ShipperResponse();
        response.setUser(userService.getUserByUsername(username));
        return response;
    }

    @Override
    @Transactional
    public ShipperResponse updateAvatar(String username, MultipartFile avatar) {
        if (avatar == null || avatar.isEmpty()) {
            throw new IllegalArgumentException("Vui lòng chọn ảnh đại diện");
        }

        String contentType = avatar.getContentType();
        Set<String> allowedTypes = Set.of("image/jpeg", "image/png", "image/webp");
        if (contentType == null || !allowedTypes.contains(contentType.toLowerCase())) {
            throw new IllegalArgumentException("Ảnh đại diện phải có định dạng JPG, PNG hoặc WebP");
        }
        if (avatar.getSize() > 5L * 1024 * 1024) {
            throw new IllegalArgumentException("Ảnh đại diện không được vượt quá 5 MB");
        }

        User user = userService.getUserEntityByUsername(username);
        Shipper shipper = shipperRepository.findById(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Tài xế không tồn tại"));
        try {
            user.setAvatar(cloudinaryService.upLoadImage(avatar));
        } catch (Exception exception) {
            throw new RuntimeException("Không thể tải ảnh đại diện", exception);
        }

        ShipperResponse response = shipperMapper.toResponse(shipper);
        Double avg = shipperRatingRepository.getAverageRatingByShipperId(shipper.getId());
        response.setAverageRating(avg == null ? null : Math.round(avg * 10.0) / 10.0);
        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public ShipperIncomeResponse getIncome(String username) {
        User user = userService.getUserEntityByUsername(username);
        long completedDeliveries =
                orderRepository.countByShipper_IdAndStatus(user.getId(), OrderStatus.COMPLETED);
        BigDecimal totalIncome = orderRepository.sumDeliveryFeeByShipperIdAndStatus(
                user.getId(), OrderStatus.COMPLETED);

        return new ShipperIncomeResponse(completedDeliveries, totalIncome);
    }
}
