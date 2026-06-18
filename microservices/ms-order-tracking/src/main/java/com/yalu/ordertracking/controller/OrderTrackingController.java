package com.yalu.ordertracking.controller;

import com.yalu.ordertracking.dto.OrderStatusRequest;
import com.yalu.ordertracking.model.OrderTracking;
import com.yalu.ordertracking.service.OrderTrackingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class OrderTrackingController {

    private final OrderTrackingService orderTrackingService;

    /** Crear / actualizar estado de un pedido */
    @PostMapping("/status")
    public ResponseEntity<OrderTracking> updateStatus(@RequestBody OrderStatusRequest request) {
        return ResponseEntity.ok(orderTrackingService.updateStatus(request));
    }

    /** Estado actual de un pedido */
    @GetMapping("/status/{orderId}")
    public ResponseEntity<?> getCurrentStatus(@PathVariable Long orderId) {
        return orderTrackingService.getCurrentStatus(orderId)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    /** Historial completo de un pedido */
    @GetMapping("/history/{orderId}")
    public ResponseEntity<List<OrderTracking>> getHistory(@PathVariable Long orderId) {
        return ResponseEntity.ok(orderTrackingService.getHistory(orderId));
    }

    /**
     * Último estado de cada pedido de un usuario.
     * Llamado internamente por el backend Django — NO expuesto al frontend directamente.
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<OrderTracking>> getOrdersByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(orderTrackingService.getLatestStatusByUser(userId));
    }

    /** Healthcheck */
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("ms-order-tracking OK");
    }
}