create table people(id bigint generated always as identity primary key,rank text not null,name text not null,alts text,years text,role text,bio text,personality text,quote text,real_life text,written_by text,is_lead boolean not null default false,sort int not null default 0);
create table timeline(id bigint generated always as identity primary key,label text,title text,body text,sort int not null default 0);
create table profiles(id uuid primary key references auth.users on delete cascade,discord_id text,name text,level text not null default 'none');
create table role_access(role_id text primary key,level text not null check(level in('admin','editor')));
create table edit_log(id bigint generated always as identity primary key,at timestamptz not null default now(),who uuid references profiles(id) on delete set null,tbl text,action text,old jsonb,new jsonb);
alter table people enable row level security;alter table timeline enable row level security;alter table profiles enable row level security;alter table role_access enable row level security;alter table edit_log enable row level security;
create function can_edit() returns boolean language sql security definer stable set search_path=public as $$select exists(select 1 from profiles where id=auth.uid() and level in('admin','editor'))$$;
create function is_admin() returns boolean language sql security definer stable set search_path=public as $$select exists(select 1 from profiles where id=auth.uid() and level='admin')$$;
create policy "anyone reads" on people for select using(true);
create policy "editors add" on people for insert with check(can_edit());
create policy "editors change" on people for update using(can_edit()) with check(can_edit());
create policy "admins delete" on people for delete using(is_admin());
create policy "anyone reads" on timeline for select using(true);
create policy "editors add" on timeline for insert with check(can_edit());
create policy "editors change" on timeline for update using(can_edit()) with check(can_edit());
create policy "admins delete" on timeline for delete using(is_admin());
create policy "read own profile" on profiles for select using(id=auth.uid());
create policy "admins read log" on edit_log for select using(is_admin());
create function log_edit() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if tg_op='DELETE' then insert into edit_log(who,tbl,action,old) values(auth.uid(),tg_table_name,tg_op,to_jsonb(old));return old;
 elsif tg_op='UPDATE' then insert into edit_log(who,tbl,action,old,new) values(auth.uid(),tg_table_name,tg_op,to_jsonb(old),to_jsonb(new));return new;
 else insert into edit_log(who,tbl,action,new) values(auth.uid(),tg_table_name,tg_op,to_jsonb(new));return new;end if;
end$$;
create trigger log_people after insert or update or delete on people for each row execute function log_edit();
create trigger log_timeline after insert or update or delete on timeline for each row execute function log_edit();
