import { Star } from 'lucide-react';

// Hiển thị số sao (có nhãn chữ cho trình đọc màn hình)
const StarsOwner = ({ value, size = 'h-3.5 w-3.5' }) => {
    return (
        <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${value} trên 5 sao`}>
            {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} className={`${size} ${n <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
            ))}
        </span>
    );
};

export default StarsOwner;
