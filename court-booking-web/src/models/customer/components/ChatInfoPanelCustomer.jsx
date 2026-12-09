import { MapPin, Calendar, Clock, Award, ExternalLink, BellOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DEFAULT_AVATAR =
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80';

const ChatInfoPanelCustomer = ({ conversation }) => {
    const navigate = useNavigate();

    if (!conversation) return null;

    return (
        <div className="hidden xl:flex w-76 bg-white border-l border-gray-100 flex-col h-full p-5 overflow-y-auto shrink-0">
            {/* Thông tin đối phương */}
            <div className="flex flex-col items-center text-center pb-5 border-b border-gray-100">
                <img
                    src={conversation.avatar || DEFAULT_AVATAR}
                    alt={conversation.name || 'Người dùng'}
                    className="w-16 h-16 rounded-full object-cover border-2 border-[#146C43]/20 mb-3"
                />
                <h3 className="text-sm font-bold text-gray-900">{conversation.name}</h3>
                <p className="text-xs text-[#146C43] font-semibold mt-0.5">
                    {conversation.subtitle}
                </p>

                <div className="flex items-center gap-4 mt-4">
                    <button
                        onClick={() => navigate('/customer/bookings')}
                        className="flex flex-col items-center gap-1 text-[11px] font-medium text-gray-600 hover:text-[#146C43]"
                    >
                        <span className="w-9 h-9 rounded-full bg-[#F8FAFC] flex items-center justify-center border border-gray-200/70">
                            <Calendar className="w-4 h-4" />
                        </span>
                        <span>Lịch đặt</span>
                    </button>

                    <button className="flex flex-col items-center gap-1 text-[11px] font-medium text-gray-600 hover:text-[#146C43]">
                        <span className="w-9 h-9 rounded-full bg-[#F8FAFC] flex items-center justify-center border border-gray-200/70">
                            <BellOff className="w-4 h-4" />
                        </span>
                        <span>Tắt thông báo</span>
                    </button>
                </div>
            </div>

            {/* Thẻ thông tin sân cầu lông liên quan */}
            {conversation.courtInfo && (
                <div className="py-5 border-b border-gray-100">
                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-3">
                        Thông tin sân liên quan
                    </p>

                    <div className="bg-[#F8FAFC] rounded-2xl p-3.5 border border-gray-100">
                        <img
                            src={conversation.courtInfo.image}
                            alt={conversation.courtInfo.name}
                            className="w-full h-28 object-cover rounded-xl mb-3"
                        />
                        <h4 className="text-xs font-bold text-gray-900 mb-1.5">
                            {conversation.courtInfo.name}
                        </h4>

                        <div className="space-y-1.5 text-[11px] text-gray-600 mb-3">
                            <p className="flex items-start gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-[#146C43] shrink-0 mt-0.5" />
                                <span>{conversation.courtInfo.address}</span>
                            </p>
                            <p className="flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-[#146C43] shrink-0" />
                                <span>{conversation.courtInfo.openHours}</span>
                            </p>
                            <p className="flex items-center gap-1.5">
                                <Award className="w-3.5 h-3.5 text-[#146C43] shrink-0" />
                                <span>{conversation.courtInfo.courtSurface}</span>
                            </p>
                        </div>

                        <button
                            onClick={() => navigate('/customer')}
                            className="w-full bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-semibold py-2 rounded-xl flex items-center justify-center gap-1.5 transition"
                        >
                            <span>Đặt sân ngay</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>
            )}

            {/* Ghi chú giao lưu cầu lông */}
            <div className="pt-5">
                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                    Lưu ý quy định sân
                </p>
                <ul className="text-[11px] text-gray-500 space-y-1.5 list-disc pl-4">
                    <li>Sử dụng giày chuyên dụng đế kếp/non-marking khi vào thảm PVC.</li>
                    <li>Vui lòng có mặt trước giờ đặt 10 phút để check-in mã QR.</li>
                </ul>
            </div>
        </div>
    );
};

export default ChatInfoPanelCustomer;