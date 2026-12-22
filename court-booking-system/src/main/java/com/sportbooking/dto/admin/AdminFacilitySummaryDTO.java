package com.sportbooking.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminFacilitySummaryDTO {
    private long pendingCount;
    private long approvedCount;
    private long rejectedCount;
    private long suspendedCount;
    private long totalCount;
}
