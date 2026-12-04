begin;
-- Preserve existing PDF submissions while allowing six additional formats.
alter table public.contributions add column file_type text not null default 'pdf'
  constraint contributions_file_type_check check (file_type in ('pdf','docx','pptx','xlsx','md','txt','csv'));
alter table public.contributions drop constraint contributions_check;
alter table public.contributions add constraint contributions_file_path_check
  check (file_path = user_id::text || '/' || id::text || '.' || file_type);
grant insert (file_type) on public.contributions to authenticated;

update storage.buckets set allowed_mime_types = array[
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/markdown','text/plain','text/csv'
] where id = 'contributions';

create or replace function public.review_contribution(p_id uuid, p_action text, p_note text default null)
returns bigint language plpgsql security invoker set search_path = '' as $$
declare c public.contributions; new_id bigint;
begin
  if (select auth.uid()) is null or coalesce((select auth.jwt()->'app_metadata'->>'learnspace_role'),'') <> 'admin' then raise exception 'Not authorized' using errcode = '42501'; end if;
  if p_action is null or p_action not in ('approve','reject') or (p_action = 'reject' and (p_note is null or length(trim(p_note)) < 5)) or length(coalesce(p_note,'')) > 1000 then raise exception 'Invalid review'; end if;
  select * into c from public.contributions where id = p_id and status = 'pending' for update;
  if not found then raise exception 'Submission is not pending'; end if;
  if p_action = 'approve' then
    if not exists (select 1 from storage.objects o where o.bucket_id = 'contributions' and o.name = c.file_path) then raise exception 'Submission file missing'; end if;
    insert into public.document(category_id,title,slug,description,file_path,file_type,is_published,author,source,usage_note,storage_bucket)
    values(c.category_id,c.title,'contribution-' || c.id::text,c.description,c.file_path,c.file_type,true,c.author,c.source,c.usage_note,'contributions') returning id into new_id;
  end if;
  update public.contributions set status = case when p_action = 'approve' then 'approved' else 'rejected' end,
    review_note = nullif(trim(p_note),''), document_id = new_id, reviewed_by = (select auth.uid()), reviewed_at = now() where id = p_id;
  return new_id;
end;
$$;
revoke all on function public.review_contribution(uuid,text,text) from public;
grant execute on function public.review_contribution(uuid,text,text) to authenticated;


commit;
