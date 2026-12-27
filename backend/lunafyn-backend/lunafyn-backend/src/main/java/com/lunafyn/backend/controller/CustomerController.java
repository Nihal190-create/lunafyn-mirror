
package com.lunafyn.backend.controller;

import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lunafyn.backend.entity.Customer;
import com.lunafyn.backend.repository.CustomerRepository;

@RestController
@RequestMapping("/api/customers")
@CrossOrigin(origins = "http://localhost:4200")
public class CustomerController {

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;

    public CustomerController(
            CustomerRepository customerRepository,
            PasswordEncoder passwordEncoder) {

        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // CUSTOMER REGISTRATION

    @PostMapping("/register")
    public ResponseEntity<?> registerCustomer(@RequestBody Customer customer) {

        if (customer.getFullName() == null || customer.getFullName().isBlank()
                || customer.getEmail() == null || customer.getEmail().isBlank()
                || customer.getMobile() == null || customer.getMobile().isBlank()
                || customer.getPassword() == null || customer.getPassword().length() < 8) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                            "Please provide valid details. Password must be at least 8 characters."));
        }

        if (customerRepository.existsByEmail(customer.getEmail())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Email already registered."));
        }

        if (customerRepository.existsByMobile(customer.getMobile())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Mobile number already registered."));
        }

        customer.setPassword(passwordEncoder.encode(customer.getPassword()));

        Customer savedCustomer = customerRepository.save(customer);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                        "message", "Customer registered successfully!",
                        "customerId", savedCustomer.getId(),
                        "name", savedCustomer.getFullName(),
                        "email", savedCustomer.getEmail()
                )
        );
    }

    // UPDATE CUSTOMER PROFILE

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCustomer(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        Optional<Customer> optionalCustomer =
                customerRepository.findById(id);

        if (optionalCustomer.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Customer not found."));
        }

        String fullName = request.get("fullName");
        String mobile = request.get("mobile");

        if (fullName == null || fullName.isBlank()
                || mobile == null || mobile.isBlank()) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                            "Full name and mobile number are required."));
        }

        if (!mobile.matches("[0-9]{10,15}")) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                            "Please enter a valid mobile number."));
        }

        Customer customer = optionalCustomer.get();

        Optional<Customer> existingMobile =
                customerRepository.findByMobile(mobile);

        if (existingMobile.isPresent()
                && !existingMobile.get().getId().equals(id)) {

            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message",
                            "Mobile number already registered."));
        }

        customer.setFullName(fullName.trim());
        customer.setMobile(mobile.trim());

        Customer updatedCustomer = customerRepository.save(customer);

        return ResponseEntity.ok(
                Map.of(
                        "message", "Profile updated successfully!",
                        "customerId", updatedCustomer.getId(),
                        "name", updatedCustomer.getFullName(),
                        "email", updatedCustomer.getEmail(),
                        "mobile", updatedCustomer.getMobile()
                )
        );
    }
}
