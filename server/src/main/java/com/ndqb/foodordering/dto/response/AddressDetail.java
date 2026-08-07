package com.ndqb.foodordering.dto.response;

public record AddressDetail(
    String mapboxId,
    String name,
    String fullAddress,
    Double longitude,
    Double latitude
) {

}
