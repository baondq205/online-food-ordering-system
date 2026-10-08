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

import com.ndqb.foodordering.repository.RestaurantRepository;
import org.springframework.data.domain.Sort;

@Service
@RequiredArgsConstructor
public class VoucherServiceImpl implements VoucherService {
    private final VoucherMapper voucherMapper;
    private final VoucherRepository voucherRepository;
    private final RestaurantRepository restaurantRepository;
    private final CustomerVoucherRepository customerVoucherRepository;
    private final CustomerVoucherService customerVoucherService;

    @Override
    @Transactional
    public VoucherResponse createVoucher(VoucherRequest request) {
        if (voucherRepository.existsByCode(request.getCode())) {
            throw new VoucherCodeExistedException("Mã code đã tồn tại");
        }

        Voucher voucher = voucherMapper.toEntity(request);
        voucher.setCreatedAt(LocalDateTime.now());
        voucher.setUpdatedAt(LocalDateTime.now());
        voucher.setUsedCount(0);

        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            try {
                voucher.setStatus(VoucherStatus.valueOf(request.getStatus().toUpperCase()));
            } catch (Exception e) {
                voucher.setStatus(VoucherStatus.ACTIVE);
            }
        } else {
            voucher.setStatus(VoucherStatus.ACTIVE);
        }

        if (request.getRestaurantId() != null) {
            Restaurant restaurant = restaurantRepository.findById(request.getRestaurantId())
                    .orElseThrow(() -> new RestaurantNotFoundException("Quán ăn không tồn tại"));
            voucher.setRestaurant(restaurant);
        } else {
            voucher.setRestaurant(null);
        }

        return voucherMapper.toResponse(voucherRepository.save(voucher));
    }

    @Override
    @Transactional(readOnly = true)
    public List<VoucherResponse> getAllVouchers(Long restaurantId) {
        List<Voucher> vouchers;
        if (restaurantId != null) {
            vouchers = voucherRepository.findByRestaurantId(restaurantId);
        } else {
            vouchers = voucherRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
        }
        return vouchers.stream().map(voucherMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public VoucherResponse getVoucherResponseById(Long id) {
        Voucher voucher = getVoucherById(id);
        return voucherMapper.toResponse(voucher);
    }

    @Override
    @Transactional
    public VoucherResponse updateVoucher(Long id, VoucherRequest request) {
        Voucher voucher = getVoucherById(id);

        if (!voucher.getCode().equalsIgnoreCase(request.getCode()) && voucherRepository.existsByCode(request.getCode())) {
            throw new VoucherCodeExistedException("Mã code đã tồn tại");
        }

        voucher.setTitle(request.getTitle());
        voucher.setCode(request.getCode());
        voucher.setDiscountType(DiscountType.valueOf(request.getDiscountType().toUpperCase()));
        voucher.setDiscountValue(request.getDiscountValue());
        voucher.setMaxDiscountAmount(request.getMaxDiscountAmount() != null ? request.getMaxDiscountAmount() : BigDecimal.ZERO);
        voucher.setMinOrderAmount(request.getMinOrderAmount() != null ? request.getMinOrderAmount() : BigDecimal.ZERO);
        voucher.setUsageLimit(request.getUsageLimit());
        voucher.setStartDate(request.getStartDate());
        voucher.setEndDate(request.getEndDate());
        voucher.setUpdatedAt(LocalDateTime.now());

        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            try {
                voucher.setStatus(VoucherStatus.valueOf(request.getStatus().toUpperCase()));
            } catch (Exception ignored) {}
        }

        if (request.getRestaurantId() != null) {
            Restaurant restaurant = restaurantRepository.findById(request.getRestaurantId())
                    .orElseThrow(() -> new RestaurantNotFoundException("Quán ăn không tồn tại"));
            voucher.setRestaurant(restaurant);
        } else {
            voucher.setRestaurant(null);
        }

        return voucherMapper.toResponse(voucherRepository.save(voucher));
    }

    @Override
    @Transactional
    public VoucherResponse toggleStatus(Long id) {
        Voucher voucher = getVoucherById(id);
        voucher.setStatus(voucher.getStatus() == VoucherStatus.ACTIVE ? VoucherStatus.INACTIVE : VoucherStatus.ACTIVE);
        voucher.setUpdatedAt(LocalDateTime.now());
        return voucherMapper.toResponse(voucherRepository.save(voucher));
    }

    @Override
    @Transactional(readOnly = true)
    public List<VoucherResponse> findVoucherByRestaurantId(Long restaurantId) {
        List<Voucher> vouchers = voucherRepository.findByRestaurantId(restaurantId);
        return vouchers.stream().map(voucherMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Voucher getVoucherById(Long id) {
        return voucherRepository.findById(id)
                .orElseThrow(() -> new VoucherNotFoundException("Không tìm thấy voucher"));
    }

    @Override
    @Transactional
    public BigDecimal applyVoucher(Order order, Voucher voucher, BigDecimal orderFee) {
        BigDecimal discountAmount = this.calculateDiscountAmount(voucher, orderFee);
        customerVoucherService.updateVoucherHistory(order.getCustomer(), voucher, discountAmount);
        order.setVoucher(voucher);
        order.setDiscountAmount(discountAmount);
        return orderFee.subtract(discountAmount);
    }

    @Override
    @Transactional
    public void deleteVoucherById(Long id) {
        Voucher voucher = getVoucherById(id);
        customerVoucherRepository.deleteByVoucher(voucher);
        voucherRepository.delete(voucher);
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
        if (voucher.getUsedCount() != null
                && voucher.getUsageLimit().compareTo(voucher.getUsedCount()) <= 0) {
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
