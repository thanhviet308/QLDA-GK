// src/repositories/donViTinhRepository.js
import { DonViTinh } from '../models/index.js';

export const donViTinhRepository = {
    async listAll() {
        return await DonViTinh.findAll({ attributes: ['id', 'ten'], order: [['ten', 'ASC']] });
    },
};

export default donViTinhRepository;
