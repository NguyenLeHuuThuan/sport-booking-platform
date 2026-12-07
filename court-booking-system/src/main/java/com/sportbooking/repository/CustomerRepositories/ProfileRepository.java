package com.sportbooking.repository.CustomerRepositories;

import com.sportbooking.dto.CustomerDTOs.ProfileDTO;
import com.sportbooking.model.KhachHang;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.beans.Customizer;
import java.util.List;

@Repository
public interface ProfileRepository extends JpaRepository<KhachHang, String> {
    @Query("""
        select kh
        from KhachHang kh
    """)
    public List<KhachHang> getProfileCustomers();

}
