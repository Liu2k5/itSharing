package com.exe.itsharing.dto.forum;

import java.time.LocalDateTime;
import java.util.List;

import com.exe.itsharing.dto.resource.ResourceDto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Builder
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CommentDto {
    private Long id;
    private Long postId;
    private String username;
    private String userFullName;
    private String content;
    private LocalDateTime createdAt;
    private List<ResourceDto> resources;
    private Long parentId;
    private int replyCount;
}
