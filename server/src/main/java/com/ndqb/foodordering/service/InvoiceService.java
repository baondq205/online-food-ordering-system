package com.ndqb.foodordering.service;

import com.ndqb.foodordering.enums.PaymentMethod;
import com.ndqb.foodordering.pojo.Invoice;
import com.ndqb.foodordering.pojo.Order;

import java.math.BigDecimal;

public interface InvoiceService {
    void createInvoice(Order order, BigDecimal amount, PaymentMethod paymentMethod);
}
