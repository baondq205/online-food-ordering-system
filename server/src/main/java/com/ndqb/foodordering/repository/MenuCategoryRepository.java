package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.MenuCategory;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MenuCategoryRepository extends JpaRepository<MenuCategory, Long> {
}
