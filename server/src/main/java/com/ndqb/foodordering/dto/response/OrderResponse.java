package com.ndqb.foodordering.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.ndqb.foodordering.enums.OrderStatus;
import com.ndqb.foodordering.enums.PaymentMethod;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OrderResponse {
    private Long id;
    private Long customerId;
    private String customerName;
    private String customerPhone;
    private String customerAvatar;
    private Long shipperId;
    private String shipperName;
    private String shipperPhone;
    private String shipperAvatar;
    @JsonFormat(pattern = "dd-MM-yyyy HH:mm:ss")
    private LocalDateTime orderedAt;
    @JsonFormat(pattern = "dd-MM-yyyy HH:mm:ss")
    private LocalDateTime deliveredAt;
    private String note;
    private BigDecimal deliveryFee;
    private BigDecimal orderFee;
    private VoucherResponse voucher;
    private BigDecimal discountAmount;
    private BigDecimal subtotal;
    private BigDecimal totalAmount;
    private OrderStatus status;
    private List<OrderDetailResponse> orderDetails;
    private Boolean isRated;
    private Short shipperRating;
    private Long invoiceId;
    private PaymentMethod paymentMethod;
    private Long restaurantId;
    private String restaurantName;
    private String restaurantAddress;
    private BigDecimal restaurantLatitude;
    private BigDecimal restaurantLongitude;
    private String customerAddress;
    private String deliveryAddress;
    private BigDecimal deliveryLatitude;
    private BigDecimal deliveryLongitude;
    private Double shipperLatitude;
    private Double shipperLongitude;
    private Long shipperLocationUpdatedAt;
}
