package com.thoughtshare.service;

import com.thoughtshare.config.FileStorageConfig;
import com.thoughtshare.exception.InvalidFileException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class LocalFileStorageServiceTest {

    @TempDir
    Path tempDir;

    @Test
    void storeImage_validPng_savesAndReturnsPublicUrl() {
        FileStorageConfig config = new FileStorageConfig(tempDir.toString(), "/api/uploads");
        config.init();
        LocalFileStorageService storage = new LocalFileStorageService(config);

        byte[] pngHeader = new byte[]{(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00};
        MockMultipartFile file = new MockMultipartFile("image", "../evil.png", "image/png", pngHeader);

        String url = storage.storeImage(file);
        assertTrue(url.startsWith("/api/uploads/"));
        assertTrue(url.endsWith(".png"));

        String filename = url.substring("/api/uploads/".length());
        assertFalse(filename.contains(".."));
        assertTrue(Files.exists(tempDir.resolve(filename)));

        storage.deleteImage(url);
        assertFalse(Files.exists(tempDir.resolve(filename)));
    }

    @Test
    void storeImage_spoofedPngMagicBytes_throwsInvalidFileException() {
        FileStorageConfig config = new FileStorageConfig(tempDir.toString(), "/api/uploads");
        config.init();
        LocalFileStorageService storage = new LocalFileStorageService(config);

        MockMultipartFile fakePng = new MockMultipartFile(
                "image", "fake.png", "image/png", "not-actually-a-png".getBytes()
        );

        InvalidFileException ex = assertThrows(InvalidFileException.class, () -> storage.storeImage(fakePng));
        assertEquals("File content does not match a valid JPG, PNG, or WEBP image.", ex.getMessage());
    }

    @Test
    void storeImage_unsupportedExtension_throwsInvalidFileException() {
        FileStorageConfig config = new FileStorageConfig(tempDir.toString(), "/api/uploads");
        config.init();
        LocalFileStorageService storage = new LocalFileStorageService(config);

        MockMultipartFile svg = new MockMultipartFile(
                "image", "vector.svg", "image/svg+xml", "<svg></svg>".getBytes()
        );

        assertThrows(InvalidFileException.class, () -> storage.storeImage(svg));
    }
}
