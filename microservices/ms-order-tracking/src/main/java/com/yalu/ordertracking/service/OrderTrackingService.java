package com.yalu.ordertracking.service;

import com.yalu.ordertracking.dto.OrderStatusRequest;
import com.yalu.ordertracking.model.OrderTracking;
import com.yalu.ordertracking.repository.OrderTrackingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class OrderTrackingService {

    private final OrderTrackingRepository repo;

    public OrderTracking updateStatus(OrderStatusRequest req) {
        OrderTracking tracking = new OrderTracking();
        tracking.setOrderId(req.getOrderId());
        tracking.setUserId(req.getUserId());
        tracking.setStatus(req.getStatus());
        tracking.setDescription(req.getDescription() != null ? req.getDescription() : "");
        return repo.save(tracking);
    }

    public Optional<OrderTracking> getCurrentStatus(Long orderId) {
        return repo.findCurrentStatus(orderId);
    }

    public List<OrderTracking> getHistory(Long orderId) {
        return repo.findByOrderIdOrderByUpdatedAtAsc(orderId);
    }

    /** Último estado de cada pedido del usuario — para "Mis Pedidos" */
    public List<OrderTracking> getLatestStatusByUser(Long userId) {
        return repo.findLatestStatusPerOrderByUserId(userId);
    }
}