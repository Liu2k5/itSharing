package com.exe.itsharing.service.skill;

import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.skill.UserSkillDto;
import com.exe.itsharing.entity.skill.Skill;
import com.exe.itsharing.entity.skill.UserSkill;
import com.exe.itsharing.entity.skill.UserSkillId;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.skill.UserSkillRepository;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.Utils;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserSkillService implements DtoMapping<UserSkill, UserSkillDto> {
    private final UserSkillRepository userSkillRepository;
    private final UserService userService;
    private final SkillService skillService;
    private final Utils utils;

    @Override
    public UserSkillDto toDto(UserSkill entity) {
        if (entity == null) {
            return null;
        }
        return UserSkillDto.builder()
                .username(utils.safe(() -> entity.getUser().getUsername()))
                .skillId(utils.safe(() -> entity.getSkill().getId()))
                .skillName(utils.safe(() -> entity.getSkill().getName()))
                .level(entity.getLevel())
                .yearOfExperience(entity.getYearOfExperience())
                .build();
    }

    @Override
    public UserSkill toEntity(UserSkillDto dto) {
        if (dto == null) {
            return null;
        }
        User user = userService.findById(dto.getUsername());
        Skill skill = skillService.findById(dto.getSkillId());

        return UserSkill.builder()
                .user(user)
                .skill(skill)
                .level(dto.getLevel())
                .yearOfExperience(dto.getYearOfExperience())
                .build();
    }

    public List<UserSkill> findByUsername(String username) {
        return userSkillRepository.findByUserUsername(username);
    }

    public UserSkill save(UserSkillDto dto) {
        UserSkill userSkill = toEntity(dto);
        userSkill.setId(UserSkillId.builder()
                .username(dto.getUsername())
                .skillId(dto.getSkillId())
                .build());
        return userSkillRepository.save(userSkill);
    }

    public UserSkill update(UserSkillDto dto) {
        UserSkillId id = UserSkillId.builder()
                .username(dto.getUsername())
                .skillId(dto.getSkillId())
                .build();
        UserSkill userSkill = userSkillRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User skill not found"));
        if (dto.getLevel() != null) {
            userSkill.setLevel(dto.getLevel());
        }
        if (dto.getYearOfExperience() != null) {
            userSkill.setYearOfExperience(dto.getYearOfExperience());
        }
        return userSkillRepository.save(userSkill);
    }

    public void delete(String username, Long skillId) {
        UserSkillId id = UserSkillId.builder()
                .username(username)
                .skillId(skillId)
                .build();
        if (!userSkillRepository.existsById(id)) {
            throw new RuntimeException("User skill not found");
        }
        userSkillRepository.deleteById(id);
    }

    public void init() {
        if (userSkillRepository.count() == 0) {
            User member = userService.findById("member");
            User member2 = userService.findById("member2");
            User moderator = userService.findById("moderator");
            User admin = userService.findById("admin");

            Skill java = skillService.findByName("Java");
            Skill python = skillService.findByName("Python");
            Skill machineLearning = skillService.findByName("Machine Learning");
            Skill deepLearning = skillService.findByName("Deep Learning");
            Skill javascript = skillService.findByName("JavaScript");
            Skill networkSecurity = skillService.findByName("Network Security");
            Skill penetrationTesting = skillService.findByName("Penetration Testing");
            Skill adobePhotoshop = skillService.findByName("Adobe Photoshop");
            Skill digitalMarketing = skillService.findByName("Digital Marketing");

            // === member: Lê Trung Khoa — Backend & AI ===
            userSkillRepository.save(UserSkill.builder()
                    .user(member)
                    .skill(java)
                    .level(4).yearOfExperience(3).build());
            userSkillRepository.save(UserSkill.builder()
                    .user(member)
                    .skill(python)
                    .level(3).yearOfExperience(2).build());
            userSkillRepository.save(UserSkill.builder()
                    .user(member)
                    .skill(machineLearning)
                    .level(3).yearOfExperience(1).build());
            userSkillRepository.save(UserSkill.builder()
                    .user(member)
                    .skill(deepLearning)
                    .level(2).yearOfExperience(1).build());

            // === member2: Donald Trump — Frontend & Security ===
            userSkillRepository.save(UserSkill.builder()
                    .user(member2)
                    .skill(javascript)
                    .level(5).yearOfExperience(5).build());
            userSkillRepository.save(UserSkill.builder()
                    .user(member2)
                    .skill(networkSecurity)
                    .level(3).yearOfExperience(2).build());
            userSkillRepository.save(UserSkill.builder()
                    .user(member2)
                    .skill(penetrationTesting)
                    .level(3).yearOfExperience(2).build());
            userSkillRepository.save(UserSkill.builder()
                    .user(member2)
                    .skill(adobePhotoshop)
                    .level(4).yearOfExperience(4).build());

            // === moderator: Nguyễn Văn Đài — Fullstack & AI ===
            userSkillRepository.save(UserSkill.builder()
                    .user(moderator)
                    .skill(java)
                    .level(5).yearOfExperience(7).build());
            userSkillRepository.save(UserSkill.builder()
                    .user(moderator)
                    .skill(python)
                    .level(4).yearOfExperience(5).build());
            userSkillRepository.save(UserSkill.builder()
                    .user(moderator)
                    .skill(javascript)
                    .level(4).yearOfExperience(5).build());
            userSkillRepository.save(UserSkill.builder()
                    .user(moderator)
                    .skill(machineLearning)
                    .level(4).yearOfExperience(4).build());
            userSkillRepository.save(UserSkill.builder()
                    .user(moderator)
                    .skill(deepLearning)
                    .level(3).yearOfExperience(3).build());

            // === admin: Nguyễn Thành Nam — Leader, biết nhiều lĩnh vực ===
            userSkillRepository.save(UserSkill.builder()
                    .user(admin)
                    .skill(java)
                    .level(5).yearOfExperience(10).build());
            userSkillRepository.save(UserSkill.builder()
                    .user(admin)
                    .skill(python)
                    .level(5).yearOfExperience(8).build());
            userSkillRepository.save(UserSkill.builder()
                    .user(admin)
                    .skill(digitalMarketing)
                    .level(4).yearOfExperience(6).build());
            userSkillRepository.save(UserSkill.builder()
                    .user(admin)
                    .skill(networkSecurity)
                    .level(4).yearOfExperience(5).build());
            userSkillRepository.save(UserSkill.builder()
                    .user(admin)
                    .skill(adobePhotoshop)
                    .level(3).yearOfExperience(3).build());
        }
    }
}
