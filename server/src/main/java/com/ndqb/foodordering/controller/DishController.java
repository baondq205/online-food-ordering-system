package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.DiscountRequest;
import com.ndqb.foodordering.dto.request.DishRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.DishResponse;
import com.ndqb.foodordering.dto.response.FavoriteDishResponse;
import com.ndqb.foodordering.dto.response.FoodReviewResponse;
import com.ndqb.foodordering.service.DishService;
import com.ndqb.foodordering.service.FavoriteDishService;
import com.ndqb.foodordering.service.FoodReviewService;
import com.ndqb.foodordering.utils.PageableUtil;

import lombok.RequiredArgsConstructor;

import java.io.IOException;
import java.security.Principal;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/dishes")
@RequiredArgsConstructor
@CrossOrigin
public class DishController {
    private final DishService dishService;
    private final FoodReviewService foodReviewService;
    private final FavoriteDishService favoriteDishService;

    @GetMapping("/public")
    public ApiResponse<Page<DishResponse>> list(@RequestParam Map<String, String> params,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {

        Pageable pageable = PageableUtil.creatPageable(page, size, sortBy, sortDir);
        return ApiResponse.success(dishService.getDishes(params, pageable));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('CREATE_DISH')")
    public ApiResponse<DishResponse> create(@ModelAttribute DishRequest request,
                                            @RequestParam("image") MultipartFile image) throws IOException {
        return ApiResponse.created("Thêm món thành công",
                dishService.createDish(request, image));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAuthority('EDIT_DISH')")
    public ApiResponse<DishResponse> update(@PathVariable Long id,
                                            @ModelAttribute DishRequest request,
                                            @RequestParam(value = "image", required = false) MultipartFile image) {
        return ApiResponse.success("Cập nhật món thành công",
                dishService.updateDish(id, request, image));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('DELETE_DISH')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public ApiResponse<Void> delete(@PathVariable Long id) {
        dishService.deleteDishById(id);
        return ApiResponse.success(null);
    }

    @GetMapping("/{id}/public")
    public ApiResponse<DishResponse> retrieve(@PathVariable Long id) {
        return ApiResponse.success("Tải thông tin món ăn thành công",
                dishService.getDishDTOById(id));
    }

    @GetMapping("/{id}/reviews")
    public ApiResponse<List<FoodReviewResponse>> getReviews(@PathVariable Long id) {
        return ApiResponse.success("Tải danh sách đánh giá thành công",
                foodReviewService.getReviewByDishId(id));
    }

    @PostMapping("/{id}/favorites")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<FavoriteDishResponse> addFavorite(@PathVariable Long id, Principal principal) {
        return ApiResponse.created("Đã thêm vào yêu thích",
                favoriteDishService.addToFavorite(id, principal.getName()));
    }

    @DeleteMapping("/{id}/favorites")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public ApiResponse<Void> removeFavorite(@PathVariable Long id, Principal principal) {
        favoriteDishService.deleteFavoriteDishByDishId(principal.getName(), id);
        return ApiResponse.success(null);
    }

    @PatchMapping("/{id}/discount")
    public ApiResponse<DishResponse> discount(@PathVariable Long id, @RequestBody DiscountRequest request) {
        DishResponse response = dishService.discountDish(id, request);
        return ApiResponse.success(response);
    }
}
