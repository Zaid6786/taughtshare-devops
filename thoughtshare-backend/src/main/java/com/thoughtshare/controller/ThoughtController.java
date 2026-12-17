package com.thoughtshare.controller;

import com.thoughtshare.dto.ThoughtRequest;
import com.thoughtshare.dto.ThoughtResponse;
import com.thoughtshare.service.ThoughtService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/thoughts")
public class ThoughtController {

    private final ThoughtService thoughtService;

    public ThoughtController(ThoughtService thoughtService) {
        this.thoughtService = thoughtService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ThoughtResponse> createThought(@Valid @ModelAttribute ThoughtRequest request) {
        ThoughtResponse created = thoughtService.createThought(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    public ResponseEntity<List<ThoughtResponse>> getAllThoughts() {
        return ResponseEntity.ok(thoughtService.getAllThoughts());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ThoughtResponse> getThoughtById(@PathVariable Long id) {
        return ResponseEntity.ok(thoughtService.getThoughtById(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteThought(@PathVariable Long id) {
        thoughtService.deleteThought(id);
        return ResponseEntity.noContent().build();
    }
}
