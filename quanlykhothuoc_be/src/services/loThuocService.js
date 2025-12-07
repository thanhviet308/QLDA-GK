// src/services/loThuocService.js
import loThuocRepository from '../repositories/loThuocRepository.js';

export const loThuocService = {
    async list(params) {
        const { rows, count } = await loThuocRepository.findAndCount(params || {});
        const formattedRows = rows.map((l) => ({
            id: l.id,
            thuoc_id: l.thuoc_id,
            ma_thuoc: l.thuoc.ma_thuoc,
            ten_thuoc: l.thuoc.ten_thuoc,
            don_vi_tinh: l.thuoc.don_vi_tinh?.ten,
            so_lo: l.so_lo,
            han_dung: l.han_dung ? l.han_dung.toISOString().split('T')[0] : null,
            so_luong: l.so_luong,
            gia_nhap: l.gia_nhap,
        }));
        return { data: formattedRows, total: count, limit: +params.limit || 50, offset: +params.offset || 0 };
    },
};

export default loThuocService;
