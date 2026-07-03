package com.exe.itsharing.dto.skill;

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
public class UserSkillDto {
    private String username;
    private Long skillId;
    private String skillName;
    private Integer level;
    private Integer yearOfExperience;
}
