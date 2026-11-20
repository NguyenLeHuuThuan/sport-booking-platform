import { formatPrice } from '../services/scheduleServiceStaff';

const QR_SIZE = 21;
const FINDERS = [
    [0, 0],
    [0, QR_SIZE - 7],
    [QR_SIZE - 7, 0],
];

const finderAt = (r, c, margin) =>
    FINDERS.find(([r0, c0]) => r >= r0 - margin && r < r0 + 7 + margin && c >= c0 - margin && c < c0 + 7 + margin);

// Sinh hoa văn giống mã QR từ nội dung (chỉ để minh họa, KHÔNG quét được).
// Khi có cổng thanh toán thật, thay bằng ảnh QR do Backend trả về.
const buildQrPattern = (content) => {
    let seed = 7;
    for (const ch of content) seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) >>> 0;

    const cells = [];
    for (let r = 0; r < QR_SIZE; r += 1) {
        for (let c = 0; c < QR_SIZE; c += 1) {
            const box = finderAt(r, c, 0);
            if (box) {
                const y = r - box[0];
                const x = c - box[1];
                cells.push(y === 0 || y === 6 || x === 0 || x === 6 || (y >= 2 && y <= 4 && x >= 2 && x <= 4));
            } else if (finderAt(r, c, 1)) {
                cells.push(false);
            } else {
                seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
                cells.push(((seed >>> 16) & 1) === 1);
            }
        }
    }
    return cells;
};

const QrPreviewStaff = ({ code, amount }) => {
    const transferNote = `SPORTHUB ${code.replace('#', '')}`;
    const cells = buildQrPattern(`${transferNote}|${amount}`);

    return (
        <div className="flex items-center gap-4 rounded-xl border border-dashed border-gray-200 p-3">
            <div className="grid grid-cols-[repeat(21,minmax(0,1fr))] grid-rows-[repeat(21,minmax(0,1fr))] w-28 h-28 shrink-0 bg-white p-1.5 rounded-lg ring-1 ring-gray-200">
                {cells.map((dark, i) => (
                    <span key={i} className={dark ? 'bg-gray-900' : ''} />
                ))}
            </div>
            <div className="text-xs text-gray-600 space-y-1 min-w-0">
                <p className="font-semibold text-gray-900">Mã QR thanh toán</p>
                <p>
                    Số tiền: <b className="text-gray-900">{formatPrice(amount)}</b>
                </p>
                <p className="truncate">
                    Nội dung: <span className="font-mono text-gray-800">{transferNote}</span>
                </p>
                <p className="text-[11px] text-gray-400">Mã minh họa, sẽ thay bằng QR của cổng thanh toán.</p>
            </div>
        </div>
    );
};

export default QrPreviewStaff;
