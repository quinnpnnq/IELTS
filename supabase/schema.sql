-- Khu Vườn IELTS · bảng đồng bộ tiến độ
-- Chạy 1 lần trong Supabase: Dashboard → SQL Editor → New query → dán toàn bộ file → Run.

create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

-- Giới hạn mỗi bản ghi tối đa ~2 MB (tiến độ thật chỉ vài trăm KB) để không ai làm đầy cơ sở dữ liệu
alter table public.progress drop constraint if exists progress_data_size;
alter table public.progress add constraint progress_data_size check (pg_column_size(data) < 2000000);

-- Quyền: chỉ người đã đăng nhập được đọc/thêm/sửa/xoá (không TRUNCATE, TRIGGER, REFERENCES).
-- Khách chưa đăng nhập (anon) không có quyền gì.
revoke all on table public.progress from anon;
revoke all on table public.progress from authenticated;
grant select, insert, update, delete on table public.progress to authenticated;

-- Bảo mật: mỗi tài khoản chỉ đọc/ghi được dòng của chính mình
alter table public.progress enable row level security;

drop policy if exists "progress_select_own" on public.progress;
drop policy if exists "progress_insert_own" on public.progress;
drop policy if exists "progress_update_own" on public.progress;
drop policy if exists "progress_delete_own" on public.progress;

create policy "progress_select_own" on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "progress_insert_own" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "progress_update_own" on public.progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "progress_delete_own" on public.progress for delete to authenticated using ((select auth.uid()) = user_id);

-- =====================================================================
-- Kho tài liệu riêng tư (sách PDF + file nghe Cambridge của chính bạn)
-- Mỗi tài khoản chỉ đọc/ghi được thư mục "<user_id>/..." của mình. Bucket KHÔNG công khai:
-- app mở file bằng link ký tên có hạn 1 giờ.
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('materials', 'materials', false, 52428800, array['application/pdf', 'audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/ogg', 'application/json'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "materials_select_own" on storage.objects;
drop policy if exists "materials_insert_own" on storage.objects;
drop policy if exists "materials_update_own" on storage.objects;
drop policy if exists "materials_delete_own" on storage.objects;

create policy "materials_select_own" on storage.objects for select to authenticated
  using (bucket_id = 'materials' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "materials_insert_own" on storage.objects for insert to authenticated
  with check (bucket_id = 'materials' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "materials_update_own" on storage.objects for update to authenticated
  using (bucket_id = 'materials' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'materials' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "materials_delete_own" on storage.objects for delete to authenticated
  using (bucket_id = 'materials' and (storage.foldername(name))[1] = (select auth.uid())::text);
