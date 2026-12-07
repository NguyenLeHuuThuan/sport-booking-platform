package com.sportbooking.repository;

import com.sportbooking.model.CoSoSan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CoSoSanRepository extends JpaRepository<CoSoSan, String> {
    List<CoSoSan> findByChuSan_MaChuSan(String maChuSan);
}
