package com.exe.itsharing.controller;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.skill.CategoryDto;
import com.exe.itsharing.dto.skill.SkillDto;
import com.exe.itsharing.service.skill.CategoryService;
import com.exe.itsharing.service.skill.SkillService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.CATEGORY_SKILL)
public class CategorySkillController {
    private final CategoryService categoryService;
    private final SkillService skillService;

    // ─── Category CRUD ─────────────────────────────

    @GetMapping("/category")
    public List<CategoryDto> getCategories() {
        return categoryService.findAll().stream()
                .map(categoryService::toDto)
                .toList();
    }

    @GetMapping("/category/{id}")
    public CategoryDto getCategory(@PathVariable Long id) {
        return categoryService.toDto(categoryService.findById(id));
    }

    @PostMapping("/category")
    public CategoryDto createCategory(@RequestBody CategoryDto dto) {
        return categoryService.toDto(categoryService.create(dto));
    }

    @PutMapping("/category/{id}")
    public CategoryDto updateCategory(@PathVariable Long id, @RequestBody CategoryDto dto) {
        return categoryService.toDto(categoryService.update(id, dto));
    }

    @DeleteMapping("/category/{id}")
    public void deleteCategory(@PathVariable Long id) {
        categoryService.delete(id);
    }

    // ─── Skill CRUD ────────────────────────────────

    @GetMapping("/skill")
    public List<SkillDto> getSkills() {
        return skillService.findAll().stream()
                .map(skillService::toDto)
                .toList();
    }

    @GetMapping("/skill/{id}")
    public SkillDto getSkill(@PathVariable Long id) {
        return skillService.toDto(skillService.findById(id));
    }

    @PostMapping("/skill")
    public SkillDto createSkill(@RequestBody SkillDto dto) {
        return skillService.toDto(skillService.create(dto));
    }

    @PutMapping("/skill/{id}")
    public SkillDto updateSkill(@PathVariable Long id, @RequestBody SkillDto dto) {
        return skillService.toDto(skillService.update(id, dto));
    }

    @DeleteMapping("/skill/{id}")
    public void deleteSkill(@PathVariable Long id) {
        skillService.delete(id);
    }
}
