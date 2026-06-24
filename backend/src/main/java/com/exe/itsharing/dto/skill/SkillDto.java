package com.exe.itsharing.dto.skill;

import java.util.List;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class SkillDto {
    private Long id;
    private String name;
    private List<Long> categoryId;

    private List<String> category;
}