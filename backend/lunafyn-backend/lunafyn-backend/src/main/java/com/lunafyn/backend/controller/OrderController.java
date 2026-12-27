
package com.lunafyn.backend.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lunafyn.backend.service.OrderService;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:4200")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // CREATE NEW ORDER
    @PostMapping
    public ResponseEntity<?> createOrder(
            @RequestBody Map<String, Object> request) {

        try {
            Long customerId = Long.valueOf(
                    request.get("customerId").toString());

            String address = request.get("address").toString();
            String city = request.get("city").toString();
            String pincode = request.get("pincode").toString();

            List<Map<String, Object>> items =
                    (List<Map<String, Object>>) request.get("items");

            Map<String, Object> response =
                    orderService.createOrder(
                            customerId,
                            address,
                            city,
                            pincode,
                            items
                    );

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(response);

        } catch (Exception e) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage() == null
                            ? "Order could not be placed"
                            : e.getMessage())
            );
        }
    }

    // GET CUSTOMER ORDER HISTORY
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<?> getCustomerOrders(
            @PathVariable Long customerId) {

        try {
            List<Map<String, Object>> orders =
                    orderService.getCustomerOrders(customerId);

            return ResponseEntity.ok(orders);

        } catch (Exception e) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", "Unable to fetch customer orders")
            );
        }
    }

    // GET ALL ORDERS FOR ADMIN
    @GetMapping("/admin")
    public ResponseEntity<?> getAllOrders() {

        try {
            List<Map<String, Object>> orders =
                    orderService.getAllOrders();

            return ResponseEntity.ok(orders);

        } catch (Exception e) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", "Unable to fetch all orders")
            );
        }
    }

    // UPDATE ORDER STATUS
    @PutMapping("/{orderId}/status")
    public ResponseEntity<?> updateOrderStatus(
            @PathVariable Long orderId,
            @RequestBody Map<String, String> request) {

        try {
            String status = request.get("status");

            Map<String, Object> response =
                    orderService.updateOrderStatus(orderId, status);

            return ResponseEntity.ok(response);

        } catch (Exception e) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage() == null
                            ? "Unable to update order status"
                            : e.getMessage())
            );
        }
    }

    // CANCEL ORDER
    @PutMapping("/{orderId}/cancel")
    public ResponseEntity<?> cancelOrder(
            @PathVariable Long orderId) {

        try {
            Map<String, Object> response =
                    orderService.cancelOrder(orderId);

            return ResponseEntity.ok(response);

        } catch (Exception e) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage() == null
                            ? "Unable to cancel order"
                            : e.getMessage())
            );
        }
    }
}

