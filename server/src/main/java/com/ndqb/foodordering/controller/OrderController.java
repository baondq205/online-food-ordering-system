package com.ndqb.foodordering.controller;

import java.math.BigDecimal;
import java.security.Principal;
import java.util.Map;

import com.ndqb.foodordering.aspect.annotation.CheckPermission;
import com.ndqb.foodordering.dto.request.ShipperRatingRequest;
import com.ndqb.foodordering.dto.response.ShipperRatingResponse;
import com.ndqb.foodordering.service.*;
import com.ndqb.foodordering.utils.PageableUtil;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.ndqb.foodordering.dto.request.OrderRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.OrderResponse;
import com.ndqb.foodordering.enums.OrderStatus;
import com.ndqb.foodordering.pojo.Customer;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@CrossOrigin
public class OrderController {
    private final OrderService orderService;
    private final CustomerService customerService;
    private final OrderAssignmentService orderAssignmentService;
    private final UserService userService;
    private final ShipperRatingService shipperRatingService;
    private final ShipperService shipperService;

    @GetMapping
    public ApiResponse<Page<OrderResponse>> list(@RequestParam Map<String, String> params, @RequestParam(defaultValue = "0") int page,
                                                 @RequestParam(defaultValue = "10") int size,
                                                 @RequestParam(defaultValue = "id") String sortBy,
                                                 @RequestParam(defaultValue = "desc") String sortDir) {
        Pageable pageable = PageableUtil.creatPageable(page, size, sortBy, sortDir);
        return ApiResponse.success("Tải danh sách đơn hàng thành công", orderService.getOrders(params, pageable));
    }

    @GetMapping("/{id}")
    public ApiResponse<OrderResponse> getOrderById(@PathVariable Long id) {
        return ApiResponse.success("Tải chi tiết đơn hàng thành công", orderService.getOrderById(id));
    }

    @GetMapping("/{id}/tracking")
    public ApiResponse<OrderResponse> getTracking(@PathVariable Long id, Principal principal) {
        OrderResponse order = orderService.getOrderById(id);
        Long currentUserId = principal == null
                ? null
                : userService.getUserByUsername(principal.getName()).getId();
        boolean isCustomer = java.util.Objects.equals(order.getCustomerId(), currentUserId);
        boolean isAssignedShipper = java.util.Objects.equals(order.getShipperId(), currentUserId);
        if (!isCustomer && !isAssignedShipper) {
            throw new com.ndqb.foodordering.exception.ForbiddenExcepition("Bạn không có quyền theo dõi đơn hàng này");
        }
        if (order.getShipperId() != null && order.getStatus() != OrderStatus.COMPLETED
                && order.getStatus() != OrderStatus.CANCELLED) {
            var location = shipperService.getLocation(order.getShipperId());
            if (location != null) {
                order.setShipperLatitude(location.latitude());
                order.setShipperLongitude(location.longitude());
                order.setShipperLocationUpdatedAt(location.updatedAt());
            }
        }
        return ApiResponse.success("Tải vị trí giao hàng thành công", order);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @CheckPermission({"CREATE_ORDER"})
    public ApiResponse<OrderResponse> order(@RequestBody OrderRequest request, Principal principal) {
        Customer customer = customerService.getCustomerByUserName(principal.getName()); 
        OrderResponse response = orderService.createOrder(customer.getId(), request);
        return ApiResponse.created("Đặt đơn thành công", response);
    }

    @PutMapping("/{id}/cancel")
    @CheckPermission({"CANCEL_ORDER"})
    public ApiResponse<OrderResponse> cancel(Principal principal, @PathVariable Long id) {
        Customer customer = customerService.getCustomerByUserName(principal.getName()); 
        OrderResponse response = orderService.cancelOrder(customer.getId(), id);
        return ApiResponse.success("Hủy đơn thành công", response);
    }

    @PutMapping("/{id}")
    public ApiResponse<OrderResponse> updateStatus(@PathVariable Long id, @RequestParam OrderStatus status) {
        OrderResponse response = orderService.updateStatus(id, status);
        return ApiResponse.success("Cập nhật trạng thái đơn hàng thành công", response);
    }

    @PostMapping("/{id}/shipper/accept")
    @CheckPermission({"ACCEPT_ORDER"})
    public ApiResponse<Void> acceptShipper(@PathVariable Long id, Principal principal) {
        Long shipperId = userService.getUserByUsername(principal.getName()).getId();
        orderAssignmentService.acceptAssignment(id, shipperId);
        return ApiResponse.success("Nhận đơn thành công", null);
    }

    @PostMapping("/{id}/shipper/decline")
    @CheckPermission({"DECLINE_ORDER"})
    public ApiResponse<Void> declineShipper(@PathVariable Long id, Principal principal) {
        Long shipperId = userService.getUserByUsername(principal.getName()).getId();
        orderAssignmentService.declineAssignment(id, shipperId);
        return ApiResponse.success("Đã từ chối đơn", null);
    }

    @PostMapping("/{orderId}/rating")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ShipperRatingResponse> rateShipper(
            @PathVariable Long orderId,
            @Valid @RequestBody ShipperRatingRequest request,
            Principal principal) {
        ShipperRatingResponse response = shipperRatingService.rateShipper(orderId, principal.getName(), request);
        return ApiResponse.created("Đánh giá tài xế thành công", response);
    }

    @GetMapping("/{orderId}/rating")
    public ApiResponse<ShipperRatingResponse> getOrderRating(@PathVariable Long orderId) {
        ShipperRatingResponse response = shipperRatingService.getRatingByOrderId(orderId);
        return ApiResponse.success("Lấy thông tin đánh giá đơn hàng thành công", response);
    }
}
