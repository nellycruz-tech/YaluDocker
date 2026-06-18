package com.yalu.billing.repository;

import com.yalu.billing.model.Comprobante;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ComprobanteRepository extends JpaRepository<Comprobante, Long> {
    Optional<Comprobante> findByNumeroPedido(String numeroPedido);
    Integer countByTipoAndSerie(String tipo, String serie);
}
