// src/repositories/userRepository.js
import { NguoiDung } from '../models/index.js';

export const userRepository = {
    async findByUsername(username) {
        return await NguoiDung.findOne({ where: { username } });
    },

    async findById(id) {
        return await NguoiDung.findByPk(id);
    },

    async countAll() {
        return await NguoiDung.count();
    },

    async existsByUsername(username) {
        const found = await NguoiDung.findOne({ where: { username } });
        return !!found;
    },

    async createUser(data) {
        return await NguoiDung.create(data);
    },

    async save(userInstance) {
        return await userInstance.save();
    },
};

export default userRepository;
