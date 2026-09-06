package com.ndqb.foodordering.service;

import java.util.List;

public interface OrderAssignmentService {

    /**
     * Khởi tạo queue shipper cho đơn hàng và gửi yêu cầu đến shipper đầu tiên qua WebSocket.
     *
     * @param orderId    ID đơn hàng
     * @param shipperIds Danh sách shipper gần nhất (đã sắp xếp theo khoảng cách)
     */
    void initiateShipperAssignment(Long orderId, List<Long> shipperIds);

    /**
     * Lấy shipper tiếp theo từ Redis queue và gửi yêu cầu qua WebSocket.
     * Nếu hết queue → thông báo cho Merchant.
     *
     * @param orderId ID đơn hàng
     */
    void sendRequestToNextShipper(Long orderId);

    /**
     * Shipper chấp nhận đơn hàng: gán shipper vào order, xóa queue, notify Merchant & Customer.
     *
     * @param orderId   ID đơn hàng
     * @param shipperId ID shipper nhận đơn
     */
    void acceptAssignment(Long orderId, Long shipperId);

    /**
     * Shipper từ chối đơn hàng: chuyển sang shipper tiếp theo trong queue.
     *
     * @param orderId   ID đơn hàng
     * @param shipperId ID shipper từ chối
     */
    void declineAssignment(Long orderId, Long shipperId);
}
