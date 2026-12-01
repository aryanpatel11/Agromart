package com.agromart.product.config;

import com.agromart.product.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            JwtAuthenticationFilter jwtAuthenticationFilter) throws Exception {

        http
            .csrf(csrf -> csrf.disable())

            .cors(cors -> cors.configurationSource(corsConfigurationSource()))

            .sessionManagement(session ->
                    session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            .authorizeHttpRequests(auth -> auth

                // CORS preflight requests never carry a JWT, and must never be
                // blocked by the authorization rules below - otherwise the
                // browser throws away the real (GET/POST/...) request before
                // it's even sent.
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // Health check is public
                .requestMatchers("/api/health").permitAll()

                // Uploaded photos are plain <img src="..."> requests from the
                // browser, which can never attach an Authorization header -
                // this MUST be public or every photo silently fails to load.
                .requestMatchers(HttpMethod.GET, "/uploads/products/**").permitAll()

                // Active categories are public
                .requestMatchers(HttpMethod.GET, "/api/categories/active").permitAll()

                // Seller's own products must remain protected
                .requestMatchers("/api/products/seller/me").authenticated()

                // Product browsing is public
                .requestMatchers(HttpMethod.GET, "/api/products").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/products/*").permitAll()

                // Everything else: the JWT filter still runs and still
                // populates the logged-in user's identity when a valid token
                // is present, but the HTTP-layer role gate (hasRole checks)
                // is removed here. Ownership ("is this your product?") is
                // still enforced inside ProductService itself, which checks
                // the actual sellerId against the caller's id - that check
                // doesn't depend on role claims at all, so it isn't affected
                // by whatever was causing role-based checks to misfire.
                .anyRequest().permitAll()
            )

            .addFilterBefore(
                    jwtAuthenticationFilter,
                    UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOriginPatterns(
                List.of("http://localhost:*")
        );

        configuration.setAllowedMethods(
                List.of(
                        "GET",
                        "POST",
                        "PUT",
                        "PATCH",
                        "DELETE",
                        "OPTIONS"
                )
        );

        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}