create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create or replace function public.grant_admin_for_verified_email()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if new.email_confirmed_at is not null and lower(new.email) = 'raghad.algarni25@gmail.com' then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict (user_id, role) do nothing;
  end if;
  return new;
end;
$$;
revoke execute on function public.grant_admin_for_verified_email() from public, anon, authenticated;

create trigger on_auth_user_created_grant_admin after insert on auth.users
for each row execute function public.grant_admin_for_verified_email();
create trigger on_auth_user_confirmed_grant_admin after update of email_confirmed_at on auth.users
for each row when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
execute function public.grant_admin_for_verified_email();

create table public.halls (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  type text not null check (type in ('مستقلة', 'فندقية', 'استراحة')),
  region text not null check (region in ('north', 'center', 'south', 'east')),
  district text not null check (char_length(district) between 1 and 100),
  capacity integer not null check (capacity > 0),
  price_from integer not null check (price_from > 0),
  occasions text[] not null default '{}',
  services text[] not null default '{}',
  description text not null default '',
  whatsapp text not null check (whatsapp ~ '^05[0-9]{8}$'),
  images text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  sections text,
  parking integer,
  location text,
  created_at timestamptz not null default now()
);
create index halls_status_created_idx on public.halls (status, created_at desc);
grant select, insert on public.halls to anon;
grant select, insert, update on public.halls to authenticated;
grant all on public.halls to service_role;
alter table public.halls enable row level security;

create policy "Public reads approved halls" on public.halls for select to anon using (status = 'approved');
create policy "Signed-in read approved, admin reads all" on public.halls for select to authenticated
  using (status = 'approved' or (select public.has_role((select auth.uid()), 'admin')));
create policy "Anyone submits pending halls" on public.halls for insert to anon, authenticated
  with check (status = 'pending');
create policy "Admin changes status" on public.halls for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

create policy "Anyone uploads hall images" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'hall-images');

insert into public.halls (name, type, region, district, capacity, price_from, occasions, services, description, whatsapp, images, status, sections, parking, location, created_at) values
('قاعة الياسمين','مستقلة','north','حي الروضة',150,8000,'{wedding,engagement,graduation}','{"ضيافة وقهوة عربية","كوشة وتنسيق ورد","إضاءة وصوت","غرفة تجهيز للعروس","مواقف خاصة"}','قاعة مستقلة في حي الروضة بصالة بستائر خضراء وسقف من الأقمشة المعلّقة، وممر دخول مغطى بالورد الأبيض تمشي فيه العروس قبل الزفة. تناسب حفلات الزواج والخطوبة والتخرج.','0551234567','{/__l5e/assets-v1/76c91607-d3a0-499d-8298-a59d3721eb7e/yasmin-1-hall.jpg,/__l5e/assets-v1/90a05e55-4d24-4050-987c-c8ac1e8a07d9/yasmin-2-table.jpg,/__l5e/assets-v1/1dc12a9d-cbd0-42fc-9edd-484e1deb8212/yasmin-3-entry.jpg}','approved','رجال ونساء',60,'حي الروضة، شارع الأمير سلطان', now() - interval '6 minutes'),
('قصر اللؤلؤة','فندقية','north','حي الشاطئ',500,25000,'{wedding,engagement,graduation,birthday,other}','{"بوفيه فندقي","كوشة وتنسيق ورد","إضاءة وصوت","غرفة تجهيز للعروس","خدمة صف السيارات"}','قاعة فندقية على الكورنيش بسقف عالي وثريات، ومساحة واسعة تستوعب المناسبات الكبيرة مع خدمة فندقية كاملة.','0552345678','{/__l5e/assets-v1/acebf6c4-80f0-4c00-a382-0346b4cdbaab/lulua-1-hall.jpg,/__l5e/assets-v1/6e36e3ed-d908-46c9-9f4e-e10ad89eb9d5/lulua-2-table.jpg,/__l5e/assets-v1/37a7ef9d-a3bf-45b6-bb20-3f85875db09b/lulua-3-entry.jpg}','approved','رجال ونساء',200,'حي الشاطئ، طريق الكورنيش', now() - interval '5 minutes'),
('قاعة المرجان','مستقلة','north','حي السلامة',120,14500,'{wedding,engagement,birthday}','{"ضيافة وقهوة عربية","كوشة وتنسيق ورد","إضاءة وصوت","غرفة تجهيز للعروس"}','قاعة دافية بلمسات ذهبية تناسب المناسبات المتوسطة، بتنسيق ورد فاخر وإضاءة هادية.','0553456789','{/__l5e/assets-v1/35d4dd12-1664-4e1a-99b6-6e9f6a75b8d3/marjan-1-hall.jpg,/__l5e/assets-v1/bdc4f463-9b33-4d5b-bc7f-f80e690b68bb/marjan-2-table.jpg,/__l5e/assets-v1/452b601f-e379-4ce5-8744-81c4fd1ade1e/marjan-3-entry.jpg}','approved','نساء',40,'حي السلامة، شارع صاري', now() - interval '4 minutes'),
('دار النخيل','مستقلة','center','حي الخالدية',250,12000,'{wedding,engagement,graduation,birthday,other}','{"ضيافة وقهوة عربية","تنسيق ورد","إضاءة وصوت","شاشات عرض","مواقف خاصة"}','قاعة بألوان خضراء هادية ونباتات طبيعية، تناسب الزواجات وحفلات التخرج والمناسبات العائلية.','0554567890','{/__l5e/assets-v1/d6c146d5-3c1b-4313-b05d-7c5e58a147c3/nakheel-1-hall.jpg,/__l5e/assets-v1/4e717d5b-f565-423d-8a5a-319387663a22/nakheel-2-table.jpg,/__l5e/assets-v1/0b581ddf-46ed-43bf-964f-88e61d18da5c/nakheel-3-entry.jpg}','approved','رجال ونساء',80,'حي الخالدية، شارع الأمير محمد بن عبدالعزيز', now() - interval '3 minutes'),
('قاعة السوسن','استراحة','north','أبحر الشمالية',100,6000,'{wedding,engagement,birthday,other}','{"ضيافة وقهوة عربية","تنسيق ورد","جلسة خارجية","إضاءة وصوت"}','استراحة بقاعة صغيرة وجلسة خارجية قريبة من البحر، مناسبة للمناسبات العائلية والخطوبات.','0555678901','{/__l5e/assets-v1/63d1d31b-20f5-494a-8ac5-a4a35ceb3008/sawsan-1-hall.jpg,/__l5e/assets-v1/95f9a37f-2e93-460c-b83b-2f8a5f951f23/sawsan-2-table.jpg,/__l5e/assets-v1/9e562771-007b-479c-bb02-adc22c52ee13/sawsan-3-entry.jpg}','approved','نساء',30,'أبحر الشمالية، طريق الملك عبدالعزيز', now() - interval '2 minutes'),
('قصر الريم','فندقية','south','حي الجامعة',400,20000,'{wedding,engagement,graduation,other}','{"بوفيه فندقي","كوشة وتنسيق ورد","إضاءة وصوت","غرفة تجهيز للعروس","خدمة صف السيارات"}','قاعة فندقية فخمة بلمسات ذهبية وثريات كبيرة، تستقبل المناسبات الكبيرة بخدمة متكاملة.','0556789012','{/__l5e/assets-v1/306c6d6a-3768-4f83-baf6-28232d1dafef/reem-1-hall.jpg,/__l5e/assets-v1/765d87e8-9a57-4c87-a55b-92c2b55e2730/reem-2-table.jpg,/__l5e/assets-v1/2fd05291-3965-4c21-ae3b-8ab72bd2056d/reem-3-entry.jpg}','approved','رجال ونساء',150,'حي الجامعة، شارع الجامعة', now() - interval '1 minute');