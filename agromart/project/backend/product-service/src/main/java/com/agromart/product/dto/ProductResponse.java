package com.agromart.product.dto;

import com.agromart.product.model.Product;
import com.agromart.product.model.ProductPhoto;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record ProductResponse(
        UUID id,
        UUID sellerId,
        UUID categoryId,
        String categoryName,
        String name,
        String photoUrl,
        List<ProductPhotoResponse> photos,
        String description,
        BigDecimal quantity,
        BigDecimal pricePerUnit,
        boolean deliveryAvailable,
        String villageCity,
        String taluka,
        String district,
        String state,
        boolean active
) {
    public record ProductPhotoResponse(UUID id, String url) {
        static ProductPhotoResponse from(ProductPhoto p) {
            return new ProductPhotoResponse(p.getId(), p.getUrl());
        }
    }

    public static ProductResponse from(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getSellerId(),
                product.getCategory().getId(),
                product.getCategory().getName(),
                product.getName(),
                product.getPhotoUrl(),
                product.getPhotos().stream().map(ProductPhotoResponse::from).toList(),
                product.getDescription(),
                product.getQuantity(),
                product.getPricePerUnit(),
                product.isDeliveryAvailable(),
                product.getVillageCity(),
                product.getTaluka(),
                product.getDistrict(),
                product.getState(),
                product.isActive()
        );
    }
}
