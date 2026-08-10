package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.request.MerchantRequest;
import com.ndqb.foodordering.pojo.Merchant;

public interface MerchantService {
    Merchant getMerchantById(Long merchantId);
    Merchant createMerchant(MerchantRequest request);
}
