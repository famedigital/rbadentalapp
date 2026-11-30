-- Seed RBA org with 2 facilities + dental pilot + pharmacy catalog stubs
-- Storage bucket policies for private patient media

insert into storage.buckets (id, name, public)
values ('patient-media', 'patient-media', false)
on conflict (id) do nothing;

create policy patient_media_select on storage.objects for select to authenticated
  using (bucket_id = 'patient-media' and (storage.foldername(name))[1] in (
    select o.id::text from public.organizations o
    where public.is_org_member(o.id)
  ));

create policy patient_media_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'patient-media' and (storage.foldername(name))[1] in (
    select o.id::text from public.organizations o
    where public.is_org_member(o.id)
  ));

-- Departments catalog
insert into public.departments (key, name, module, enabled_by_default) values
  ('endo', 'Endodontics', 'dental', true),
  ('omfs', 'Oral Surgery (OMFS)', 'dental', true),
  ('prostho', 'Prosthodontics', 'dental', true),
  ('ortho', 'Orthodontics', 'dental', true),
  ('perio', 'Periodontics', 'dental', true),
  ('pedo', 'Pediatric & Family', 'dental', true),
  ('restorative', 'Restorative', 'dental', true),
  ('radiology', 'Oral Radiology', 'dental', true),
  ('readiness', 'Military Readiness', 'dental', true),
  ('medicine', 'General Medicine', 'medicine', false),
  ('surgery', 'General Surgery', 'surgery', false),
  ('emergency', 'Emergency', 'emergency', false),
  ('lab', 'Laboratory', 'lab', false);

insert into public.organizations (id, slug, name, org_type)
values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'rba-medical', 'RBA Medical Corps', 'military');

insert into public.facilities (id, organization_id, slug, name, region) values
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'thimphu', 'RBA Hospital Thimphu', 'Thimphu'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'regional', 'RBA Regional Dental Unit', 'Eastern Bhutan');

insert into public.facility_departments (facility_id, department_id, enabled)
select f.id, d.id, d.enabled_by_default
from public.facilities f
cross join public.departments d
where f.organization_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
