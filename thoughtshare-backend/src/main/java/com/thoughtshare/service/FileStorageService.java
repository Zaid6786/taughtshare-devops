package com.thoughtshare.service;

import org.springframework.web.multipart.MultipartFile;

public interface FileStorageService {

    /**
     * Validates and stores an uploaded image, returning its public relative URL.
     */
    String storeImage(MultipartFile file);

    /**
     * Deletes a previously stored image by its public URL if present.
     */
    void deleteImage(String imageUrl);
}
