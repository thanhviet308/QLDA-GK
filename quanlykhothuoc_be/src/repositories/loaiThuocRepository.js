// src/repositories/loaiThuocRepository.js
import { LoaiThuoc } from '../models/index.js';

export const loaiThuocRepository = {
    async listAll() {
        return await LoaiThuoc.findAll({ attributes: ['id', 'ten'], order: [['ten', 'ASC']] });
    },
};

export default loaiThuocRepository;
