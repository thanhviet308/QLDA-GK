// src/services/authService.js
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { userRepository } from '../repositories/userRepository.js';

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '8h';

const normRole = (r) => String(r || '').trim().toUpperCase();
const normUser = (u) => String(u || '').trim().toLowerCase();
const envTrue = (v) => ['1', 'true', 'yes', 'on'].includes(String(v || '').trim().toLowerCase());
const _aprFlag = process.env.ALLOW_PUBLIC_REGISTER;
const ALLOW_PUBLIC_REGISTER = _aprFlag === undefined ? true : envTrue(_aprFlag);

class AppError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

export const authService = {
    async login(usernameRaw, password) {
        const username = normUser(usernameRaw);
        if (!username || !password) throw new AppError(400, 'username and password required');

        const user = await userRepository.findByUsername(username);
        if (!user) throw new AppError(401, 'Invalid credentials');
        if (user.hoat_dong === false) throw new AppError(403, 'Tài khoản đã bị khóa');

        const ok = await bcrypt.compare(password, user.mat_khau_bam);
        if (!ok) throw new AppError(401, 'Invalid credentials');

        const role = normRole(user.role);
        const token = jwt.sign({ id: user.id, username: user.username, role }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
        return {
            token,
            user: { id: user.id, username: user.username, ho_ten: user.ho_ten, role },
        };
    },

    async me(userId) {
        if (!userId) throw new AppError(401, 'Unauthorized');
        const u = await userRepository.findById(userId);
        if (!u) throw new AppError(404, 'User not found');
        if (u.hoat_dong === false) throw new AppError(403, 'Tài khoản đã bị khóa');
        const role = normRole(u.role);
        return {
            id: u.id,
            username: u.username,
            ho_ten: u.ho_ten,
            email: u.email,
            role,
            hoat_dong: u.hoat_dong,
        };
    },

    async changePassword(userId, oldPassword, newPassword) {
        if (!userId) throw new AppError(401, 'Unauthorized');
        if (!oldPassword || !newPassword) throw new AppError(400, 'oldPassword and newPassword required');

        const user = await userRepository.findById(userId);
        if (!user) throw new AppError(404, 'User not found');

        const ok = await bcrypt.compare(oldPassword, user.mat_khau_bam);
        if (!ok) throw new AppError(400, 'Old password incorrect');

        user.mat_khau_bam = await bcrypt.hash(newPassword, 10);
        await userRepository.save(user);
        return { message: 'Password changed' };
    },

    async register(payload, requesterRoleRaw) {
        const username = normUser(payload?.username);
        const password = String(payload?.password || '');
        const ho_ten = String(payload?.ho_ten || '');
        const email = normUser(payload?.email);

        if (!username || !password) throw new AppError(400, 'username and password required');

        const totalUsers = await userRepository.countAll();
        const isBootstrap = totalUsers === 0;

        if (!isBootstrap && !ALLOW_PUBLIC_REGISTER) {
            const role = normRole(requesterRoleRaw);
            if (!role) throw new AppError(401, 'Unauthorized');
            if (role !== 'ADMIN') throw new AppError(403, 'Forbidden');
        }

        const exists = await userRepository.existsByUsername(username);
        if (exists) throw new AppError(409, 'Username already exists');

        const mat_khau_bam = await bcrypt.hash(password, 10);
        const roleToAssign = isBootstrap ? 'ADMIN' : 'STAFF';
        const user = await userRepository.createUser({
            username, mat_khau_bam, ho_ten, email,
            role: roleToAssign, hoat_dong: true,
        });

        return {
            id: user.id,
            username: user.username,
            role: normRole(user.role),
            bootstrap: isBootstrap,
            publicRegister: ALLOW_PUBLIC_REGISTER,
        };
    },

    async logout(userId) {
        // hiện tại chỉ log; có thể thêm blacklist token nếu cần
        return { message: 'Đăng xuất thành công', userId };
    },
};

export default authService;
