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
public class ForumPostDto {
    private Long id;
    private String authorUsername;
    private String authorFullName;
    private List<Long> categoryIds;
    private List<String> categoryNames;
    private String title;
    private String content;
    private LocalDateTime createdAt;
    private Integer commentCount;
    private List<ResourceDto> resources;

    /** null = chờ duyệt (gói Free), true = đã duyệt/duyệt tự động (Bạc, Vàng, nhân viên), false = bị từ chối. */
    private Boolean approved;
}
