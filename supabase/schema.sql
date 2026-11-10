-- Zihin Kaşifleri: Supabase başlangıç şeması
-- Bu şema canlıya geçiş içindir. Çalışan demo uygulaması şu anda localStorage kullanır.
-- Canlı kullanımda öğrenci PIN'lerini bu tabloda düz metin tutmayın.
create extension if not exists pgcrypto;

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (name ~ '^5/[A-Z]$'),
  school_year text not null default '2026-2027',
  created_at timestamptz not null default now()
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  student_code text not null unique,
  class_id uuid not null references public.classes(id),
  pin_hash text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.game_categories (
  id text primary key,
  name text not null,
  sort_order int not null default 0
);

create table if not exists public.puzzles (
  id uuid primary key default gen_random_uuid(),
  category_id text not null references public.game_categories(id),
  title text not null,
  prompt jsonb not null,
  answer_hash text not null,
  explanation text not null,
  difficulty smallint not null check (difficulty between 1 and 5),
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  class_id uuid not null references public.classes(id),
  category_id text references public.game_categories(id),
  due_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.student_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  puzzle_id uuid references public.puzzles(id),
  category_id text not null references public.game_categories(id),
  is_correct boolean not null,
  points int not null default 0,
  duration_seconds int,
  created_at timestamptz not null default now()
);

create table if not exists public.badges (
  id text primary key,
  name text not null,
  description text not null
);

create table if not exists public.student_badges (
  student_id uuid not null references public.students(id) on delete cascade,
  badge_id text not null references public.badges(id),
  earned_at timestamptz not null default now(),
  primary key(student_id, badge_id)
);

-- Tek yönetici Supabase Auth kullanıcısı olmalı.
-- Yönetici işlemleri yalnızca güvenilir sunucu fonksiyonları üzerinden yapılmalı.
-- Öğrenci kodu + PIN doğrulaması da Edge Function üzerinden yapılmalı.
-- RLS etkinleştirilir; canlı politikalar, yönetici UID'si ile sınırlandırılmalıdır.
alter table public.classes enable row level security;
alter table public.students enable row level security;
alter table public.game_categories enable row level security;
alter table public.puzzles enable row level security;
alter table public.assignments enable row level security;
alter table public.student_attempts enable row level security;
alter table public.badges enable row level security;
alter table public.student_badges enable row level security;

-- Güvenli varsayılan: açık erişim politikası oluşturulmaz.
-- Yayın öncesinde yönetici ve öğrenci oturum modeline uygun RLS politikaları
-- ve student-login / admin-management Edge Functions eklenmelidir.
