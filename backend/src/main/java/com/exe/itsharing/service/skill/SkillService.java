package com.exe.itsharing.service.skill;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.skill.SkillDto;
import com.exe.itsharing.entity.skill.Category;
import com.exe.itsharing.entity.skill.Skill;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.skill.SkillRepository;
import com.exe.itsharing.util.ValidationUtils;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SkillService implements DtoMapping<Skill, SkillDto> {
    private final SkillRepository skillRepository;
    private final CategoryService categoryService;

    @Override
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

    public Skill create(SkillDto dto) {
        List<Category> categories = dto.getCategoryId() != null
                ? dto.getCategoryId().stream().map(categoryService::findById).toList()
                : null;
        return skillRepository.save(Skill.builder()
                .name(dto.getName())
                .category(categories)
                .build());
    }

    public Skill update(Long id, SkillDto dto) {
        Skill skill = ValidationUtils.checkNotNull(
                skillRepository.findById(id).orElse(null), "Skill", id);
        if (dto.getName() != null) {
            skill.setName(dto.getName());
        }
        if (dto.getCategoryId() != null) {
            List<Category> categories = dto.getCategoryId().stream()
                    .map(categoryService::findById).toList();
            skill.setCategory(categories);
        }
        return skillRepository.save(skill);
    }

    public void delete(Long id) {
        ValidationUtils.checkExists(
                () -> skillRepository.existsById(id), "Skill", id);
        skillRepository.deleteById(id);
    }
}
