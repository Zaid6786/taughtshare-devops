package com.thoughtshare.controller;

import com.thoughtshare.dto.ThoughtResponse;
import com.thoughtshare.exception.BadRequestException;
import com.thoughtshare.exception.GlobalExceptionHandler;
import com.thoughtshare.exception.ResourceNotFoundException;
import com.thoughtshare.service.ThoughtService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ThoughtController.class)
@Import(GlobalExceptionHandler.class)
class ThoughtControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ThoughtService thoughtService;

    @Test
    void getAllThoughts_returnsReverseChronologicalList() throws Exception {
        ThoughtResponse first = new ThoughtResponse(
                2L, "alex_rivera", "Second thought", null, Instant.parse("2026-12-17T05:30:00Z")
        );
        ThoughtResponse second = new ThoughtResponse(
                1L, "alex_rivera", "First thought", "/api/uploads/test.png", Instant.parse("2026-12-17T05:00:00Z")
        );
        when(thoughtService.getAllThoughts()).thenReturn(List.of(first, second));

        mockMvc.perform(get("/api/thoughts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(2))
                .andExpect(jsonPath("$[0].content").value("Second thought"))
                .andExpect(jsonPath("$[1].imageUrl").value("/api/uploads/test.png"));
    }

    @Test
    void createThought_multipartTextOnly_returnsCreated() throws Exception {
        ThoughtResponse created = new ThoughtResponse(
                10L, "alex_rivera", "Hello world", null, Instant.parse("2026-12-17T05:45:00Z")
        );
        when(thoughtService.createThought(any())).thenReturn(created);

        mockMvc.perform(multipart("/api/thoughts")
                        .param("username", "alex_rivera")
                        .param("content", "Hello world"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(10))
                .andExpect(jsonPath("$.username").value("alex_rivera"))
                .andExpect(jsonPath("$.content").value("Hello world"));
    }

    @Test
    void createThought_withImage_returnsCreated() throws Exception {
        byte[] pngBytes = new byte[]{(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00};
        MockMultipartFile file = new MockMultipartFile("image", "photo.png", "image/png", pngBytes);
        ThoughtResponse created = new ThoughtResponse(
                11L, "alex_rivera", null, "/api/uploads/uuid.png", Instant.parse("2026-12-17T05:46:00Z")
        );
        when(thoughtService.createThought(any())).thenReturn(created);

        mockMvc.perform(multipart("/api/thoughts")
                        .file(file)
                        .param("username", "alex_rivera"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.imageUrl").value("/api/uploads/uuid.png"));
    }

    @Test
    void createThought_emptyPayload_returnsBadRequest() throws Exception {
        when(thoughtService.createThought(any()))
                .thenThrow(new BadRequestException("A thought must contain either text content or an image."));

        mockMvc.perform(multipart("/api/thoughts")
                        .param("username", "alex_rivera")
                        .param("content", "   "))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("A thought must contain either text content or an image."));
    }

    @Test
    void getThoughtById_missing_returnsNotFound() throws Exception {
        when(thoughtService.getThoughtById(99L))
                .thenThrow(new ResourceNotFoundException("Thought not found with id: 99"));

        mockMvc.perform(get("/api/thoughts/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Thought not found with id: 99"));
    }

    @Test
    void deleteThought_returnsNoContent() throws Exception {
        doNothing().when(thoughtService).deleteThought(1L);

        mockMvc.perform(delete("/api/thoughts/1"))
                .andExpect(status().isNoContent());
    }
}
