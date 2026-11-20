import { Crown, Medal, Gem } from 'lucide-react';
import { PACKAGE_KINDS, PACKAGE_TIERS } from '../services/marketingServiceOwner';
import { formatVnd } from '../services/formatServiceOwner';

const TIER_ICON = { bac: Medal, vang: Crown, kim_cuong: Gem };

// Hình ảnh tấm thẻ thành viên (dùng ở danh sách gói và phần xem trước khi tạo gói)
const MembershipCardOwner = ({ pkg }) => {
    const tier = PACKAGE_TIERS[pkg.tier] ?? PACKAGE_TIERS.bac;
    const Icon = TIER_ICON[pkg.tier] ?? Medal;

    return (
        <div className={`relative h-40 overflow-hidden rounded-xl bg-linear-to-br ${tier.card} p-4 text-white shadow-md`}>
            <span className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/10" />
            <span className="absolute -bottom-10 right-10 h-24 w-24 rounded-full bg-white/5" />
            <div className="relative flex items-center justify-between">
                <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest ${tier.chip}`}>{tier.label}</span>
                <Icon className="h-5 w-5 text-white/90" />
            </div>
            <p className="relative mt-3 text-[17px] font-bold leading-tight">{pkg.name || 'Tên gói thẻ'}</p>
            <p className="relative mt-0.5 text-xs text-white/80">
                {PACKAGE_KINDS[pkg.kind]} · {pkg.validityDays} ngày
            </p>
            <p className="absolute bottom-3 left-4 text-xl font-bold">{formatVnd(pkg.price || 0)}</p>
            <span className="absolute bottom-4 right-4 text-[10px] font-semibold tracking-[0.3em] text-white/70">A-SPORT</span>
        </div>
    );
};

export default MembershipCardOwner;
