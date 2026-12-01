package com.agromart.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * The single public entry point for the whole AgroMart backend. The frontend
 * (and Twilio, for the call webhook) talk only to this on port 8080; it looks
 * up the current location of each microservice in Eureka and forwards the
 * request. Routes are defined in application.yml.
 */
@SpringBootApplication
public class ApiGatewayApplication {
    public static void main(String[] args) {
        SpringApplication.run(ApiGatewayApplication.class, args);
    }
}
