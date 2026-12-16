begin;
do $$
begin
 assert (select count(*) from public.products where published) = 9, 'Unexpected product count';
 assert (select count(*) from public.product_variants) = 21, 'Unexpected variant count';
 assert (select count(*) from public.brands) = 5 and (select count(*) from public.categories) = 5;
 assert (select count(*) from public.order_items i join public.orders o on o.id=i.order_id where o.reference in ('VL-1048','VL-1031')) = 4;
 assert not has_table_privilege('anon','public.orders','select');
 assert not has_table_privilege('authenticated','public.orders','insert');
end $$;
update public.products set published=false where id=0;
set local role anon;
do $$
begin
 assert (select count(*) from public.products)=8;
 assert not exists(select from public.product_variants where product_id=0);
end $$;
reset role;
set local role authenticated;
do $$
begin
 assert not exists(select from public.profiles);
 assert not exists(select from public.wishlists);
 assert not exists(select from public.orders);
 assert not exists(select from public.order_items);
end $$;
rollback;

