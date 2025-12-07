# Thủ tục (Stored Procedures) cho tác vụ INSERT/UPDATE/DELETE

File SQL: `src/scripts/stored_procs.sql`

Bao gồm các hàm:
- `sp_create_thuoc(...)` — Tạo mới Thuốc, trả JSON của bản ghi.
- `sp_update_thuoc(...)` — Cập nhật Thuốc (hỗ trợ partial update bằng COALESCE), trả JSON.
- `sp_delete_thuoc(id, soft := true)` — Xoá mềm (mặc định) hoặc xoá cứng, trả JSON.
- `sp_export_thuoc_simple(...)` — Minh hoạ xuất kho FEFO đơn giản.

## Cách nạp thủ tục vào DB

Tuỳ cách bạn deploy, có thể chạy file SQL này một lần trên môi trường:

1) Mở terminal và chạy `psql` (thay biến môi trường phù hợp):

```powershell
# Ví dụ trên Windows PowerShell (sửa DB, USER, HOST, PORT)
psql "host=$env:DB_HOST port=$env:DB_PORT dbname=$env:DB_NAME user=$env:DB_USER password=$env:DB_PASS" -f src/scripts/stored_procs.sql
```

2) Hoặc dùng client GUI (DBeaver, pgAdmin) và chạy toàn bộ nội dung file `src/scripts/stored_procs.sql`.

## Tích hợp trong code

`src/repositories/thuocRepository.js` đã được cập nhật để:
- `create(data)` gọi `sp_create_thuoc(...)`
- `save(instance)` gọi `sp_update_thuoc(...)`
- `destroy(instance)` gọi `sp_delete_thuoc(...)`

Các hàm trả về JSON thuần. Service/controller trả JSON này về client như bình thường.

## Mở rộng cho các bảng khác

 Lô thuốc (lo_thuoc): đã thêm `sp_create_lo_thuoc`, `sp_update_lo_thuoc`, `sp_delete_lo_thuoc`.
- Phiếu kho (phieu_kho/phieu_kho_ct): gom nhiều bước vào 1 function để đảm bảo tính nguyên tử (ví dụ nhập kho, xuất kho FEFO/FEFO nâng cao).

Gợi ý: Với thao tác phức tạp (xuất kho), dùng `SELECT ... FOR UPDATE` để khoá dòng lô thuốc, xử lý phân bổ theo hạn dùng, sau đó mới ghi phiếu & chi tiết.

## Lưu ý

- Function hiện tại trả JSON. Nếu muốn, có thể đổi sang trả bản ghi kiểu `thuoc` (ROWTYPE) hoặc `RETURNS TABLE(...)`.
- Khi sửa đổi thủ tục, nhớ chạy lại file SQL để cập nhật.
