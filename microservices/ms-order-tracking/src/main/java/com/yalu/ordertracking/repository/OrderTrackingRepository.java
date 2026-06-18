package com.yalu.ordertracking.repository;

import com.yalu.ordertracking.model.OrderTracking;
import com.yalu.ordertracking.model.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface OrderTrackingRepository extends JpaRepository<OrderTracking, Long> {

    List<OrderTracking> findByOrderIdOrderByUpdatedAtAsc(Long orderId);

    @Query("SELECT t FROM OrderTracking t WHERE t.orderId = :orderId ORDER BY t.updatedAt DESC")
    List<OrderTracking> findLatestByOrderId(@Param("orderId") Long orderId);

    /** Último estado de un pedido */
    @Query("SELECT t FROM OrderTracking t WHERE t.orderId = :orderId ORDER BY t.updatedAt DESC LIMIT 1")
    Optional<OrderTracking> findCurrentStatus(@Param("orderId") Long orderId);

    /** IDs únicos de pedido por userId (último estado de cada uno) */
    @Query("SELECT DISTINCT t.orderId FROM OrderTracking t WHERE t.userId = :userId")
    List<Long> findOrderIdsByUserId(@Param("userId") Long userId);

    /** Última entrada por pedido para lista de pedidos del usuario */
    @Query("""
        SELECT t FROM OrderTracking t
        WHERE t.userId = :userId
          AND t.updatedAt = (
            SELECT MAX(t2.updatedAt)
            FROM OrderTracking t2
            WHERE t2.orderId = t.orderId
          )
        ORDER BY t.updatedAt DESC
    """)
    List<OrderTracking> findLatestStatusPerOrderByUserId(@Param("userId") Long userId);
}