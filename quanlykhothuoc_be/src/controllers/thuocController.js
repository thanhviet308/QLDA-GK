// src/controllers/thuocController.js
import thuocService from '../services/thuocService.js';

export async function listThuoc(req, res) {
    try {
        const items = await thuocService.list(req.query);
        res.json(items);
    } catch (err) {
        console.error(err);
        res.status(err.status || 500).json({ message: err.message });
    }
}

export async function getThuoc(req, res) {
    try {
        const item = await thuocService.get(req.params.id);
        res.json(item);
    } catch (err) {
        console.error(err);
        res.status(err.status || 500).json({ message: err.message });
    }
}

export async function createThuoc(req, res) {
    try {
        const item = await thuocService.create(req.body);
        res.status(201).json(item);
    } catch (err) {
        console.error(err);
        res.status(err.status || 400).json({ message: err.message });
    }
}

export async function updateThuoc(req, res) {
    try {
        const item = await thuocService.update(req.params.id, req.body);
        res.json(item);
    } catch (err) {
        console.error(err);
        res.status(err.status || 400).json({ message: err.message });
    }
}

export async function deleteThuoc(req, res) {
    try {
        const result = await thuocService.remove(req.params.id);
        res.json(result);
    } catch (err) {
        console.error(err);
        res.status(err.status || 500).json({ message: err.message });
    }
}

// ====== HÀM MỚI CHO DROPDOWN (START) ======

export async function listDonViTinh(req, res) {
    try {
        const items = await thuocService.listDonViTinh();
        res.json(items);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: err.message });
    }
}

export async function listLoaiThuoc(req, res) {
    try {
        const items = await thuocService.listLoaiThuoc();
        res.json(items);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: err.message });
    }
}
// ====== HÀM MỚI CHO DROPDOWN (END) ======