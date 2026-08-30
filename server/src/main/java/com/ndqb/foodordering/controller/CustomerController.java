package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.FavoriteDishResponse;
import com.ndqb.foodordering.service.CustomerService;
import com.ndqb.foodordering.service.FavoriteDishService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {
    private final FavoriteDishService favoriteDishService;

    @GetMapping("/{id}/favorite-dishes")
    public ApiResponse<List<FavoriteDishResponse>> listFavoriteDish(@PathVariable Long id) {
        return ApiResponse.success("Tải danh sách món yêu thích thành công",
                favoriteDishService.getFavoriteDishesByCustomerId(id));
    }

}
