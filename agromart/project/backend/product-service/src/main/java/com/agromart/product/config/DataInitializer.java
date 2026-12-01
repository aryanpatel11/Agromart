package com.agromart.product.config;

import com.agromart.product.model.Category;
import com.agromart.product.repository.CategoryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedDefaultCategories(CategoryRepository repository) {
        return args -> {
            List<String> defaults = List.of(
                    "Seeds",
                    "Tools",
                    "Equipment",
                    "Fertilizers",
                    "Natural Farming",
                    "Other"
            );

            for (String name : defaults) {
                if (repository.findByNameIgnoreCase(name).isEmpty()) {
                    Category category = new Category();
                    category.setName(name);
                    category.setDescription("AgroMart " + name + " products");
                    category.setActive(true);
                    repository.save(category);
                }
            }
        };
    }
}
