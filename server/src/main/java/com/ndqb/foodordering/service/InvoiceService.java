package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.response.InvoiceResponse;
import com.ndqb.foodordering.enums.PaymentMethod;
import com.ndqb.foodordering.pojo.Invoice;
import com.ndqb.foodordering.pojo.Order;

import java.math.BigDecimal;
import java.util.Map;

public interface InvoiceService {
    Invoice createInvoice(Order order, BigDecimal amount, PaymentMethod paymentMethod);

    Invoice getInvoiceByOrderId(Long orderId);

    Invoice getInvoiceById(Long invoiceId);

    InvoiceResponse changePaymentMethod(Long invoiceId, String paymentMethod);

    void payInvoice(Long invoiceId);

    void refundInvoice(Long invoiceId);

    BigDecimal calTotalRevenue(Map<String, String> params);
}
