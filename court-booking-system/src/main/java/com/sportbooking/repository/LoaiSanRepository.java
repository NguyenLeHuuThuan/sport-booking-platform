package com.sportbooking.repository;

import com.sportbooking.model.LoaiSan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LoaiSanRepository extends JpaRepository<LoaiSan, String> {
}
