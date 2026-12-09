import { createContext, useContext } from 'react';

// Kho dữ liệu dùng chung cho mọi trang của phân hệ Chủ sân. Được cung cấp bởi OwnerDataProvider.
export const OwnerDataContext = createContext(null);

export const useOwnerData = () => {
    const context = useContext(OwnerDataContext);
    if (!context) {
        throw new Error('useOwnerData phải được dùng bên trong OwnerDataProvider');
    }
    return context;
};
