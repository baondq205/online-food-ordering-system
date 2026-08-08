package com.ndqb.foodordering.service.impl;

import java.util.List;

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

@Service
@RequiredArgsConstructor
public class ShipperServiceImpl implements ShipperService {
    private static final String LOCATION_KEY = "shipper:locations";
    private static final String HEARBEAT_KEY = "shipper:location-updated-at";

    private final StringRedisTemplate redisTemplate;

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

        long validSince = System.currentTimeMillis() - 30_000;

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
    public void markOffline(Long shipperId) {
        String id = shipperId.toString();
        redisTemplate.opsForGeo().remove(LOCATION_KEY, id);
        redisTemplate.opsForZSet().remove(HEARBEAT_KEY, id);
    }

}
