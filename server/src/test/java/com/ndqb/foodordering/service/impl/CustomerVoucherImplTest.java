package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.response.CustomerVoucherResponse;
import com.ndqb.foodordering.dto.response.VoucherResponse;
import com.ndqb.foodordering.exception.VoucherHasBeenUsedException;
import com.ndqb.foodordering.mapper.CustomerVoucherMapper;
import com.ndqb.foodordering.pojo.Customer;
import com.ndqb.foodordering.pojo.CustomerVoucher;
import com.ndqb.foodordering.pojo.Voucher;
import com.ndqb.foodordering.repository.CustomerVoucherRepository;
import com.ndqb.foodordering.repository.VoucherRepository;
import com.ndqb.foodordering.service.CustomerService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.data.domain.Sort;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class CustomerVoucherImplTest {
    private final CustomerVoucherRepository customerVouchers = mock(CustomerVoucherRepository.class);
    private final CustomerVoucherMapper mapper = mock(CustomerVoucherMapper.class);
    private final CustomerService customers = mock(CustomerService.class);
    private final VoucherRepository vouchers = mock(VoucherRepository.class);
    private CustomerVoucherImpl service;
    private Customer customer;
    private Voucher voucher;

    @BeforeEach
    void setUp() {
        service = new CustomerVoucherImpl(customerVouchers, mapper, customers, vouchers);

        customer = new Customer();
        customer.setId(1L);
        voucher = new Voucher();
        voucher.setId(10L);
        voucher.setCode("WELCOME10");
        voucher.setCreatedAt(LocalDateTime.now().minusDays(1));
        voucher.setUsedCount(0);

        when(customers.getCustomerById(1L)).thenReturn(customer);
        when(mapper.toResponse(any(CustomerVoucher.class))).thenAnswer(invocation -> {
            CustomerVoucher source = invocation.getArgument(0);
            CustomerVoucherResponse response = new CustomerVoucherResponse();
            response.setCustomerId(source.getCustomer().getId());
            response.setSavedAt(source.getSavedAt());
            response.setUsedAt(source.getUsedAt());
            VoucherResponse voucherResponse = new VoucherResponse();
            voucherResponse.setId(source.getVoucher().getId());
            voucherResponse.setCode(source.getVoucher().getCode());
            response.setVoucher(voucherResponse);
            return response;
        });
    }

    @Test
    void listsAdminVoucherWithoutRequiringCustomerToSaveIt() {
        when(customerVouchers.findByCustomerIdOrderBySavedAtDesc(1L)).thenReturn(List.of());
        when(vouchers.findAll(any(Sort.class))).thenReturn(List.of(voucher));

        List<CustomerVoucherResponse> result = service.getVouchersByCustomerId(1L);

        assertThat(result).hasSize(1);
        assertThat(result.getFirst().getVoucher().getId()).isEqualTo(10L);
        assertThat(result.getFirst().getUsedAt()).isNull();
        verify(customerVouchers, never()).save(any());
    }

    @Test
    void firstUseCreatesHistoryAndIncrementsGlobalUsageCount() {
        when(customerVouchers.findByCustomerAndVoucher(customer, voucher)).thenReturn(Optional.empty());

        service.updateVoucherHistory(customer, voucher, new BigDecimal("15000"));

        ArgumentCaptor<CustomerVoucher> historyCaptor = ArgumentCaptor.forClass(CustomerVoucher.class);
        verify(customerVouchers).save(historyCaptor.capture());
        assertThat(historyCaptor.getValue().getCustomer()).isSameAs(customer);
        assertThat(historyCaptor.getValue().getVoucher()).isSameAs(voucher);
        assertThat(historyCaptor.getValue().getUsedAt()).isNotNull();
        assertThat(historyCaptor.getValue().getDiscountAmount()).isEqualByComparingTo("15000");
        assertThat(voucher.getUsedCount()).isEqualTo(1);
        verify(vouchers).save(voucher);
    }

    @Test
    void customerCannotUseTheSameVoucherTwice() {
        CustomerVoucher history = new CustomerVoucher();
        history.setCustomer(customer);
        history.setVoucher(voucher);
        history.setUsedAt(LocalDateTime.now().minusHours(1));
        when(customerVouchers.findByCustomerAndVoucher(customer, voucher))
                .thenReturn(Optional.of(history));

        assertThatThrownBy(() ->
                service.updateVoucherHistory(customer, voucher, new BigDecimal("15000")))
                .isInstanceOf(VoucherHasBeenUsedException.class);

        verify(customerVouchers, never()).save(any());
        verify(vouchers, never()).save(any());
        assertThat(voucher.getUsedCount()).isZero();
    }
}
