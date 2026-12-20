package com.sportbooking.dto.CustomerDTOs;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CommunityPostCreateRequest {
    private String maTaiKhoan;
    private String loaiBaiDang;
    private String tieuDe;
    private String monTheThao;
    private String trinhDoMongMuon;
    private Integer soLuongCanTuyen;
    private String mucChiaSeChiPhi;
    private String noiDung;
}
