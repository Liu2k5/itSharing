package com.exe.itsharing.service.skill;

import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.entity.skill.Category;
import com.exe.itsharing.repository.skill.CategoryRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CategoryService {
    private final CategoryRepository categoryRepository;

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
    
}
