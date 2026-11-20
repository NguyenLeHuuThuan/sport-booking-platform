import { Routes, Route } from 'react-router-dom';

// Tạm thời: khung route cho Chủ sân, giao diện chi tiết sẽ xây dựng tiếp
const OwnerComingSoon = () => (
    <div className="min-h-screen flex items-center justify-center bg-[#F3F5F8] text-sm text-gray-700">
        Giao diện Chủ sân đang được xây dựng...
    </div>
);

const OwnerRoutes = () => {
    return (
        <Routes>
            <Route path="*" element={<OwnerComingSoon />} />
        </Routes>
    );
};

export default OwnerRoutes;
