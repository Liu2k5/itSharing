package com.exe.itsharing.service.skill;

import java.security.Principal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.skill.CategoryDto;
import com.exe.itsharing.entity.skill.Category;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.skill.CategoryRepository;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CategoryService implements DtoMapping<Category, CategoryDto> {
    private final ValidationUtils validationUtils;
    private final CategoryRepository categoryRepository;

    @Override
    @Transactional
    public CategoryDto toDto(Category entity) {
        if (entity == null) {
            return null;
        }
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

    @Transactional
    public Category create(CategoryDto dto) {
        Category category = toEntity(dto);
        category.setId(null);
        try {
            return categoryRepository.save(category);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi tạo danh mục: " + e.getMessage(), e);
        }
    }

    @Transactional
    public Category update(Long id, CategoryDto dto) {
        Category category = validationUtils.checkExists(
                id, categoryRepository, "Category not found: " + id);
        category.setId(id);
        if (dto != null && dto.getName() != null) {
            category.setName(dto.getName());
        }
        try {
            return categoryRepository.save(category);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi cập nhật danh mục: " + e.getMessage(), e);
        }
    }

    @Transactional
    public void delete(Long id) {
        validationUtils.checkExists(
                id, categoryRepository, "Category not found: " + id);
        try {
            categoryRepository.deleteById(id);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi xóa danh mục: " + e.getMessage(), e);
        }
    }

    // ─── Thao tác quản trị danh mục: kiểm tra vai trò tại service ───

    private static final String CATEGORY_FORBIDDEN = "Bạn không có quyền quản lý danh mục và kỹ năng";

    @Transactional
    public Category create(Principal principal, CategoryDto dto) {
        validationUtils.checkAdminOrModerator(principal, CATEGORY_FORBIDDEN);
        return create(dto);
    }

    @Transactional
    public Category update(Principal principal, Long id, CategoryDto dto) {
        validationUtils.checkAdminOrModerator(principal, CATEGORY_FORBIDDEN);
        return update(id, dto);
    }

    @Transactional
    public void delete(Principal principal, Long id) {
        validationUtils.checkAdminOrModerator(principal, CATEGORY_FORBIDDEN);
        delete(id);
    }

    public List<CategoryDto> getCategories() {
        return categoryRepository.findAll().stream()
                .map(this::toDto)
                .toList();
    }
}
