package com.yalu.billing.dto;

import lombok.Data;

@Data
public class BillingResponse {
    private Long id;
    private String numeroComprobante;
    private String tipo;
    private String estado;
    private String fechaEmision;
    private String pdfUrl;
    private String mensaje;
}
