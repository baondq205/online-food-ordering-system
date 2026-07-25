package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.pojo.Customer;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.repository.CustomerRepository;
import com.ndqb.foodordering.service.CustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CustomerServiceImpl implements CustomerService {

    private final CustomerRepository customerRepository;

    @Override
    public Customer createCustomer(User user) {
        Customer customer = new Customer();
        customer.setUser(user);
        return customerRepository.save(customer);
    }
}
