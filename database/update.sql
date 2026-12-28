alter table profiles add column full_name text not null default '',
  add column interest text not null default '', add column industry text not null default '';
alter table openings add column industry text, add column summary text,
  add column requirements text, add column how_to_apply text;
