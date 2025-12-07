// src/services/thuocService.js
import thuocRepository from '../repositories/thuocRepository.js';
import donViTinhRepository from '../repositories/donViTinhRepository.js';
import loaiThuocRepository from '../repositories/loaiThuocRepository.js';

class AppError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

export const thuocService = {
    async list(params) {
        const items = await thuocRepository.search(params || {});
        return items;
    },

    async get(id) {
        const item = await thuocRepository.findById(id);
        if (!item) throw new AppError(404, 'Not found');
        return item;
    },

    async create(data) {
        const item = await thuocRepository.create(data);
        return item;
    },

    async update(id, data) {
        const item = await thuocRepository.findById(id);
        if (!item) throw new AppError(404, 'Not found');
        Object.assign(item, data);
        await thuocRepository.save(item);
        return item;
    },

    async remove(id) {
        const item = await thuocRepository.findById(id);
        if (!item) throw new AppError(404, 'Not found');
        await thuocRepository.destroy(item);
        return { message: 'Deleted' };
    },

    async listDonViTinh() {
        return await donViTinhRepository.listAll();
    },

    async listLoaiThuoc() {
        return await loaiThuocRepository.listAll();
    },
};

export default thuocService;
