package com.agromart.product.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;
import java.nio.file.Paths;

/**
 * Exposes the local photo-storage folder at /uploads/products/** over HTTP,
 * so a URL like "/uploads/products/<uuid>.jpg" (as stored on each Product)
 * actually resolves to a real image. Without this, uploaded files exist on
 * disk but the browser gets a 404 trying to display them.
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final String photoDirectory;

    public WebConfig(@Value("${agromart.product.photo-directory:uploads/products}") String photoDirectory) {
        this.photoDirectory = photoDirectory;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        Path absolute = Paths.get(photoDirectory).toAbsolutePath().normalize();
        registry.addResourceHandler("/uploads/products/**")
                .addResourceLocations("file:" + absolute + "/");
    }
}
