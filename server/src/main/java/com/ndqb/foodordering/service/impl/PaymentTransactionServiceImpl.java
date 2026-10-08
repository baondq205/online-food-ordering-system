package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.response.PaymentReturnResponse;
import com.ndqb.foodordering.dto.response.VnPayUrlResponse;
import com.ndqb.foodordering.enums.*;
import com.ndqb.foodordering.pojo.Invoice;
import com.ndqb.foodordering.pojo.Order;
import com.ndqb.foodordering.pojo.PaymentTransaction;
import com.ndqb.foodordering.pojo.Wallet;
import com.ndqb.foodordering.repository.PaymentTransactionRepository;
import com.ndqb.foodordering.service.*;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentTransactionServiceImpl implements PaymentTransactionService {
    private final InvoiceService invoiceService;
    private final PaymentTransactionRepository paymentTransactionRepository;
    private final VNPayService vnPayService;
    private final WalletService walletService;
    private final WalletTransactionService walletTransactionService;
    private final OrderService orderService;

    @Override
    @Transactional
    public VnPayUrlResponse createInvoicPayment(Long invoiceId, String username, String bankCode, HttpServletRequest request) {
        Invoice invoice = invoiceService.getInvoiceById(invoiceId);

        if (invoice.getPaymentStatus() != PaymentStatus.UNPAID) {
            throw new IllegalArgumentException("Hóa đơn không còn ở trạng thái chờ thanh toán");
        }

        PaymentTransaction payment = new PaymentTransaction();
        payment.setTxnRef("VNP" + UUID.randomUUID().toString().replace("-", ""));
        payment.setPurpose(PaymentPurpose.INVOICE);
        payment.setInvoice(invoice);
        payment.setAmount(invoice.getAmount());
        payment.setExpiresAt(LocalDateTime.now().plusMinutes(15));
        payment = paymentTransactionRepository.save(payment);

        String url = vnPayService.createVnPayPaymentUrl(payment.getTxnRef(), payment.getAmount(), bankCode, request);
        return new VnPayUrlResponse(payment.getTxnRef(), url);
    }

    @Override
    @Transactional
    public VnPayUrlResponse createWalletTopUp(String username, BigDecimal amount, String bankCode, HttpServletRequest request) {
        Wallet wallet = walletService.getWalletByName(username);
        PaymentTransaction payment = new PaymentTransaction();
        payment.setTxnRef("VNP" + UUID.randomUUID().toString().replace("-", ""));
        payment.setPurpose(PaymentPurpose.WALLET_TOP_UP);
        payment.setWallet(wallet);
        payment.setAmount(amount);
        payment.setExpiresAt(LocalDateTime.now().plusMinutes(15));

        payment = paymentTransactionRepository.save(payment);
        String url = vnPayService.createVnPayPaymentUrl(
                payment.getTxnRef(),
                amount,
                bankCode,
                request
        );

        return new VnPayUrlResponse(payment.getTxnRef(), url);

    }

    @Override
    @Transactional
    public Map<String, String> processVnpayIpn(Map<String, String> params) {
        if (!vnPayService.verifyVnpaySignature(params)) {
            return Map.of("RspCode", "97", "Message", "Invalid checksum");
        }

        String txnRef = params.get("vnp_TxnRef");

        PaymentTransaction payment = paymentTransactionRepository
                .findByTxnRefForUpdate(txnRef)
                .orElse(null);

        if (payment == null) {
            return Map.of("RspCode", "01", "Message", "Payment not found");
        }

        if (payment.getStatus() == PaymentTransactionStatus.SUCCESS) {
            return Map.of("RspCode", "02", "Message", "Payment already succeeded");
        }

        long receivedAmount = Long.parseLong(params.get("vnp_Amount"));
        long expectedAmount = payment.getAmount().longValueExact() * 100L;
        if (receivedAmount != expectedAmount) {
            return Map.of("RspCode", "04", "Message", "Invalid amount");
        }

        payment.setVnpResponseCode(params.get("vnp_ResponseCode"));
        payment.setVnpTransactionStatus(params.get("vnp_TransactionStatus"));
        payment.setVnpTransactionNo(params.get("vnp_TransactionNo"));
        payment.setBankCode(params.get("vnp_BankCode"));
        payment.setBankTransactionNo(params.get("vnp_BankTranNo"));
        payment.setCallbackPayload(new HashMap<>(params));

        if (!"00".equals(params.get("vnp_ResponseCode"))) {
            payment.setStatus(PaymentTransactionStatus.FAILED);
            payment.setFailureReason("VNPAY response: " + params.get("vnp_ResponseCode"));
            paymentTransactionRepository.save(payment);
            return Map.of("RspCode", "00", "Message", "Confirm Success");
        }

        if (payment.getPurpose() == PaymentPurpose.INVOICE && payment.getInvoice() != null) {
            Invoice invoice = invoiceService.getInvoiceById(payment.getInvoice().getId());
            invoiceService.payInvoice(invoice.getId());
            Order order = invoice.getOrder();
            orderService.updateStatus(order.getId(), OrderStatus.CONFIRMED);
        }

        if (payment.getPurpose() == PaymentPurpose.WALLET_TOP_UP && payment.getWallet() != null) {
            walletTransactionService.createWalletTransaction(
                    payment.getWallet().getId(),
                    payment.getAmount(),
                    TransactionType.DEPOSIT
            );
        }

        payment.setStatus(PaymentTransactionStatus.SUCCESS);
        payment.setPaidAt(LocalDateTime.now());
        paymentTransactionRepository.save(payment);

        return Map.of("RspCode", "00", "Message", "Confirm Success");
    }

    @Override
    @Transactional
    public PaymentReturnResponse processPaymentReturn(Map<String, String> params) {
        if (!vnPayService.verifyVnpaySignature(params)) {
            return com.ndqb.foodordering.dto.response.PaymentReturnResponse.builder()
                    .isSuccess(false)
                    .message("Chữ ký không hợp lệ (Invalid checksum)")
                    .txnRef(params.get("vnp_TxnRef"))
                    .build();
        }

        String txnRef = params.get("vnp_TxnRef");
        PaymentTransaction payment = paymentTransactionRepository
                .findByTxnRefForUpdate(txnRef)
                .orElse(null);

        if (payment == null) {
            return com.ndqb.foodordering.dto.response.PaymentReturnResponse.builder()
                    .isSuccess(false)
                    .message("Không tìm thấy thông tin giao dịch")
                    .txnRef(txnRef)
                    .build();
        }

        String responseCode = params.get("vnp_ResponseCode");
        String transactionNo = params.get("vnp_TransactionNo");
        String bankCode = params.get("vnp_BankCode");
        String bankTranNo = params.get("vnp_BankTranNo");

        payment.setVnpResponseCode(responseCode);
        payment.setVnpTransactionStatus(params.get("vnp_TransactionStatus"));
        payment.setVnpTransactionNo(transactionNo);
        payment.setBankCode(bankCode);
        payment.setBankTransactionNo(bankTranNo);
        payment.setCallbackPayload(new HashMap<>(params));

        boolean isSuccess = "00".equals(responseCode);

        if (payment.getStatus() != PaymentTransactionStatus.SUCCESS) {
            if (isSuccess) {
                if (payment.getPurpose() == PaymentPurpose.INVOICE && payment.getInvoice() != null) {
                    Invoice invoice = invoiceService.getInvoiceById(payment.getInvoice().getId());
                    invoiceService.payInvoice(invoice.getId());
                    Order order = invoice.getOrder();
                    orderService.updateStatus(order.getId(), OrderStatus.CONFIRMED);
                }

                if (payment.getPurpose() == PaymentPurpose.WALLET_TOP_UP && payment.getWallet() != null) {
                    walletTransactionService.createWalletTransaction(
                            payment.getWallet().getId(),
                            payment.getAmount(),
                            TransactionType.DEPOSIT
                    );
                }

                payment.setStatus(PaymentTransactionStatus.SUCCESS);
                payment.setPaidAt(LocalDateTime.now());
            } else {
                payment.setStatus(PaymentTransactionStatus.FAILED);
                payment.setFailureReason("VNPAY response: " + responseCode);
            }
            paymentTransactionRepository.save(payment);
        }

        return com.ndqb.foodordering.dto.response.PaymentReturnResponse.builder()
                .isSuccess(isSuccess)
                .message(isSuccess ? "Thanh toán thành công" : "Thanh toán thất bại hoặc đã bị hủy")
                .txnRef(payment.getTxnRef())
                .amount(payment.getAmount())
                .purpose(payment.getPurpose())
                .bankCode(bankCode)
                .transactionNo(transactionNo)
                .responseCode(responseCode)
                .paidAt(payment.getPaidAt())
                .build();
    }
}
