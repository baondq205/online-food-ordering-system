package com.ndqb.foodordering.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class VnPayUrlResponse {
    private String txnRef;
    private String vnpayUrl;
}
