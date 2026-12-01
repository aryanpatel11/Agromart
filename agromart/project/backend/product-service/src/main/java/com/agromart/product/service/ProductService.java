package com.agromart.product.service;
import org.springframework.transaction.annotation.Transactional;

import com.agromart.product.dto.ProductRequest;
import com.agromart.product.dto.ProductResponse;
import com.agromart.product.dto.QuantityRequest;
import com.agromart.product.model.Category;
import com.agromart.product.model.Product;
import com.agromart.product.repository.ProductRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class ProductService {

    private static final Logger log = LoggerFactory.getLogger(ProductService.class);

    private final ProductRepository repository;
    private final CategoryService categoryService;
    private final Path photoDirectory;
    private final long maxPhotoSizeBytes;
    private final int maxPhotosPerProduct;

    public ProductService(
            ProductRepository repository,
            CategoryService categoryService,
            @Value("${agromart.product.photo-directory:uploads/products}") String photoDirectory,
            @Value("${agromart.product.max-photo-size-bytes:2097152}") long maxPhotoSizeBytes,
            @Value("${agromart.product.max-photos-per-product:5}") int maxPhotosPerProduct) {
        this.repository = repository;
        this.categoryService = categoryService;
        this.photoDirectory = Paths.get(photoDirectory).toAbsolutePath().normalize();
        this.maxPhotoSizeBytes = maxPhotoSizeBytes;
        this.maxPhotosPerProduct = maxPhotosPerProduct;
        log.info("Product photos will be stored at: {}", this.photoDirectory);
    }

    @Transactional
    public ProductResponse create(UUID sellerId, ProductRequest request) {
        Category category = categoryService.findActive(request.getCategoryId());

        Product product = new Product();
        product.setSellerId(sellerId);
        apply(product, request, category);

        return ProductResponse.from(repository.save(product));
    }

    @Transactional
    public ProductResponse update(UUID sellerId, UUID productId, ProductRequest request, boolean admin) {
        Product product = find(productId);
        ensureOwnerOrAdmin(product, sellerId, admin);

        Category category = categoryService.findActive(request.getCategoryId());
        apply(product, request, category);

        return ProductResponse.from(repository.save(product));
    }

    @Transactional
    public void delete(UUID sellerId, UUID productId, boolean admin) {
        Product product = find(productId);
        ensureOwnerOrAdmin(product, sellerId, admin);
        product.setActive(false);
        repository.save(product);
    }


    @Transactional
    public ProductResponse addPhotos(UUID sellerId, UUID productId, List<MultipartFile> files, boolean admin) {
        Product product = find(productId);
        ensureOwnerOrAdmin(product, sellerId, admin);

        if (product.photoCount() + files.size() > maxPhotosPerProduct) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "A product can have at most " + maxPhotosPerProduct + " photos (it already has "
                            + product.photoCount() + ").");
        }

        try {
            Files.createDirectories(photoDirectory);
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                    "Could not create photo storage directory on the server: " + ex.getMessage());
        }

        for (MultipartFile file : files) {
            if (file == null || file.isEmpty()) continue;

            String contentType = file.getContentType();
            if (contentType == null || !contentType.toLowerCase(Locale.ROOT).startsWith("image/")) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only image files are allowed");
            }
            if (file.getSize() > maxPhotoSizeBytes) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "\"" + file.getOriginalFilename() + "\" is larger than the "
                                + (maxPhotoSizeBytes / (1024 * 1024)) + "MB limit per photo");
            }

            String original = file.getOriginalFilename() == null ? "image" : file.getOriginalFilename();
            String extension = "";
            int dot = original.lastIndexOf('.');
            if (dot >= 0) {
                extension = original.substring(dot).replaceAll("[^A-Za-z0-9.]", "");
            }
            if (extension.isBlank() || extension.length() > 10) {
                extension = ".jpg";
            }

            String filename = UUID.randomUUID() + extension.toLowerCase(Locale.ROOT);
            Path target = photoDirectory.resolve(filename).normalize();
            if (!target.startsWith(photoDirectory)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid file name");
            }

            try {
                Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            } catch (IOException ex) {
                throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                        "Unable to save photo \"" + original + "\" on the server: " + ex.getMessage());
            }

            product.addPhoto("/uploads/products/" + filename);
            log.info("Saved product photo for product {} at {}", productId, target);
        }

        return ProductResponse.from(repository.save(product));
    }

    @Transactional
    public ProductResponse removePhoto(UUID sellerId, UUID productId, UUID photoId, boolean admin) {
        Product product = find(productId);
        ensureOwnerOrAdmin(product, sellerId, admin);
        var removed = product.removePhoto(photoId);
        if (removed != null) {
            deleteFileQuietly(removed.getUrl());
        }
        return ProductResponse.from(repository.save(product));
    }

    private void deleteFileQuietly(String url) {
        if (url == null || !url.startsWith("/uploads/products/")) return;
        try {
            String filename = url.substring("/uploads/products/".length());
            Path target = photoDirectory.resolve(filename).normalize();
            if (target.startsWith(photoDirectory)) {
                Files.deleteIfExists(target);
            }
        } catch (IOException ex) {
            log.warn("Could not delete photo file for {}: {}", url, ex.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> adminAll() {
        return repository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream()
                .map(ProductResponse::from)
                .toList();
    }

    @Transactional
    public ProductResponse setActive(UUID productId, boolean active) {
        Product product = find(productId);
        product.setActive(active);
        return ProductResponse.from(repository.save(product));
    }

    @Transactional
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
