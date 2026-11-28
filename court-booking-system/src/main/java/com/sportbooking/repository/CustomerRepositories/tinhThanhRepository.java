package com.sportbooking.repository.CustomerRepositories;

import com.sportbooking.model.TinhThanh;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface tinhThanhRepository extends JpaRepository<TinhThanh, String> {
    @Query("""
    SELECT  c.tenTinhThanh
    FROM TinhThanh c
    """)
    List<String> findCities();
}
