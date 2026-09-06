package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.MerchantRequest;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.pojo.Merchant;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.repository.MerchantRepository;
import com.ndqb.foodordering.service.MerchantService;
import com.ndqb.foodordering.service.RoleService;
import com.ndqb.foodordering.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class MerchantServiceImpl implements MerchantService {

    private final MerchantRepository merchantRepository;
    private final UserService userService;
    private final RoleService roleService;

    @Override
    public Merchant getMerchantById(Long merchantId) {
        return merchantRepository.findById(merchantId)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại"));
    }

    @Override
    @Transactional
    public Merchant createMerchant(MerchantRequest request) {
        return merchantRepository.findById(request.getId())
                .map(existingMerchant -> {
                    if (request.getCccd() != null && !request.getCccd().isBlank()) {
                        existingMerchant.setCccd(request.getCccd());
                    }
                    if (request.getAddress() != null && !request.getAddress().isBlank()) {
                        existingMerchant.getUser().setAddress(request.getAddress().trim());
                    }
                    return merchantRepository.save(existingMerchant);
                })
                .orElseGet(() -> {
                    User user = userService.getUserById(request.getId());
                    if (request.getAddress() != null && !request.getAddress().isBlank()) {
                        user.setAddress(request.getAddress().trim());
                    }
                    Merchant merchant = new Merchant();

                    merchant.setUser(user);
                    merchant.setName(user.getFullName());
                    merchant.setCccd(request.getCccd());
                    user.getRoles().add(roleService.getRoleById(3L));
                    return merchantRepository.save(merchant);
                });
    }
}
