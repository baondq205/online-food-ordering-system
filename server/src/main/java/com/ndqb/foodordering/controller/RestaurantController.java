package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.RegisterRestaurantRequest;
import com.ndqb.foodordering.dto.response.*;
import com.ndqb.foodordering.mapper.RestaurantMapper;
import com.ndqb.foodordering.service.MenuCategoryService;
import com.ndqb.foodordering.service.RestaurantService;
import com.ndqb.foodordering.service.VoucherService;
import com.ndqb.foodordering.utils.PageableUtil;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.ndqb.foodordering.dto.request.RestaurantUpdateRequest;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/restaurants")
@RequiredArgsConstructor
public class RestaurantController {
    private final RestaurantService restaurantService;
    private final MenuCategoryService menuCategoryService;
    private final RestaurantMapper restaurantMapper;
    private final VoucherService voucherService;

    @GetMapping("/public")
    public ApiResponse<Page<RestaurantResponse>> list(
            @RequestParam Map<String, String> params,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {

        Pageable pageable = PageableUtil.creatPageable(page, size, sortBy, sortDir);

        return ApiResponse.success(restaurantService.getRestaurants(params, pageable));
    }

    @GetMapping("/info")
    public ApiResponse<RestaurantResponse> retrieve(Principal principal) {
        return ApiResponse.success(restaurantService.getRestaurantByUsername(principal.getName()));
    }

    @PutMapping(value = "/info", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<RestaurantResponse> updateInfo(
            @ModelAttribute RestaurantUpdateRequest request,
            @RequestParam(value = "image", required = false) MultipartFile image,
            Principal principal) {
        return ApiResponse.success("Cập nhật thông tin quán ăn thành công",
                restaurantService.updateRestaurant(principal.getName(), request, image));
    }

    @PatchMapping("/status")
    public ApiResponse<RestaurantResponse> updateStatus(
            @RequestParam Boolean isOpen, Principal principal) {
        return ApiResponse.success("Cập nhật trạng thái quán ăn thành công",
                restaurantService.updateStatus(principal.getName(), isOpen));
    }

    @GetMapping("/{id}/public")
    public ApiResponse<RestaurantResponse> retrieve(@PathVariable Long id) {
        return ApiResponse.success("Tải dữ liệu quán ăn thành công",
                restaurantService.getRestaurantId(id));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<RestaurantResponse> create(
            @RequestPart("restaurant") @Valid RegisterRestaurantRequest request,
            @RequestPart(value = "image", required = false) MultipartFile image) {
        return ApiResponse.created("Đăng ký quán thành công",
                restaurantService.createRestaurant(request, image));
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<RestaurantResponse> createJson(@Valid @RequestBody RegisterRestaurantRequest request) {
        return ApiResponse.created("Đăng ký quán thành công",
                restaurantService.createRestaurant(request, null));
    }

    @PatchMapping("/{id}/approval")
    @PreAuthorize("hasAuthority('APPROVE_RESTAURANT')")
    public ApiResponse<RestaurantResponse> approval(@PathVariable Long id, @RequestParam String status) {
        return ApiResponse.success(restaurantService.approvalRestaurant(id, status));
    }

    @GetMapping("/{id}/categories/public")
    public ApiResponse<List<MenuCategoryResponse>> listCategories(@PathVariable Long id) {
        return ApiResponse.success(menuCategoryService.getCategoryByRestaurantId(id));
    }

    @GetMapping("/{id}/vouchers/public")
    public ApiResponse<List<VoucherResponse>> listVouchers(@PathVariable Long id) {
        return ApiResponse.success("Tải danh sách voucher thành công",
                voucherService.findVoucherByRestaurantId(id));
    }
}
