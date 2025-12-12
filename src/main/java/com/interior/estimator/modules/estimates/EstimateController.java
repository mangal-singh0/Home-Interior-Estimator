package com.interior.estimator.modules.estimates;

import com.interior.estimator.modules.estimates.Estimate.EstimateLine;
import com.interior.estimator.modules.estimates.EstimateRequest;
import com.interior.estimator.tenant.TenantContext;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.xhtmlrenderer.pdf.ITextRenderer;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.OutputStreamWriter;
import java.io.StringWriter;
import java.nio.charset.StandardCharsets;
import java.util.List;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import javax.validation.Valid;

@RestController
@RequestMapping("/api/v1/estimates")
@RequiredArgsConstructor
@Slf4j
public class EstimateController {

    private final EstimateService estimateService;
    private final EstimateRepository estimateRepository;

    @PostMapping
    public Estimate create(@Valid @RequestBody EstimateRequest request) {
        log.info("Received request to create estimate for project: {}", request.getProjectId());
        return estimateService.createEstimate(request);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Estimate> get(@PathVariable String id) {
        return ResponseEntity.ok(estimateService.get(id));
    }
    
    @PostMapping("/{id}/recalculate")
    public ResponseEntity<Estimate> recalculate(@PathVariable String id) {
         return ResponseEntity.ok(estimateService.recalculate(id));
    }

    // Export - CSV & PDF

    @PostMapping("/{id}/export")
    public ResponseEntity<byte[]> export(@PathVariable String id, @RequestParam(defaultValue = "pdf") String format) {
        Estimate estimate = estimateService.get(id);
        
        if ("csv".equalsIgnoreCase(format)) {
            return exportCsv(estimate);
        } else {
             return exportPdf(estimate);
        }
    }

    private ResponseEntity<byte[]> exportCsv(Estimate estimate) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream();
             CSVPrinter printer = new CSVPrinter(new OutputStreamWriter(out, StandardCharsets.UTF_8), CSVFormat.DEFAULT.withHeader("Product", "Count", "Material", "Qty", "Rate", "Cost"))) {
            
            for(EstimateLine line : estimate.getLines()) {
                for(Estimate.MaterialBreakdown bd : line.getBreakdowns()) {
                    printer.printRecord(
                        line.getProductName(),
                        line.getCount(),
                        bd.getMaterialName(),
                        bd.getQuantity(),
                        bd.getRate(),
                        bd.getCost()
                    );
                }
            }
            printer.flush();
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=estimate.csv")
                    .contentType(MediaType.TEXT_PLAIN)
                    .body(out.toByteArray());
        } catch (IOException e) {
           throw new RuntimeException("CSV Export failed", e);
        }
    }

    private ResponseEntity<byte[]> exportPdf(Estimate estimate) {
        // Very basic HTML generation for "flying-saucer"
        StringBuilder html = new StringBuilder();
        html.append("<html><body>");
        html.append("<h1>Estimate Ref: ").append(estimate.getId()).append("</h1>");
        html.append("<table border='1' style='width:100%; border-collapse: collapse;'>");
        html.append("<tr><th>Product</th><th>Material</th><th>Qty</th><th>Cost</th></tr>");
        
        for(EstimateLine line : estimate.getLines()) {
             for(Estimate.MaterialBreakdown bd : line.getBreakdowns()) {
                 html.append("<tr>");
                 html.append("<td>").append(line.getProductName()).append("</td>");
                 html.append("<td>").append(bd.getMaterialName()).append("</td>");
                 html.append("<td>").append(bd.getQuantity()).append("</td>");
                 html.append("<td>").append(bd.getCost()).append("</td>");
                 html.append("</tr>");
             }
        }
        
        html.append("</table>");
        html.append("<h3>Total: ").append(estimate.getTotalCost()).append("</h3>");
        html.append("</body></html>");

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            ITextRenderer renderer = new ITextRenderer();
            renderer.setDocumentFromString(html.toString());
            renderer.layout();
            renderer.createPDF(out);
            
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=estimate.pdf")
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(out.toByteArray());
        } catch (Exception e) {
             throw new RuntimeException("PDF Export failed", e);
        }
    }
}
