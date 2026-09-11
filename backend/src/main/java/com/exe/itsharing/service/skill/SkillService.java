package com.exe.itsharing.service.skill;

import java.security.Principal;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.skill.SkillDto;
import com.exe.itsharing.entity.skill.Category;
import com.exe.itsharing.entity.skill.Skill;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.skill.SkillRepository;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SkillService implements DtoMapping<Skill, SkillDto> {
    private final ValidationUtils validationUtils;
    private final SkillRepository skillRepository;
    private final CategoryService categoryService;

    @Override
    @Transactional
    public SkillDto toDto(Skill entity) {
        if (entity == null) {
            return null;
        }

        List<Category> categories = entity.getCategory();

        return SkillDto.builder()
                .id(entity.getId())
                .name(entity.getName())
                .categoryId(categories != null && !categories.isEmpty() ? categories.stream().map(Category::getId).collect(Collectors.toList()) : null)
                .category(categories != null && !categories.isEmpty() ? categories.stream().map(Category::getName).collect(Collectors.toList()) : null)
                .build();
    }

    @Override
    public Skill toEntity(SkillDto dto) {
        if (dto == null) {
            return null;
        }

        List<Category> categories = dto.getCategoryId() != null ? dto.getCategoryId()
        .stream()
        .map(categoryService::findById)
        // .filter(Objects::nonNull)
        .collect(Collectors.toList()) : null;

        return Skill.builder()
                .id(dto.getId())
                .name(dto.getName())
                .category(categories)
                .build();
    }

    public Skill findById(Long skillId) {
        return skillRepository.findById(skillId).orElse(null);
    }

    public void init() {
        if (skillRepository.count() == 0) {
            Category softwareEngineering = categoryService.findByName("Kĩ thuật phần mềm");
            skillRepository.save(Skill.builder().category(List.of(softwareEngineering)).name("Java").build());
            skillRepository.save(Skill.builder().category(List.of(softwareEngineering)).name("Python").build());
            skillRepository.save(Skill.builder().category(List.of(softwareEngineering)).name("JavaScript").build());
            skillRepository.save(Skill.builder().category(List.of(softwareEngineering)).name("C++").build());
            skillRepository.save(Skill.builder().category(List.of(softwareEngineering)).name("C#").build());

            Category artificialIntelligence = categoryService.findByName("Trí tuệ nhân tạo");
            skillRepository.save(Skill.builder().category(List.of(artificialIntelligence)).name("Machine Learning").build());
            skillRepository.save(Skill.builder().category(List.of(artificialIntelligence)).name("Deep Learning").build());
            skillRepository.save(Skill.builder().category(List.of(artificialIntelligence)).name("Natural Language Processing").build());
            skillRepository.save(Skill.builder().category(List.of(artificialIntelligence)).name("Computer Vision").build());
            skillRepository.save(Skill.builder().category(List.of(artificialIntelligence)).name("Reinforcement Learning").build());

            Category informationSecurity = categoryService.findByName("An toàn thông tin");
            skillRepository.save(Skill.builder().category(List.of(informationSecurity)).name("Network Security").build());
            skillRepository.save(Skill.builder().category(List.of(informationSecurity)).name("Cryptography").build());
            skillRepository.save(Skill.builder().category(List.of(informationSecurity)).name("Penetration Testing").build());
            skillRepository.save(Skill.builder().category(List.of(informationSecurity)).name("Incident Response").build());
            skillRepository.save(Skill.builder().category(List.of(informationSecurity)).name("Security Auditing").build());

            Category graphicDesign = categoryService.findByName("Thiết kế đồ họa");
            skillRepository.save(Skill.builder().category(List.of(graphicDesign)).name("Adobe Photoshop").build());
            skillRepository.save(Skill.builder().category(List.of(graphicDesign)).name("Adobe Illustrator").build());
            skillRepository.save(Skill.builder().category(List.of(graphicDesign)).name("Adobe InDesign").build());
            skillRepository.save(Skill.builder().category(List.of(graphicDesign)).name("CorelDRAW").build());
            skillRepository.save(Skill.builder().category(List.of(graphicDesign)).name("Sketch").build());

            Category marketing = categoryService.findByName("Tiếp thị");
            skillRepository.save(Skill.builder().category(List.of(marketing)).name("Digital Marketing").build());
            skillRepository.save(Skill.builder().category(List.of(marketing)).name("Content Marketing").build());
            skillRepository.save(Skill.builder().category(List.of(marketing)).name("Social Media Marketing").build());
            skillRepository.save(Skill.builder().category(List.of(marketing)).name("Search Engine Optimization (SEO)").build());
            skillRepository.save(Skill.builder().category(List.of(marketing)).name("Email Marketing").build());
        }
    }

    public Skill findByName(String name) {
        return skillRepository.findByName(name).orElse(null);
    }

    public List<Skill> findAll() {
        return skillRepository.findAll();
    }

    @Transactional
    public Skill create(SkillDto dto) {
        List<Category> categories = dto.getCategoryId() != null
                ? dto.getCategoryId().stream().map(categoryService::findById).toList()
                : null;
        Skill skill = toEntity(dto);
        skill.setId(null);
        skill.setCategory(categories);
        try {
            return skillRepository.save(skill);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi tạo kỹ năng: " + e.getMessage(), e);
        }
    }

    @Transactional
    public Skill update(Long id, SkillDto dto) {
        Skill skill = validationUtils.checkExists(
                id, skillRepository, "Skill not found: " + id);
        skill.setId(id);
        List<Category> categories = dto.getCategoryId().stream()
                .map(categoryService::findById).toList();
        skill.setCategory(categories);

        try {
            return skillRepository.save(skill);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi cập nhật kỹ năng: " + e.getMessage(), e);
        }
    }

    @Transactional
    public void delete(Long id) {
        validationUtils.checkExists(
                id, skillRepository, "Skill not found: " + id);
        try {
            skillRepository.deleteById(id);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi xóa kỹ năng: " + e.getMessage(), e);
        }
    }

    // ─── Thao tác quản trị kỹ năng: kiểm tra vai trò tại service ───

    private static final String SKILL_FORBIDDEN = "Bạn không có quyền quản lý danh mục và kỹ năng";

    @Transactional
    public Skill create(Principal principal, SkillDto dto) {
        validationUtils.checkAdminOrModerator(principal, SKILL_FORBIDDEN);
        return create(dto);
    }

    @Transactional
    public Skill update(Principal principal, Long id, SkillDto dto) {
        validationUtils.checkAdminOrModerator(principal, SKILL_FORBIDDEN);
        return update(id, dto);
    }

    @Transactional
    public void delete(Principal principal, Long id) {
        validationUtils.checkAdminOrModerator(principal, SKILL_FORBIDDEN);
        delete(id);
    }

    @Transactional
    public List<SkillDto> getSkills() {
        return skillRepository.findAll().stream()
                .map(this::toDto)
                .toList();
    }
}
