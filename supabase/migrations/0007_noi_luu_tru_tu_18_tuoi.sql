-- =====================================================================
-- SafeShift — migration 0007
--   1. Homestay và khách sạn nhỏ chỉ nhận người từ 18 tuổi.
--   2. Báo cho chủ quán khi người dự phòng lên làm người chính.
-- Chạy SAU 0001–0006. Dán nguyên file vào SQL Editor của Supabase, rồi chạy supabase/tests/privileges_check.sql.
-- PHẢI deploy bản web có loại thông báo 'shift_backup_promoted' TRƯỚC khi áp file này: bản web cũ gặp loại lạ thì trang /notifications của chủ quán lỗi.
--
-- Vì sao (1): Điều 147 Bộ luật Lao động 2019 cấm dùng người từ đủ 15 đến chưa đủ 18 tuổi ở một số nơi, gồm khách sạn, nhà nghỉ.
-- Homestay không được luật gọi tên; dự án xếp chung nhóm lưu trú cho an toàn (giả định, chưa có ý kiến luật sư).
-- Cách chặn: ca ở nơi lưu trú không bao giờ có allow_minor = true. Feed, RLS, trang công khai và _claims_validate đều đã
-- dựa vào cột đó nên không phải sửa.
-- Không thêm bảng, cột, hàm hay quyền mới; ba hàm trigger dưới đây chép nguyên bản đang dùng và chỉ thêm phần có ghi "0007".
-- =====================================================================

-- ---------- 1. NƠI LƯU TRÚ CHỈ TỪ 18 TUỔI ----------
-- Chép từ 0001.
create or replace function public._shifts_validate() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_min int;
begin
  if _bypass() then return new; end if;
  if tg_op = 'UPDATE' then
    if new.facility_id <> old.facility_id then
      raise exception 'Không thể chuyển ca sang cơ sở khác.';
    end if;
    if (new.starts_at, new.ends_at, new.hourly_wage, new.allow_minor, new.job_type, new.headcount)
       is not distinct from
       (old.starts_at, old.ends_at, old.hourly_wage, old.allow_minor, old.job_type, old.headcount) then
      return new; -- chỉ đổi trạng thái / mô tả
    end if;
    if exists (select 1 from shift_claims where shift_id = new.id and status = 'active') then
      raise exception 'Ca đã có người nhận, không sửa được. Hãy hủy ca và đăng lại.';
    end if;
  end if;
  if not exists (select 1 from facilities f where f.id = new.facility_id and f.verified and f.status = 'active') then
    raise exception 'Cơ sở chưa được xác minh nên chưa đăng ca được.';
  end if;
  if new.starts_at <= now() then
    raise exception 'Giờ bắt đầu ca phải ở tương lai.';
  end if;
  if new.starts_at > now() + interval '60 days' then
    raise exception 'Chỉ đăng ca trong vòng 60 ngày tới.';
  end if;
  v_min := cfg_int('min_hourly_wage', 25500);
  if new.hourly_wage < v_min then
    raise exception 'Lương/giờ phải từ % đ trở lên.', v_min;
  end if;
  -- 0007
  if new.allow_minor and exists (select 1 from facilities f where f.id = new.facility_id and f.type in ('homestay', 'small_hotel')) then
    raise exception 'Homestay và khách sạn nhỏ chỉ nhận người từ 18 tuổi. Hãy bỏ chọn "Nhận người dưới 18 tuổi".';
  end if;
  if new.allow_minor and not _minor_safe(new.starts_at, new.ends_at) then
    raise exception 'Ca cho người dưới 18 tuổi phải nằm trong 06:00–22:00 và dài tối đa 8 giờ.';
  end if;
  return new;
end $$;

-- Chép từ 0001. App không cho đổi loại hình cơ sở; phần 0007 chặn trường hợp nhóm vận hành sửa thẳng trong SQL Editor.
create or replace function public._facilities_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if _bypass() then return new; end if;
  if lower(new.name) ~ '\m(bar|pub|club|karaoke|massage|mát[- ]?xa|matxa|vũ trường)\M' then
    raise exception 'Loại hình cơ sở này không được phép tham gia (bar, karaoke, massage...).';
  end if;
  if new.verified and not exists (
       select 1 from facility_verifications v
       where v.facility_id = new.id and v.address_ok and v.contact_ok) then
    raise exception 'Chỉ bật "đã xác minh" sau khi có phiếu xác minh thực tế đạt yêu cầu.';
  end if;
  -- 0007
  if tg_op = 'UPDATE' and new.type is distinct from old.type and new.type in ('homestay', 'small_hotel')
     and exists (select 1 from shifts s where s.facility_id = new.id and s.allow_minor and s.status = 'open' and s.ends_at > now()) then
    raise exception 'Cơ sở còn ca sắp tới nhận người dưới 18 tuổi. Hãy hủy các ca đó trước khi đổi thành homestay hoặc khách sạn nhỏ.';
  end if;
  return new;
end $$;

-- Ca sắp tới đã đăng ở nơi lưu trú: chuyển về "từ 18 tuổi". Ca nào đã có người nhận thì trigger báo lỗi và cả file không được áp:
-- hủy ca đó trên app rồi chạy lại (không tự hủy suất của ai). Dữ liệu mẫu không có cơ sở lưu trú nên câu này không đổi dòng nào.
update public.shifts s set allow_minor = false
  from public.facilities f
 where f.id = s.facility_id and f.type in ('homestay', 'small_hotel')
   and s.allow_minor and s.status = 'open' and s.starts_at > now();

-- ---------- 2. BÁO CHỦ QUÁN KHI NGƯỜI DỰ PHÒNG LÊN THAY ----------
alter table public.notifications drop constraint notifications_kind;
alter table public.notifications add constraint notifications_kind check (kind in
  ('shift_promoted', 'shift_backup_promoted', 'shift_cancelled', 'application_new', 'application_status', 'profile_reviewed', 'parental_consent_submitted'));

-- Chép từ 0004.
create or replace function public._notify_claim_change() returns trigger
language plpgsql security definer set search_path = public as $$
declare s shifts; v_kind text; v_fac text; v_owner uuid; v_payload jsonb;
begin
  if _bypass() then return null; end if;
  if old.status = 'active' and new.status = 'cancelled' and new.cancel_kind = 'shift_cancelled' then
    v_kind := 'shift_cancelled';
  elsif old.role = 'backup' and new.role = 'primary' and new.status = 'active' then
    v_kind := 'shift_promoted';
  else
    return null;
  end if;
  select * into s from shifts where id = new.shift_id;
  select name, owner_id into v_fac, v_owner from facilities where id = s.facility_id;
  v_payload := jsonb_build_object('shift_id', s.id, 'job_type', s.job_type, 'facility_name', v_fac);
  perform _notify(new.worker_id, v_kind, v_payload);
  -- 0007: chủ quán tự đổi chỗ (swap_roles) thì đã biết, không báo lại.
  if v_kind = 'shift_promoted' and v_owner is distinct from auth.uid() then
    perform _notify(v_owner, 'shift_backup_promoted', v_payload);
  end if;
  return null;
end $$;
