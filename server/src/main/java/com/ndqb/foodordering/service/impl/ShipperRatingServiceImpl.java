package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.ShipperRatingRequest;
import com.ndqb.foodordering.dto.response.ShipperRatingResponse;
import com.ndqb.foodordering.dto.response.ShipperRatingSummaryResponse;
import com.ndqb.foodordering.enums.OrderStatus;
import com.ndqb.foodordering.exception.ForbiddenExcepition;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.mapper.ShipperRatingMapper;
import com.ndqb.foodordering.pojo.Order;
import com.ndqb.foodordering.pojo.ShipperRating;
import com.ndqb.foodordering.repository.OrderRepository;
import com.ndqb.foodordering.repository.ShipperRatingRepository;
import com.ndqb.foodordering.service.ShipperRatingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ShipperRatingServiceImpl implements ShipperRatingService {

    private final ShipperRatingRepository shipperRatingRepository;
    private final OrderRepository orderRepository;
    private final ShipperRatingMapper shipperRatingMapper;

    @Override
    @Transactional
    public ShipperRatingResponse rateShipper(Long orderId, String customerUsername, ShipperRatingRequest request) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Đơn hàng không tồn tại: " + orderId));

        if (order.getCustomer() == null ||
                order.getCustomer().getUser() == null ||
                !order.getCustomer().getUser().getUsername().equals(customerUsername)) {
            throw new ForbiddenExcepition("Bạn không có quyền đánh giá đơn hàng này");
        }

        if (order.getStatus() != OrderStatus.COMPLETED) {
            throw new IllegalStateException("Chỉ có thể đánh giá tài xế khi đơn hàng đã hoàn thành (COMPLETED)");
        }

        if (order.getShipper() == null) {
            throw new IllegalStateException("Đơn hàng chưa có tài xế phụ trách");
        }

        ShipperRating rating = shipperRatingRepository.findByOrderId(orderId).orElse(null);
        if (rating == null) {
            rating = new ShipperRating();
            rating.setOrder(order);
            rating.setCreatedAt(LocalDateTime.now());
        }

        rating.setRating(request.getRating());
        rating.setComment(request.getComment() != null ? request.getComment().trim() : null);

        ShipperRating saved = shipperRatingRepository.save(rating);
        log.info("Khách hàng {} đã đánh giá {} sao cho tài xế của đơn #{}", customerUsername, request.getRating(), orderId);
        return shipperRatingMapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public ShipperRatingResponse getRatingByOrderId(Long orderId) {
        return shipperRatingRepository.findByOrderId(orderId)
                .map(shipperRatingMapper::toResponse)
                .orElse(null);
    }

    @Override
    @Transactional(readOnly = true)
    public ShipperRatingSummaryResponse getShipperRatingSummary(Long shipperId) {
        Double avg = shipperRatingRepository.getAverageRatingByShipperId(shipperId);
        Long total = shipperRatingRepository.countByOrder_Shipper_Id(shipperId);

        Double roundedAvg = 5.0;
        if (avg != null && total != null && total > 0) {
            roundedAvg = BigDecimal.valueOf(avg)
                    .setScale(1, RoundingMode.HALF_UP)
                    .doubleValue();
        }

        List<ShipperRating> ratings = shipperRatingRepository.findByOrder_Shipper_IdOrderByCreatedAtDesc(shipperId);
        List<ShipperRatingResponse> reviews = ratings.stream()
                .map(shipperRatingMapper::toResponse)
                .toList();

        return new ShipperRatingSummaryResponse(shipperId, roundedAvg, total != null ? total : 0L, reviews);
    }
}
