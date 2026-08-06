package com.ndqb.foodordering;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

import com.ndqb.foodordering.config.GoogleMapsProperties;

@SpringBootApplication
@EnableConfigurationProperties(GoogleMapsProperties.class)
public class ServerApplication {

    public static void main(String[] args) {
        SpringApplication.run(ServerApplication.class, args);
    }

}
