// Tiêu đề trang lớn giống bản thiết kế ("Tổng quan Hiệu quả Kinh doanh")
const PageHeaderOwner = ({ title, description, children }) => {
    return (
        <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
                <h1 className="text-[26px] font-bold text-gray-900 tracking-tight">{title}</h1>
                {description && <p className="text-sm text-gray-600 mt-1">{description}</p>}
            </div>
            {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
        </div>
    );
};

export default PageHeaderOwner;
