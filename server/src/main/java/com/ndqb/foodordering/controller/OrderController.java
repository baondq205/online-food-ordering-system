package com.ndqb.foodordering.controller;

import java.security.Principal;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.ndqb.foodordering.dto.request.OrderRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.OrderResponse;
import com.ndqb.foodordering.pojo.Customer;
import com.ndqb.foodordering.service.CustomerService;
import com.ndqb.foodordering.service.OrderService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@CrossOrigin
public class OrderController {
    private final OrderService orderService;
    private final CustomerService customerService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<OrderResponse> order(@RequestBody OrderRequest request, Principal principal) {
        Customer customer = customerService.getCustomerByUserName(principal.getName()); 
        OrderResponse response = orderService.createOrder(customer.getId(), request);
        return ApiResponse.created("Đặt đơn thành công", response);
    }

    @PutMapping("/{id}/cancel")
    public ApiResponse<OrderResponse> cancel(Principal principal, @PathVariable(value = "id") Long id) {
        Customer customer = customerService.getCustomerByUserName(principal.getName()); 
        OrderResponse response = orderService.cancelOrder(customer.getId(), id);
        return ApiResponse.success("Hủy đơn thành công", response);
    }
}
