-- =========================================================================
-- ESQUEMA SQL PARA SUPABASE - PLATAFORMA EDUCATIVA COMANDQUEST (100% IDEMPOTENTE)
-- Org: https://supabase.com/dashboard/org/bkqxrzvldyrnxehnidex
-- =========================================================================
-- Copia y pega este script completo en el SQL Editor de tu proyecto Supabase y pulsa RUN.
-- Es seguro ejecutarlo varias veces: actualiza columnas, políticas RLS, triggers,
-- funciones RPC y sincroniza retroactivamente todos los usuarios existentes de auth.users
-- hacia public.profiles.

-- 1. TABLA DE PERFILES (Vinculada a auth.users, con soporte para 1º DAM, 1º DAW y 2º SMR)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text,
  role text not null check (role in ('student', 'teacher')) default 'student',
  course text not null check (course in ('1DAM', '1DAW', '2SMR')) default '1DAM',
  xp integer not null default 0,
  level integer not null default 1,
  streak integer not null default 0,
  avatar_url text default '⚡',
  completed_exercises text[] not null default '{}',
  badges text[] not null default '{}',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Si la tabla ya existía sin la columna 'course' o con restricción antigua, actualizarla sin errores
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'course'
  ) then
    alter table public.profiles add column course text not null default '1DAM';
  end if;

  update public.profiles
  set course = '1DAM'
  where course is null or course not in ('1DAM', '1DAW', '2SMR');

  alter table public.profiles drop constraint if exists profiles_course_check;
  alter table public.profiles add constraint profiles_course_check check (course in ('1DAM', '1DAW', '2SMR'));
end $$;

-- 2. TABLA DE REGISTRO DE ENVÍOS E INTENTOS (Submissions)
create table if not exists public.submissions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  exercise_id text not null,
  command_used text not null,
  success boolean not null default false,
  xp_earned integer not null default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. FUNCIÓN AUXILIAR SECURITY DEFINER PARA COMPROBAR ROL DOCENTE SIN RECURSIÓN EN RLS
create or replace function public.is_teacher()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'teacher'
  );
$$;

-- 4. HABILITAR ROW LEVEL SECURITY (RLS) Y POLÍTICAS LIMPIAS (IDEMPOTENTES)
alter table public.profiles enable row level security;
alter table public.submissions enable row level security;

-- Limpiar políticas previas en 'profiles' (evita errores "already exists" y recursión infinita)
drop policy if exists "Los usuarios pueden ver su propio perfil" on public.profiles;
drop policy if exists "Todos los usuarios autenticados pueden ver la tabla de clasificación" on public.profiles;
drop policy if exists "Los docentes pueden ver todos los perfiles de alumnos" on public.profiles;
drop policy if exists "Permitir lectura publica de perfiles para acceso del aula" on public.profiles;
drop policy if exists "Los usuarios y docentes pueden crear perfiles" on public.profiles;
drop policy if exists "Los usuarios pueden actualizar su propio perfil" on public.profiles;
drop policy if exists "Los docentes pueden eliminar perfiles" on public.profiles;

-- Políticas para 'profiles'
create policy "Permitir lectura publica de perfiles para acceso del aula"
  on public.profiles for select
  using (true);

create policy "Los usuarios y docentes pueden crear perfiles"
  on public.profiles for insert
  with check (auth.uid() = id or public.is_teacher());

create policy "Los usuarios pueden actualizar su propio perfil"
  on public.profiles for update
  using (auth.uid() = id or public.is_teacher());

create policy "Los docentes pueden eliminar perfiles"
  on public.profiles for delete
  using (public.is_teacher());

-- Limpiar políticas previas en 'submissions'
drop policy if exists "Los usuarios pueden insertar sus intentos" on public.submissions;
drop policy if exists "Los usuarios pueden ver sus propios intentos" on public.submissions;
drop policy if exists "Los docentes pueden ver los intentos de todos los alumnos" on public.submissions;

-- Políticas para 'submissions'
create policy "Los usuarios pueden insertar sus intentos"
  on public.submissions for insert
  with check (auth.uid() = user_id);

create policy "Los usuarios pueden ver sus propios intentos"
  on public.submissions for select
  using (auth.uid() = user_id);

create policy "Los docentes pueden ver los intentos de todos los alumnos"
  on public.submissions for select
  using (public.is_teacher());

-- 5. TRIGGER PARA CREACIÓN AUTOMÁTICA DE PERFIL CUANDO SE REGISTRA UN USUARIO EN AUTH
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  user_course text;
  assigned_role text;
  norm_email text;
begin
  norm_email := lower(trim(coalesce(new.email, '')));

  if lower(coalesce(new.raw_user_meta_data->>'role', '')) = 'teacher'
     or norm_email in (
       'g.asensiosanagusti@edu.gva.es',
       'v.mascarosalvarez@edu.gva.es',
       'v.castellomartinez@edu.gva.es',
       'profesor@comandquest.local'
     ) then
    assigned_role := 'teacher';
  else
    assigned_role := 'student';
  end if;

  user_course := upper(coalesce(nullif(trim(new.raw_user_meta_data->>'course'), ''), '1DAM'));
  if user_course not in ('1DAM', '1DAW', '2SMR') then
    user_course := '1DAM';
  end if;

  insert into public.profiles (id, email, full_name, role, course, avatar_url)
  values (
    new.id,
    norm_email,
    coalesce(
      nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
      nullif(trim(new.raw_user_meta_data->>'name'), ''),
      split_part(norm_email, '@', 1)
    ),
    assigned_role,
    user_course,
    case when assigned_role = 'teacher' then '🛡️' else '⚡' end
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = coalesce(nullif(public.profiles.full_name, ''), excluded.full_name),
    role = excluded.role,
    course = excluded.course;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 6. TRIGGER DE AUTO-CONFIRMACIÓN (Marca confirmados a los usuarios de inmediato sin requerir correo)
create or replace function public.auto_confirm_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  new.email_confirmed_at := coalesce(new.email_confirmed_at, now());
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_confirm on auth.users;
create trigger on_auth_user_created_confirm
  before insert on auth.users
  for each row execute procedure public.auto_confirm_user();

-- Confirmar de inmediato los usuarios que estuvieran pendientes de confirmar correo
-- y sanear campos de token NULL (evita error 500 "Database error querying schema" en GoTrue):
update auth.users
set email_confirmed_at = now()
where email_confirmed_at is null;

do $$
declare
  col text;
begin
  foreach col in array array[
    'confirmation_token',
    'recovery_token',
    'email_change_token_new',
    'email_change',
    'email_change_token_current',
    'phone_change',
    'phone_change_token',
    'reauthentication_token'
  ] loop
    if exists (
      select 1 from information_schema.columns
      where table_schema = 'auth' and table_name = 'users' and column_name = col
    ) then
      execute format('update auth.users set %I = '''' where %I is null', col, col);
    end if;
  end loop;
end $$;

-- 7. FUNCIÓN RPC PARA QUE EL PROFESOR CREE ALUMNOS O DOCENTES DIRECTAMENTE DESDE LA WEB
create or replace function public.admin_create_student(
  student_email text,
  student_password text,
  student_name text,
  user_role text default 'student',
  student_course text default '1DAM'
) returns json
language plpgsql
security definer
set search_path = public, extensions, auth
as $$
declare
  new_user_id uuid;
  norm_email text;
  safe_role text;
  safe_course text;
  col text;
begin
  -- Verificar autorización del docente autenticado
  if auth.uid() is null or not public.is_teacher() then
    return json_build_object('success', false, 'error', 'No autorizado: solo los docentes autenticados pueden dar de alta usuarios');
  end if;

  norm_email := lower(trim(student_email));
  safe_role := case when lower(trim(coalesce(user_role, 'student'))) = 'teacher' then 'teacher' else 'student' end;
  safe_course := upper(trim(coalesce(student_course, '1DAM')));
  if safe_course not in ('1DAM', '1DAW', '2SMR') then
    safe_course := '1DAM';
  end if;

  -- Comprobar si el usuario ya existe
  if exists (select 1 from auth.users where lower(email) = norm_email) then
    return json_build_object('success', false, 'error', 'El correo ya está registrado en Supabase');
  end if;

  -- Generar nuevo usuario en auth.users con tokens inicializados a '' (obligatorio para GoTrue)
  new_user_id := gen_random_uuid();

  insert into auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at
  ) values (
    '00000000-0000-0000-0000-000000000000',
    new_user_id,
    'authenticated',
    'authenticated',
    norm_email,
    crypt(student_password, gen_salt('bf')),
    now(),
    '',
    '',
    '',
    '',
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('full_name', student_name, 'role', safe_role, 'course', safe_course),
    now(),
    now()
  );

  -- Inicializar a '' cualquier otra columna string de token de GoTrue que exista en esta versión
  foreach col in array array[
    'email_change_token_current',
    'phone_change',
    'phone_change_token',
    'reauthentication_token'
  ] loop
    if exists (
      select 1 from information_schema.columns
      where table_schema = 'auth' and table_name = 'users' and column_name = col
    ) then
      execute format('update auth.users set %I = '''' where id = $1 and %I is null', col, col) using new_user_id;
    end if;
  end loop;

  -- Insertar en identities para compatibilidad total con GoTrue/Supabase Auth
  insert into auth.identities (
    id,
    user_id,
    identity_data,
    provider,
    provider_id,
    last_sign_in_at,
    created_at,
    updated_at
  ) values (
    gen_random_uuid(),
    new_user_id,
    jsonb_build_object('sub', new_user_id::text, 'email', norm_email, 'email_verified', true, 'phone_verified', false),
    'email',
    new_user_id::text,
    now(),
    now(),
    now()
  );

  -- Garantizar la fila en public.profiles
  insert into public.profiles (id, email, full_name, role, course, avatar_url)
  values (
    new_user_id,
    norm_email,
    student_name,
    safe_role,
    safe_course,
    case when safe_role = 'teacher' then '🛡️' else '⚡' end
  )
  on conflict (id) do update set
    full_name = excluded.full_name,
    role = excluded.role,
    course = excluded.course;

  return json_build_object('success', true, 'user_id', new_user_id);
exception when others then
  return json_build_object('success', false, 'error', SQLERRM);
end;
$$;

revoke execute on function public.admin_create_student(text, text, text, text, text) from anon, public;
grant execute on function public.admin_create_student(text, text, text, text, text) to authenticated;

-- 8. FUNCIÓN RPC PARA QUE EL PROFESOR ELIMINE ALUMNOS O DOCENTES DE LA BASE DE DATOS Y AUTH
create or replace function public.admin_delete_student(
  target_email text,
  target_id uuid default null
) returns json
language plpgsql
security definer
set search_path = public, extensions, auth
as $$
declare
  norm_email text;
begin
  -- Verificar autorización del docente autenticado
  if auth.uid() is null or not public.is_teacher() then
    return json_build_object('success', false, 'error', 'No autorizado: solo los docentes autenticados pueden eliminar usuarios');
  end if;

  norm_email := lower(trim(coalesce(target_email, '')));

  -- Borrar intentos y progreso de submissions
  delete from public.submissions
  where user_id in (
    select id from public.profiles
    where lower(email) = norm_email or (target_id is not null and id = target_id)
  );

  -- Borrar de la tabla profiles
  delete from public.profiles
  where lower(email) = norm_email or (target_id is not null and id = target_id);

  -- Borrar de auth.identities
  delete from auth.identities
  where lower(identity_data->>'email') = norm_email or (target_id is not null and user_id = target_id);

  -- Borrar de auth.users (cascada)
  delete from auth.users
  where lower(email) = norm_email or (target_id is not null and id = target_id);

  return json_build_object('success', true);
exception when others then
  return json_build_object('success', false, 'error', SQLERRM);
end;
$$;

revoke execute on function public.admin_delete_student(text, uuid) from anon, public;
grant execute on function public.admin_delete_student(text, uuid) to authenticated;

-- 9. TRIGGER DE SEGURIDAD: EVITAR ESCALADA DE PRIVILEGIOS EN PROFILES
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.role != new.role then
    if auth.uid() is not null and not public.is_teacher() then
      new.role := old.role;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists tr_protect_profile_role on public.profiles;
create trigger tr_protect_profile_role
  before update on public.profiles
  for each row execute procedure public.protect_profile_role();

-- 10. SINCRONIZACIÓN RETROACTIVA: VOLCAR TODOS LOS USUARIOS YA EXISTENTES EN auth.users A public.profiles
-- (Rescata de inmediato a los alumnos de 1º DAM / 1º DAW / 2º SMR creados antes de instalar los triggers)
insert into public.profiles (id, email, full_name, role, course, avatar_url)
select
  u.id,
  lower(trim(u.email)) as email,
  coalesce(
    nullif(trim(u.raw_user_meta_data->>'full_name'), ''),
    nullif(trim(u.raw_user_meta_data->>'name'), ''),
    split_part(lower(trim(u.email)), '@', 1)
  ) as full_name,
  case
    when lower(coalesce(u.raw_user_meta_data->>'role', '')) = 'teacher'
      or lower(trim(u.email)) in (
        'g.asensiosanagusti@edu.gva.es',
        'v.mascarosalvarez@edu.gva.es',
        'v.castellomartinez@edu.gva.es',
        'profesor@comandquest.local'
      )
      then 'teacher'
    else 'student'
  end as role,
  case
    when upper(trim(coalesce(u.raw_user_meta_data->>'course', ''))) in ('1DAM', '1DAW', '2SMR')
      then upper(trim(u.raw_user_meta_data->>'course'))
    else '1DAM'
  end as course,
  case
    when lower(coalesce(u.raw_user_meta_data->>'role', '')) = 'teacher'
      or lower(trim(u.email)) in (
        'g.asensiosanagusti@edu.gva.es',
        'v.mascarosalvarez@edu.gva.es',
        'v.castellomartinez@edu.gva.es',
        'profesor@comandquest.local'
      )
      then '🛡️'
    else '⚡'
  end as avatar_url
from auth.users u
where u.email is not null
on conflict (id) do update set
  email = excluded.email,
  full_name = coalesce(nullif(public.profiles.full_name, ''), excluded.full_name),
  role = case
    when public.profiles.role = 'teacher' or excluded.role = 'teacher' then 'teacher'
    else public.profiles.role
  end,
  course = coalesce(nullif(public.profiles.course, ''), excluded.course);

-- 11. COMPROBACIÓN FINAL: Muestra todos los perfiles ya visibles para la plataforma
select email, full_name, role, course, xp, level
from public.profiles
order by role desc, course, full_name;
