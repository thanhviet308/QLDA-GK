// src/services/dashboardService.js
import dashboardRepository from '../repositories/dashboardRepository.js';

const NEAR_EXPIRY_DAYS = 60;

export const dashboardService = {
    async getData() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const next = new Date(today);
        next.setDate(next.getDate() + NEAR_EXPIRY_DAYS);

        const [totalDrugs, totalOnHandRaw, expiredCount, nearExpiryCount, warnings, expiredItems, recentPhieu] = await Promise.all([
            dashboardRepository.countActiveDrugs(),
            dashboardRepository.sumOnHand(),
            dashboardRepository.countExpiredLots(today),
            dashboardRepository.countNearExpiryLots(today, next),
            dashboardRepository.getWarnings(5, today, next),
            dashboardRepository.getExpiredItems(today),
            dashboardRepository.getRecentPhieu(5),
        ]);

        const fmtDate = (d) => {
            const [y, m, dd] = d.toISOString().split('T')[0].split('-');
            return `${dd}/${m}/${y}`;
        };

        const formattedWarnings = warnings.map((w) => ({
            thuoc_id: w.thuoc_id,
            ma_thuoc: w.thuoc.ma_thuoc,
            ten_thuoc: w.thuoc.ten_thuoc,
            so_lo: w.so_lo,
            han_dung: fmtDate(w.han_dung),
            so_luong_ton: w.so_luong,
            ly_do: w.han_dung < today ? 'Quá hạn' : 'Sắp hết hạn',
            lo_id: w.id,
        }));

        const formattedExpired = expiredItems.map((w) => ({
            thuoc_id: w.thuoc_id,
            ma_thuoc: w.thuoc.ma_thuoc,
            ten_thuoc: w.thuoc.ten_thuoc,
            so_lo: w.so_lo,
            han_dung: fmtDate(w.han_dung),
            so_luong_ton: w.so_luong,
            ly_do: 'Quá hạn',
            lo_id: w.id,
        }));

        const formattedRecent = recentPhieu.map((p) => ({
            id: p.id,
            so_phieu: p.so_phieu,
            loai: p.loai,
            ngay_phieu: fmtDate(p.ngay_phieu ?? p.created_at),
            nguoi_lap: p.nguoi_lap?.ho_ten || p.nguoi_lap?.username || 'System User',
        }));

        return {
            totalDrugs,
            nearExpiry: nearExpiryCount,
            expired: expiredCount,
            totalOnHand: totalOnHandRaw || 0,
            warnings: formattedWarnings,
            expiredItems: formattedExpired,
            recentPhieu: formattedRecent,
        };
    },
};

export default dashboardService;
