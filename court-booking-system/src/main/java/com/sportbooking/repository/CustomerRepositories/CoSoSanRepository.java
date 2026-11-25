package com.sportbooking.repository.CustomerRepositories;

import com.sportbooking.model.CoSoSan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CoSoSanRepository extends JpaRepository<CoSoSan, String> {
    @Query("""
    SELECT  c.diaChi
    FROM CoSoSan c
    """)
    List<String> findCities();
}
