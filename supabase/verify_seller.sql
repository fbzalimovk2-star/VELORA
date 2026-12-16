-- Run against the seeded development project. Test accounts and transactions roll back.
begin;
do $$
declare
 a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); c uuid:=gen_random_uuid();
begin
 insert into auth.users(id) values(a),(b),(c);
 insert into public.sellers(user_id,brand_id)
 select a,brand_id from public.products where id=0 union all
 select b,brand_id from public.products where id=2;
 perform set_config('test.seller_a',a::text,true);
 perform set_config('test.seller_b',b::text,true);
 perform set_config('test.customer',c::text,true);
 update public.products set published=false where id=4;
 update public.product_variants set stock=2 where product_id in (0,2) and position=0;
end $$;
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('test.customer'),true);
do $$
declare receipt jsonb;
begin
 assert not exists(select from public.sellers);
 assert not exists(select from public.seller_orders);
 assert not exists(select from public.products where id=4);
 assert not has_table_privilege('authenticated','public.sellers','insert');
 assert not has_table_privilege('authenticated','public.product_variants','update');
 assert not has_table_privilege('authenticated','public.products','update');
 begin
   perform public.seller_product('publish',4,0,'{}');
   raise exception 'Customer published a listing';
 exception when no_data_found then null; end;
 update public.brands set name='Not Authorized';
 assert not found;
 receipt:=public.place_demo_order('[{"product_id":0,"variant_position":0,"quantity":1},{"product_id":2,"variant_position":0,"quantity":1}]',0,0,0);
 perform set_config('test.ref',receipt->>'reference',true);
 assert (select stock from public.product_variants where product_id=0 and position=0)=1;
 begin
   perform public.place_demo_order('[{"product_id":0,"variant_position":0,"quantity":1},{"product_id":2,"variant_position":0,"quantity":2}]',0,0,0);
   raise exception 'Oversold' using errcode='22000';
 exception when raise_exception then null; end;
 assert (select stock from public.product_variants where product_id=0 and position=0)=1;
end $$;
select set_config('request.jwt.claim.sub',current_setting('test.seller_a'),true);
do $$
begin
 assert exists(select from public.products where id=4);
 assert (select count(*) from public.sellers)=1;
 assert (select count(*) from public.seller_orders where reference=current_setting('test.ref'))=1;
 assert (select jsonb_array_length(lines) from public.seller_orders where reference=current_setting('test.ref'))=1;
 assert not exists(select from public.orders where reference=current_setting('test.ref'));
 update public.seller_orders set status='preparing' where reference=current_setting('test.ref');
 assert found;
end $$;
select set_config('request.jwt.claim.sub',current_setting('test.seller_b'),true);
do $$
begin
 assert not exists(select from public.products where id=4);
 assert not exists(select from public.product_variants where product_id=4);
 assert (select status from public.seller_orders where reference=current_setting('test.ref'))='placed';
 update public.seller_orders set status='preparing' where brand_id=(select brand_id from public.products where id=0);
 assert not found;
 update public.brands set description='Unauthorized' where id=(select brand_id from public.products where id=0);
 assert not found;
 begin
   perform public.seller_product('delete',0,0,'{}');
   raise exception 'Foreign delete';
 exception when no_data_found then null; end;
 begin
   update public.seller_orders set status='delivered' where reference=current_setting('test.ref');
   raise exception 'Skipped status' using errcode='22000';
 exception when raise_exception then null; end;
 update public.seller_orders set status='preparing' where reference=current_setting('test.ref');
 assert found;
end $$;
select set_config('request.jwt.claim.sub',current_setting('test.customer'),true);
do $$ begin
 assert (select status from public.orders where reference=current_setting('test.ref'))='preparing';
 assert not exists(select from public.seller_orders);
end $$;
rollback;
