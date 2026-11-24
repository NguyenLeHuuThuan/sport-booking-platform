package com.sportbooking.repository.CustomerRepositories;

import com.sportbooking.model.SanTheThao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SanTheThaoRepository extends JpaRepository<SanTheThao, String>{
    @Query("SELECT s FROM SanTheThao s " +
            "LEFT JOIN FETCH s.coSoSan " +
            "LEFT JOIN FETCH s.loaiSan " +
            "WHERE s.trangThai <> 'Bảo trì'")
    List<SanTheThao> findAllActiveCourts();
}
