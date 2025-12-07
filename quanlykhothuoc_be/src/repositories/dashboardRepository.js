// src/repositories/dashboardRepository.js
import { Thuoc, LoThuoc, PhieuKho, NguoiDung } from '../models/index.js';
import { Op } from 'sequelize';

export const dashboardRepository = {
    async countActiveDrugs() {
        return await Thuoc.count({ where: { hoat_dong: true } });
    },

    async sumOnHand() {
        return await LoThuoc.sum('so_luong', { where: { so_luong: { [Op.gt]: 0 } } });
    },

    async countExpiredLots(today) {
        return await LoThuoc.count({ where: { so_luong: { [Op.gt]: 0 }, han_dung: { [Op.lt]: today } } });
    },

    async countNearExpiryLots(today, end) {
        return await LoThuoc.count({ where: { so_luong: { [Op.gt]: 0 }, han_dung: { [Op.between]: [today, end] } } });
    },

    async getWarnings(limit, today, end) {
        return await LoThuoc.findAll({
            where: {
                so_luong: { [Op.gt]: 0 },
                [Op.or]: [
                    { han_dung: { [Op.lt]: today } },
                    { han_dung: { [Op.between]: [today, end] } },
                ],
            },
            limit,
            order: [['han_dung', 'ASC']],
            include: [{ model: Thuoc, as: 'thuoc', attributes: ['ma_thuoc', 'ten_thuoc'] }],
        });
    },

    async getExpiredItems(today) {
        return await LoThuoc.findAll({
            where: { so_luong: { [Op.gt]: 0 }, han_dung: { [Op.lt]: today } },
            order: [['han_dung', 'ASC']],
            include: [{ model: Thuoc, as: 'thuoc', attributes: ['ma_thuoc', 'ten_thuoc'] }],
        });
    },

    async getRecentPhieu(limit) {
        return await PhieuKho.findAll({
            limit,
            order: [['created_at', 'DESC']],
            attributes: ['id', 'so_phieu', 'loai', 'ngay_phieu', 'nguoi_lap_id', 'created_at'],
            include: [{ model: NguoiDung, as: 'nguoi_lap', attributes: ['username', 'ho_ten'] }],
        });
    },
};

export default dashboardRepository;
