package com.ndqb.foodordering.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@ConfigurationProperties(prefix = "google.maps")
public class GoogleMapsProperties {
    private String serverApiKey;

}
