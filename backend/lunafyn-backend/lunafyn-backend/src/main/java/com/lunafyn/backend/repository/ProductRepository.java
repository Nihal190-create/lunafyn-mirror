
package com.lunafyn.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.lunafyn.backend.entity.Product;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
}
