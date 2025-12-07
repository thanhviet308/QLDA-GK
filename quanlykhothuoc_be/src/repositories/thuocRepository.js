// src/repositories/thuocRepository.js
import { Thuoc } from '../models/index.js';
import { Op } from 'sequelize';
import { sequelize } from '../config/database.js';

export const thuocRepository = {
    async search({ q, limit = 50, offset = 0, order = [['id', 'ASC']] }) {
        const where = {};
        if (q) {
            const like = { [Op.iLike]: `%${q}%` };
            where[Op.or] = [{ ten_thuoc: like }, { ma_thuoc: like }];
        }
        return await Thuoc.findAll({ where, limit: +limit, offset: +offset, order });
    },

    async findById(id) {
        return await Thuoc.findByPk(id);
    },

    async create(data) {
        const params = {
            ma_thuoc: data.ma_thuoc,
            ten_thuoc: data.ten_thuoc,
            loai_id: data.loai_id ?? null,
            dvt_id: data.dvt_id ?? null,
            nguong_canh_bao: data.nguong_canh_bao ?? null,
            hoat_dong: data.hoat_dong ?? true,
        };
        // Proper CALL syntax (OUT param auto returned as column 'result')
        const [rows] = await sequelize.query(
            'CALL pr_create_thuoc(:ma_thuoc, :ten_thuoc, :loai_id, :dvt_id, :nguong_canh_bao, :hoat_dong)',
            { replacements: params }
        );
        const row = Array.isArray(rows) && rows.length ? rows[0] : rows;
        return row?.result ?? row;
    },

    async save(instance) {
        // Route through stored procedure for update
        const data = instance.toJSON ? instance.toJSON() : instance;
        const params = {
            id: data.id,
            ma_thuoc: data.ma_thuoc ?? null,
            ten_thuoc: data.ten_thuoc ?? null,
            loai_id: data.loai_id ?? null,
            dvt_id: data.dvt_id ?? null,
            nguong_canh_bao: data.nguong_canh_bao ?? null,
            hoat_dong: data.hoat_dong ?? null,
        };
        const [rows] = await sequelize.query(
            'CALL pr_update_thuoc(:id, :ma_thuoc, :ten_thuoc, :loai_id, :dvt_id, :nguong_canh_bao, :hoat_dong)',
            { replacements: params }
        );
        const row = Array.isArray(rows) && rows.length ? rows[0] : rows;
        return row?.result ?? row;
    },

    async destroy(instance) {
        const id = instance.id ?? instance;
        const [rows] = await sequelize.query(
            'CALL pr_delete_thuoc(:id, :soft)',
            { replacements: { id, soft: true } }
        );
        const row = Array.isArray(rows) && rows.length ? rows[0] : rows;
        return row?.result ?? row;
    },
};

export default thuocRepository;
