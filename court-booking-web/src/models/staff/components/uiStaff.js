// Bộ class Tailwind dùng chung để các trang Nhân viên đồng nhất giao diện

const BTN_BASE =
    'inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed';

export const BTN = {
    primary: `${BTN_BASE} bg-[#146C43] text-white hover:bg-[#0f5735] shadow-sm`,
    soft: `${BTN_BASE} bg-[#DDE7F3] text-gray-800 hover:bg-[#cfdcec]`,
    secondary: `${BTN_BASE} bg-white border border-gray-200 text-gray-700 hover:bg-gray-50`,
    danger: `${BTN_BASE} bg-white border border-red-200 text-red-600 hover:bg-red-50`,
    dangerSolid: `${BTN_BASE} bg-red-600 text-white hover:bg-red-700`,
    ghost: `${BTN_BASE} text-gray-600 hover:bg-gray-100`,
};

export const CARD = 'bg-white rounded-2xl border border-gray-100 shadow-sm';

export const INPUT =
    'w-full bg-[#EEF2F7] rounded-lg px-3 py-2.5 text-sm text-gray-800 placeholder:text-gray-500 border border-transparent focus:outline-none focus:bg-white focus:border-[#146C43]/40 focus:ring-2 focus:ring-[#146C43]/15 transition';

export const LABEL = 'block text-xs font-semibold text-gray-700 mb-1.5';

// Tab/chip lựa chọn (ví dụ lọc loại sân)
export const chipClass = (active) =>
    `inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[13px] font-medium transition ${active ? 'bg-[#146C43] text-white' : 'bg-[#EEF2F7] text-gray-800 hover:bg-[#E2E8F0]'
    }`;

// Nhóm nút chọn 1 trong nhiều (segmented control)
export const segmentClass = (active) =>
    `rounded-lg py-2 px-2 text-xs font-semibold transition ${active ? 'bg-white text-[#146C43] shadow-sm' : 'text-gray-600 hover:text-gray-900'
    }`;
