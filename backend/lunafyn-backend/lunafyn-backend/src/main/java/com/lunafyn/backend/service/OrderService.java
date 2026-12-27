
package com.lunafyn.backend.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.lunafyn.backend.entity.Customer;
import com.lunafyn.backend.entity.Order;
import com.lunafyn.backend.entity.OrderItem;
import com.lunafyn.backend.repository.CustomerRepository;
import com.lunafyn.backend.repository.OrderItemRepository;
import com.lunafyn.backend.repository.OrderRepository;

@Service
public class OrderService {

    private final CustomerRepository customerRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;

    public OrderService(
            CustomerRepository customerRepository,
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository) {

        this.customerRepository = customerRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
    }

    // CREATE NEW ORDER
    @Transactional
    public Map<String, Object> createOrder(
            Long customerId,
            String shippingAddress,
            String city,
            String pincode,
            List<Map<String, Object>> items) {

        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        if (items == null || items.isEmpty()) {
            throw new RuntimeException("Order items cannot be empty");
        }

        double totalAmount = 0;

        for (Map<String, Object> item : items) {

            double price = Double.parseDouble(item.get("price").toString());
            int quantity = Integer.parseInt(item.get("quantity").toString());

            if (price <= 0 || quantity <= 0) {
                throw new RuntimeException("Invalid product price or quantity");
            }

            totalAmount += price * quantity;
        }

        Order order = new Order();
        order.setCustomer(customer);
        order.setTotalAmount(totalAmount);
        order.setShippingAddress(shippingAddress);
        order.setCity(city);
        order.setPincode(pincode);

        Order savedOrder = orderRepository.save(order);

        for (Map<String, Object> item : items) {

            OrderItem orderItem = new OrderItem();

            orderItem.setOrder(savedOrder);
            orderItem.setProductId(
                    Long.parseLong(item.get("id").toString()));
            orderItem.setProductName(item.get("name").toString());
            orderItem.setPrice(
                    Double.parseDouble(item.get("price").toString()));
            orderItem.setQuantity(
                    Integer.parseInt(item.get("quantity").toString()));

            orderItemRepository.save(orderItem);
        }

        return Map.of(
                "message", "Order placed successfully",
                "orderId", savedOrder.getId(),
                "totalAmount", totalAmount,
                "orderStatus", savedOrder.getOrderStatus()
        );
    }

    // GET CUSTOMER ORDER HISTORY
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getCustomerOrders(Long customerId) {

        List<Order> orders =
                orderRepository.findByCustomerIdOrderByCreatedAtDesc(customerId);

        List<Map<String, Object>> response = new ArrayList<>();

        for (Order order : orders) {

            List<Map<String, Object>> items =
                    orderItemRepository.findByOrderId(order.getId())
                            .stream()
                            .map(item -> Map.<String, Object>of(
                                    "productId", item.getProductId(),
                                    "productName", item.getProductName(),
                                    "price", item.getPrice(),
                                    "quantity", item.getQuantity(),
                                    "subtotal", item.getSubtotal()
                            ))
                            .toList();

            Map<String, Object> orderData = new HashMap<>();

            orderData.put("orderId", order.getId());
            orderData.put("totalAmount", order.getTotalAmount());
            orderData.put("orderStatus", order.getOrderStatus());
            orderData.put("paymentStatus", order.getPaymentStatus());
            orderData.put("address", order.getShippingAddress());
            orderData.put("city", order.getCity());
            orderData.put("pincode", order.getPincode());
            orderData.put("createdAt", order.getCreatedAt());
            orderData.put("items", items);

            response.add(orderData);
        }

        return response;
    }

    // GET ALL ORDERS FOR ADMIN
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAllOrders() {

        List<Order> orders =
                orderRepository.findAllByOrderByCreatedAtDesc();

        List<Map<String, Object>> response = new ArrayList<>();

        for (Order order : orders) {

            List<Map<String, Object>> items =
                    orderItemRepository.findByOrderId(order.getId())
                            .stream()
                            .map(item -> Map.<String, Object>of(
                                    "productId", item.getProductId(),
                                    "productName", item.getProductName(),
                                    "price", item.getPrice(),
                                    "quantity", item.getQuantity(),
                                    "subtotal", item.getSubtotal()
                            ))
                            .toList();

            Map<String, Object> orderData = new HashMap<>();

            orderData.put("orderId", order.getId());
            orderData.put("customerId", order.getCustomer().getId());
            orderData.put("customerName", order.getCustomer().getFullName());
            orderData.put("totalAmount", order.getTotalAmount());
            orderData.put("orderStatus", order.getOrderStatus());
            orderData.put("paymentStatus", order.getPaymentStatus());
            orderData.put("address", order.getShippingAddress());
            orderData.put("city", order.getCity());
            orderData.put("pincode", order.getPincode());
            orderData.put("createdAt", order.getCreatedAt());
            orderData.put("items", items);

            response.add(orderData);
        }

        return response;
    }

    // UPDATE ORDER STATUS
    @Transactional
    public Map<String, Object> updateOrderStatus(Long orderId, String status) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (status == null || status.isBlank()) {
            throw new RuntimeException("Order status is required");
        }

        String newStatus = status.trim().toUpperCase();

        List<String> allowedStatuses = List.of(
                "PLACED",
                "PROCESSING",
                "SHIPPED",
                "DELIVERED",
                "CANCELLED"
        );

        if (!allowedStatuses.contains(newStatus)) {
            throw new RuntimeException("Invalid order status");
        }

        String currentStatus = order.getOrderStatus();

        if ("CANCELLED".equals(currentStatus)
                || "DELIVERED".equals(currentStatus)) {
            throw new RuntimeException("This order cannot be updated");
        }

        if ("CANCELLED".equals(newStatus)
                && "SHIPPED".equals(currentStatus)) {
            throw new RuntimeException("Shipped order cannot be cancelled");
        }

        order.setOrderStatus(newStatus);
        orderRepository.save(order);

        return Map.of(
                "message", "Order status updated successfully",
                "orderId", order.getId(),
                "orderStatus", order.getOrderStatus()
        );
    }

    // CANCEL ORDER
    @Transactional
    public Map<String, Object> cancelOrder(Long orderId) {

        return updateOrderStatus(orderId, "CANCELLED");
    }
}
