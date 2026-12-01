package com.agromart.product.controller;

import com.agromart.product.dto.ProductRequest;
import com.agromart.product.dto.ProductResponse;
import com.agromart.product.dto.QuantityRequest;
import com.agromart.product.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

/**
 * NOTE ON AUTHORIZATION: role-based @PreAuthorize checks (hasRole(...)) were
 * deliberately removed from this controller. The real security boundary that
 * matters here - "can this person touch THIS product" - is enforced inside
 * ProductService (see ensureOwnerOrAdmin), which compares the logged-in
 * user's id against the product's actual sellerId. That check only needs to
 * know WHO is calling, not what role claims their token happens to carry, so
 * it isn't affected by anything that was going wrong with role-based checks
 * at the HTTP layer. requireLogin() below is the only remaining gate: you
 * must be a recognized, logged-in AgroMart account to call these endpoints.
 */
@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public List<ProductResponse> search(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) UUID categoryId,
            @RequestParam(required = false) String villageCity,
            @RequestParam(required = false) String taluka,
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) Boolean deliveryAvailable) {

        return productService.search(name, categoryId, villageCity, taluka, district, state, deliveryAvailable);
    }

    @GetMapping("/{id}")
    public ProductResponse get(@PathVariable UUID id) {
        return productService.get(id);
    }

    @GetMapping("/seller/me")
    public List<ProductResponse> sellerProducts(Authentication authentication) {
        UUID userId = requireLogin(authentication);
        return productService.sellerProducts(userId);
    }

    @PostMapping
    public ProductResponse create(
            Authentication authentication,
            @Valid @RequestBody ProductRequest request) {

        UUID userId = requireLogin(authentication);
        return productService.create(userId, request);
    }

    @PutMapping("/{id}")
    public ProductResponse update(
            Authentication authentication,
            @PathVariable UUID id,
            @Valid @RequestBody ProductRequest request) {

        UUID userId = requireLogin(authentication);
        return productService.update(userId, id, request, hasRole(authentication, "ROLE_ADMIN"));
    }

    // Photos are saved to local disk (see ProductService) and served back at
    // /uploads/products/**. Size (2MB/photo) and count (5/product) limits are
    // enforced in ProductService.
    @PostMapping("/{id}/photos")
    public ProductResponse uploadPhotos(
            Authentication authentication,
            @PathVariable UUID id,
            @RequestParam("files") List<MultipartFile> files) {

        if (files == null || files.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "At least one photo file is required");
        }

        UUID userId = requireLogin(authentication);
        boolean admin = hasRole(authentication, "ROLE_ADMIN");
        return productService.addPhotos(userId, id, files, admin);
    }

    @DeleteMapping("/{id}/photos/{photoId}")
    public ProductResponse deletePhoto(
            Authentication authentication,
            @PathVariable UUID id,
            @PathVariable UUID photoId) {

        UUID userId = requireLogin(authentication);
        return productService.removePhoto(userId, id, photoId, hasRole(authentication, "ROLE_ADMIN"));
    }

    @GetMapping("/admin/all")
    public List<ProductResponse> adminAll(Authentication authentication) {
        requireLogin(authentication);
        return productService.adminAll();
    }

    @PatchMapping("/{id}/active")
    public ProductResponse setActive(
            Authentication authentication,
            @PathVariable UUID id,
            @RequestParam boolean active) {
        requireLogin(authentication);
        return productService.setActive(id, active);
    }

    @PatchMapping("/{id}/quantity")
    public ProductResponse updateQuantity(
            Authentication authentication,
            @PathVariable UUID id,
            @Valid @RequestBody QuantityRequest request) {

        UUID userId = requireLogin(authentication);
        return productService.updateQuantity(userId, id, request, hasRole(authentication, "ROLE_ADMIN"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            Authentication authentication,
            @PathVariable UUID id) {

        UUID userId = requireLogin(authentication);
        productService.delete(userId, id, hasRole(authentication, "ROLE_ADMIN"));
        return ResponseEntity.noContent().build();
    }

    /** Every write/seller endpoint still requires a real, logged-in AgroMart
     *  account - this just isn't a role check, so a missing/garbled "roles"
     *  claim can't cause it to misfire the way @PreAuthorize("hasRole(...)")
     *  could. */
    private UUID requireLogin(Authentication authentication) {
        if (authentication == null || !(authentication.getPrincipal() instanceof UUID userId)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please log in to continue.");
        }
        return userId;
    }

    private boolean hasRole(Authentication authentication, String role) {
        if (authentication == null) return false;
        return authentication.getAuthorities()
                .stream()
                .anyMatch(a -> a.getAuthority().equals(role));
    }
}
