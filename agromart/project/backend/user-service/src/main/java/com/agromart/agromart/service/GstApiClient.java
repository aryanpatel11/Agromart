package com.agromart.agromart.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

/**
 * Talks to https://www.gstinapi.in (GET /v1/gstin/{gstin}, header x-api-key).
 * Response shape, per gstinapi.in's own official Python/Node/Apify clients:
 * <pre>
 * {
 *   "success": true,
 *   "gstin": "33AAACC1206D1ZN",
 *   "credits_remaining": 9,
 *   "data": {
 *     "gstin": "33AAACC1206D1ZN",
 *     "legal_name": "CENTRAL WAREHOUSING CORPORATION",
 *     "trade_name": "CENTRAL WAREHOUSING CORPORATION",
 *     "status": "Active",          // Active | Cancelled | Suspended
 *     "taxpayer_type": "Regular",
 *     ...
 *   }
 * }
 * </pre>
 * Known error statuses from gstinapi.in: 400 invalid format, 401 bad API key,
 * 402 out of credits, 403 account disabled, 404 GSTIN not found, 429 rate
 * limited, 502 upstream GST network issue.
 */
@Component
public class GstApiClient {

    private final RestClient restClient;
    private final String apiKey;
    private final ObjectMapper mapper = new ObjectMapper();

    public GstApiClient(
            @Value("${agromart.gst.api-base-url:https://www.gstinapi.in}") String baseUrl,
            @Value("${agromart.gst.api-key:}") String apiKey) {
        this.restClient = RestClient.builder().baseUrl(baseUrl).build();
        this.apiKey = apiKey;
    }

    public GstLookupResult lookup(String gstin) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "GST verification is not configured on the server (missing agromart.gst.api-key)");
        }

        try {
            ResponseEntity<String> response = restClient.get()
                    .uri("/v1/gstin/{gstin}", gstin)
                    .header("x-api-key", apiKey)
                    .accept(MediaType.APPLICATION_JSON)
                    .retrieve()
                    .toEntity(String.class);

            JsonNode root = mapper.readTree(response.getBody());
            JsonNode data = root.path("data");
            boolean success = root.path("success").asBoolean(false);
            String status = data.path("status").asText("");

            return new GstLookupResult(
                    success,
                    status,
                    data.path("legal_name").asText(null),
                    data.path("trade_name").asText(null),
                    null
            );

        } catch (HttpClientErrorException ex) {
            // Not every HTTP status code gstinapi.in can return has a dedicated
            // HttpClientErrorException subclass in Spring (402 Payment Required
            // notably doesn't), so we switch on the raw status code value
            // instead of catching specific subclasses like .BadRequest()/.NotFound().
            int status = ex.getStatusCode().value();
            switch (status) {
                case 400 -> {
                    return GstLookupResult.failed("That GSTIN failed gstinapi.in's format check.");
                }
                case 401 -> throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                        "GST verification is misconfigured (the API key was rejected). Please contact support.");
                case 402 -> throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                        "GST verification is temporarily unavailable (lookup credits exhausted). Please try again later.");
                case 403 -> throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                        "GST verification is misconfigured (the API account is deactivated). Please contact support.");
                case 404 -> {
                    return GstLookupResult.failed("No GST registration was found for that number.");
                }
                case 429 -> throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                        "Too many verification attempts right now. Please try again in a minute.");
                default -> throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                        "GST verification failed unexpectedly (HTTP " + status + "). Please try again shortly.");
            }
        } catch (HttpServerErrorException | ResourceAccessException ex) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "The GST verification service is temporarily unreachable. Please try again shortly.");
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Unexpected error while verifying GST number: " + ex.getMessage());
        }
    }

    public record GstLookupResult(
            boolean success, String status, String legalName, String tradeName, String errorMessage) {

        static GstLookupResult failed(String message) {
            return new GstLookupResult(false, null, null, null, message);
        }

        public boolean isActive() {
            return success && "active".equalsIgnoreCase(status);
        }
    }
}
