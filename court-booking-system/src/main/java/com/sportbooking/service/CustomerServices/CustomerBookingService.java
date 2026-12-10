package com.sportbooking.service.CustomerServices;

import com.sportbooking.dto.CustomerDTOs.*;

import java.time.LocalDate;
import java.util.List;

public interface CustomerBookingService {
    List<CustomerFacilityDTO> getFacilitiesWithCourts();
    List<CustomerBookedSlotDTO> getBookedSlots(String maSan, LocalDate ngayDat);
    CustomerBookingQuoteDTO calculateQuote(CustomerBookingQuoteRequest request);
    CustomerBookingResponseDTO createBooking(CustomerBookingCreateRequest request);
    List<CustomerBookingResponseDTO> getCustomerBookings(String maKH);
}
