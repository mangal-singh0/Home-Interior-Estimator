package com.interior.estimator;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.config.EnableMongoAuditing;

@SpringBootApplication
public class EstimatorApplication {
    public static void main(String[] args) {
        SpringApplication.run(EstimatorApplication.class, args);
    }
}
