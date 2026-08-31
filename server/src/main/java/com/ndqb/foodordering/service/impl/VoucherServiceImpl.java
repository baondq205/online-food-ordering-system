package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.VoucherRequest;
import com.ndqb.foodordering.dto.response.CustomerVoucherResponse;
import com.ndqb.foodordering.dto.response.VoucherResponse;
import com.ndqb.foodordering.enums.DiscountType;
import com.ndqb.foodordering.enums.VoucherStatus;
import com.ndqb.foodordering.exception.*;
import com.ndqb.foodordering.mapper.CustomerVoucherMapper;
import com.ndqb.foodordering.mapper.VoucherMapper;
import com.ndqb.foodordering.pojo.Customer;
import com.ndqb.foodordering.pojo.CustomerVoucher;
import com.ndqb.foodordering.pojo.Voucher;
import com.ndqb.foodordering.repository.CustomerVoucherRepository;
import com.ndqb.foodordering.repository.VoucherRepository;
import com.ndqb.foodordering.service.CustomerService;
import com.ndqb.foodordering.service.VoucherService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VoucherServiceImpl implements VoucherService {

    private final VoucherMapper voucherMapper;
    private final VoucherRepository voucherRepository;
    private final CustomerService customerService;
    private final CustomerVoucherMapper customerVoucherMapper;
    private final CustomerVoucherRepository customerVoucherRepository;


    @Override
    @Transactional
    public VoucherResponse createVoucher(VoucherRequest request) {
        if (request.getRestaurantId() == null) {
            throw new RestaurantNotFoundException("Quán ăn không tồn tại");
        }

        if (voucherRepository.existsByCode(request.getCode())) {
            throw new VoucherCodeExistedException("Mã code đã tồn tại");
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

    @Override
    @Transactional
    public BigDecimal applyVoucher(Long voucherId, BigDecimal amount) {
        Voucher voucher = getVoucherById(voucherId);

        if (amount.compareTo(voucher.getMinOrderAmount()) < 0) {
            throw new OrderAmountBelowMinimumException("Giá trị tối thiểu đơn hàng chưa đủ để áp mã giảm giá");
        }

        this.validateVoucher(voucher);

        BigDecimal newAmount = BigDecimal.ZERO;

        switch (voucher.getDiscountType()){
            case DiscountType.FIXED -> newAmount = amount.subtract(voucher.getDiscountValue());
            case DiscountType.PERCENTAGE -> {
                BigDecimal discountAmount = amount.multiply(voucher.getDiscountValue());

                if (discountAmount.compareTo(voucher.getMaxDiscountAmount()) > 0) {
                    discountAmount = voucher.getMaxDiscountAmount();
                }

                newAmount = amount.subtract(discountAmount);
            }
        }

        return newAmount;
    }

    private void validateVoucher(Voucher voucher) {
        if (voucher.getUsageLimit().compareTo(voucher.getUsedCount()) == 0) {
            throw new VoucherUsageLimitExceededException("Voucher đã đạt số lượt sử dụng tối đa");
        }

        if (voucher.getEndDate().isBefore(LocalDateTime.now())) {
            throw new VoucherExpiredException("Voucher đã hết hạn sử dụng");
        }

        if (voucher.getStatus().equals(VoucherStatus.INACTIVE)) {
            throw new InactiveVoucherException("Voucher hiện không còn được kích hoạt");
        }
    }
}
