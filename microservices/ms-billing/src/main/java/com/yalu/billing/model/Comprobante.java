package com.yalu.billing.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "billing_comprobante")
public class Comprobante {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String tipo; // boleta, factura
    private String serie;
    private Integer correlativo;
    private String numeroPedido;
    private String clienteNombre;
    private String clienteDni;
    private String clienteEmail;
    private Double total;
    private String estado; // emitido, anulado
    private LocalDateTime fechaEmision;

    @Column(columnDefinition = "TEXT")
    private String detalleJson;
}
