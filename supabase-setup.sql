-- Run this in your Supabase SQL editor
-- Creates tables and seeds the guide content

create table if not exists amz_guide_content (
  id int primary key,
  content text not null
);

create table if not exists amz_guide_access_log (
  id bigserial primary key,
  ip text,
  success boolean,
  attempted_at timestamptz default now()
);

-- Seed guide content (edit this content via Supabase table editor going forward)
insert into amz_guide_content (id, content) values (1,
'# Warning READ THIS
### Make sure your storage is filled at all times so your Kindle can''t update

1. Factory reset / deregister (same result — I would recommend reset)
2. Register with `gpt.school777@gmail.com` / `password` (yes, the password is "password")
   If ads don''t enable soon they might not be enabled on the account — tell me and I''ll enable them.
3. Jailbreak and run hotfix as usual
4. Continue post-jailbreak (mrpi, kual, koreader, etc.)
5. Follow [this guide](https://wiki.greencat777.xyz/useful-utilities.html#preserve-files-when-deregistering) on preserving files when deregistering
6. Deregister (**NOT** reset — it is in Settings)
7. Stay deregistered or log into your personal account
8. Any other help, app recommendations, etc.? Just ask.

> [TIP]
> Need help with anything? Just ask me. I''m a willing helper.

If you had a good experience, please [vouch](https://www.greencat777.xyz/vouches) for me! And if you have money to spare, please [donate](https://ko-fi.com/gc777/)!

http://www.greencat777.xyz/me-happy.png'
) on conflict (id) do update set content = excluded.content;
