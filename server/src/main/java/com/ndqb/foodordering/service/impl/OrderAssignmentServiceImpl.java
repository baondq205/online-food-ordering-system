package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.response.OrderResponse;
import com.ndqb.foodordering.mapper.OrderMapper;
import com.ndqb.foodordering.pojo.Order;
import com.ndqb.foodordering.pojo.Shipper;
import com.ndqb.foodordering.repository.OrderRepository;
import com.ndqb.foodordering.repository.ShipperRepository;
import com.ndqb.foodordering.service.OrderAssignmentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderAssignmentServiceImpl implements OrderAssignmentService {

    private static final String QUEUE_KEY_PREFIX = "order:shipper-queue:";
    private static final long QUEUE_TTL_MINUTES = 10;

    private final StringRedisTemplate redisTemplate;
    private final SimpMessagingTemplate messagingTemplate;
    private final OrderRepository orderRepository;
    private final ShipperRepository shipperRepository;
    private final OrderMapper orderMapper;

    @Override
    public void initiateShipperAssignment(Long orderId, List<Long> shipperIds) {
        if (shipperIds == null || shipperIds.isEmpty()) {
            log.warn("Không tìm được shipper nào gần đơn hàng #{}", orderId);
            notifyMerchantNoShipper(orderId);
            return;
        }

        String queueKey = QUEUE_KEY_PREFIX + orderId;

        // Lưu toàn bộ danh sách shipper vào Redis List (skip shipper đầu tiên — sẽ gửi ngay)
        for (int i = 1; i < shipperIds.size(); i++) {
            redisTemplate.opsForList().rightPush(queueKey, shipperIds.get(i).toString());
        }
        redisTemplate.expire(queueKey, QUEUE_TTL_MINUTES, TimeUnit.MINUTES);

        // Gửi yêu cầu đến shipper đầu tiên ngay
        Long firstShipperId = shipperIds.get(0);
        sendShipperRequest(orderId, firstShipperId);
    }

    @Override
    public void sendRequestToNextShipper(Long orderId) {
        String queueKey = QUEUE_KEY_PREFIX + orderId;
        String nextShipperIdStr = redisTemplate.opsForList().leftPop(queueKey);

        if (nextShipperIdStr == null) {
            // Hết shipper trong queue
            log.warn("Hết shipper trong queue cho đơn hàng #{}", orderId);
            notifyMerchantNoShipper(orderId);
            return;
        }

        Long nextShipperId = Long.valueOf(nextShipperIdStr);
        sendShipperRequest(orderId, nextShipperId);
    }

    @Override
    @Transactional
    public void acceptAssignment(Long orderId, Long shipperId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Đơn hàng không tồn tại: " + orderId));

        // Kiểm tra đơn chưa bị gán bởi shipper khác (tránh race condition)
        if (order.getShipper() != null) {
            log.warn("Đơn hàng #{} đã được gán shipper khác", orderId);
            return;
        }

        Shipper shipper = shipperRepository.findById(shipperId)
                .orElseThrow(() -> new RuntimeException("Shipper không tồn tại: " + shipperId));

        order.setShipper(shipper);
        Order saved = orderRepository.save(order);

        // Xóa queue Redis
        redisTemplate.delete(QUEUE_KEY_PREFIX + orderId);

        // Thông báo cho Merchant và Customer qua WebSocket
        OrderResponse response = orderMapper.toResponse(saved);
        broadcastOrderUpdate(orderId, response, "SHIPPER_ASSIGNED");

        log.info("Đã gán Shipper #{} cho đơn hàng #{}", shipperId, orderId);
    }

    @Override
    public void declineAssignment(Long orderId, Long shipperId) {
        log.info("Shipper #{} từ chối đơn hàng #{}, tìm shipper tiếp theo...", shipperId, orderId);
        sendRequestToNextShipper(orderId);
    }

    // --------------- PRIVATE HELPERS ---------------

    private void sendShipperRequest(Long orderId, Long shipperId) {
        log.info("Gửi yêu cầu nhận đơn #{} đến Shipper #{}", orderId, shipperId);

        Map<String, Object> payload = new HashMap<>();
        payload.put("type", "NEW_ORDER_REQUEST");
        payload.put("orderId", orderId);
        payload.put("message", "Bạn có đơn hàng mới. Nhận đơn không?");

        // Gửi đến topic riêng của shipper đó
        messagingTemplate.convertAndSend("/topic/shipper/" + shipperId, (Object) payload);
    }

    private void notifyMerchantNoShipper(Long orderId) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("type", "NO_SHIPPER_AVAILABLE");
        payload.put("orderId", orderId);
        payload.put("message", "Không tìm được shipper nào trong khu vực 2km");

        // Merchant subscribe vào /topic/order/{orderId}
        messagingTemplate.convertAndSend("/topic/order/" + orderId, (Object) payload);
    }

    private void broadcastOrderUpdate(Long orderId, OrderResponse response, String type) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("type", type);
        payload.put("orderId", orderId);
        payload.put("order", response);

        // Broadcast cho tất cả người quan tâm đến đơn này
        messagingTemplate.convertAndSend("/topic/order/" + orderId, (Object) payload);
    }
}
