package com.agromart.product.controller;

import com.agromart.product.dto.ProductRequest;
import com.agromart.product.dto.ProductResponse;
import com.agromart.product.dto.QuantityRequest;
import com.agromart.product.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Locale;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;
    private final Path photoDirectory;

    public ProductController(
            ProductService productService,
            @Value("${agromart.product.photo-directory:uploads/products}") String photoDirectory) {
        this.productService = productService;
        this.photoDirectory = Paths.get(photoDirectory).toAbsolutePath().normalize();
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
    @PreAuthorize("hasRole('SELLER')")
    public List<ProductResponse> sellerProducts(Authentication authentication) {
        return productService.sellerProducts((UUID) authentication.getPrincipal());
    }

    @PostMapping
    @PreAuthorize("hasRole('SELLER')")
    public ProductResponse create(
            Authentication authentication,
            @Valid @RequestBody ProductRequest request) {

        return productService.create(
                (UUID) authentication.getPrincipal(),
                request
        );
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('SELLER') or hasRole('ADMIN')")
    public ProductResponse update(
            Authentication authentication,
            @PathVariable UUID id,
            @Valid @RequestBody ProductRequest request) {

        return productService.update(
                (UUID) authentication.getPrincipal(),
                id,
                request,
                hasRole(authentication, "ROLE_ADMIN")
        );
    }

    @PostMapping("/{id}/photo")
    @PreAuthorize("hasRole('SELLER') or hasRole('ADMIN')")
    public ProductResponse uploadPhoto(
            Authentication authentication,
            @PathVariable UUID id,
            @RequestParam("file") MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.BAD_REQUEST,
                    "Photo file is required"
            );
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.toLowerCase(Locale.ROOT).startsWith("image/")) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.BAD_REQUEST,
                    "Only image files are allowed"
            );
        }

        try {
            Files.createDirectories(photoDirectory);

            String original = file.getOriginalFilename() == null ? "image" : file.getOriginalFilename();
            String extension = "";
            int dot = original.lastIndexOf('.');
            if (dot >= 0) {
                extension = original.substring(dot).replaceAll("[^A-Za-z0-9.]", "");
            }
            if (extension.length() > 10) {
                extension = ".jpg";
            }

            UUID photoId = UUID.randomUUID();
            String filename = photoId + extension.toLowerCase(Locale.ROOT);
            Path target = photoDirectory.resolve(filename).normalize();

            if (!target.startsWith(photoDirectory)) {
                throw new IllegalStateException("Invalid photo path");
            }

            Files.copy(file.getInputStream(), target, java.nio.file.StandardCopyOption.REPLACE_EXISTING);

            UUID userId = (UUID) authentication.getPrincipal();
            boolean admin = hasRole(authentication, "ROLE_ADMIN");

            return productService.uploadPhoto(
                    userId,
                    id,
                    "/uploads/products/" + filename,
                    admin
            );

        } catch (java.io.IOException ex) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to save product photo"
            );
        }
    }

    @PostMapping("/{id}/photos")
    @PreAuthorize("hasRole('SELLER') or hasRole('ADMIN')")
    public ProductResponse uploadPhotos(
            Authentication authentication,
            @PathVariable UUID id,
            @RequestParam("files") List<MultipartFile> files) {

        if (files == null || files.isEmpty()) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.BAD_REQUEST,
                    "At least one photo file is required"
            );
        }
        if (files.size() > 8) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.BAD_REQUEST,
                    "A maximum of 8 photos can be uploaded at once"
            );
        }

        List<String> urls = new java.util.ArrayList<>();
        try {
            Files.createDirectories(photoDirectory);
            for (MultipartFile file : files) {
                if (file.isEmpty()) continue;
                String contentType = file.getContentType();
                if (contentType == null || !contentType.toLowerCase(Locale.ROOT).startsWith("image/")) {
                    throw new org.springframework.web.server.ResponseStatusException(
                            org.springframework.http.HttpStatus.BAD_REQUEST,
                            "Only image files are allowed"
                    );
                }
                String original = file.getOriginalFilename() == null ? "image" : file.getOriginalFilename();
                String extension = "";
                int dot = original.lastIndexOf('.');
                if (dot >= 0) {
                    extension = original.substring(dot).replaceAll("[^A-Za-z0-9.]", "");
                }
                if (extension.length() > 10) {
                    extension = ".jpg";
                }
                UUID photoId = UUID.randomUUID();
                String filename = photoId + extension.toLowerCase(Locale.ROOT);
                Path target = photoDirectory.resolve(filename).normalize();
                if (!target.startsWith(photoDirectory)) {
                    throw new IllegalStateException("Invalid photo path");
                }
                Files.copy(file.getInputStream(), target, java.nio.file.StandardCopyOption.REPLACE_EXISTING);
                urls.add("/uploads/products/" + filename);
            }
        } catch (java.io.IOException ex) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to save product photos"
            );
        }

        UUID userId = (UUID) authentication.getPrincipal();
        boolean admin = hasRole(authentication, "ROLE_ADMIN");
        return productService.addPhotos(userId, id, urls, admin);
    }

    @DeleteMapping("/{id}/photos/{photoId}")
    @PreAuthorize("hasRole('SELLER') or hasRole('ADMIN')")
    public ProductResponse deletePhoto(
            Authentication authentication,
            @PathVariable UUID id,
            @PathVariable UUID photoId) {

        return productService.removePhoto(
                (UUID) authentication.getPrincipal(),
                id,
                photoId,
                hasRole(authentication, "ROLE_ADMIN")
        );
    }

    @GetMapping("/admin/all")
    @PreAuthorize("hasRole('ADMIN')")
    public List<ProductResponse> adminAll() {
        return productService.adminAll();
    }

    @PatchMapping("/{id}/active")
    @PreAuthorize("hasRole('ADMIN')")
    public ProductResponse setActive(
            @PathVariable UUID id,
            @RequestParam boolean active) {
        return productService.setActive(id, active);
    }

    @PatchMapping("/{id}/quantity")
    @PreAuthorize("hasRole('SELLER') or hasRole('ADMIN')")
    public ProductResponse updateQuantity(
            Authentication authentication,
            @PathVariable UUID id,
            @Valid @RequestBody QuantityRequest request) {

        return productService.updateQuantity(
                (UUID) authentication.getPrincipal(),
                id,
                request,
                hasRole(authentication, "ROLE_ADMIN")
        );
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SELLER') or hasRole('ADMIN')")
    public ResponseEntity<Void> delete(
            Authentication authentication,
            @PathVariable UUID id) {

        productService.delete(
                (UUID) authentication.getPrincipal(),
                id,
                hasRole(authentication, "ROLE_ADMIN")
        );

        return ResponseEntity.noContent().build();
    }

    private boolean hasRole(Authentication authentication, String role) {
        return authentication.getAuthorities()
                .stream()
                .anyMatch(a -> a.getAuthority().equals(role));
    }
}
