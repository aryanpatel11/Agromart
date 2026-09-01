package com.agromart.product.service;
import org.springframework.transaction.annotation.Transactional;

import com.agromart.product.dto.ProductRequest;
import com.agromart.product.dto.ProductResponse;
import com.agromart.product.dto.QuantityRequest;
import com.agromart.product.model.Category;
import com.agromart.product.model.Product;
import com.agromart.product.repository.ProductRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class ProductService {

    private final ProductRepository repository;
    private final CategoryService categoryService;

    public ProductService(ProductRepository repository, CategoryService categoryService) {
        this.repository = repository;
        this.categoryService = categoryService;
    }

    public ProductResponse create(UUID sellerId, ProductRequest request) {
        Category category = categoryService.findActive(request.getCategoryId());

        Product product = new Product();
        product.setSellerId(sellerId);
        apply(product, request, category);

        return ProductResponse.from(repository.save(product));
    }

    public ProductResponse update(UUID sellerId, UUID productId, ProductRequest request, boolean admin) {
        Product product = find(productId);
        ensureOwnerOrAdmin(product, sellerId, admin);

        Category category = categoryService.findActive(request.getCategoryId());
        apply(product, request, category);

        return ProductResponse.from(repository.save(product));
    }

    public void delete(UUID sellerId, UUID productId, boolean admin) {
        Product product = find(productId);
        ensureOwnerOrAdmin(product, sellerId, admin);
        product.setActive(false);
        repository.save(product);
    }


    public ProductResponse uploadPhoto(UUID sellerId, UUID productId, String photoUrl, boolean admin) {
        Product product = find(productId);
        ensureOwnerOrAdmin(product, sellerId, admin);
        product.setPhotoUrl(photoUrl);
        return ProductResponse.from(repository.save(product));
    }

    public ProductResponse addPhotos(UUID sellerId, UUID productId, List<String> photoUrls, boolean admin) {
        Product product = find(productId);
        ensureOwnerOrAdmin(product, sellerId, admin);
        for (String url : photoUrls) {
            product.addPhoto(url);
        }
        return ProductResponse.from(repository.save(product));
    }

    public ProductResponse removePhoto(UUID sellerId, UUID productId, UUID photoId, boolean admin) {
        Product product = find(productId);
        ensureOwnerOrAdmin(product, sellerId, admin);
        product.removePhoto(photoId);
        return ProductResponse.from(repository.save(product));
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> adminAll() {
        return repository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream()
                .map(ProductResponse::from)
                .toList();
    }

    public ProductResponse setActive(UUID productId, boolean active) {
        Product product = find(productId);
        product.setActive(active);
        return ProductResponse.from(repository.save(product));
    }

    public ProductResponse updateQuantity(UUID sellerId, UUID productId, QuantityRequest request, boolean admin) {
        Product product = find(productId);
        ensureOwnerOrAdmin(product, sellerId, admin);
        product.setQuantity(request.getQuantity());
        return ProductResponse.from(repository.save(product));
    }

    @Transactional(readOnly = true)
    public ProductResponse get(UUID id) {
        Product product = find(id);
        if (!product.isActive()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found");
        }
        return ProductResponse.from(product);
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> search(
            String name,
            UUID categoryId,
            String villageCity,
            String taluka,
            String district,
            String state,
            Boolean deliveryAvailable) {

        Specification<Product> specification = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.isTrue(root.get("active")));

            if (name != null && !name.isBlank()) {
                predicates.add(cb.like(
                        cb.lower(root.get("name")),
                        "%" + name.trim().toLowerCase() + "%"
                ));
            }
            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }
            if (villageCity != null && !villageCity.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("villageCity")), villageCity.trim().toLowerCase()));
            }
            if (taluka != null && !taluka.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("taluka")), taluka.trim().toLowerCase()));
            }
            if (district != null && !district.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("district")), district.trim().toLowerCase()));
            }
            if (state != null && !state.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("state")), state.trim().toLowerCase()));
            }
            if (deliveryAvailable != null) {
                predicates.add(cb.equal(root.get("deliveryAvailable"), deliveryAvailable));
            }

            query.orderBy(cb.desc(root.get("createdAt")));
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return repository.findAll(specification)
                .stream()
                .map(ProductResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> sellerProducts(UUID sellerId) {
        return repository.findBySellerIdAndActiveTrueOrderByCreatedAtDesc(sellerId)
                .stream()
                .map(ProductResponse::from)
                .toList();
    }

    private void apply(Product product, ProductRequest request, Category category) {
        product.setCategory(category);
        product.setName(request.getName().trim());
        product.setPhotoUrl(blankToNull(request.getPhotoUrl()));
        product.setDescription(blankToNull(request.getDescription()));
        product.setQuantity(request.getQuantity());
        product.setPricePerUnit(request.getPricePerUnit());
        product.setDeliveryAvailable(request.isDeliveryAvailable());
        product.setVillageCity(request.getVillageCity().trim());
        product.setTaluka(request.getTaluka().trim());
        product.setDistrict(request.getDistrict().trim());
        product.setState(request.getState().trim());
        product.setActive(true);
    }

    private void ensureOwnerOrAdmin(Product product, UUID sellerId, boolean admin) {
        if (!admin && !product.getSellerId().equals(sellerId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can manage only your own products");
        }
    }

    private Product find(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
