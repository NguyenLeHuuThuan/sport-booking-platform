package com.sportbooking;

import com.sportbooking.repository.CustomerRepositories.SanTheThaoRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@SpringBootApplication
public class CourtBookingApplication {
	public static void main(String[] args) {
		SpringApplication.run(CourtBookingApplication.class, args);
	}
	// Đoạn code này sẽ tự chạy ngay khi Spring Boot vừa khởi động xong
	@Bean
	public CommandLineRunner testDatabase(javax.sql.DataSource dataSource) {
		return args -> {
			try (java.sql.Connection conn = dataSource.getConnection()) {
				System.out.println("=============================================");
				System.out.println(">>> 1. DATABASE SPRING BOOT DANG KET NOI: " + conn.getCatalog());
				System.out.println(">>> 2. USER DANG DUNG: " + conn.getMetaData().getUserName());

				// Chạy lệnh đếm trực tiếp bằng JDBC thuần:
				try (java.sql.Statement stmt = conn.createStatement();
				     java.sql.ResultSet rs = stmt.executeQuery("SELECT COUNT(*) FROM dbo.SanTheThao")) {
					if (rs.next()) {
						System.out.println(">>> 3. SO DONG THUC TE TAI dbo.SanTheThao: " + rs.getInt(1));
					}
				}
				System.out.println("=============================================");
			}
		};
	}
}