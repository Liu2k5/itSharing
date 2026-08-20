package com.exe.itsharing.dto.user;

import java.util.List;

import com.exe.itsharing.dto.resource.ResourceDto;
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
    private ResourceDto avatar;
    private ResourceDto banner;
    private List<UserSkillDto> skills;
    private Float totalRating;
    private Integer completedTasks;
}
