package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.MerchantRequest;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.pojo.Merchant;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.repository.MerchantRepository;
import com.ndqb.foodordering.service.MerchantService;
import com.ndqb.foodordering.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class MerchantServiceImpl implements MerchantService {

    private final MerchantRepository merchantRepository;
    private final UserService userService;

    @Override
    public Merchant getMerchantById(Integer merchantId) {
        return merchantRepository.findById(merchantId)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại"));
    }

    @Override
    public Merchant createMerchant(MerchantRequest request) {
        User user = userService.getUserById(request.getId());
        Merchant merchant = new Merchant();

        merchant.setUser(user);
        merchant.setName(user.getFullName());
        merchant.setCccd(request.getCccd());

        return merchantRepository.save(merchant);
    }
}
