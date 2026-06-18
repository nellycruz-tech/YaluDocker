package com.yalu.billing.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.itextpdf.text.*;
import com.itextpdf.text.pdf.*;
import com.yalu.billing.dto.BillingRequest;
import com.yalu.billing.dto.BillingResponse;
import com.yalu.billing.model.Comprobante;
import com.yalu.billing.repository.ComprobanteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Base64;

@Service
@RequiredArgsConstructor
public class BillingService {

    private final ComprobanteRepository repo;
    private final ObjectMapper mapper = new ObjectMapper();

    @Value("${billing.empresa.ruc}")
    private String empresaRuc;

    @Value("${billing.empresa.razon_social}")
    private String empresaRazonSocial;

    @Value("${billing.empresa.direccion}")
    private String empresaDireccion;

    public BillingResponse emitirComprobante(BillingRequest req) {
        try {
            String serie = req.getTipo().equals("boleta") ? "B001" : "F001";
            Integer correlativo = (repo.countByTipoAndSerie(req.getTipo(), serie) + 1);
            String numeroComprobante = serie + "-" + String.format("%08d", correlativo);

            Comprobante comp = new Comprobante();
            comp.setTipo(req.getTipo());
            comp.setSerie(serie);
            comp.setCorrelativo(correlativo);
            comp.setNumeroPedido(req.getNumeroPedido());
            comp.setClienteNombre(req.getClienteNombre());
            comp.setClienteDni(req.getClienteDni());
            comp.setClienteEmail(req.getClienteEmail());
            comp.setTotal(req.getTotal());
            comp.setEstado("emitido");
            comp.setFechaEmision(LocalDateTime.now());
            comp.setDetalleJson(mapper.writeValueAsString(req.getItems()));

            repo.save(comp);

            byte[] pdf = generarPdf(req, numeroComprobante, comp.getFechaEmision());
            String pdfBase64 = Base64.getEncoder().encodeToString(pdf);

            BillingResponse res = new BillingResponse();
            res.setId(comp.getId());
            res.setNumeroComprobante(numeroComprobante);
            res.setTipo(req.getTipo());
            res.setEstado("emitido");
            res.setFechaEmision(comp.getFechaEmision().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")));
            res.setPdfUrl(pdfBase64);
            res.setMensaje("Comprobante emitido correctamente");
            return res;

        } catch (Exception e) {
            BillingResponse res = new BillingResponse();
            res.setEstado("error");
            res.setMensaje("Error al emitir comprobante: " + e.getMessage());
            return res;
        }
    }

    private byte[] generarPdf(BillingRequest req, String numeroComprobante, LocalDateTime fecha) throws Exception {
        Document doc = new Document(PageSize.A4);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        PdfWriter.getInstance(doc, out);
        doc.open();

        Font fontTitulo = new Font(Font.FontFamily.HELVETICA, 16, Font.BOLD);
        Font fontSubtitulo = new Font(Font.FontFamily.HELVETICA, 12, Font.BOLD);
        Font fontNormal = new Font(Font.FontFamily.HELVETICA, 10);
        Font fontPequeno = new Font(Font.FontFamily.HELVETICA, 8);

        // Header empresa
        Paragraph empresa = new Paragraph(empresaRazonSocial, fontTitulo);
        empresa.setAlignment(Element.ALIGN_CENTER);
        doc.add(empresa);

        Paragraph ruc = new Paragraph("RUC: " + empresaRuc, fontNormal);
        ruc.setAlignment(Element.ALIGN_CENTER);
        doc.add(ruc);

        Paragraph dir = new Paragraph(empresaDireccion, fontNormal);
        dir.setAlignment(Element.ALIGN_CENTER);
        doc.add(dir);

        doc.add(new Paragraph(" "));

        // Tipo comprobante
        String tipoLabel = req.getTipo().equals("boleta") ? "BOLETA DE VENTA ELECTRÓNICA" : "FACTURA ELECTRÓNICA";
        Paragraph tipo = new Paragraph(tipoLabel, fontSubtitulo);
        tipo.setAlignment(Element.ALIGN_CENTER);
        doc.add(tipo);

        Paragraph numero = new Paragraph(numeroComprobante, fontSubtitulo);
        numero.setAlignment(Element.ALIGN_CENTER);
        doc.add(numero);

        doc.add(new Paragraph(" "));

        // Datos cliente
        doc.add(new Paragraph("DATOS DEL CLIENTE", fontSubtitulo));
        doc.add(new Paragraph("Nombre: " + req.getClienteNombre(), fontNormal));
        doc.add(new Paragraph("DNI: " + req.getClienteDni(), fontNormal));
        doc.add(new Paragraph("Email: " + req.getClienteEmail(), fontNormal));
        doc.add(new Paragraph("Fecha: " + fecha.format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")), fontNormal));
        doc.add(new Paragraph("N° Pedido: " + req.getNumeroPedido(), fontNormal));

        doc.add(new Paragraph(" "));

        // Tabla de productos
        doc.add(new Paragraph("DETALLE", fontSubtitulo));
        PdfPTable tabla = new PdfPTable(4);
        tabla.setWidthPercentage(100);
        tabla.setWidths(new float[]{5, 1, 2, 2});

        tabla.addCell(new PdfPCell(new Phrase("Producto", fontSubtitulo)));
        tabla.addCell(new PdfPCell(new Phrase("Cant.", fontSubtitulo)));
        tabla.addCell(new PdfPCell(new Phrase("P. Unit.", fontSubtitulo)));
        tabla.addCell(new PdfPCell(new Phrase("Subtotal", fontSubtitulo)));

        if (req.getItems() != null) {
            for (BillingRequest.ItemDto item : req.getItems()) {
                tabla.addCell(new PdfPCell(new Phrase(item.getNombre(), fontNormal)));
                tabla.addCell(new PdfPCell(new Phrase(String.valueOf(item.getCantidad()), fontNormal)));
                tabla.addCell(new PdfPCell(new Phrase("S/. " + String.format("%.2f", item.getPrecioUnitario()), fontNormal)));
                tabla.addCell(new PdfPCell(new Phrase("S/. " + String.format("%.2f", item.getSubtotal()), fontNormal)));
            }
        }

        doc.add(tabla);
        doc.add(new Paragraph(" "));

        // Totales
        double igv = req.getTotal() - (req.getTotal() / 1.18);
        double subtotal = req.getTotal() - igv;

        Paragraph sub = new Paragraph("Subtotal: S/. " + String.format("%.2f", subtotal), fontNormal);
        sub.setAlignment(Element.ALIGN_RIGHT);
        doc.add(sub);

        Paragraph igvP = new Paragraph("IGV (18%): S/. " + String.format("%.2f", igv), fontNormal);
        igvP.setAlignment(Element.ALIGN_RIGHT);
        doc.add(igvP);

        Paragraph total = new Paragraph("TOTAL: S/. " + String.format("%.2f", req.getTotal()), fontSubtitulo);
        total.setAlignment(Element.ALIGN_RIGHT);
        doc.add(total);

        doc.add(new Paragraph(" "));
        Paragraph pie = new Paragraph("Representación impresa de comprobante electrónico - Yalú", fontPequeno);
        pie.setAlignment(Element.ALIGN_CENTER);
        doc.add(pie);

        doc.close();
        return out.toByteArray();
    }
}
