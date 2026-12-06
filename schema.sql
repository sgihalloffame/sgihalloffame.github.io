create table people(id bigint generated always as identity primary key,rank text not null,name text not null,alts text,years text,role text,bio text,personality text,quote text,real_life text,written_by text,is_lead boolean not null default false,sort int not null default 0);
create table timeline(id bigint generated always as identity primary key,label text,title text,body text,sort int not null default 0);
-- Discord account IDs allowed to edit. Nobody can read or change this table from the website.
create table allowed_users(discord_id text primary key,level text not null check(level in('admin','editor')),note text);
create table edit_log(id bigint generated always as identity primary key,at timestamptz not null default now(),who text,tbl text,action text,old jsonb,new jsonb);
alter table people enable row level security;alter table timeline enable row level security;alter table allowed_users enable row level security;alter table edit_log enable row level security;
-- Looks up the signed-in person's Discord ID from Supabase's own login records (not editable by the user).
create function me() returns allowed_users language sql security definer stable set search_path=public as $$
 select a.* from allowed_users a join auth.identities i on i.provider='discord' and i.provider_id=a.discord_id where i.user_id=auth.uid() limit 1 $$;
create function can_edit() returns boolean language sql security definer stable set search_path=public as $$select coalesce((me()).level in('admin','editor'),false)$$;
create function is_admin() returns boolean language sql security definer stable set search_path=public as $$select coalesce((me()).level='admin',false)$$;
create function my_access() returns json language sql security definer stable set search_path=public as $$
 select json_build_object('level',(me()).level,'name',coalesce((me()).note,(me()).discord_id)) $$;
create policy "anyone reads" on people for select using(true);
create policy "editors add" on people for insert with check(can_edit());
create policy "editors change" on people for update using(can_edit()) with check(can_edit());
create policy "admins delete" on people for delete using(is_admin());
create policy "anyone reads" on timeline for select using(true);
create policy "editors add" on timeline for insert with check(can_edit());
create policy "editors change" on timeline for update using(can_edit()) with check(can_edit());
create policy "admins delete" on timeline for delete using(is_admin());
create policy "admins read log" on edit_log for select using(is_admin());
create function log_edit() returns trigger language plpgsql security definer set search_path=public as $$
declare w text:=coalesce((me()).note,(me()).discord_id);
begin
 if tg_op='DELETE' then insert into edit_log(who,tbl,action,old) values(w,tg_table_name,tg_op,to_jsonb(old));return old;
 elsif tg_op='UPDATE' then insert into edit_log(who,tbl,action,old,new) values(w,tg_table_name,tg_op,to_jsonb(old),to_jsonb(new));return new;
 else insert into edit_log(who,tbl,action,new) values(w,tg_table_name,tg_op,to_jsonb(new));return new;end if;
end$$;
create trigger log_people after insert or update or delete on people for each row execute function log_edit();
create trigger log_timeline after insert or update or delete on timeline for each row execute function log_edit();
