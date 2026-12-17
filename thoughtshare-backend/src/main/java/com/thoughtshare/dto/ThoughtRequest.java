package com.thoughtshare.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.web.multipart.MultipartFile;

public class ThoughtRequest {

    @NotBlank(message = "Username is required.")
    @Size(max = 100, message = "Username must not exceed 100 characters.")
    private String username;

    @Size(max = 1000, message = "Thought content must not exceed 1000 characters.")
    private String content;

    private MultipartFile image;

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public MultipartFile getImage() {
        return image;
    }

    public void setImage(MultipartFile image) {
        this.image = image;
    }
}
