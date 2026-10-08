package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.response.InvoiceResponse;
import com.ndqb.foodordering.enums.PaymentMethod;
import com.ndqb.foodordering.enums.PaymentStatus;
import com.ndqb.foodordering.exception.ResourceNotFoundException;
import com.ndqb.foodordering.mapper.InvoiceMapper;
import com.ndqb.foodordering.pojo.Invoice;
import com.ndqb.foodordering.pojo.Order;
import com.ndqb.foodordering.repository.InvoiceRepository;
import com.ndqb.foodordering.repository.specification.InvoiceSpecification;
import com.ndqb.foodordering.repository.specification.OrderSpecification;
import jakarta.persistence.EntityManager;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import com.ndqb.foodordering.service.InvoiceService;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class InvoiceServiceImpl implements InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final InvoiceMapper invoiceMapper;
    private final EntityManager entityManager;

    @Override
    @Transactional
    public Invoice createInvoice(Order order, BigDecimal amount, PaymentMethod paymentMethod) {
        Invoice invoice = new Invoice();
        invoice.setOrder(order);
        invoice.setAmount(amount);
        invoice.setPaymentMethod(paymentMethod);

        return invoiceRepository.save(invoice);
    }

    @Override
    @Transactional
    public Invoice getInvoiceByOrderId(Long orderId) {
        return invoiceRepository.findByOrderId(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hóa đơn"));
    }

    @Override
    @Transactional
    public Invoice getInvoiceById(Long invoiceId) {
        return invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Hóa đơn không tồn tại"));
    }

    @Override
    @Transactional
    public InvoiceResponse changePaymentMethod(Long invoiceId, String paymentMethod) {
        Invoice invoice = this.getInvoiceById(invoiceId);
        if (!invoice.getPaymentStatus().equals(PaymentStatus.UNPAID)){
            throw new IllegalArgumentException("Chỉ hóa đơn chưa thanh toán mới được đổi phương thức");
        }
        invoice.setPaymentMethod(PaymentMethod.valueOf(paymentMethod));
        return invoiceMapper.toResponse(invoice);
    }

    @Override
    @Transactional
    public void payInvoice(Long invoiceId) {
        Invoice invoice = this.getInvoiceById(invoiceId);
        if (!invoice.getPaymentStatus().equals(PaymentStatus.UNPAID)){
            throw new IllegalArgumentException("Hóa đơn không còn ở trạng thái chờ thanh toán");
        }
        invoice.setPaymentStatus(PaymentStatus.PAID);
        invoice.setPaidAt(LocalDateTime.now());
    }

    @Override
    @Transactional
    public void refundInvoice(Long invoiceId) {
        Invoice invoice = this.getInvoiceById(invoiceId);
        if (!invoice.getPaymentStatus().equals(PaymentStatus.PAID)) {
            throw new IllegalArgumentException("Chỉ hóa đơn đã thanh toán mới có thể hoàn tiền");
        }
        invoice.setPaymentStatus(PaymentStatus.REFUNDED);
    }

    @Override
    public BigDecimal calTotalRevenue(Map<String, String> params) {
        Specification<Invoice> spec = InvoiceSpecification.getInvoices(params);

        CriteriaBuilder cb = entityManager.getCriteriaBuilder();
        CriteriaQuery<BigDecimal> cq = cb.createQuery(BigDecimal.class);

        Root<Invoice> root = cq.from(Invoice.class);

        Predicate predicate = spec.toPredicate(root, cq, cb);

        cq.select(cb.sum(root.get("amount")));
        cq.where(predicate);

        BigDecimal result = entityManager.createQuery(cq).getSingleResult();
        return result != null ? result : BigDecimal.ZERO;
    }
}
