
package com.lunafyn.backend.controller;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lunafyn.backend.entity.Order;
import com.lunafyn.backend.repository.CustomerRepository;
import com.lunafyn.backend.repository.OrderItemRepository;
import com.lunafyn.backend.repository.OrderRepository;
import com.lunafyn.backend.repository.ProductRepository;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:4200")
public class AdminDashboardController {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final OrderItemRepository orderItemRepository;

    public AdminDashboardController(
            OrderRepository orderRepository,
            ProductRepository productRepository,
            CustomerRepository customerRepository,
            OrderItemRepository orderItemRepository) {

        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.customerRepository = customerRepository;
        this.orderItemRepository = orderItemRepository;
    }

    @GetMapping("/dashboard")
    @Transactional(readOnly = true)
    public Map<String, Object> getDashboard() {

        List<Order> orders = orderRepository.findAllByOrderByCreatedAtDesc();

        double revenue = orders.stream()
                .filter(order -> "PAID".equalsIgnoreCase(order.getPaymentStatus()))
                .mapToDouble(Order::getTotalAmount)
                .sum();

        List<Map<String, Object>> recentOrders = new ArrayList<>();

        for (Order order : orders.stream().limit(5).toList()) {

            List<Map<String, Object>> items =
                    orderItemRepository.findByOrderId(order.getId())
                    .stream()
                    .map(item -> {
                        Map<String, Object> product = new LinkedHashMap<>();
                        product.put("productName", item.getProductName());
                        product.put("quantity", item.getQuantity());
                        product.put("price", item.getPrice());
                        return product;
                    }).toList();

            Map<String, Object> customer = new LinkedHashMap<>();
            customer.put("id", order.getCustomer().getId());
            customer.put("name", order.getCustomer().getFullName());
            customer.put("email", order.getCustomer().getEmail());

            Map<String, Object> orderData = new LinkedHashMap<>();
            orderData.put("orderId", order.getId());
            orderData.put("customer", customer);
            orderData.put("totalAmount", order.getTotalAmount());
            orderData.put("orderStatus", order.getOrderStatus());
            orderData.put("paymentStatus", order.getPaymentStatus());
            orderData.put("createdAt", order.getCreatedAt());
            orderData.put("items", items);

            recentOrders.add(orderData);
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("totalRevenue", revenue);
        response.put("totalOrders", orderRepository.count());
        response.put("totalProducts", productRepository.count());
        response.put("totalCustomers", customerRepository.count());
        response.put("recentOrders", recentOrders);

        return response;
    }
}
