import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    Building2,
    Calendar,
    CheckCircle2,
    Clock,
    CreditCard,
    Loader2,
    MapPin,
    Phone,
    QrCode,
    UserCheck,
    AlertCircle,
} from 'lucide-react';
import RequireLoginNoticeCustomer from '../components/RequireLoginNoticeCustomer';
import { authService } from '../../auth/services/authService';
import { getCustomerProfile } from '../services/profileService';
import {
    getBookingFacilities,
    getBookedSlots,
    calculateBookingQuote,
    createCustomerBooking,
} from '../services/bookingService';

const PAYMENT_METHODS = [
    { value: 'Thanh toán qua ngân hàng', label: 'Thanh toán qua ngân hàng', desc: 'Chuyển khoản ngân hàng / VietQR' },
    { value: 'Ví điện tử ZaloPay', label: 'Ví điện tử ZaloPay', desc: 'Thanh toán qua ví ZaloPay' },
    { value: 'Ví điện tử MoMo', label: 'Ví điện tử MoMo', desc: 'Thanh toán qua ví MoMo' },
    { value: 'Ví điện tử VNPay', label: 'Ví điện tử VNPay', desc: 'Thanh toán qua cổng VNPay' },
    { value: 'Trả sau (Thanh toán tại quầy)', label: 'Trả sau (Thanh toán tại quầy)', desc: 'Thanh toán trực tiếp khi đến nhận sân' },
];

// Lấy ngày hôm nay theo định dạng yyyy-MM-dd
const getTodayIso = () => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
};

// Tạo danh sách các mốc giờ cách nhau 30 phút trong khung giờ mở/đóng cửa
const generateTimeOptions = (openStr = '05:00', closeStr = '23:00') => {
    const [openH, openM] = openStr.split(':').map(Number);
    const [closeH, closeM] = closeStr.split(':').map(Number);
    const startMin = (openH || 5) * 60 + (openM || 0);
    const endMin = (closeH || 23) * 60 + (closeM || 0);

    const options = [];
    for (let m = startMin; m <= endMin; m += 30) {
        const hh = String(Math.floor(m / 60)).padStart(2, '0');
        const mm = String(m % 60).padStart(2, '0');
        options.push(`${hh}:${mm}`);
    }
    return options;
};

const formatVnd = (amount) =>
    `${new Intl.NumberFormat('vi-VN').format(Number(amount || 0))}đ`;

const BookingCourtPageCustomer = () => {
    const { maSan: paramMaSan } = useParams();
    const navigate = useNavigate();

    // 1. Kiểm tra đăng nhập tài khoản khách hàng
    const currentUser = authService.getCurrentUser();
    const maKH = currentUser?.maKhachHang || '';

    const [facilities, setFacilities] = useState([]);
    const [loadingInit, setLoadingInit] = useState(true);
    const [initError, setInitError] = useState('');

    const [selectedFacilityId, setSelectedFacilityId] = useState('');
    const [selectedCourtId, setSelectedCourtId] = useState(paramMaSan || '');
    const [ngayDat, setNgayDat] = useState(getTodayIso);
    const [gioBatDau, setGioBatDau] = useState('18:00');
    const [gioKetThuc, setGioKetThuc] = useState('19:30');

    const [bookedSlots, setBookedSlots] = useState([]);
    const [loadingSlots, setLoadingSlots] = useState(false);

    const [phuongThucTT, setPhuongThucTT] = useState(PAYMENT_METHODS[0].value);
    const [ghiChu, setGhiChu] = useState('');

    const [customerProfile, setCustomerProfile] = useState(null);
    const [quote, setQuote] = useState(null);
    const [quoteError, setQuoteError] = useState('');
    const [loadingQuote, setLoadingQuote] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');
    const [bookingResult, setBookingResult] = useState(null);

    // Tải danh sách cơ sở sân + thông tin người đặt khi vào trang
    useEffect(() => {
        if (!maKH) return;

        let isMounted = true;
        const loadInitialData = async () => {
            setLoadingInit(true);
            setInitError('');
            try {
                const [facilityList, profile] = await Promise.all([
                    getBookingFacilities(),
                    getCustomerProfile(maKH).catch(() => null),
                ]);

                if (!isMounted) return;
                const list = Array.isArray(facilityList) ? facilityList : [];
                setFacilities(list);
                setCustomerProfile(profile);

                // Nếu có paramMaSan từ trang chủ -> tự chọn cơ sở chứa sân đó
                let matchedFacility = null;
                if (paramMaSan) {
                    matchedFacility = list.find((f) =>
                        (f.courts || []).some((c) => c.id === paramMaSan)
                    );
                }

                if (matchedFacility) {
                    setSelectedFacilityId(matchedFacility.maCoSo);
                    setSelectedCourtId(paramMaSan);
                } else if (list.length > 0) {
                    setSelectedFacilityId(list[0].maCoSo);
                    setSelectedCourtId(list[0].courts?.[0]?.id || '');
                }
            } catch (err) {
                if (isMounted) setInitError(err.message || 'Không thể tải dữ liệu đặt sân.');
            } finally {
                if (isMounted) setLoadingInit(false);
            }
        };

        loadInitialData();
        return () => {
            isMounted = false;
        };
    }, [maKH, paramMaSan]);

    const selectedFacility = useMemo(
        () => facilities.find((f) => f.maCoSo === selectedFacilityId) || null,
        [facilities, selectedFacilityId]
    );

    const courtsInFacility = useMemo(
        () => selectedFacility?.courts || [],
        [selectedFacility]
    );

    const selectedCourt = useMemo(
        () => courtsInFacility.find((c) => c.id === selectedCourtId) || null,
        [courtsInFacility, selectedCourtId]
    );

    const timeOptions = useMemo(
        () => generateTimeOptions(selectedFacility?.gioMoCua, selectedFacility?.gioDongCua),
        [selectedFacility]
    );

    // Tải các khung giờ đã đặt của sân theo ngày
    useEffect(() => {
        if (!maKH || !selectedCourtId || !ngayDat) return;

        let isMounted = true;
        const loadSlots = async () => {
            setLoadingSlots(true);
            try {
                const slots = await getBookedSlots(selectedCourtId, ngayDat);
                if (isMounted) setBookedSlots(Array.isArray(slots) ? slots : []);
            } catch {
                if (isMounted) setBookedSlots([]);
            } finally {
                if (isMounted) setLoadingSlots(false);
            }
        };

        loadSlots();
        return () => {
            isMounted = false;
        };
    }, [maKH, selectedCourtId, ngayDat]);

    // Tự động tính lại tiền đặt sân khi đổi sân / ngày / giờ
    useEffect(() => {
        if (!maKH || !selectedCourtId || !ngayDat || !gioBatDau || !gioKetThuc) {
            return;
        }

        let isMounted = true;
        const loadQuote = async () => {
            setLoadingQuote(true);
            setQuoteError('');
            try {
                const result = await calculateBookingQuote({
                    maSan: selectedCourtId,
                    maKhachHang: maKH,
                    ngayDat,
                    gioBatDau,
                    gioKetThuc,
                });
                if (isMounted) setQuote(result);
            } catch (err) {
                if (isMounted) {
                    setQuote(null);
                    setQuoteError(err.message || 'Khung giờ không hợp lệ');
                }
            } finally {
                if (isMounted) setLoadingQuote(false);
            }
        };

        loadQuote();
        return () => {
            isMounted = false;
        };
    }, [maKH, selectedCourtId, ngayDat, gioBatDau, gioKetThuc]);

    // Nếu chưa đăng nhập -> yêu cầu đăng nhập tài khoản khách hàng
    if (!currentUser || !maKH) {
        return <RequireLoginNoticeCustomer />;
    }

    // Đổi cơ sở sân -> tự chọn sân đầu tiên của cơ sở đó
    const handleFacilityChange = (maCoSo) => {
        setSelectedFacilityId(maCoSo);
        const fac = facilities.find((f) => f.maCoSo === maCoSo);
        setSelectedCourtId(fac?.courts?.[0]?.id || '');
        setSubmitError('');
    };

    // Xác nhận đặt sân -> lưu DonDatSan + HoaDon vào CSDL
    const handleSubmitBooking = async (e) => {
        e.preventDefault();
        setSubmitError('');

        if (!selectedCourtId) {
            setSubmitError('Vui lòng chọn sân muốn đặt.');
            return;
        }
        if (quoteError) {
            setSubmitError(quoteError);
            return;
        }

        setSubmitting(true);
        try {
            const result = await createCustomerBooking({
                maSan: selectedCourtId,
                maKhachHang: maKH,
                ngayDat,
                gioBatDau,
                gioKetThuc,
                phuongThucTT,
                ghiChu,
            });
            setBookingResult(result);
        } catch (err) {
            setSubmitError(err.message || 'Không thể đặt sân. Vui lòng kiểm tra lại.');
        } finally {
            setSubmitting(false);
        }
    };

    // Màn hình kết quả sau khi đặt sân thành công
    if (bookingResult) {
        return (
            <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
                <div className="text-center pb-6 border-b border-gray-100">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#E8F5E9] text-[#146C43] flex items-center justify-center">
                        <CheckCircle2 className="w-9 h-9" />
                    </div>
                    <h1 className="text-2xl font-extrabold text-gray-900">Đặt Sân Thành Công</h1>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1">
                        Đơn đặt sân và trạng thái thanh toán đã được ghi nhận vào hệ thống.
                    </p>
                </div>

                <div className="py-6 space-y-3 text-sm">
                    <div className="flex justify-between py-1.5 border-b border-gray-50">
                        <span className="text-gray-500">Mã đơn đặt sân</span>
                        <span className="font-bold text-[#146C43]">{bookingResult.code}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-gray-50">
                        <span className="text-gray-500">Mã hóa đơn</span>
                        <span className="font-semibold text-gray-900">{bookingResult.maHoaDon}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-gray-50">
                        <span className="text-gray-500">Cơ sở & Sân</span>
                        <span className="font-semibold text-gray-900 text-right">
                            {bookingResult.facilityName} • {bookingResult.courtName}
                        </span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-gray-50">
                        <span className="text-gray-500">Ngày & Khung giờ</span>
                        <span className="font-semibold text-gray-900">
                            {bookingResult.timeSlot} ({bookingResult.dateText})
                        </span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-gray-50">
                        <span className="text-gray-500">Phương thức thanh toán</span>
                        <span className="font-semibold text-gray-900">{bookingResult.paymentMethod}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-gray-50">
                        <span className="text-gray-500">Trạng thái đơn</span>
                        <span className="font-bold text-[#146C43]">{bookingResult.statusText}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-gray-50">
                        <span className="text-gray-500">Trạng thái thanh toán</span>
                        <span
                            className={`font-bold ${bookingResult.paymentStatusText === 'Đã thanh toán'
                                ? 'text-[#146C43]'
                                : 'text-amber-600'
                                }`}
                        >
                            {bookingResult.paymentStatusText}
                        </span>
                    </div>
                    <div className="flex justify-between py-2">
                        <span className="font-bold text-gray-900">Tổng thanh toán</span>
                        <span className="text-xl font-extrabold text-[#146C43]">
                            {bookingResult.totalPrice}
                        </span>
                    </div>

                    {bookingResult.maQRCheckIn && (
                        <div className="bg-[#EEF6F1] rounded-2xl p-4 flex items-center gap-3 text-xs text-[#146C43]">
                            <QrCode className="w-6 h-6 shrink-0" />
                            <div>
                                <p className="font-bold">Mã QR Check-in: {bookingResult.maQRCheckIn}</p>
                                <p className="text-gray-600 mt-0.5">
                                    Xuất trình mã này tại quầy lễ tân khi đến nhận sân.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                    <button
                        type="button"
                        onClick={() => navigate('/customer/bookings')}
                        className="flex-1 bg-[#146C43] hover:bg-[#0f5333] text-white text-sm font-semibold py-3 px-4 rounded-xl transition cursor-pointer"
                    >
                        Xem lịch đặt của tôi
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate('/customer')}
                        className="flex-1 bg-[#EEF2F6] hover:bg-gray-200 text-gray-700 text-sm font-semibold py-3 px-4 rounded-xl transition cursor-pointer"
                    >
                        Về trang chủ
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto">
            {/* Header quay lại */}
            <div className="flex items-center gap-3 mb-6">
                <button
                    type="button"
                    onClick={() => navigate('/customer')}
                    className="p-2.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 transition cursor-pointer"
                >
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                        Đặt Sân Thể Thao
                    </h1>
                </div>
            </div>

            {loadingInit ? (
                <div className="bg-white rounded-3xl border border-gray-100 p-12 flex items-center justify-center gap-2.5 text-sm text-gray-500">
                    <Loader2 className="w-5 h-5 animate-spin text-[#146C43]" />
                    <span>Đang tải thông tin cơ sở sân...</span>
                </div>
            ) : initError ? (
                <div className="bg-red-50 border border-red-200 rounded-3xl p-6 text-sm text-red-700 flex items-center gap-2.5">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <span>{initError}</span>
                </div>
            ) : (
                <form onSubmit={handleSubmitBooking} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* CỘT TRÁI (7/12): CƠ SỞ SÂN + NGÀY GIỜ + THANH TOÁN */}
                    <div className="lg:col-span-7 space-y-6">
                        {/* Bước 1: Chọn Cơ sở sân & Sân */}
                        <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <Building2 className="w-5 h-5 text-[#146C43]" />
                                <h2 className="text-base font-bold text-gray-900">
                                    Chọn cơ sở sân & sân thể thao
                                </h2>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1.5">
                                        Cơ sở sân
                                    </label>
                                    <select
                                        value={selectedFacilityId}
                                        onChange={(e) => handleFacilityChange(e.target.value)}
                                        className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-800 focus:outline-none focus:border-[#146C43]"
                                    >
                                        {facilities.map((fac) => (
                                            <option key={fac.maCoSo} value={fac.maCoSo}>
                                                {fac.tenCoSo}
                                            </option>
                                        ))}
                                    </select>
                                    {selectedFacility && (
                                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                                            <span className="inline-flex items-center gap-1">
                                                <MapPin className="w-3.5 h-3.5 text-[#146C43]" />
                                                {selectedFacility.diaChi}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <Clock className="w-3.5 h-3.5 text-[#146C43]" />
                                                Mở cửa: {selectedFacility.gioMoCua} - {selectedFacility.gioDongCua}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-2">
                                        Chọn sân
                                    </label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {courtsInFacility.map((court) => {
                                            const active = court.id === selectedCourtId;
                                            return (
                                                <button
                                                    key={court.id}
                                                    type="button"
                                                    onClick={() => setSelectedCourtId(court.id)}
                                                    className={`text-left p-3.5 rounded-2xl border transition cursor-pointer ${active
                                                        ? 'bg-[#E8F5E9]/70 border-[#146C43] ring-1 ring-[#146C43]'
                                                        : 'bg-[#F8FAFC] border-gray-200/70 hover:bg-gray-50'
                                                        }`}
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="text-sm font-bold text-gray-900">
                                                            {court.name}
                                                        </span>
                                                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white text-[#146C43] border border-[#146C43]/20">
                                                            {court.sportType}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-gray-500 mt-1">
                                                        Tham khảo: <strong className="text-[#146C43]">{formatVnd(court.price)}/giờ</strong>
                                                    </p>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Bước 2: Chọn Ngày & Khung giờ */}
                        <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <Calendar className="w-5 h-5 text-[#146C43]" />
                                <h2 className="text-base font-bold text-gray-900">
                                    Chọn ngày & khung giờ
                                </h2>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1.5">
                                        Ngày đặt sân
                                    </label>
                                    <input
                                        type="date"
                                        min={getTodayIso()}
                                        value={ngayDat}
                                        onChange={(e) => setNgayDat(e.target.value)}
                                        className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-[#146C43]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1.5">
                                        Giờ bắt đầu
                                    </label>
                                    <select
                                        value={gioBatDau}
                                        onChange={(e) => setGioBatDau(e.target.value)}
                                        className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-[#146C43]"
                                    >
                                        {timeOptions.slice(0, -1).map((t) => (
                                            <option key={t} value={t}>
                                                {t}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1.5">
                                        Giờ kết thúc
                                    </label>
                                    <select
                                        value={gioKetThuc}
                                        onChange={(e) => setGioKetThuc(e.target.value)}
                                        className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-[#146C43]"
                                    >
                                        {timeOptions.slice(1).map((t) => (
                                            <option key={t} value={t}>
                                                {t}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Hiển thị các khung giờ đã có người đặt trong ngày */}
                            <div className="bg-[#F8FAFC] rounded-2xl p-3.5 border border-gray-100">
                                <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">
                                    Khung giờ đã đặt trong ngày ({ngayDat})
                                </p>
                                {loadingSlots ? (
                                    <p className="text-xs text-gray-400">Đang kiểm tra lịch trống...</p>
                                ) : bookedSlots.length === 0 ? (
                                    <p className="text-xs text-[#146C43] font-medium">
                                        Sân còn trống cả ngày, bạn có thể chọn khung giờ tùy ý.
                                    </p>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {bookedSlots.map((slot) => (
                                            <span
                                                key={slot.maDatSan}
                                                className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-red-50 text-red-600 border border-red-200/70"
                                            >
                                                {slot.gioBatDau} - {slot.gioKetThuc} ({slot.trangThaiDon})
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* Bước 3: Phương thức thanh toán */}
                        <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <CreditCard className="w-5 h-5 text-[#146C43]" />
                                <h2 className="text-base font-bold text-gray-900">
                                    Phương thức thanh toán
                                </h2>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-2">
                                        Chọn loại thanh toán
                                    </label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                        {PAYMENT_METHODS.map((method) => {
                                            const active = phuongThucTT === method.value;
                                            return (
                                                <button
                                                    key={method.value}
                                                    type="button"
                                                    onClick={() => setPhuongThucTT(method.value)}
                                                    className={`text-left p-3 rounded-xl border transition cursor-pointer ${active
                                                        ? 'bg-[#E8F5E9]/70 border-[#146C43] text-[#146C43]'
                                                        : 'bg-[#F8FAFC] border-gray-200/70 text-gray-700 hover:bg-gray-50'
                                                        }`}
                                                >
                                                    <p className="text-xs font-bold">{method.label}</p>
                                                    <p className="text-[11px] text-gray-500 mt-0.5">{method.desc}</p>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1.5">
                                        Ghi chú đặt sân (tùy chọn)
                                    </label>
                                    <input
                                        type="text"
                                        maxLength={255}
                                        value={ghiChu}
                                        onChange={(e) => setGhiChu(e.target.value)}
                                        placeholder="Ví dụ: Mang thêm cầu, đặt cho nhóm 6 người..."
                                        className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-gray-800 focus:outline-none focus:border-[#146C43]"
                                    />
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* CỘT PHẢI (5/12): KIỂM TRA THÔNG TIN NGƯỜI ĐẶT & TÓM TẮT THANH TOÁN */}
                    <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
                        {/* Thông tin người đặt */}
                        <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <UserCheck className="w-5 h-5 text-[#146C43]" />
                                <h2 className="text-base font-bold text-gray-900">
                                    Kiểm tra thông tin người đặt
                                </h2>
                            </div>

                            <div className="bg-[#F8FAFC] rounded-2xl p-4 space-y-2.5 text-xs sm:text-sm">
                                <div className="flex justify-between gap-2">
                                    <span className="text-gray-500">Họ tên:</span>
                                    <span className="font-bold text-gray-900">
                                        {customerProfile?.name || currentUser.fullName}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-gray-500">Số điện thoại:</span>
                                    <span className="font-semibold text-[#146C43] inline-flex items-center gap-1">
                                        <Phone className="w-3.5 h-3.5" />
                                        {customerProfile?.phoneNumber || currentUser.phone || 'Chưa cập nhật'}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-gray-500">Email:</span>
                                    <span className="font-medium text-gray-800">
                                        {customerProfile?.email || currentUser.email || 'Chưa cập nhật'}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-gray-500">Mã khách hàng:</span>
                                    <span className="font-semibold text-gray-700">{maKH}</span>
                                </div>
                            </div>
                        </section>

                        {/* Tóm tắt đặt sân & Nút xác nhận */}
                        <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
                            <h2 className="text-base font-bold text-gray-900 mb-4">
                                Tóm tắt đơn đặt sân
                            </h2>

                            <div className="space-y-2.5 text-xs sm:text-sm pb-4 border-b border-gray-100">
                                <div className="flex justify-between gap-2">
                                    <span className="text-gray-500">Cơ sở:</span>
                                    <span className="font-semibold text-gray-900 text-right">
                                        {selectedFacility?.tenCoSo || '—'}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-gray-500">Sân:</span>
                                    <span className="font-semibold text-gray-900">
                                        {selectedCourt?.name || '—'}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-gray-500">Thời gian:</span>
                                    <span className="font-semibold text-gray-900">
                                        {gioBatDau} - {gioKetThuc} ({ngayDat})
                                    </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-gray-500">Thanh toán:</span>
                                    <span className="font-semibold text-gray-900">{phuongThucTT}</span>
                                </div>
                            </div>

                            {/* Báo giá */}
                            <div className="py-4 space-y-2 text-xs sm:text-sm">
                                {loadingQuote ? (
                                    <p className="text-gray-400">Đang tính tiền theo bảng giá...</p>
                                ) : quoteError ? (
                                    <p className="text-red-600 font-medium">{quoteError}</p>
                                ) : quote ? (
                                    <>
                                        <div className="flex justify-between text-gray-600">
                                            <span>Tiền thuê sân ({quote.soPhut} phút):</span>
                                            <span className="font-semibold">{formatVnd(quote.tongTienGoc)}</span>
                                        </div>
                                        {Number(quote.tienGiamGia) > 0 && (
                                            <div className="flex justify-between text-[#146C43]">
                                                <span>
                                                    Ưu đãi {quote.tenTheThanhVien || 'thẻ hội viên'} (-{quote.phanTramGiam}%):
                                                </span>
                                                <span className="font-semibold">-{formatVnd(quote.tienGiamGia)}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between items-baseline pt-2 border-t border-gray-100">
                                            <span className="font-bold text-gray-900">Tổng thanh toán:</span>
                                            <span className="text-2xl font-extrabold text-[#146C43]">
                                                {formatVnd(quote.tongThanhToan)}
                                            </span>
                                        </div>
                                    </>
                                ) : null}
                            </div>

                            {submitError && (
                                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3">
                                    {submitError}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={submitting || loadingQuote || Boolean(quoteError) || !selectedCourtId}
                                className="w-full bg-[#146C43] hover:bg-[#0f5333] disabled:opacity-50 text-white text-sm font-bold py-3.5 px-5 rounded-xl transition shadow-sm cursor-pointer"
                            >
                                {submitting ? 'Đang xử lý đặt sân...' : 'Xác nhận đặt sân'}
                            </button>
                        </section>
                    </div>
                </form>
            )}
        </div>
    );
};

export default BookingCourtPageCustomer;
