import { useEffect, useState } from 'react';

// Thời gian hiện tại, tự cập nhật sau mỗi `intervalMs` mili giây
export const useNowOwner = (intervalMs = 30000) => {
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), intervalMs);
        return () => clearInterval(timer);
    }, [intervalMs]);

    return now;
};
