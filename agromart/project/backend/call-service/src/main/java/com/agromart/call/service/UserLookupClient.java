package com.agromart.call.service;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import org.springframework.cloud.client.loadbalancer.LoadBalanced;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

/** Resolves a seller's real phone number by calling user-service's public
 *  profile endpoint (GET /api/users/{id}) through Eureka-based load balancing,
 *  so call-service never needs to know user-service's actual host or port. */
@Component
public class UserLookupClient {

    private final RestClient restClient;

    // @LoadBalanced here disambiguates from Spring Boot's own auto-configured,
    // plain (non-load-balanced) RestClient.Builder bean - without this
    // qualifier, having two matching beans would fail to start.
    public UserLookupClient(@LoadBalanced RestClient.Builder loadBalancedRestClientBuilder) {
        this.restClient = loadBalancedRestClientBuilder.baseUrl("http://user-service").build();
    }

    public SellerInfo getSellerPhone(UUID sellerId) {
        try {
            PublicUserResponse response = restClient.get()
                    .uri("/api/users/{id}", sellerId)
                    .retrieve()
                    .body(PublicUserResponse.class);

            if (response == null || response.phone() == null || response.phone().isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "This seller has no phone number on file, so a call can't be connected.");
            }
            return new SellerInfo(response.phone(), response.name());
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Couldn't reach user-service to look up the seller (" + ex.getMessage() + ")");
        }
    }

    public record SellerInfo(String phone, String name) {}

    // Mirrors user-service's PublicUserResponse; only the fields we use are
    // named, everything else in the JSON response is ignored.
    @JsonIgnoreProperties(ignoreUnknown = true)
    private record PublicUserResponse(UUID id, String name, String phone) {}
}
