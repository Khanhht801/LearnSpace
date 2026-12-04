-- Run after the contribution_file_formats migration. Fixtures roll back.
do $$
declare owner_id uuid; admin_id uuid; category bigint; cid uuid; doc_id bigint; ext text; stored_type text; n int;
begin
  begin
    select id into owner_id from auth.users order by id limit 1;
    select id into admin_id from auth.users where id <> owner_id order by id limit 1;
    select id into category from public.categories limit 1;
    if owner_id is null or admin_id is null or category is null then raise exception 'Two accounts and one category required'; end if;
    foreach ext in array array['pdf','docx','pptx','xlsx','md','txt','csv'] loop
      cid := gen_random_uuid();
      perform set_config('request.jwt.claims', json_build_object('sub',owner_id,'role','authenticated')::text,true);
      execute 'set local role authenticated';
      insert into public.contributions(id,category_id,title,description,author,source,usage_note,rights_confirmed,file_path,file_type)
        values(cid,category,'Format test','A detailed format test description','Author','Original','For learning',true,owner_id::text || '/' || cid::text || '.' || ext,ext);
      begin
        update public.contributions set file_type='txt' where id=cid;
        raise exception 'Owner changed immutable format';
      exception when insufficient_privilege then null; end;
      insert into storage.objects(bucket_id,name) values('contributions',owner_id::text || '/' || cid::text || '.' || ext);
      update public.contributions set status='pending' where id=cid;
      perform set_config('request.jwt.claims', json_build_object('sub',admin_id,'role','authenticated','app_metadata',json_build_object('learnspace_role','admin'))::text,true);
      select public.review_contribution(cid,'approve',null) into doc_id;
      select file_type into stored_type from public.document where id=doc_id;
      if stored_type is distinct from ext then raise exception 'Wrong published format for %', ext; end if;
    end loop;
    perform set_config('request.jwt.claims',json_build_object('sub',owner_id,'role','authenticated')::text,true);
    foreach ext in array array['exe','docm','xlsm','pptm','zip'] loop
      cid := gen_random_uuid();
      begin
        insert into public.contributions(id,category_id,title,description,author,source,usage_note,rights_confirmed,file_path,file_type)
          values(cid,category,'Blocked format','A detailed blocked test description','Author','Original','For learning',true,owner_id::text || '/' || cid::text || '.' || ext,ext);
        raise exception 'Unsupported format % accepted',ext;
      exception when check_violation then null; end;
    end loop;
    cid := gen_random_uuid();
    begin
      insert into public.contributions(id,category_id,title,description,author,source,usage_note,rights_confirmed,file_path,file_type)
        values(cid,category,'Wrong extension','A detailed extension test description','Author','Original','For learning',true,owner_id::text || '/' || cid::text || '.pdf','docx');
      raise exception 'Mismatched path and format accepted';
    exception when check_violation then null; end;
    -- Legacy clients that omit file_type still create PDFs.
    insert into public.contributions(id,category_id,title,description,author,source,usage_note,rights_confirmed,file_path)
      values(cid,category,'Legacy PDF client','A detailed legacy test description','Author','Original','For learning',true,owner_id::text || '/' || cid::text || '.pdf');
    select count(*) into n from public.contributions where id=cid and file_type='pdf';
    if n <> 1 then raise exception 'Legacy PDF default failed'; end if;
    raise exception using errcode='ZX001', message='Rollback fixtures';
  exception when sqlstate 'ZX001' then null; end;
end;
$$;
