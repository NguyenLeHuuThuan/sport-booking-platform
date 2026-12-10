package com.sportbooking.repository;

import com.sportbooking.model.YeuCauGhepTran;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface YeuCauGhepTranRepository extends JpaRepository<YeuCauGhepTran, String> {
}
