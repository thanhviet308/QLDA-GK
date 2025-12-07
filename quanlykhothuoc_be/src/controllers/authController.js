// src/controllers/authController.js
import { authService } from '../services/authService.js';

export async function login(req, res) {
    try {
        const { username, password } = req.body || {};
        const result = await authService.login(username, password);
        return res.json(result);
    } catch (err) {
        console.error('login error:', err);
        const status = err?.status || 500;
        return res.status(status).json({ message: err.message || 'Server error' });
    }
}

export async function me(req, res) {
    try {
        const id = req.user?.id;
        const user = await authService.me(id);
        return res.json({ user });
    } catch (err) {
        console.error('me error:', err);
        const status = err?.status || 500;
        return res.status(status).json({ message: err.message || 'Server error' });
    }
}

export async function changePassword(req, res) {
    try {
        const userId = req.user?.id;
        const { oldPassword, newPassword } = req.body || {};
        const result = await authService.changePassword(userId, oldPassword, newPassword);
        return res.json(result);
    } catch (err) {
        console.error('changePassword error:', err);
        const status = err?.status || 500;
        return res.status(status).json({ message: err.message || 'Server error' });
    }
}

export async function register(req, res) {
    try {
        const result = await authService.register(req.body, req.user?.role);
        return res.status(201).json(result);
    } catch (err) {
        console.error('register error:', err);
        const status = err?.status || 500;
        return res.status(status).json({ message: err.message || 'Server error' });
    }
}

export async function logout(req, res) {
    try {
        const userId = req.user?.id;
        const result = await authService.logout(userId);
        return res.json({ message: result.message });
    } catch (err) {
        console.error('Logout error:', err);
        const status = err?.status || 500;
        return res.status(status).json({ message: err.message || 'Lỗi server khi đăng xuất' });
    }
}
