package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.enums.PaymentMethod;
import com.ndqb.foodordering.pojo.Invoice;
import com.ndqb.foodordering.pojo.Order;
import com.ndqb.foodordering.repository.InvoiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import com.ndqb.foodordering.service.InvoiceService;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class InvoiceServiceImpl implements InvoiceService {

    private final InvoiceRepository invoiceRepository;

    @Override
    @Transactional
    public void createInvoice(Order order, BigDecimal amount, PaymentMethod paymentMethod) {
        Invoice invoice = new Invoice();
        invoice.setOrder(order);
        invoice.setAmount(amount);
        invoice.setPaymentMethod(paymentMethod);

        invoiceRepository.save(invoice);
    }
}
