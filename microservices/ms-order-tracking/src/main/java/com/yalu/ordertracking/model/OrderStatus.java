package com.yalu.ordertracking.model;

public enum OrderStatus {
    PENDING,      // Pendiente de pago
    PAID,         // Pagado / confirmado
    PREPARING,    // En preparación
    READY,        // Listo para envío
    DISPATCHED,   // Despachado
    ON_THE_WAY,   // En camino
    NEARBY,       // Cerca del destino
    DELIVERED,    // Entregado
    CANCELLED     // Cancelado
}