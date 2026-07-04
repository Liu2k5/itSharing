package com.exe.itsharing.service.skill;

import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.skill.CategoryDto;
import com.exe.itsharing.entity.skill.Category;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.skill.CategoryRepository;
import com.exe.itsharing.util.ValidationUtils;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CategoryService implements DtoMapping<Category, CategoryDto> {
    private final CategoryRepository categoryRepository;

    @Override
    public CategoryDto toDto(Category entity) {
        return CategoryDto.builder()
                .id(entity.getId())
                .name(entity.getName())
                .build();
    }

    @Override
    public Category toEntity(CategoryDto dto) {
        return Category.builder()
                .id(dto.getId())
                .name(dto.getName())
                .build();
    }

    public void init() {
        if (categoryRepository.count() == 0) {
            List<Category> categories = List.of(
                Category.builder().name("Kĩ thuật phần mềm").build(),
                Category.builder().name("Trí tuệ nhân tạo").build(),
                Category.builder().name("An toàn thông tin").build(),
                Category.builder().name("Thiết kế đồ họa").build(),
                Category.builder().name("Tiếp thị").build()
            );
            categoryRepository.saveAll(categories);
        }
    }

    public Category findByName(String name) {
        return categoryRepository.findByName(name).orElse(null);
    }

    public Category findById(Long t) {
        return categoryRepository.findById(t).orElse(null);
    }

    public List<Category> findAll() {
        return categoryRepository.findAll();
    }

    public Category create(CategoryDto dto) {
        return categoryRepository.save(Category.builder().name(dto.getName()).build());
    }

    public Category update(Long id, CategoryDto dto) {
        Category category = ValidationUtils.checkNotNull(
                categoryRepository.findById(id).orElse(null), "Category", id);
        if (dto.getName() != null) {
            category.setName(dto.getName());
        }
        return categoryRepository.save(category);
    }

    public void delete(Long id) {
        ValidationUtils.checkExists(
                () -> categoryRepository.existsById(id), "Category", id);
        categoryRepository.deleteById(id);
    }
}
