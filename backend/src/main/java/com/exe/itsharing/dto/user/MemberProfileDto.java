package com.exe.itsharing.dto.user;

import java.util.List;

import com.exe.itsharing.dto.skill.UserSkillDto;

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
public class MemberProfileDto {
    private String username;
    private String fullname;
    private String avatarUrl;
    private String bannerUrl;
    private List<UserSkillDto> skills;
    private Float totalRating;
    private Integer completedTasks;
}
