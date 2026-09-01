package com.agromart.product.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Paths;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final String photoDirectory;

    public WebConfig(
            @Value("${agromart.product.photo-directory:uploads/products}")
            String photoDirectory) {

        this.photoDirectory = Paths.get(photoDirectory)
                .toAbsolutePath()
                .normalize()
                .toString();
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {

        registry.addResourceHandler("/uploads/products/**")
                .addResourceLocations(
                        "file:" + photoDirectory + "/"
                );
    }
}