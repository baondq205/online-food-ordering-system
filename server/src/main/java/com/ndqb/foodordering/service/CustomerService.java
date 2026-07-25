package com.ndqb.foodordering.service;

import com.ndqb.foodordering.pojo.Customer;
import com.ndqb.foodordering.pojo.User;

public interface CustomerService {
    Customer createCustomer(User user);
}
