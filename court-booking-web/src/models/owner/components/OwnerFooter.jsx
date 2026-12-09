const OwnerFooter = () => {
    const year = new Date().getFullYear();

    return (
        <footer className="bg-white border-t border-gray-100 px-6 py-3.5 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 text-xs text-gray-700">
            <p>
                Hotline Kỹ thuật 24/7: <b className="font-semibold text-gray-900">1900 8899 (Nhánh 1)</b>
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
                <span className="hover:text-[#146C43] cursor-pointer">Điều khoản đối tác chủ sân</span>
                <span className="hover:text-[#146C43] cursor-pointer">Chính sách bảo mật doanh thu</span>
                <span className="text-gray-500">© {year} SportSlot Inc.</span>
            </div>
        </footer>
    );
};

export default OwnerFooter;
