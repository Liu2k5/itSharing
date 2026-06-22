package com.exe.itsharing.repository.skill;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.skill.Category;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    Optional<Category> findByName(String name);

}
