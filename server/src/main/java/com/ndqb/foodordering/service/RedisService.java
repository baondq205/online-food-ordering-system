package com.ndqb.foodordering.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
public class RedisService {
    private final RedisTemplate<String, Object> redisTemplate;

    private final StringRedisTemplate stringRedisTemplate;

    public void set(String key, Object value) {
        redisTemplate.opsForValue().set(key, value);
    }

    public void setWithTTL(String key, Object value, long timeout, TimeUnit timeUnit) {
        redisTemplate.opsForValue().set(
                key,
                value,
                Duration.of(timeout, timeUnit.toChronoUnit())
        );
    }

    public Object get(String key) {
        return redisTemplate.opsForValue().get(key);
    }

    public Boolean delete(String key) {
        return redisTemplate.delete(key);
    }

    public long incrementHashValue(String key, String hashKey, long delta) {
        Long newValue = stringRedisTemplate.opsForHash()
                .increment(key, hashKey, delta);
        return newValue == null ? delta : newValue;
    }

    public Map<Object, Object> getHashEntries(String key) {
        return stringRedisTemplate.opsForHash().entries(key);
    }

    public Boolean expire(String key, long timeout, TimeUnit timeUnit) {
        return stringRedisTemplate.expire(
                key,
                Duration.of(timeout, timeUnit.toChronoUnit())
        );
    }

}
