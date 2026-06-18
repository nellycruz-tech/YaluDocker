package com.yalu.billing.controller;

import com.yalu.billing.dto.BillingRequest;
import com.yalu.billing.dto.BillingResponse;
import com.yalu.billing.model.Comprobante;
import com.yalu.billing.repository.ComprobanteRepository;
import com.yalu.billing.service.BillingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/billing")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class BillingController {

    private final BillingService service;
    private final ComprobanteRepository repo;

    @PostMapping("/emitir")
    public ResponseEntity<BillingResponse> emitir(@RequestBody BillingRequest req) {
        return ResponseEntity.ok(service.emitirComprobante(req));
    }

    @GetMapping("/comprobante/{numeroPedido}")
    public ResponseEntity<?> getByPedido(@PathVariable String numeroPedido) {
        return repo.findByNumeroPedido(numeroPedido)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/comprobantes")
    public ResponseEntity<List<Comprobante>> getAll() {
        return ResponseEntity.ok(repo.findAll());
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("ms-billing OK");
    }
}
