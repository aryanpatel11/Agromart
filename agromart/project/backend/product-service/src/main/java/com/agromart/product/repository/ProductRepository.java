package com.agromart.product.repository;

import com.agromart.product.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.UUID;

public interface ProductRepository extends JpaRepository<Product, UUID>, JpaSpecificationExecutor<Product> {
    List<Product> findBySellerIdAndActiveTrueOrderByCreatedAtDesc(UUID sellerId);
    boolean existsByCategoryId(UUID categoryId);
}
