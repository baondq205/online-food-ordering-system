package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.VoucherRequest;
import com.ndqb.foodordering.dto.response.CustomerVoucherResponse;
import com.ndqb.foodordering.dto.response.VoucherResponse;
import com.ndqb.foodordering.exception.RestaurantNotFoundException;
import com.ndqb.foodordering.exception.VoucherNotFoundException;
import com.ndqb.foodordering.mapper.CustomerVoucherMapper;
import com.ndqb.foodordering.mapper.VoucherMapper;
import com.ndqb.foodordering.pojo.Customer;
import com.ndqb.foodordering.pojo.CustomerVoucher;
import com.ndqb.foodordering.pojo.Voucher;
import com.ndqb.foodordering.pojo.VoucherHistory;
import com.ndqb.foodordering.repository.CustomerVoucherRepository;
import com.ndqb.foodordering.repository.VoucherRepository;
import com.ndqb.foodordering.service.CustomerService;
import com.ndqb.foodordering.service.VoucherService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class VoucherServiceImpl implements VoucherService {

    private final VoucherMapper voucherMapper;
    private final VoucherRepository voucherRepository;
    private final CustomerService customerService;
    private final CustomerVoucherMapper customerVoucherMapper;
    private final CustomerVoucherRepository customerVoucherRepository;

    public VoucherServiceImpl(VoucherMapper voucherMapper, VoucherRepository voucherRepository, CustomerService customerService, CustomerVoucherMapper customerVoucherMapper, CustomerVoucherRepository customerVoucherRepository) {
        this.voucherMapper = voucherMapper;
        this.voucherRepository = voucherRepository;
        this.customerService = customerService;
        this.customerVoucherMapper = customerVoucherMapper;
        this.customerVoucherRepository = customerVoucherRepository;
    }

    @Override
    @Transactional
    public VoucherResponse createVoucher(VoucherRequest request) {
        if (request.getRestaurantId() == null) {
            throw new RestaurantNotFoundException("Quán ăn không tồn tại");
        }
        Voucher voucher = voucherMapper.toEntity(request);
        voucher.setCreatedAt(LocalDateTime.now());
        voucher.setUsedCount(0);

        return voucherMapper.toResponse(voucherRepository.save(voucher));
    }

    @Override
    @Transactional
    public List<VoucherResponse> findVoucherByRestaurantId(Long restaurantId) {
        List<Voucher> vouchers = voucherRepository.findByRestaurantId(restaurantId);
        return vouchers.stream().map(voucherMapper::toResponse).toList();
    }

    @Override
    @Transactional
    public CustomerVoucherResponse saveVoucher(Long customerId, Long voucherId) {
        Customer customer = customerService.getCustomerById(customerId);
        Voucher voucher = getVoucherById(voucherId);

        CustomerVoucher customerVoucher = new CustomerVoucher();
        customerVoucher.setCustomer(customer);
        customerVoucher.setVoucher(voucher);
        customerVoucher.setSavedAt(LocalDateTime.now());

        return customerVoucherMapper.toResponse(customerVoucherRepository.save(customerVoucher));
    }

    @Override
    @Transactional
    public Voucher getVoucherById(Long id) {
        return voucherRepository.findById(id)
                .orElseThrow(() -> new VoucherNotFoundException("Không tìm thấy voucher"));
    }
}
