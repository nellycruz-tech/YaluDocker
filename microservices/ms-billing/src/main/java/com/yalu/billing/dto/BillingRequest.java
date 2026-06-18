package com.yalu.billing.dto;

import lombok.Data;
import java.util.List;

@Data
public class BillingRequest {
    private String numeroPedido;
    private String tipo; // boleta o factura
    private String clienteNombre;
    private String clienteDni;
    private String clienteEmail;
    private Double total;
    private List<ItemDto> items;

    @Data
    public static class ItemDto {
        private String nombre;
        private Integer cantidad;
        private Double precioUnitario;
        private Double subtotal;
    }
}
