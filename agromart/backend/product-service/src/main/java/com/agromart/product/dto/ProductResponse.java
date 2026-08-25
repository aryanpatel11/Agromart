package com.agromart.product.dto;

import com.agromart.product.model.Product;

import java.math.BigDecimal;
import java.util.UUID;

public record ProductResponse(
        UUID id,
        UUID sellerId,
        UUID categoryId,
        String categoryName,
        String name,
        String photoUrl,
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
    public static ProductResponse from(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getSellerId(),
                product.getCategory().getId(),
                product.getCategory().getName(),
                product.getName(),
                product.getPhotoUrl(),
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
