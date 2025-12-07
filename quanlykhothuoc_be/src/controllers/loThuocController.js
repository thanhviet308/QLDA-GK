// src/controllers/loThuocController.js
import loThuocService from '../services/loThuocService.js';

/**
 * Lấy danh sách lô thuốc, hỗ trợ tìm kiếm và lọc.
 * Mặc định chỉ lấy lô còn tồn kho (so_luong > 0).
 */
export async function listLoThuoc(req, res) {
    try {
        const result = await loThuocService.list(req.query);
        res.json(result);
    } catch (err) {
        console.error('listLoThuoc error:', err);
        res.status(500).json({ message: 'Lỗi server khi lấy danh sách lô thuốc', error: err.message });
    }
}