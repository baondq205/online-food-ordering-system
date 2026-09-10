package com.ndqb.foodordering.exception;

import com.ndqb.foodordering.dto.response.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleNotFoundException(ResourceNotFoundException ex) {
        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(),
                        "Không tìm thấy tài nguyên", ex.getMessage()));
    }

    @ExceptionHandler(DuplicateResourceException.class)
    public ResponseEntity<ApiResponse<Void>> handleDuplicateException(DuplicateResourceException ex) {
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(ApiResponse.error(HttpStatus.CONFLICT.value(),
                        "Tài nguyên đã tồn tại", ex.getMessage()));
    }

    @ExceptionHandler({ForbiddenExcepition.class, AccessDeniedException.class})
    public ResponseEntity<ApiResponse<Void>> handleForbiddenException(Exception ex) {
        return ResponseEntity
                .status(HttpStatus.FORBIDDEN)
                .body(ApiResponse.error(HttpStatus.FORBIDDEN.value(),
                        "Không có quyền truy cập", ex.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handleValidationException(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(error -> {
            errors.put(error.getField(), error.getDefaultMessage());
        });

        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.validationError(HttpStatus.BAD_REQUEST.value(),
                        "Dữ liệu không hợp lệ", errors));
    }

    @ExceptionHandler(OrderCancellationException.class)
    public ResponseEntity<ApiResponse<Void>> handleOrderCancellationException(OrderCancellationException ex) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(HttpStatus.BAD_REQUEST.value(),
                        "Không thể hủy đơn hàng", ex.getMessage()));
    }

    @ExceptionHandler(OrderNotCompleteException.class)
    public ResponseEntity<ApiResponse<Void>> handleOrderNotCompleteException(OrderNotCompleteException ex) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(HttpStatus.BAD_REQUEST.value(),
                        "Đơn hàng chưa hoàn thành", ex.getMessage()));
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<ApiResponse<Void>> handleRuntimeException(RuntimeException ex) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(HttpStatus.BAD_REQUEST.value(),
                        "Lỗi xử lý yêu cầu", ex.getMessage()));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleGeneralException(Exception ex) {
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
                        "Lỗi hệ thống", ex.getMessage()));
    }

    @ExceptionHandler(CategoryNotEmptyException.class)
    public ResponseEntity<ApiResponse<Void>> handleCategoryNotEmptyException(CategoryNotEmptyException ex) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(HttpStatus.BAD_REQUEST.value(),
                        "Lỗi xóa danh mục không hợp lệ", ex.getMessage()));
    }

    @ExceptionHandler(VoucherNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleVoucherNotFoundException(VoucherNotFoundException ex) {
        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(),
                        "Không tìm thấy dữ liệu", ex.getMessage()));
    }

    @ExceptionHandler(OrderAmountBelowMinimumException.class)
    public ResponseEntity<ApiResponse<Void>> handleOrderAmountBelowMinimumException(OrderAmountBelowMinimumException ex) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(HttpStatus.BAD_REQUEST.value(),
                        "Không thể áp mã giảm giá", ex.getMessage()));
    }

    @ExceptionHandler(VoucherUsageLimitExceededException.class)
    public ResponseEntity<ApiResponse<Void>> handleVoucherUsageLimitExceededException(VoucherUsageLimitExceededException ex) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(HttpStatus.BAD_REQUEST.value(),
                        "Lỗi giới hạn lượt sử dụng voucher", ex.getMessage()));
    }

    @ExceptionHandler(VoucherExpiredException.class)
    public ResponseEntity<ApiResponse<Void>> handleVoucherExpiredException(VoucherExpiredException ex) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(HttpStatus.BAD_REQUEST.value(),
                        "Lỗi hết hạn sử dụng voucher", ex.getMessage()));
    }

    @ExceptionHandler(InactiveVoucherException.class)
    public ResponseEntity<ApiResponse<Void>> handleInactiveVoucherException(InactiveVoucherException ex) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(HttpStatus.BAD_REQUEST.value(),
                        "Lỗi voucher không hoạt động", ex.getMessage()));
    }

    @ExceptionHandler(VoucherCodeExistedException.class)
    public ResponseEntity<ApiResponse<Void>> handleVoucherCodeExistedException(VoucherCodeExistedException ex) {
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(ApiResponse.error(HttpStatus.CONFLICT.value(),
                        "Lỗi trùng mã code", ex.getMessage()));
    }

    @ExceptionHandler(CustomerNotHaveVoucherException.class)
    public ResponseEntity<ApiResponse<Void>> handleCustomerNotHaveVoucherException(CustomerNotHaveVoucherException ex) {
        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(),
                        "Lỗi khách hàng không sỡ hữu voucher", ex.getMessage()));
    }

    @ExceptionHandler(VoucherHasBeenUsedException.class)
    public ResponseEntity<ApiResponse<Void>> handleVoucherHasBeenUsedException(VoucherHasBeenUsedException ex) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(HttpStatus.BAD_REQUEST.value(),
                        "Lỗi voucher đã được sử dụng", ex.getMessage()));
    }

    @ExceptionHandler(VoucherHasBeenSavedException.class)
    public ResponseEntity<ApiResponse<Void>> handleVoucherHasBeenSavedException(VoucherHasBeenSavedException ex) {
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(ApiResponse.error(HttpStatus.CONFLICT.value(),
                        "Lỗi voucher đã được lưu", ex.getMessage()));
    }

    @ExceptionHandler(InsufficientBalanceException.class)
    public ResponseEntity<ApiResponse<Void>> handleInsufficientBalanceException(InsufficientBalanceException ex) {
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(ApiResponse.error(HttpStatus.CONFLICT.value(),
                        "Lỗi số dư không đủ", ex.getMessage()));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiResponse<Void>> handleIllegalArgumentException(IllegalArgumentException ex) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(HttpStatus.BAD_REQUEST.value(),
                        "Lỗi tham số không hợp lệ", ex.getMessage()));
    }

    @ExceptionHandler(DeliveryDistanceNotSupportedException.class)
    public ResponseEntity<ApiResponse<Void>> handleDeliveryDistanceNotSupportedException(DeliveryDistanceNotSupportedException ex) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(HttpStatus.BAD_REQUEST.value(),
                        "Khoảng cách giao hàng không hợp lệ", ex.getMessage()));
    }
}
