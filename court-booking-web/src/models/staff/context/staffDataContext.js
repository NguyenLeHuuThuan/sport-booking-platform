import { createContext, useContext } from 'react';

// Kho dữ liệu dùng chung cho mọi trang của phân hệ Nhân viên
// (lịch sân, đơn đặt, sự cố, hội thoại...). Được cung cấp bởi StaffDataProvider.
export const StaffDataContext = createContext(null);

export const useStaffData = () => {
    const context = useContext(StaffDataContext);
    if (!context) {
        throw new Error('useStaffData phải được dùng bên trong StaffDataProvider');
    }
    return context;
};
