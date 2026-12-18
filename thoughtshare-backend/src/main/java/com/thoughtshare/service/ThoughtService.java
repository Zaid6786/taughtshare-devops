package com.thoughtshare.service;

import com.thoughtshare.dto.ThoughtRequest;
import com.thoughtshare.dto.ThoughtResponse;
import com.thoughtshare.entity.Thought;
import com.thoughtshare.exception.BadRequestException;
import com.thoughtshare.exception.ResourceNotFoundException;
import com.thoughtshare.repository.ThoughtRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
public class ThoughtService {

    private final ThoughtRepository thoughtRepository;
    private final FileStorageService fileStorageService;

    public ThoughtService(ThoughtRepository thoughtRepository, FileStorageService fileStorageService) {
        this.thoughtRepository = thoughtRepository;
        this.fileStorageService = fileStorageService;
    }

    @Transactional
    @CacheEvict(cacheNames = "thoughts", allEntries = true)
    public ThoughtResponse createThought(ThoughtRequest request) {
        String trimmedUsername = request.getUsername() != null ? request.getUsername().trim() : "";
        if (trimmedUsername.isEmpty()) {
            throw new BadRequestException("Username is required.");
        }

        String trimmedContent = request.getContent() != null ? request.getContent().trim() : "";
        String normalizedContent = trimmedContent.isEmpty() ? null : trimmedContent;

        MultipartFile image = request.getImage();
        boolean hasImage = image != null && !image.isEmpty();

        if (normalizedContent == null && !hasImage) {
            throw new BadRequestException("A thought must contain either text content or an image.");
        }

        String imageUrl = hasImage ? fileStorageService.storeImage(image) : null;
        Thought thought = new Thought(trimmedUsername, normalizedContent, imageUrl);

        try {
            Thought saved = thoughtRepository.save(thought);
            return ThoughtResponse.fromEntity(saved);
        } catch (RuntimeException ex) {
            if (imageUrl != null) {
                fileStorageService.deleteImage(imageUrl);
            }
            throw ex;
        }
    }

    @Transactional(readOnly = true)
    @Cacheable(cacheNames = "thoughts", key = "'all'")
    public List<ThoughtResponse> getAllThoughts() {
        return thoughtRepository.findAllByOrderByCreatedAtDescIdDesc()
                .stream()
                .map(ThoughtResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    @Cacheable(cacheNames = "thought", key = "#id")
    public ThoughtResponse getThoughtById(Long id) {
        Thought thought = thoughtRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Thought not found with id: " + id));
        return ThoughtResponse.fromEntity(thought);
    }

    @Transactional
    @Caching(evict = {
            @CacheEvict(cacheNames = "thoughts", allEntries = true),
            @CacheEvict(cacheNames = "thought", key = "#id")
    })
    public void deleteThought(Long id) {
        Thought thought = thoughtRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Thought not found with id: " + id));

        String imageUrl = thought.getImageUrl();
        thoughtRepository.delete(thought);
        fileStorageService.deleteImage(imageUrl);
    }
}
