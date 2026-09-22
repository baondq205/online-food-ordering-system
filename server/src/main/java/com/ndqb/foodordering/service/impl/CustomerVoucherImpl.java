package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.response.CustomerVoucherResponse;
import com.ndqb.foodordering.exception.CustomerNotHaveVoucherException;
import com.ndqb.foodordering.exception.VoucherHasBeenSavedException;
import com.ndqb.foodordering.exception.VoucherHasBeenUsedException;
import com.ndqb.foodordering.exception.VoucherNotFoundException;
import com.ndqb.foodordering.mapper.CustomerVoucherMapper;
import com.ndqb.foodordering.pojo.Customer;
import com.ndqb.foodordering.pojo.CustomerVoucher;
import com.ndqb.foodordering.pojo.Voucher;
import com.ndqb.foodordering.repository.CustomerVoucherRepository;
import com.ndqb.foodordering.repository.VoucherRepository;
import com.ndqb.foodordering.service.CustomerService;
import com.ndqb.foodordering.service.CustomerVoucherService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerVoucherImpl implements CustomerVoucherService {
    private final CustomerVoucherRepository customerVoucherRepository;
    private final CustomerVoucherMapper customerVoucherMapper;
    private final CustomerService customerService;
    private final VoucherRepository voucherRepository;

    @Override
    @Transactional(readOnly = true)
    public List<CustomerVoucherResponse> getVouchersByCustomerId(Long customerId) {
        customerService.getCustomerById(customerId);

        return customerVoucherRepository.findByCustomerIdOrderBySavedAtDesc(customerId)
                .stream()
                .map(customerVoucherMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public void updateVoucherHistory(Customer customer, Voucher voucher, BigDecimal discountAmount) {
        CustomerVoucher customerVoucher = getByCustomerAndVoucher(customer,voucher);

        if (isVoucherHasBeenUsed(customerVoucher)) {
            throw new VoucherHasBeenUsedException("Bạn đã sử dụng voucher này rồi");
        }

        customerVoucher.setUsedAt(LocalDateTime.now());
        customerVoucher.setDiscountAmount(discountAmount);
        customerVoucherRepository.save(customerVoucher);
    }

    @Override
    @Transactional
    public CustomerVoucherResponse saveVoucher(Long customerId, Long voucherId) {
        Customer customer = customerService.getCustomerById(customerId);
        Voucher voucher = voucherRepository.findById(voucherId)
                .orElseThrow(() -> new VoucherNotFoundException("Voucher không tồn tại"));

        if (isSavedVoucher(customer,voucher)) {
            throw new VoucherHasBeenSavedException("Bạn đã lưu voucher này rồi");
        }

        CustomerVoucher customerVoucher = new CustomerVoucher();
        customerVoucher.setCustomer(customer);
        customerVoucher.setVoucher(voucher);

        return customerVoucherMapper.toResponse(customerVoucherRepository.save(customerVoucher));
    }

    @Override
    @Transactional
    public void deleteVoucher(Long customerId, Long voucherId) {
        Customer customer = customerService.getCustomerById(customerId);
        Voucher voucher = voucherRepository.findById(voucherId)
                .orElseThrow(() -> new VoucherNotFoundException("Voucher không tồn tại"));

        if (!isSavedVoucher(customer,voucher)) {
            throw new CustomerNotHaveVoucherException("Bạn chưa có voucher này");
        }

        customerVoucherRepository.deleteByCustomerAndVoucher(customer,voucher);
    }

    private CustomerVoucher getByCustomerAndVoucher(Customer customer, Voucher voucher) {
        return customerVoucherRepository.findByCustomerAndVoucher(customer, voucher)
                .orElseThrow(()
                        -> new CustomerNotHaveVoucherException("Bạn không có voucher này"));
    }

    private boolean isVoucherHasBeenUsed(CustomerVoucher customerVoucher) {
        return customerVoucher.getUsedAt() != null;
    }

    private boolean isSavedVoucher(Customer customer, Voucher voucher) {
        return customerVoucherRepository.existsByCustomerAndVoucher(customer,voucher);
    }
}
