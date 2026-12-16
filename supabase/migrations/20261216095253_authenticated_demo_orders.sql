-- Only fixed demo delivery choices are accepted. No payment data.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;
revoke update(display_name,address) on public.profiles from authenticated;
drop policy update_profile on public.profiles;

create function private.new_customer() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(user_id,display_name,address)
  values(new.id,'Alex Taylor','12 Sample Lane, Portland, OR 97205');
  return new;
end $$;
revoke all on function private.new_customer() from public,anon,authenticated;
create trigger velora_customer after insert on auth.users
for each row execute function private.new_customer();
insert into public.profiles(user_id,display_name,address)
select id,'Alex Taylor','12 Sample Lane, Portland, OR 97205' from auth.users
on conflict(user_id) do nothing;

-- Guest orders have no account owner. RLS never exposes these rows.
alter table public.orders alter column profile_id drop not null;
alter table public.orders add column total bigint;
alter table public.order_items add column product_name text, add column variant_label text, add column image text;
update public.order_items i set product_name=p.name,variant_label=v.label,image=p.image
from public.products p join public.product_variants v on p.id=v.product_id
where i.product_id=p.id and i.variant_position=v.position;
alter table public.order_items alter column product_name set not null,
 alter column variant_label set not null,alter column image set not null;
update public.orders o set total=(select sum(i.unit_price::bigint*i.quantity) from public.order_items i where i.order_id=o.id);
alter table public.orders alter column total set not null,add check(total>0);

-- The caller can neither select an owner nor provide a trusted unit price.
create function private.place_demo_order(lines jsonb,recipient_choice int,address_choice int,service_choice int)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 customer uuid;
 receipt public.orders;
 items jsonb;
 amount bigint;
begin
 if auth.uid() is not null then
   select id into strict customer from public.profiles where user_id=auth.uid();
 end if;
 if lines is null or jsonb_typeof(lines)<>'array' or jsonb_array_length(lines) not between 1 and 100 then
   raise exception 'Invalid bag';
 end if;
 select jsonb_agg(jsonb_build_object('product_id',p.id,'variant_position',v.position,
   'quantity',l.quantity,'unit_price',p.price,'product_name',p.name,'variant_label',v.label,'image',p.image)),
   sum(p.price::bigint*l.quantity)
 into items,amount
 from jsonb_to_recordset(lines) as l(product_id integer,variant_position integer,quantity integer)
 join public.products p on p.id=l.product_id and p.published
 join public.product_variants v on v.product_id=p.id and v.position=l.variant_position
 where l.quantity between 1 and 99;
 if items is null or jsonb_array_length(items)<>jsonb_array_length(lines) then
   raise exception 'Unavailable product or invalid quantity';
 end if;
 insert into public.orders(reference,profile_id,status,total,recipient,destination,delivery_service)
 values('VL-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),customer,'placed',amount,
   (array['Alex Taylor','Jordan Lee'])[recipient_choice+1],
   (array['12 Sample Lane, Portland, OR 97205','8 Demo Court, Boston, MA 02108'])[address_choice+1],
   (array['Standard delivery','Weekend delivery'])[service_choice+1])
 returning * into receipt;
 insert into public.order_items(order_id,product_id,variant_position,quantity,unit_price,product_name,variant_label,image)
 select receipt.id,i.product_id,i.variant_position,i.quantity,i.unit_price,i.product_name,i.variant_label,i.image
 from jsonb_populate_recordset(null::public.order_items,items) i;
 return jsonb_build_object('reference',receipt.reference,'placed_at',receipt.placed_at,'total',amount,
   'recipient',receipt.recipient,'destination',receipt.destination,'delivery_service',receipt.delivery_service,'order_items',items);
end $$;
create function public.place_demo_order(lines jsonb,recipient_choice int,address_choice int,service_choice int)
returns jsonb language sql security invoker set search_path='' as $$
 select private.place_demo_order(lines,recipient_choice,address_choice,service_choice)
$$;
revoke all on function private.place_demo_order(jsonb,int,int,int), public.place_demo_order(jsonb,int,int,int) from public,anon,authenticated;
grant execute on function private.place_demo_order(jsonb,int,int,int),public.place_demo_order(jsonb,int,int,int) to anon,authenticated;

