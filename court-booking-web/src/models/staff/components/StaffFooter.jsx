import { MapPin, Phone } from 'lucide-react';

const StaffFooter = () => {
    return (
        <footer className="bg-white border-t border-gray-100 px-6 py-3 flex flex-wrap items-center gap-x-8 gap-y-1 text-xs text-gray-700">
            <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#146C43] mt-0.5 shrink-0" />
                <span>
                    Cơ sở: <b className="font-semibold">Cụm Thể Thao A-Sport (Mỹ Đình, Hà Nội)</b>
                </span>
            </div>
            <span className="w-1 h-1 rounded-full bg-gray-300 hidden sm:block" />
            <div className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-gray-500" />
                <span>Hotline kỹ thuật: 1900 8899 (Nhánh 2 - Vận hành)</span>
            </div>
        </footer>
    );
};

export default StaffFooter;
