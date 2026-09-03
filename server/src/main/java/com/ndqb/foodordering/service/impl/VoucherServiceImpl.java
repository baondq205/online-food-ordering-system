package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.request.VoucherRequest;
import com.ndqb.foodordering.dto.response.CustomerVoucherResponse;
import com.ndqb.foodordering.dto.response.VoucherResponse;
import com.ndqb.foodordering.enums.DiscountType;
import com.ndqb.foodordering.enums.VoucherStatus;
import com.ndqb.foodordering.exception.*;
import com.ndqb.foodordering.mapper.CustomerVoucherMapper;
import com.ndqb.foodordering.mapper.VoucherMapper;
import com.ndqb.foodordering.pojo.*;
import com.ndqb.foodordering.repository.CustomerVoucherRepository;
import com.ndqb.foodordering.repository.VoucherRepository;
import com.ndqb.foodordering.service.CustomerService;
import com.ndqb.foodordering.service.CustomerVoucherService;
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
    private final CustomerVoucherService customerVoucherService;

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
    public Voucher getVoucherById(Long id) {
        return voucherRepository.findById(id)
                .orElseThrow(() -> new VoucherNotFoundException("Không tìm thấy voucher"));
    }

    @Override
    @Transactional
    public BigDecimal applyVoucher(Order order, Voucher voucher, BigDecimal orderFee) {
        BigDecimal discountAmount = this.calculateDiscountAmount(voucher, orderFee);
        customerVoucherService.updateVoucherHistory(order.getCustomer(), voucher, discountAmount);
        return orderFee.subtract(discountAmount);
    }

    @Override
    public void deleteVoucherById(Long id) {
        voucherRepository.deleteById(id);
    }

    private BigDecimal calculateDiscountAmount(Voucher voucher, BigDecimal amount) {
        if (amount.compareTo(voucher.getMinOrderAmount()) < 0) {
            throw new OrderAmountBelowMinimumException("Giá trị tối thiểu đơn hàng chưa đủ để áp mã giảm giá");
        }

        this.validateVoucher(voucher);

        BigDecimal discountAmount = BigDecimal.ZERO;

        switch (voucher.getDiscountType()) {
            case DiscountType.FIXED -> discountAmount = voucher.getDiscountValue();
            case DiscountType.PERCENTAGE -> {
                discountAmount = amount.multiply(voucher.getDiscountValue().divide(new BigDecimal(100)));
                if (discountAmount.compareTo(voucher.getMaxDiscountAmount()) > 0) {
                    discountAmount = voucher.getMaxDiscountAmount();
                }
            }
        }

        return discountAmount;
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
