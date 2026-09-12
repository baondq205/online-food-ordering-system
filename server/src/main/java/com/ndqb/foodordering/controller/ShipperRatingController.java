package com.ndqb.foodordering.controller;

import com.ndqb.foodordering.dto.request.ShipperRatingRequest;
import com.ndqb.foodordering.dto.response.ApiResponse;
import com.ndqb.foodordering.dto.response.ShipperRatingResponse;
import com.ndqb.foodordering.dto.response.ShipperRatingSummaryResponse;
import com.ndqb.foodordering.service.ShipperRatingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController("/api/orders/")
@RequiredArgsConstructor
@CrossOrigin
public class ShipperRatingController {

    private final ShipperRatingService shipperRatingService;






}
