package com.agromart.product.service;

import com.agromart.product.dto.CategoryRequest;
import com.agromart.product.dto.CategoryResponse;
import com.agromart.product.model.Category;
import com.agromart.product.repository.CategoryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
public class CategoryService {

    private final CategoryRepository repository;

    public CategoryService(CategoryRepository repository) {
        this.repository = repository;
    }

    public List<CategoryResponse> activeCategories() {
        return repository.findByActiveTrueOrderByNameAsc()
                .stream()
                .map(CategoryResponse::from)
                .toList();
    }

    public List<CategoryResponse> allCategories() {
        return repository.findAll()
                .stream()
                .sorted((a, b) -> a.getName().compareToIgnoreCase(b.getName()))
                .map(CategoryResponse::from)
                .toList();
    }

    public CategoryResponse create(CategoryRequest request) {
        String name = request.getName().trim();

        if (repository.existsByNameIgnoreCase(name)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Category already exists");
        }

        Category category = new Category();
        category.setName(name);
        category.setDescription(blankToNull(request.getDescription()));
        category.setActive(true);

        return CategoryResponse.from(repository.save(category));
    }

    public CategoryResponse update(UUID id, CategoryRequest request) {
        Category category = find(id);

        String newName = request.getName().trim();
        repository.findByNameIgnoreCase(newName).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Category already exists");
            }
        });

        category.setName(newName);
        category.setDescription(blankToNull(request.getDescription()));

        return CategoryResponse.from(repository.save(category));
    }

    public CategoryResponse setActive(UUID id, boolean active) {
        Category category = find(id);
        category.setActive(active);
        return CategoryResponse.from(repository.save(category));
    }

    public void delete(UUID id) {
        Category category = find(id);
        category.setActive(false);
        repository.save(category);
    }

    public Category findActive(UUID id) {
        Category category = find(id);
        if (!category.isActive()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category is inactive");
        }
        return category;
    }

    private Category find(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found"));
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
