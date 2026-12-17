package com.thoughtshare.service;

import com.thoughtshare.config.FileStorageConfig;
import com.thoughtshare.exception.InvalidFileException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class LocalFileStorageService implements FileStorageService {

    private static final long MAX_FILE_SIZE_BYTES = 5L * 1024L * 1024L;
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp");
    private static final Map<String, String> MIME_TO_EXTENSION = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png",
            "image/webp", "webp"
    );

    private final FileStorageConfig storageConfig;

    public LocalFileStorageService(FileStorageConfig storageConfig) {
        this.storageConfig = storageConfig;
    }

    @Override
    public String storeImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new InvalidFileException("Uploaded image file is empty.");
        }

        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new InvalidFileException("Image exceeds the maximum allowed size of 5 MB.");
        }

        String extension = resolveValidatedExtension(file);
        validateMagicBytes(file, extension);

        String storedFilename = UUID.randomUUID() + "." + extension;
        Path uploadRoot = storageConfig.getUploadRootPath();
        Path targetLocation = uploadRoot.resolve(storedFilename).normalize();

        if (!targetLocation.startsWith(uploadRoot)) {
            throw new InvalidFileException("Invalid storage destination path.");
        }

        try (InputStream inputStream = file.getInputStream()) {
            Files.createDirectories(uploadRoot);
            Files.copy(inputStream, targetLocation, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store uploaded image.", ex);
        }

        return storageConfig.getPublicPath() + "/" + storedFilename;
    }

    @Override
    public void deleteImage(String imageUrl) {
        if (imageUrl == null || imageUrl.isBlank()) {
            return;
        }

        String prefix = storageConfig.getPublicPath() + "/";
        if (!imageUrl.startsWith(prefix)) {
            return;
        }

        String filename = imageUrl.substring(prefix.length());
        if (filename.contains("/") || filename.contains("\\") || filename.contains("..")) {
            return;
        }

        Path uploadRoot = storageConfig.getUploadRootPath();
        Path targetLocation = uploadRoot.resolve(filename).normalize();
        if (!targetLocation.startsWith(uploadRoot)) {
            return;
        }

        try {
            Files.deleteIfExists(targetLocation);
        } catch (IOException ignored) {
            // Best-effort cleanup; entity deletion should still succeed.
        }
    }

    private String resolveValidatedExtension(MultipartFile file) {
        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && !originalFilename.isBlank()) {
            String cleanName = Path.of(originalFilename).getFileName().toString();
            int dotIndex = cleanName.lastIndexOf('.');
            if (dotIndex > 0 && dotIndex < cleanName.length() - 1) {
                extension = cleanName.substring(dotIndex + 1).toLowerCase(Locale.ROOT);
            }
        }

        String contentType = file.getContentType() != null
                ? file.getContentType().toLowerCase(Locale.ROOT)
                : "";

        if (!extension.isEmpty() && !ALLOWED_EXTENSIONS.contains(extension)) {
            throw new InvalidFileException("Unsupported image extension. Allowed types: JPG, JPEG, PNG, WEBP.");
        }

        if (!contentType.isEmpty() && !MIME_TO_EXTENSION.containsKey(contentType)) {
            throw new InvalidFileException("Unsupported image content type. Allowed types: JPG, JPEG, PNG, WEBP.");
        }

        if (!extension.isEmpty()) {
            return extension;
        }

        if (MIME_TO_EXTENSION.containsKey(contentType)) {
            return MIME_TO_EXTENSION.get(contentType);
        }

        throw new InvalidFileException("Could not determine image format. Allowed types: JPG, JPEG, PNG, WEBP.");
    }

    private void validateMagicBytes(MultipartFile file, String extension) {
        byte[] header = new byte[12];
        int bytesRead;
        try (InputStream inputStream = file.getInputStream()) {
            bytesRead = inputStream.readNBytes(header, 0, header.length);
        } catch (IOException ex) {
            throw new InvalidFileException("Unable to inspect uploaded image file.");
        }

        boolean valid = switch (extension) {
            case "jpg", "jpeg" -> isJpeg(header, bytesRead);
            case "png" -> isPng(header, bytesRead);
            case "webp" -> isWebp(header, bytesRead);
            default -> false;
        };

        if (!valid) {
            throw new InvalidFileException("File content does not match a valid JPG, PNG, or WEBP image.");
        }
    }

    private boolean isJpeg(byte[] header, int len) {
        return len >= 3
                && (header[0] & 0xFF) == 0xFF
                && (header[1] & 0xFF) == 0xD8
                && (header[2] & 0xFF) == 0xFF;
    }

    private boolean isPng(byte[] header, int len) {
        return len >= 8
                && (header[0] & 0xFF) == 0x89
                && header[1] == 0x50
                && header[2] == 0x4E
                && header[3] == 0x47
                && header[4] == 0x0D
                && header[5] == 0x0A
                && header[6] == 0x1A
                && header[7] == 0x0A;
    }

    private boolean isWebp(byte[] header, int len) {
        return len >= 12
                && header[0] == 'R'
                && header[1] == 'I'
                && header[2] == 'F'
                && header[3] == 'F'
                && header[8] == 'W'
                && header[9] == 'E'
                && header[10] == 'B'
                && header[11] == 'P';
    }
}
