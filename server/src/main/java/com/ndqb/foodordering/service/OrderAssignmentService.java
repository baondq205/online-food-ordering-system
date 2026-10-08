package com.ndqb.foodordering.service;

import java.util.List;

public interface OrderAssignmentService {

    void initiateShipperAssignment(Long orderId, List<Long> shipperIds);

    void sendRequestToNextShipper(Long orderId);

    void acceptAssignment(Long orderId, Long shipperId);

    void declineAssignment(Long orderId, Long shipperId);
}
