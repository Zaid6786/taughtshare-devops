package com.thoughtshare.config;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.CacheControl;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.concurrent.TimeUnit;

@Configuration
public class FileStorageConfig implements WebMvcConfigurer {

    private final Path uploadRootPath;
    private final String publicPath;

    public FileStorageConfig(
            @Value("${app.upload.dir:uploads}") String uploadDir,
            @Value("${app.upload.public-path:/api/uploads}") String publicPath
    ) {
        this.uploadRootPath = Paths.get(uploadDir).toAbsolutePath().normalize();
        this.publicPath = publicPath.endsWith("/") ? publicPath.substring(0, publicPath.length() - 1) : publicPath;
    }

    @PostConstruct
    public void init() {
        try {
            Files.createDirectories(uploadRootPath);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not initialize upload directory: " + uploadRootPath, ex);
        }
    }

    public Path getUploadRootPath() {
        return uploadRootPath;
    }

    public String getPublicPath() {
        return publicPath;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String resourceLocation = uploadRootPath.toUri().toString();
        if (!resourceLocation.endsWith("/")) {
            resourceLocation += "/";
        }

        registry.addResourceHandler(publicPath + "/**")
                .addResourceLocations(resourceLocation)
                .setCacheControl(CacheControl.maxAge(30, TimeUnit.DAYS).cachePublic());
    }
}
