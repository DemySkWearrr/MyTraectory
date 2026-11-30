-- MyTraectory: versioned current submissions and server-authoritative assessment.
-- Existing completed flags, historical answers, and graduation scores are not backfilled.
begin;

create schema mytraectory_grading;
revoke all on schema mytraectory_grading from public, anon, authenticated;

create table mytraectory_grading.catalog (
  course_id text not null, lesson_id text not null, audience text not null,
  primary key (course_id, lesson_id, audience)
);

create table mytraectory_grading.exact_rules (
  lesson_id text primary key,
  matcher text not null check (matcher in ('integer','ipv4','binary','integer_set')),
  expected text not null
);

create table mytraectory_grading.submissions (
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id text not null,
  lesson_id text not null,
  kind text not null check (kind in ('lesson','ege_practice')),
  answer text not null check (char_length(answer) between 1 and 20000),
  status text not null check (status in ('correct','incorrect','pending_review')),
  method text not null check (method in ('automatic','manual','teacher')),
  feedback text not null check (char_length(feedback) <= 2000),
  revision integer not null check (revision > 0),
  submitted_at timestamptz not null,
  reviewed_at timestamptz,
  reviewed_by uuid,
  primary key (user_id, course_id, lesson_id, kind),
  check ((method = 'manual') = (status = 'pending_review')),
  check ((method = 'teacher') = (reviewed_at is not null and reviewed_by is not null))
);
alter table mytraectory_grading.catalog enable row level security;
alter table mytraectory_grading.exact_rules enable row level security;
alter table mytraectory_grading.submissions enable row level security;
revoke all on all tables in schema mytraectory_grading from public, anon, authenticated;
-- Standards/enrollments are validated server-side; derived from the verified lesson catalog.
insert into mytraectory_grading.catalog (course_id, lesson_id, audience) values
  ('game', '6b_school_01', '6b'),
  ('game', '6b_school_02', '6b'),
  ('game', '6b_school_03', '6b'),
  ('game', '6b_school_04', '6b'),
  ('game', '6b_school_05', '6b'),
  ('game', '6b_school_06', '6b'),
  ('game', '6b_school_07', '6b'),
  ('game', '6b_school_08', '6b'),
  ('game', '6b_school_09', '6b'),
  ('game', '6b_school_10', '6b'),
  ('game', '7a_school_01', '7a'),
  ('game', '7a_school_02', '7a'),
  ('game', '7a_school_03', '7a'),
  ('game', '7a_school_04', '7a'),
  ('game', '7a_school_05', '7a'),
  ('game', '7a_school_06', '7a'),
  ('game', '7a_school_07', '7a'),
  ('game', '7a_school_08', '7a'),
  ('game', '7a_school_09', '7a'),
  ('game', '7a_school_10', '7a'),
  ('game', '7b_school_01', '7b'),
  ('game', '7b_school_02', '7b'),
  ('game', '7b_school_03', '7b'),
  ('game', '7b_school_04', '7b'),
  ('game', '7b_school_05', '7b'),
  ('game', '7b_school_06', '7b'),
  ('game', '7b_school_07', '7b'),
  ('game', '7b_school_08', '7b'),
  ('game', '7b_school_09', '7b'),
  ('game', '7b_school_10', '7b'),
  ('game', '7b_school_11', '7b'),
  ('game', '7b_school_12', '7b'),
  ('game', '7b_school_13', '7b'),
  ('game', '7b_school_14', '7b'),
  ('game', '7b_school_15', '7b'),
  ('game', '7b_school_16', '7b'),
  ('game', '7b_school_17', '7b'),
  ('game', '7b_school_18', '7b'),
  ('game', '7b_school_19', '7b'),
  ('game', '7b_school_20', '7b'),
  ('game', '7b_school_21', '7b'),
  ('game', '7b_school_22', '7b'),
  ('game', '8a_school_01', '8a'),
  ('game', '8a_school_02', '8a'),
  ('game', '8a_school_03', '8a'),
  ('game', '8a_school_04', '8a'),
  ('game', '8a_school_05', '8a'),
  ('game', '8a_school_06', '8a'),
  ('game', '8a_school_07', '8a'),
  ('game', '8a_school_08', '8a'),
  ('game', '8a_school_09', '8a'),
  ('game', '9a_school_01', '9a'),
  ('game', '9a_school_02', '9a'),
  ('game', '9a_school_03', '9a'),
  ('game', '9a_school_04', '9a'),
  ('game', '9a_school_05', '9a'),
  ('game', '9a_school_06', '9a'),
  ('game', '9a_school_07', '9a'),
  ('game', '9a_school_08', '9a'),
  ('game', '9a_school_09', '9a'),
  ('game', '9a_school_10', '9a'),
  ('game', '9b_school_01', '9b'),
  ('game', '9b_school_02', '9b'),
  ('game', '9b_school_03', '9b'),
  ('game', '9b_school_04', '9b'),
  ('game', '9b_school_05', '9b'),
  ('game', '9b_school_06', '9b'),
  ('game', '9b_school_07', '9b'),
  ('game', '9b_school_08', '9b'),
  ('game', '9b_school_09', '9b'),
  ('game', '9b_school_10', '9b'),
  ('game', '9b_school_11', '9b'),
  ('game', '9b_school_12', '9b'),
  ('game', '9b_school_13', '9b'),
  ('game', '9b_school_14', '9b'),
  ('game', '9b_school_15', '9b'),
  ('game', '9b_school_16', '9b'),
  ('game', '9b_school_17', '9b'),
  ('game', '9b_school_18', '9b'),
  ('game', '9b_school_19', '9b'),
  ('game', '9b_school_20', '9b'),
  ('game', '8b_01', '8b'),
  ('game', '8b_02', '8b'),
  ('game', '8b_03', '8b'),
  ('game', '8b_04', '8b'),
  ('game', '8b_05', '8b'),
  ('game', '8b_06', '8b'),
  ('game', '8b_07', '8b'),
  ('game', '8b_08', '8b'),
  ('game', '8b_09', '8b'),
  ('game', '8b_10', '8b'),
  ('game', '8b_11', '8b'),
  ('game', '8b_12', '8b'),
  ('game', '8b_13', '8b'),
  ('game', '8b_14', '8b'),
  ('game', '8b_15', '8b'),
  ('game', '8b_16', '8b'),
  ('game', '8b_17', '8b'),
  ('game', '8b_18', '8b'),
  ('game', '8b_19', '8b'),
  ('game', '8b_20', '8b'),
  ('game', '8b_21', '8b'),
  ('game', 'b10_01', '10_basic'),
  ('game', 'b10_02', '10_basic'),
  ('game', 'b10_03', '10_basic'),
  ('game', 'b10_04', '10_basic'),
  ('game', 'b10_05', '10_basic'),
  ('game', 'a10_01', '10_advanced'),
  ('game', 'a10_02', '10_advanced'),
  ('game', 'a10_03', '10_advanced'),
  ('game', 'a10_04', '10_advanced'),
  ('game', 'a10_05', '10_advanced'),
  ('game', 'a10_15', '10_advanced'),
  ('game', 'a10_06', '10_advanced'),
  ('game', 'a10_16', '10_advanced'),
  ('game', 'a10_07', '10_advanced'),
  ('game', 'a10_08', '10_advanced'),
  ('game', 'a10_17', '10_advanced'),
  ('game', 'a10_18', '10_advanced'),
  ('game', 'a10_09', '10_advanced'),
  ('game', 'a10_19', '10_advanced'),
  ('game', 'a10_10', '10_advanced'),
  ('game', 'a10_11', '10_advanced'),
  ('game', 'a10_12', '10_advanced'),
  ('game', 'a10_20', '10_advanced'),
  ('game', 'a10_13', '10_advanced'),
  ('game', 'a10_14', '10_advanced'),
  ('game', 'b11_01', '11_basic'),
  ('game', 'b11_02', '11_basic'),
  ('game', 'b11_03', '11_basic'),
  ('game', 'b11_04', '11_basic'),
  ('game', 'b11_05', '11_basic'),
  ('game', 'c11_01', '11_advanced'),
  ('game', 'c11_02', '11_advanced'),
  ('game', 'c11_03', '11_advanced'),
  ('game', 'c11_04', '11_advanced'),
  ('game', 'c11_05', '11_advanced'),
  ('game', 'c11_06', '11_advanced'),
  ('game', 'c11_07', '11_advanced'),
  ('game', 'c11_08', '11_advanced'),
  ('game', 'c11_09', '11_advanced'),
  ('game', 'c11_10', '11_advanced'),
  ('game', 'c11_11', '11_advanced'),
  ('game', 'c11_12', '11_advanced'),
  ('game', 'c11_13', '11_advanced'),
  ('game', 'c11_14', '11_advanced'),
  ('game', 'c11_15', '11_advanced'),
  ('game', 'c11_16', '11_advanced'),
  ('game', 'c11_17', '11_advanced'),
  ('game', 'c11_18', '11_advanced'),
  ('game', 'c11_19', '11_advanced'),
  ('game', 'c11_20', '11_advanced'),
  ('ege', 'annual_website_01', 'website'),
  ('ege', 'annual_website_02', 'website'),
  ('ege', 'annual_website_03', 'website'),
  ('ege', 'annual_website_04', 'website'),
  ('ege', 'annual_website_05', 'website'),
  ('ege', 'annual_website_06', 'website'),
  ('ege', 'annual_website_07', 'website'),
  ('ege', 'annual_website_08', 'website'),
  ('ege', 'annual_website_09', 'website'),
  ('ege', 'annual_website_10', 'website'),
  ('ege', 'annual_website_11', 'website'),
  ('ege', 'annual_website_12', 'website'),
  ('ege', 'annual_website_13', 'website'),
  ('ege', 'annual_website_14', 'website'),
  ('ege', 'annual_website_15', 'website'),
  ('ege', 'annual_website_16', 'website'),
  ('ege', 'annual_website_17', 'website'),
  ('ege', 'annual_website_18', 'website'),
  ('ege', 'annual_website_19', 'website'),
  ('ege', 'annual_website_20', 'website'),
  ('ege', 'annual_website_21', 'website'),
  ('ege', 'annual_website_22', 'website'),
  ('ege', 'annual_website_23', 'website'),
  ('ege', 'annual_website_24', 'website'),
  ('ege', 'annual_website_25', 'website'),
  ('ege', 'annual_website_26', 'website'),
  ('ege', 'annual_website_27', 'website'),
  ('ege', 'annual_website_28', 'website'),
  ('ege', 'annual_website_29', 'website'),
  ('ege', 'annual_website_30', 'website'),
  ('ege', 'annual_telegram_01', 'telegram'),
  ('ege', 'annual_telegram_02', 'telegram'),
  ('ege', 'annual_telegram_03', 'telegram'),
  ('ege', 'annual_telegram_04', 'telegram'),
  ('ege', 'annual_telegram_05', 'telegram'),
  ('ege', 'annual_telegram_06', 'telegram'),
  ('ege', 'annual_telegram_07', 'telegram'),
  ('ege', 'annual_telegram_08', 'telegram'),
  ('ege', 'annual_telegram_09', 'telegram'),
  ('ege', 'annual_telegram_10', 'telegram'),
  ('ege', 'annual_telegram_11', 'telegram'),
  ('ege', 'annual_telegram_12', 'telegram'),
  ('ege', 'annual_telegram_13', 'telegram'),
  ('ege', 'annual_telegram_14', 'telegram'),
  ('ege', 'annual_telegram_15', 'telegram'),
  ('ege', 'annual_telegram_16', 'telegram'),
  ('ege', 'annual_telegram_17', 'telegram'),
  ('ege', 'annual_telegram_18', 'telegram'),
  ('ege', 'annual_telegram_19', 'telegram'),
  ('ege', 'annual_telegram_20', 'telegram'),
  ('ege', 'annual_telegram_21', 'telegram'),
  ('ege', 'annual_telegram_22', 'telegram'),
  ('ege', 'annual_telegram_23', 'telegram'),
  ('ege', 'annual_telegram_24', 'telegram'),
  ('ege', 'annual_telegram_25', 'telegram'),
  ('ege', 'annual_telegram_26', 'telegram'),
  ('ege', 'annual_telegram_27', 'telegram'),
  ('ege', 'annual_telegram_28', 'telegram'),
  ('ege', 'annual_telegram_29', 'telegram'),
  ('ege', 'annual_telegram_30', 'telegram'),
  ('ege', 'annual_python_01', 'python'),
  ('ege', 'annual_python_02', 'python'),
  ('ege', 'annual_python_03', 'python'),
  ('ege', 'annual_python_04', 'python'),
  ('ege', 'annual_python_05', 'python'),
  ('ege', 'annual_python_06', 'python'),
  ('ege', 'annual_python_07', 'python'),
  ('ege', 'annual_python_08', 'python'),
  ('ege', 'annual_python_09', 'python'),
  ('ege', 'annual_python_10', 'python'),
  ('ege', 'annual_python_11', 'python'),
  ('ege', 'annual_python_12', 'python'),
  ('ege', 'annual_python_13', 'python'),
  ('ege', 'annual_python_14', 'python'),
  ('ege', 'annual_python_15', 'python'),
  ('ege', 'annual_python_16', 'python'),
  ('ege', 'annual_python_17', 'python'),
  ('ege', 'annual_python_18', 'python'),
  ('ege', 'annual_python_19', 'python'),
  ('ege', 'annual_python_20', 'python'),
  ('ege', 'annual_python_21', 'python'),
  ('ege', 'annual_python_22', 'python'),
  ('ege', 'annual_python_23', 'python'),
  ('ege', 'annual_python_24', 'python'),
  ('ege', 'annual_python_25', 'python'),
  ('ege', 'annual_python_26', 'python'),
  ('ege', 'annual_python_27', 'python'),
  ('ege', 'annual_python_28', 'python'),
  ('ege', 'annual_python_29', 'python'),
  ('ege', 'annual_python_30', 'python'),
  ('extra_make', 'extra_make_bridge01', 'enrolled'),
  ('extra_make', 'extra_make_l01', 'enrolled'),
  ('extra_make', 'extra_make_l02', 'enrolled'),
  ('extra_make', 'extra_make_bridge02', 'enrolled'),
  ('extra_make', 'extra_make_l03', 'enrolled'),
  ('extra_make', 'extra_make_l04', 'enrolled'),
  ('extra_make', 'extra_make_bridge03', 'enrolled'),
  ('extra_make', 'extra_make_l05', 'enrolled'),
  ('extra_make', 'extra_make_l06', 'enrolled'),
  ('extra_make', 'extra_make_bridge04', 'enrolled'),
  ('extra_make', 'extra_make_l07', 'enrolled'),
  ('extra_make', 'extra_make_l08', 'enrolled'),
  ('extra_n8n', 'extra_n8n_bridge01', 'enrolled'),
  ('extra_n8n', 'extra_n8n_l01', 'enrolled'),
  ('extra_n8n', 'extra_n8n_l02', 'enrolled'),
  ('extra_n8n', 'extra_n8n_bridge02', 'enrolled'),
  ('extra_n8n', 'extra_n8n_l03', 'enrolled'),
  ('extra_n8n', 'extra_n8n_l04', 'enrolled'),
  ('extra_n8n', 'extra_n8n_bridge03', 'enrolled'),
  ('extra_n8n', 'extra_n8n_l05', 'enrolled'),
  ('extra_n8n', 'extra_n8n_l06', 'enrolled'),
  ('extra_n8n', 'extra_n8n_bridge04', 'enrolled'),
  ('extra_n8n', 'extra_n8n_l07', 'enrolled'),
  ('extra_n8n', 'extra_n8n_l08', 'enrolled'),
  ('extra_landing', 'extra_landing_bridge01', 'enrolled'),
  ('extra_landing', 'extra_landing_l01', 'enrolled'),
  ('extra_landing', 'extra_landing_l02', 'enrolled'),
  ('extra_landing', 'extra_landing_bridge02', 'enrolled'),
  ('extra_landing', 'extra_landing_l03', 'enrolled'),
  ('extra_landing', 'extra_landing_l04', 'enrolled'),
  ('extra_landing', 'extra_landing_bridge03', 'enrolled'),
  ('extra_landing', 'extra_landing_l05', 'enrolled'),
  ('extra_landing', 'extra_landing_l06', 'enrolled'),
  ('extra_landing', 'extra_landing_bridge04', 'enrolled'),
  ('extra_landing', 'extra_landing_l07', 'enrolled'),
  ('extra_landing', 'extra_landing_l08', 'enrolled'),
  ('extra_python_tasks', 'extra_python_tasks_v2_l01', 'enrolled'),
  ('extra_python_tasks', 'extra_python_tasks_v2_l02', 'enrolled'),
  ('extra_python_tasks', 'extra_python_tasks_v2_l03', 'enrolled'),
  ('extra_python_tasks', 'extra_python_tasks_v2_l04', 'enrolled'),
  ('extra_python_tasks', 'extra_python_tasks_v2_l05', 'enrolled'),
  ('extra_python_tasks', 'extra_python_tasks_v2_l06', 'enrolled'),
  ('extra_python_tasks', 'extra_python_tasks_v2_l07', 'enrolled'),
  ('extra_python_tasks', 'extra_python_tasks_v2_l08', 'enrolled'),
  ('extra_python_tasks', 'extra_python_tasks_v2_l09', 'enrolled'),
  ('extra_python_tasks', 'extra_python_tasks_v2_l10', 'enrolled'),
  ('extra_python_tasks', 'extra_python_tasks_v2_l11', 'enrolled'),
  ('extra_python_tasks', 'extra_python_tasks_v2_l12', 'enrolled'),
  ('extra_python_tasks', 'extra_python_tasks_v2_l13', 'enrolled'),
  ('extra_python_tasks', 'extra_python_tasks_v2_l14', 'enrolled'),
  ('extra_python_tasks', 'extra_python_tasks_v2_l15', 'enrolled'),
  ('extra_python_tasks', 'extra_python_tasks_v2_l16', 'enrolled'),
  ('extra_python_tasks', 'extra_python_tasks_v2_l17', 'enrolled'),
  ('extra_blender', 'extra_blender_bridge01', 'enrolled'),
  ('extra_blender', 'extra_blender_l01', 'enrolled'),
  ('extra_blender', 'extra_blender_l02', 'enrolled'),
  ('extra_blender', 'extra_blender_bridge02', 'enrolled'),
  ('extra_blender', 'extra_blender_l03', 'enrolled'),
  ('extra_blender', 'extra_blender_l04', 'enrolled'),
  ('extra_blender', 'extra_blender_bridge03', 'enrolled'),
  ('extra_blender', 'extra_blender_l05', 'enrolled'),
  ('extra_blender', 'extra_blender_l06', 'enrolled'),
  ('extra_blender', 'extra_blender_bridge04', 'enrolled'),
  ('extra_blender', 'extra_blender_l07', 'enrolled'),
  ('extra_blender', 'extra_blender_l08', 'enrolled'),
  ('extra_magicavoxel', 'extra_magicavoxel_bridge01', 'enrolled'),
  ('extra_magicavoxel', 'extra_magicavoxel_l01', 'enrolled'),
  ('extra_magicavoxel', 'extra_magicavoxel_l02', 'enrolled'),
  ('extra_magicavoxel', 'extra_magicavoxel_bridge02', 'enrolled'),
  ('extra_magicavoxel', 'extra_magicavoxel_l03', 'enrolled'),
  ('extra_magicavoxel', 'extra_magicavoxel_l04', 'enrolled'),
  ('extra_magicavoxel', 'extra_magicavoxel_bridge03', 'enrolled'),
  ('extra_magicavoxel', 'extra_magicavoxel_l05', 'enrolled'),
  ('extra_magicavoxel', 'extra_magicavoxel_l06', 'enrolled'),
  ('extra_magicavoxel', 'extra_magicavoxel_bridge04', 'enrolled'),
  ('extra_magicavoxel', 'extra_magicavoxel_l07', 'enrolled'),
  ('extra_magicavoxel', 'extra_magicavoxel_l08', 'enrolled'),
  ('extra_zbrush', 'extra_zbrush_bridge01', 'enrolled'),
  ('extra_zbrush', 'extra_zbrush_l01', 'enrolled'),
  ('extra_zbrush', 'extra_zbrush_l02', 'enrolled'),
  ('extra_zbrush', 'extra_zbrush_bridge02', 'enrolled'),
  ('extra_zbrush', 'extra_zbrush_l03', 'enrolled'),
  ('extra_zbrush', 'extra_zbrush_l04', 'enrolled'),
  ('extra_zbrush', 'extra_zbrush_bridge03', 'enrolled'),
  ('extra_zbrush', 'extra_zbrush_l05', 'enrolled'),
  ('extra_zbrush', 'extra_zbrush_l06', 'enrolled'),
  ('extra_zbrush', 'extra_zbrush_bridge04', 'enrolled'),
  ('extra_zbrush', 'extra_zbrush_l07', 'enrolled'),
  ('extra_zbrush', 'extra_zbrush_l08', 'enrolled'),
  ('extra_ai', 'extra_ai_bridge01', 'enrolled'),
  ('extra_ai', 'extra_ai_l01', 'enrolled'),
  ('extra_ai', 'extra_ai_l02', 'enrolled'),
  ('extra_ai', 'extra_ai_bridge02', 'enrolled'),
  ('extra_ai', 'extra_ai_l03', 'enrolled'),
  ('extra_ai', 'extra_ai_l04', 'enrolled'),
  ('extra_ai', 'extra_ai_bridge03', 'enrolled'),
  ('extra_ai', 'extra_ai_l05', 'enrolled'),
  ('extra_ai', 'extra_ai_l06', 'enrolled'),
  ('extra_ai', 'extra_ai_bridge04', 'enrolled'),
  ('extra_ai', 'extra_ai_l07', 'enrolled'),
  ('extra_ai', 'extra_ai_l08', 'enrolled'),
  ('extra_unreal', 'extra_unreal_bridge01', 'enrolled'),
  ('extra_unreal', 'extra_unreal_l01', 'enrolled'),
  ('extra_unreal', 'extra_unreal_l02', 'enrolled'),
  ('extra_unreal', 'extra_unreal_bridge02', 'enrolled'),
  ('extra_unreal', 'extra_unreal_l03', 'enrolled'),
  ('extra_unreal', 'extra_unreal_l04', 'enrolled'),
  ('extra_unreal', 'extra_unreal_bridge03', 'enrolled'),
  ('extra_unreal', 'extra_unreal_l05', 'enrolled'),
  ('extra_unreal', 'extra_unreal_l06', 'enrolled'),
  ('extra_unreal', 'extra_unreal_bridge04', 'enrolled'),
  ('extra_unreal', 'extra_unreal_l07', 'enrolled'),
  ('extra_unreal', 'extra_unreal_l08', 'enrolled');

-- Only the separate EGE short-answer practice is eligible for automated grades.
insert into mytraectory_grading.exact_rules (lesson_id, matcher, expected) values
  ('b11_01', 'integer', '5'),
  ('b11_02', 'integer', '45'),
  ('b11_03', 'ipv4', '10.0.5.0'),
  ('b11_04', 'integer', '4'),
  ('b11_05', 'integer', '3'),
  ('c11_01', 'integer', '14'),
  ('c11_02', 'integer', '4'),
  ('c11_03', 'integer', '1'),
  ('c11_04', 'binary', '101'),
  ('c11_05', 'integer', '16'),
  ('c11_08', 'ipv4', '192.168.12.128'),
  ('c11_09', 'integer', '3'),
  ('c11_10', 'integer', '4'),
  ('c11_11', 'integer', '6'),
  ('c11_12', 'integer', '15'),
  ('c11_13', 'integer', '10'),
  ('c11_14', 'integer', '3'),
  ('c11_15', 'integer', '19'),
  ('c11_16', 'integer', '13'),
  ('c11_17', 'integer', '32'),
  ('c11_18', 'integer_set', '12 13 14'),
  ('c11_19', 'integer', '11'),
  ('c11_20', 'integer', '10');

-- Closed input grammars only. Free-form answer, units, SQL, Python, or ambiguity are never
-- executed, inferred, or marked definitively wrong; they go to the teacher like any essay.
create function mytraectory_grading.check_exact(p_matcher text, p_expected text, p_answer text)
returns text language plpgsql immutable set search_path = '' as $$
declare
  a text := pg_catalog.regexp_replace(p_answer, '^[[:space:]]+|[[:space:]]+$', '', 'g');
  value text;
begin
  case p_matcher
  when 'integer' then
    if a !~ '^[+]?[0-9]{1,20}$' then return 'pending_review'; end if;
    value := pg_catalog.ltrim(a, '+0');
    if value = '' then value := '0'; end if;
  when 'ipv4' then
    if a !~ '^(0|[1-9][0-9]{0,2})([.](0|[1-9][0-9]{0,2})){3}$' then return 'pending_review'; end if;
    if exists (select from pg_catalog.unnest(pg_catalog.string_to_array(a, '.')) token where token::integer > 255)
      then return 'pending_review'; end if;
    value := a;
  when 'binary' then
    if a !~ '^[01]{1,20}$' then return 'pending_review'; end if;
    value := a;
  when 'integer_set' then
    if a !~ '^[0-9]{1,4}(([[:space:]]*[,;][[:space:]]*|[[:space:]]+)[0-9]{1,4}){0,20}$'
      then return 'pending_review'; end if;
    select pg_catalog.string_agg(token::integer::text, ' ' order by token::integer) into value
    from pg_catalog.regexp_split_to_table(a, '[,;[:space:]]+') token;
  else return 'pending_review';
  end case;
  return case when value = p_expected then 'correct' else 'incorrect' end;
end;
$$;

create function mytraectory_grading.authorized_lesson(
  p_user_id uuid, p_course_id text, p_lesson_id text
) returns boolean language sql stable set search_path = '' as $$
  select exists (
    select from public.profiles p
    join mytraectory_grading.catalog c on c.course_id=p_course_id and c.lesson_id=p_lesson_id
    where p.id = p_user_id and p.role = 'student' and not coalesce(p.must_change_password,false) and (
      (c.course_id='game' and (
        c.audience = p.class_number::text || '_' || p.study_level::text
        or c.audience = p.class_number::text || p.class_letter::text
      ))
      or (c.course_id='ege' and p.class_number=10 and p.study_level in ('basic','advanced') and exists (
        select from public.elective_groups e where e.group_number::text=p.study_group::text and e.track=c.audience
      ))
      or (c.audience='enrolled' and exists (
        select from public.course_enrollments e where e.user_id=p.id and e.course_id=c.course_id
      ))
    )
  )
$$;

create function mytraectory_grading.output(s mytraectory_grading.submissions)
returns jsonb language sql stable set search_path = '' as $$
  select pg_catalog.to_jsonb(s) - 'reviewed_by'
$$;

-- Per-student/per-task lock serializes simultaneous submit/review, including first ever submission.
create function mytraectory_grading.lock_task(
  p_user_id uuid, p_course_id text, p_lesson_id text, p_kind text
) returns void language sql volatile set search_path = '' as $$
  select pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(
    p_user_id::text || '/' || p_course_id || '/' || p_lesson_id || '/' || p_kind, 0))
$$;

create function public.submit_lesson_for_grading(
  p_course_id text, p_lesson_id text, p_answer text, p_kind text default 'lesson'
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  actor uuid := auth.uid();
  prior mytraectory_grading.submissions%rowtype;
  saved mytraectory_grading.submissions%rowtype;
  rule mytraectory_grading.exact_rules%rowtype;
  state text := 'pending_review';
  source text := 'manual';
begin
  if actor is null or not exists (select from public.profiles p where p.id=actor
    and p.role='student' and not coalesce(p.must_change_password,false)) then
    raise exception 'Student access required' using errcode='42501';
  end if;
  if p_kind is null or p_kind not in ('lesson','ege_practice')
    or p_answer is null or pg_catalog.char_length(p_answer) > 20000
    or p_answer !~ '[^[:space:]]' then
    raise exception 'Enter a non-empty answer of at most 20000 characters' using errcode='22023';
  end if;
  if not mytraectory_grading.authorized_lesson(actor,p_course_id,p_lesson_id) then
    raise exception 'Lesson is not assigned to this student' using errcode='42501';
  end if;
  if p_kind = 'ege_practice' then
    select * into rule from mytraectory_grading.exact_rules r where r.lesson_id=p_lesson_id and p_course_id='game';
    if not found then raise exception 'Short-answer task unavailable' using errcode='22023'; end if;
    state := mytraectory_grading.check_exact(rule.matcher,rule.expected,p_answer);
    if state <> 'pending_review' then source := 'automatic'; end if;
  end if;
  perform mytraectory_grading.lock_task(actor,p_course_id,p_lesson_id,p_kind);
  select * into prior from mytraectory_grading.submissions s
  where (s.user_id,s.course_id,s.lesson_id,s.kind)=(actor,p_course_id,p_lesson_id,p_kind);
  if p_kind = 'lesson' then
    if p_course_id in ('game','ege') then
      insert into public.student_progress as p (user_id,course_id,lesson_id,answer,completed,updated_at)
      values (actor,p_course_id,p_lesson_id,p_answer,false,pg_catalog.clock_timestamp())
      on conflict (user_id,course_id,lesson_id) do update
      set answer=excluded.answer, updated_at=excluded.updated_at where p.answer is distinct from excluded.answer;
    else
      insert into public.showcase_progress as p (user_id,course_id,lesson_id,answer,completed,updated_at)
      values (actor,p_course_id,p_lesson_id,p_answer,false,pg_catalog.clock_timestamp())
      on conflict (user_id,course_id,lesson_id) do update
      set answer=excluded.answer, updated_at=excluded.updated_at where p.answer is distinct from excluded.answer;
    end if;
  end if;
  -- Retrying same exact submission preserves teacher feedback and revision.
  if prior.answer = p_answer then return mytraectory_grading.output(prior); end if;
  insert into mytraectory_grading.submissions as s
    (user_id,course_id,lesson_id,kind,answer,status,method,feedback,revision,submitted_at)
  values (actor,p_course_id,p_lesson_id,p_kind,p_answer,state,source,
    case state when 'correct' then 'Короткий ответ верный.'
      when 'incorrect' then 'Короткий ответ не совпал. Проверь условие и попробуй ещё раз.'
      else 'Ответ отправлен учителю на проверку.' end,
    1,pg_catalog.clock_timestamp())
  on conflict (user_id,course_id,lesson_id,kind) do update set
    answer=excluded.answer, status=excluded.status, method=excluded.method, feedback=excluded.feedback,
    revision=s.revision+1, submitted_at=excluded.submitted_at, reviewed_at=null, reviewed_by=null
  returning * into saved;
  return mytraectory_grading.output(saved);
end;
$$;

create function public.list_lesson_grades(p_user_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
  actor uuid := auth.uid();
  actor_role text;
begin
  select p.role::text into actor_role from public.profiles p
    where p.id=actor and not coalesce(p.must_change_password,false);
  if actor_role is null or actor_role not in ('student','teacher')
    or (actor_role = 'student' and p_user_id is not null and p_user_id <> actor) then
    raise exception 'Grade access forbidden' using errcode='42501';
  end if;
  return coalesce((
    select pg_catalog.jsonb_agg(mytraectory_grading.output(s) order by s.submitted_at desc)
    from mytraectory_grading.submissions s
    where (actor_role='teacher' and (p_user_id is null or s.user_id=p_user_id) or s.user_id=actor)
      and (s.kind='ege_practice'
        or (s.course_id in ('game','ege') and exists (select from public.student_progress p
            where (p.user_id,p.course_id,p.lesson_id,p.answer)=(s.user_id,s.course_id,s.lesson_id,s.answer)))
        or (s.course_id not in ('game','ege') and exists (select from public.showcase_progress p
            where (p.user_id,p.course_id,p.lesson_id,p.answer)=(s.user_id,s.course_id,s.lesson_id,s.answer))))
  ), '[]'::jsonb);
end;
$$;

create function public.review_lesson_grade(
  p_user_id uuid,p_course_id text,p_lesson_id text,p_revision integer,p_status text,
  p_feedback text default '',p_kind text default 'lesson',p_expected_answer text default null
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  actor uuid := auth.uid();
  saved mytraectory_grading.submissions%rowtype;
  prior mytraectory_grading.submissions%rowtype;
  current_answer text;
  answer_time timestamptz;
begin
  if actor is null or not exists (select from public.profiles p where p.id=actor
    and p.role='teacher' and not coalesce(p.must_change_password,false))
    then raise exception 'Teacher access required' using errcode='42501'; end if;
  if p_status is null or p_status not in ('correct','incorrect')
    or p_kind is null or p_kind not in ('lesson','ege_practice')
    or p_revision is null or p_revision<0 or pg_catalog.char_length(coalesce(p_feedback,''))>2000 then
    raise exception 'Invalid review' using errcode='22023';
  end if;
  if not exists (select from public.profiles p where p.id=p_user_id and p.role='student')
    or not exists (select from mytraectory_grading.catalog c where c.course_id=p_course_id and c.lesson_id=p_lesson_id) then
    raise exception 'Student or lesson not found' using errcode='22023';
  end if;

  perform mytraectory_grading.lock_task(p_user_id,p_course_id,p_lesson_id,p_kind);
  select * into prior from mytraectory_grading.submissions s
   where (s.user_id,s.course_id,s.lesson_id,s.kind)=(p_user_id,p_course_id,p_lesson_id,p_kind);
  if p_kind='lesson' then
    if p_course_id in ('game','ege') then
      select p.answer,p.updated_at into current_answer,answer_time from public.student_progress p
      where (p.user_id,p.course_id,p.lesson_id)=(p_user_id,p_course_id,p_lesson_id) for update;
    else
      select p.answer,p.updated_at into current_answer,answer_time from public.showcase_progress p
      where (p.user_id,p.course_id,p.lesson_id)=(p_user_id,p_course_id,p_lesson_id) for update;
    end if;
  end if;

  if p_revision=0 then
    -- Explicitly bind the old answer as seen by the teacher. Never permit bulk/backfill grading.
    if p_kind <> 'lesson' or current_answer is null or current_answer !~ '[^[:space:]]'
      or pg_catalog.char_length(current_answer)>20000
      or p_expected_answer is distinct from current_answer or prior.answer=current_answer then
      raise exception 'Submission changed; reload before reviewing' using errcode='40001';
    end if;
    insert into mytraectory_grading.submissions as s
      (user_id,course_id,lesson_id,kind,answer,status,method,feedback,revision,submitted_at,reviewed_at,reviewed_by)
    values (p_user_id,p_course_id,p_lesson_id,p_kind,current_answer,p_status,'teacher',
      coalesce(p_feedback,''),1,coalesce(answer_time,pg_catalog.clock_timestamp()),pg_catalog.clock_timestamp(),actor)
    on conflict (user_id,course_id,lesson_id,kind) do update set
      answer=excluded.answer,status=excluded.status,method=excluded.method,feedback=excluded.feedback,
      revision=s.revision+1,submitted_at=excluded.submitted_at,reviewed_at=excluded.reviewed_at,reviewed_by=excluded.reviewed_by
    returning * into saved;
  else
    if prior.revision is distinct from p_revision
      or (p_kind='lesson' and current_answer is distinct from prior.answer) then
      raise exception 'Submission changed; reload before reviewing' using errcode='40001';
    end if;
    update mytraectory_grading.submissions s
    set status=p_status,method='teacher',feedback=coalesce(p_feedback,''),
      reviewed_at=pg_catalog.clock_timestamp(),reviewed_by=actor,revision=s.revision+1
    where (s.user_id,s.course_id,s.lesson_id,s.kind)=(p_user_id,p_course_id,p_lesson_id,p_kind)
    returning * into saved;
  end if;
  return mytraectory_grading.output(saved);
end;
$$;

revoke all on all functions in schema mytraectory_grading from public, anon, authenticated;
revoke all on function public.submit_lesson_for_grading(text,text,text,text) from public, anon, authenticated;
revoke all on function public.list_lesson_grades(uuid) from public, anon, authenticated;
revoke all on function public.review_lesson_grade(uuid,text,text,integer,text,text,text,text) from public, anon, authenticated;
grant execute on function public.submit_lesson_for_grading(text,text,text,text) to authenticated;
grant execute on function public.list_lesson_grades(uuid) to authenticated;
grant execute on function public.review_lesson_grade(uuid,text,text,integer,text,text,text,text) to authenticated;
notify pgrst, 'reload schema';
commit;
