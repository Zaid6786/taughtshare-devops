package com.thoughtshare.dto;

import com.thoughtshare.entity.Thought;

import java.time.Instant;

public record ThoughtResponse(
        Long id,
        String username,
        String content,
        String imageUrl,
        Instant createdAt
) {
    public static ThoughtResponse fromEntity(Thought thought) {
        return new ThoughtResponse(
                thought.getId(),
                thought.getUsername(),
                thought.getContent(),
                thought.getImageUrl(),
                thought.getCreatedAt()
        );
    }
}
