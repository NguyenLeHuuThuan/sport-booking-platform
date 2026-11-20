import { BookOpen } from 'lucide-react';

const GUIDES_DATA = [
    {
        id: 1,
        category: 'Admin SportHub • Hướng dẫn',
        title: 'Top 5 lỗi sai thường gặp khi bước chân vào Kitchen trong Pickleball',
        thumbnail:
            'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=200&q=80',
    },
    {
        id: 2,
        category: 'Y học thể thao • Thể lực',
        title: 'Cách phòng tránh chấn thương lật cổ chân và đứt dây chằng gối khi đá',
        thumbnail:
            'https://images.unsplash.com/photo-1518605368461-1ee7e33f2587?auto=format&fit=crop&w=200&q=80',
    },
];

const CommunityGuidesCustomer = () => {
    return (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 sticky top-24">
            {/* Header Widget */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#146C43]" />
                    <h3 className="text-sm font-bold text-gray-900">
                        Cẩm Nang & Kỹ Thuật
                    </h3>
                </div>
                <button
                    type="button"
                    className="text-xs font-semibold text-[#146C43] hover:underline"
                >
                    Tất cả bài
                </button>
            </div>

            {/* Danh sách bài viết */}
            <div className="space-y-4">
                {GUIDES_DATA.map((item) => (
                    <div
                        key={item.id}
                        onClick={() => alert(`Đọc bài: ${item.title}`)}
                        className="flex items-start gap-3 cursor-pointer group"
                    >
                        <img
                            src={item.thumbnail}
                            alt={item.title}
                            className="w-16 h-16 rounded-xl object-cover shrink-0 group-hover:opacity-90 transition"
                        />
                        <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-bold text-[#146C43] truncate mb-1">
                                {item.category}
                            </p>
                            <h4 className="text-xs font-bold text-gray-800 leading-snug line-clamp-2 group-hover:text-[#146C43] transition">
                                {item.title}
                            </h4>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CommunityGuidesCustomer;