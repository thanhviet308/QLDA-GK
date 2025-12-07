// src/repositories/loThuocRepository.js
import { LoThuoc, Thuoc, DonViTinh } from '../models/index.js';
import { Op } from 'sequelize';

export const loThuocRepository = {
    async findAndCount({ q = '', limit = 50, offset = 0, thuoc_id, include_zero }) {
        const where = {};
        if (q) {
            where.so_lo = { [Op.iLike]: `%${q.trim()}%` };
        }
        if (thuoc_id) where.thuoc_id = thuoc_id;
        if (include_zero !== '1') {
            where.so_luong = { [Op.gt]: 0 };
        }

        return await LoThuoc.findAndCountAll({
            where,
            offset: +offset,
            limit: +limit,
            order: [['han_dung', 'ASC']],
            include: [
                {
                    model: Thuoc,
                    as: 'thuoc',
                    attributes: ['ma_thuoc', 'ten_thuoc'],
                    include: [{ model: DonViTinh, as: 'don_vi_tinh', attributes: ['ten'] }],
                },
            ],
        });
    },
};

export default loThuocRepository;
