-- =============================
-- Stored Procedures / Functions for core DML
-- PostgreSQL PL/pgSQL implementation
-- Load with: psql -d <db> -f src/scripts/stored_procs.sql
-- =============================

-- 1. Create Thuoc
CREATE OR REPLACE FUNCTION sp_create_thuoc(
    p_ma_thuoc TEXT,
    p_ten_thuoc TEXT,
    p_loai_id INT,
    p_dvt_id INT,
    p_nguong_canh_bao INT,
    p_hoat_dong BOOLEAN DEFAULT TRUE
) RETURNS JSON AS $$
DECLARE
    v_id INT;
BEGIN
    INSERT INTO thuoc(ma_thuoc, ten_thuoc, loai_id, dvt_id, nguong_canh_bao, hoat_dong, created_at, updated_at)
    VALUES (p_ma_thuoc, p_ten_thuoc, p_loai_id, p_dvt_id, p_nguong_canh_bao, COALESCE(p_hoat_dong, TRUE), NOW(), NOW())
    RETURNING id INTO v_id;

    RETURN json_build_object(
        'id', v_id,
        'ma_thuoc', p_ma_thuoc,
        'ten_thuoc', p_ten_thuoc,
        'loai_id', p_loai_id,
        'dvt_id', p_dvt_id,
        'nguong_canh_bao', p_nguong_canh_bao,
        'hoat_dong', COALESCE(p_hoat_dong, TRUE)
    );
END;
$$ LANGUAGE plpgsql;

-- ==========================================
-- PROCEDURE wrappers (CALL ...) returning OUT JSON
-- These wrap the above FUNCTIONS to satisfy "use procedures for DML" while
-- still returning a JSON payload to the application layer.
-- ==========================================

-- Thuoc
CREATE OR REPLACE PROCEDURE pr_create_thuoc(
    IN p_ma_thuoc TEXT,
    IN p_ten_thuoc TEXT,
    IN p_loai_id INT,
    IN p_dvt_id INT,
    IN p_nguong_canh_bao INT,
    IN p_hoat_dong BOOLEAN,
    OUT result JSON
)
LANGUAGE plpgsql AS $$
BEGIN
    result := sp_create_thuoc(p_ma_thuoc, p_ten_thuoc, p_loai_id, p_dvt_id, p_nguong_canh_bao, p_hoat_dong);
END;$$;

CREATE OR REPLACE PROCEDURE pr_update_thuoc(
    IN p_id INT,
    IN p_ma_thuoc TEXT,
    IN p_ten_thuoc TEXT,
    IN p_loai_id INT,
    IN p_dvt_id INT,
    IN p_nguong_canh_bao INT,
    IN p_hoat_dong BOOLEAN,
    OUT result JSON
)
LANGUAGE plpgsql AS $$
BEGIN
    result := sp_update_thuoc(p_id, p_ma_thuoc, p_ten_thuoc, p_loai_id, p_dvt_id, p_nguong_canh_bao, p_hoat_dong);
END;$$;

CREATE OR REPLACE PROCEDURE pr_delete_thuoc(
    IN p_id INT,
    IN p_soft BOOLEAN,
    OUT result JSON
)
LANGUAGE plpgsql AS $$
BEGIN
    result := sp_delete_thuoc(p_id, p_soft);
END;$$;

-- Lo Thuoc
CREATE OR REPLACE PROCEDURE pr_create_lo_thuoc(
    IN p_thuoc_id INT,
    IN p_so_lo TEXT,
    IN p_han_dung DATE,
    IN p_so_luong INT,
    IN p_gia_nhap NUMERIC,
    OUT result JSON
)
LANGUAGE plpgsql AS $$
BEGIN
    result := sp_create_lo_thuoc(p_thuoc_id, p_so_lo, p_han_dung, p_so_luong, p_gia_nhap);
END;$$;

CREATE OR REPLACE PROCEDURE pr_update_lo_thuoc(
    IN p_id INT,
    IN p_so_lo TEXT,
    IN p_han_dung DATE,
    IN p_gia_nhap NUMERIC,
    OUT result JSON
)
LANGUAGE plpgsql AS $$
BEGIN
    result := sp_update_lo_thuoc(p_id, p_so_lo, p_han_dung, p_gia_nhap);
END;$$;

CREATE OR REPLACE PROCEDURE pr_delete_lo_thuoc(
    IN p_id INT,
    OUT result JSON
)
LANGUAGE plpgsql AS $$
BEGIN
    result := sp_delete_lo_thuoc(p_id);
END;$$;

-- 5. Lo Thuoc: create/update/delete (metadata-safe)
--    Lưu ý: không điều chỉnh so_luong tùy tiện ở đây. Thay đổi tồn kho nên đi qua phiếu nhập/xuất.

CREATE OR REPLACE FUNCTION sp_create_lo_thuoc(
    p_thuoc_id INT,
    p_so_lo TEXT,
    p_han_dung DATE,
    p_so_luong INT,
    p_gia_nhap NUMERIC
) RETURNS JSON AS $$
DECLARE v_id INT; BEGIN
    IF p_so_luong IS NULL OR p_so_luong < 0 THEN
        RAISE EXCEPTION 'Số lượng không hợp lệ';
    END IF;
    INSERT INTO lo_thuoc(thuoc_id, so_lo, han_dung, so_luong, gia_nhap, created_at, updated_at)
    VALUES (p_thuoc_id, p_so_lo, p_han_dung, p_so_luong, p_gia_nhap, NOW(), NOW())
    RETURNING id INTO v_id;

    RETURN json_build_object(
        'id', v_id,
        'thuoc_id', p_thuoc_id,
        'so_lo', p_so_lo,
        'han_dung', p_han_dung,
        'so_luong', p_so_luong,
        'gia_nhap', p_gia_nhap
    );
END; $$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION sp_update_lo_thuoc(
    p_id INT,
    p_so_lo TEXT,
    p_han_dung DATE,
    p_gia_nhap NUMERIC
) RETURNS JSON AS $$
DECLARE v_exists INT; BEGIN
    SELECT id INTO v_exists FROM lo_thuoc WHERE id = p_id;
    IF v_exists IS NULL THEN RAISE EXCEPTION 'LoThuoc id % not found', p_id; END IF;

    UPDATE lo_thuoc SET
        so_lo = COALESCE(p_so_lo, so_lo),
        han_dung = COALESCE(p_han_dung, han_dung),
        gia_nhap = COALESCE(p_gia_nhap, gia_nhap),
        updated_at = NOW()
    WHERE id = p_id;

    RETURN (
        SELECT json_build_object(
            'id', l.id,
            'thuoc_id', l.thuoc_id,
            'so_lo', l.so_lo,
            'han_dung', l.han_dung,
            'so_luong', l.so_luong,
            'gia_nhap', l.gia_nhap
        ) FROM lo_thuoc l WHERE l.id = p_id
    );
END; $$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION sp_delete_lo_thuoc(
    p_id INT
) RETURNS JSON AS $$
DECLARE v_exists INT; v_sl INT; BEGIN
    SELECT id, so_luong INTO v_exists, v_sl FROM lo_thuoc WHERE id = p_id;
    IF v_exists IS NULL THEN RAISE EXCEPTION 'LoThuoc id % not found', p_id; END IF;
    IF COALESCE(v_sl,0) <> 0 THEN RAISE EXCEPTION 'Không thể xoá lô còn tồn (so_luong=%)', v_sl; END IF;

    DELETE FROM lo_thuoc WHERE id = p_id;
    RETURN json_build_object('deleted_id', p_id);
END; $$ LANGUAGE plpgsql;

-- 2. Update Thuoc
CREATE OR REPLACE FUNCTION sp_update_thuoc(
    p_id INT,
    p_ma_thuoc TEXT,
    p_ten_thuoc TEXT,
    p_loai_id INT,
    p_dvt_id INT,
    p_nguong_canh_bao INT,
    p_hoat_dong BOOLEAN
) RETURNS JSON AS $$
DECLARE
    v_exists INT;
BEGIN
    SELECT id INTO v_exists FROM thuoc WHERE id = p_id;
    IF v_exists IS NULL THEN
        RAISE EXCEPTION 'Thuoc id % not found', p_id;
    END IF;

    UPDATE thuoc SET
        ma_thuoc = COALESCE(p_ma_thuoc, ma_thuoc),
        ten_thuoc = COALESCE(p_ten_thuoc, ten_thuoc),
        loai_id = COALESCE(p_loai_id, loai_id),
        dvt_id = COALESCE(p_dvt_id, dvt_id),
        nguong_canh_bao = COALESCE(p_nguong_canh_bao, nguong_canh_bao),
        hoat_dong = COALESCE(p_hoat_dong, hoat_dong),
        updated_at = NOW()
    WHERE id = p_id;

    RETURN (
        SELECT json_build_object(
            'id', t.id,
            'ma_thuoc', t.ma_thuoc,
            'ten_thuoc', t.ten_thuoc,
            'loai_id', t.loai_id,
            'dvt_id', t.dvt_id,
            'nguong_canh_bao', t.nguong_canh_bao,
            'hoat_dong', t.hoat_dong
        ) FROM thuoc t WHERE t.id = p_id
    );
END;
$$ LANGUAGE plpgsql;

-- 3. Delete Thuoc (soft delete optional)
CREATE OR REPLACE FUNCTION sp_delete_thuoc(
    p_id INT,
    p_soft BOOLEAN DEFAULT TRUE
) RETURNS JSON AS $$
DECLARE
    v_exists INT;
BEGIN
    SELECT id INTO v_exists FROM thuoc WHERE id = p_id;
    IF v_exists IS NULL THEN
        RAISE EXCEPTION 'Thuoc id % not found', p_id;
    END IF;

    IF p_soft THEN
        UPDATE thuoc SET hoat_dong = FALSE, updated_at = NOW() WHERE id = p_id;
    ELSE
        DELETE FROM thuoc WHERE id = p_id;
    END IF;

    RETURN json_build_object('deleted_id', p_id, 'soft', p_soft);
END;
$$ LANGUAGE plpgsql;

-- 4. Export Thuoc FEFO simplified (skeleton) -- Optional extension
-- (Kept minimal, real version should handle multiple detail lines & lot distribution)
CREATE OR REPLACE FUNCTION sp_export_thuoc_simple(
    p_thuoc_id INT,
    p_so_luong INT,
    p_nguoi_lap_id INT
) RETURNS JSON AS $$
DECLARE
    v_con_lai INT := p_so_luong;
    v_phieu_id INT;
    v_so_phieu TEXT;
    v_row RECORD;
    v_chi_tiet JSONB := '[]'::jsonb;
BEGIN
    IF p_so_luong <= 0 THEN
        RAISE EXCEPTION 'Invalid quantity';
    END IF;

    FOR v_row IN
        SELECT id, so_lo, so_luong FROM lo_thuoc
        WHERE thuoc_id = p_thuoc_id
          AND so_luong > 0
          AND han_dung >= CURRENT_DATE
        ORDER BY han_dung ASC, id ASC
        FOR UPDATE
    LOOP
        EXIT WHEN v_con_lai <= 0;
        DECLARE v_lay INT := LEAST(v_row.so_luong, v_con_lai); BEGIN
            UPDATE lo_thuoc SET so_luong = so_luong - v_lay WHERE id = v_row.id;
            v_con_lai := v_con_lai - v_lay;
            v_chi_tiet := v_chi_tiet || jsonb_build_object(
                'lo_id', v_row.id,
                'so_lo', v_row.so_lo,
                'so_luong_xuat', v_lay
            );
        END;
    END LOOP;

    IF v_con_lai > 0 THEN
        RAISE EXCEPTION 'Not enough stock';
    END IF;

    v_so_phieu := 'PX' || to_char(NOW(),'YYYYMMDDHH24MISS');
    INSERT INTO phieu_kho(so_phieu, loai, ngay_phieu, nguoi_lap_id, created_at, updated_at)
    VALUES (v_so_phieu, 'X', CURRENT_DATE, p_nguoi_lap_id, NOW(), NOW())
    RETURNING id INTO v_phieu_id;

    INSERT INTO phieu_kho_ct(phieu_id, thuoc_id, lo_id, so_luong, don_gia)
    SELECT v_phieu_id, p_thuoc_id, (c->>'lo_id')::int, (c->>'so_luong_xuat')::int, NULL
    FROM jsonb_array_elements(v_chi_tiet) c;

    RETURN json_build_object(
        'phieu_id', v_phieu_id,
        'so_phieu', v_so_phieu,
        'thuoc_id', p_thuoc_id,
        'tong_so_luong', p_so_luong,
        'chi_tiet', v_chi_tiet
    );
END;
$$ LANGUAGE plpgsql;
