package com.ndqb.foodordering.dto.request;


import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

import java.util.List;


@Getter
@Setter
public class UserRequest {
    @NotNull(message = "Full name cannot be null")
    private String fullName;
    @NotBlank(message = "Username cannot be blank")
    private String username;
    @NotBlank(message = "Password cannot be blank")
    private String password;
    @NotBlank(message = "Email cannot be blank")
    @Email(message = "Email is not in correct format")
    private String email;
    @NotBlank(message = "Phone numer cannot be blank")
    @Pattern(regexp = "^0\\d{9}$", message = "Invalid phone number")
    private String phone;
    private String address;
    private List<Long> roleIds;
}
