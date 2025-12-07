import dashboardService from '../services/dashboardService.js';

export async function getDashboardData(req, res) {
    try {
        const data = await dashboardService.getData();
        res.json(data);
    } catch (err) {
        console.error('getDashboardData error:', err);
        const status = err.status || 500;
        res.status(status).json({ message: 'Lỗi server khi lấy dữ liệu dashboard', error: err.message });
    }
}