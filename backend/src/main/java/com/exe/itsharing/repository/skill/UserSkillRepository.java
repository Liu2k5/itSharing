package com.exe.itsharing.repository.skill;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.skill.UserSkill;
import com.exe.itsharing.entity.skill.UserSkillId;

public interface UserSkillRepository extends JpaRepository<UserSkill, UserSkillId> {
    List<UserSkill> findByUserUsername(String username);
}
