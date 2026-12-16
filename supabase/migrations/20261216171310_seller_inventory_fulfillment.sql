-- Only trusted project administrators assign a user to a brand.
create table public.sellers (
 user_id uuid primary key references auth.users on delete cascade,
 brand_id integer not null references public.brands
);
create index sellers_brand_idx on public.sellers(brand_id);
alter table public.sellers enable row level security;
revoke all on public.sellers from public, anon, authenticated;
grant select on public.sellers to authenticated;
create policy own_membership on public.sellers for select to authenticated
 using(user_id=(select auth.uid()));

alter table public.products add column archived boolean not null default false,
 add column revision integer not null default 0,
 add constraint archived_hidden check(not archived or not published);
alter table public.product_variants add column stock integer not null default 0 check(stock between 0 and 100000),
 add column active boolean not null default true;
update public.product_variants set stock=12+product_id*2+position where product_id between 0 and 8;
update public.product_variants set stock=3 where product_id=0 and position=1;

-- Prevent ambiguous public routes after edits.
create unique index product_url_idx on public.products
 (regexp_replace(lower(translate(name,'Éé°','Ee-')), '[^a-z0-9]+','-','g'));
create unique index brand_url_idx on public.brands
 (regexp_replace(lower(translate(name,'Éé°','Ee-')), '[^a-z0-9]+','-','g'));
drop policy read_products on public.products;
create policy browse_products on public.products for select to anon using(published);
create policy customer_or_owner on public.products for select to authenticated
 using(published or brand_id in (select brand_id from public.sellers));
drop policy read_variants on public.product_variants;
create policy browse_variants on public.product_variants for select to anon
 using(active and product_id in (select id from public.products));
create policy customer_or_owner on public.product_variants for select to authenticated
 using(product_id in (select id from public.products where active or brand_id in (select brand_id from public.sellers)));

grant update(name,description) on public.brands to authenticated;
alter table public.brands add constraint valid_brand check (
 name ~ '^[A-Za-z0-9Éé][A-Za-z0-9 Éé°&.-]{0,58}[A-Za-z0-9Éé]$' and length(btrim(description)) between 1 and 600);
create policy edit_brand on public.brands for update to authenticated
 using(id in (select brand_id from public.sellers)) with check(id in (select brand_id from public.sellers));

-- Save a listing and its inventory together. Never reuse a removed variant's position.
create function private.seller_product(action text, product integer, version integer, payload jsonb)
returns integer language plpgsql security definer set search_path='' as $$
declare
 owner_id integer;
 target public.products;
 v jsonb;
 pos integer;
 kept integer[] := '{}';
 next_pos integer;
 photo int;
begin
 select brand_id into strict owner_id from public.sellers where user_id=auth.uid() for share;
 if product is not null then
   select * into strict target from public.products where id=product and brand_id=owner_id and not archived for update;
   if target.revision is distinct from version then raise exception 'Stale listing'; end if;
   if action='delete' then
     if exists(select from public.order_items where product_id=product) then
       update public.products set archived=true,published=false where id=product;
     else
       delete from public.products where id=product;
     end if;
     return product;
   elsif action in ('publish','unpublish') then
     update public.products set published=(action='publish'),revision=revision+1 where id=product;
     return product;
   end if;
 end if;
 if action is distinct from 'save' or payload is null then raise exception 'Invalid action'; end if;
 photo:=(payload->>'photo')::int;
 if photo not between 0 and 8 or coalesce(payload->>'name','') !~ '^[A-Za-z0-9Éé][A-Za-z0-9 Éé°&.-]{0,78}[A-Za-z0-9Éé]$'
 or length(btrim(coalesce(payload->>'description',''))) not between 1 and 1200
 or length(btrim(coalesce(payload->>'material',''))) not between 1 and 400
 or length(btrim(coalesce(payload->>'size',''))) not between 1 and 240
 or (payload->>'price')::integer not between 1 and 100000
 or jsonb_typeof(payload->'variants') is distinct from 'array'
 or jsonb_array_length(payload->'variants') not between 1 and 24 then raise exception 'Invalid listing'; end if;
 if product is null then
   insert into public.products(brand_id,category_id,name,description,price,material,size,image,detail_image,published)
   values(owner_id,(payload->>'category')::integer,payload->>'name',payload->>'description',(payload->>'price')::integer,
    payload->>'material',payload->>'size','/'||photo||'.webp','/detail'||photo||'.webp',(payload->>'published')::boolean)
   returning id into product;
 else
   update public.products set category_id=(payload->>'category')::integer,name=payload->>'name',description=payload->>'description',
    price=(payload->>'price')::integer,material=payload->>'material',size=payload->>'size',image='/'||photo||'.webp',
    detail_image='/detail'||photo||'.webp',published=(payload->>'published')::boolean,revision=revision+1 where id=product;
 end if;
 select coalesce(max(position),-1)+1 into next_pos from public.product_variants where product_id=product;
 -- Retire old labels before renaming, including swaps. Historical labels are in order_items.
 update public.product_variants set label='#retired-'||position,active=false,stock=0 where product_id=product;
 for v in select jsonb_array_elements(payload->'variants') loop
   pos:=(v->>'position')::integer;
   if length(btrim(coalesce(v->>'label',''))) not between 1 and 48 or v->>'label' like '#%' then raise exception 'Invalid label'; end if;
   if pos is null then
     pos:=next_pos;
     next_pos:=next_pos+1;
     insert into public.product_variants(product_id,position,label,stock) values(product,pos,btrim(v->>'label'),(v->>'stock')::integer);
   else
     if pos=any(kept) then raise exception 'Duplicate variant'; end if;
     update public.product_variants set label=btrim(v->>'label'),stock=(v->>'stock')::integer,active=true
     where product_id=product and position=pos;
     if not found then raise exception 'Unknown variant'; end if;
   end if;
   kept:=array_append(kept,pos);
 end loop;
 return product;
end $$;
create function public.seller_product(action text,product integer,version integer,payload jsonb)
returns integer language sql security invoker set search_path='' as $$
 select private.seller_product(action,product,version,payload)
$$;
revoke all on function private.seller_product(text,integer,integer,jsonb), public.seller_product(text,integer,integer,jsonb) from public,anon,authenticated;
grant execute on function private.seller_product(text,integer,integer,jsonb), public.seller_product(text,integer,integer,jsonb) to authenticated;

-- One fulfillment per brand. Only that brand's line snapshots are visible.
create table public.seller_orders(
 order_id uuid not null references public.orders on delete cascade,
 brand_id integer not null references public.brands,
 reference text not null,
 placed_at timestamptz not null,
 service text not null,
 lines jsonb not null,
 status text not null check(status in ('placed','preparing','in_transit','delivered')),
 primary key(order_id,brand_id)
);
create index seller_orders_by_brand on public.seller_orders(brand_id,placed_at desc);
alter table public.seller_orders enable row level security;
revoke all on public.seller_orders from public,anon,authenticated;
grant select,update(status) on public.seller_orders to authenticated;
create policy own_orders on public.seller_orders for select to authenticated
 using(brand_id in (select brand_id from public.sellers));
create policy fulfill on public.seller_orders for update to authenticated
 using(brand_id in (select brand_id from public.sellers))
 with check(brand_id in (select brand_id from public.sellers));

insert into public.seller_orders(order_id,brand_id,reference,placed_at,service,lines,status)
 select o.id,p.brand_id,o.reference,o.placed_at,o.delivery_service,
 jsonb_agg(jsonb_build_object('name',i.product_name,'variant',i.variant_label,'quantity',i.quantity,'price',i.unit_price,'image',i.image)),o.status
 from public.orders o join public.order_items i on i.order_id=o.id join public.products p on p.id=i.product_id
 group by o.id,p.brand_id;

-- Existing checkout inserts order_items in a single transaction. Failed reservations roll back all lines.
create function private.reserve_inventory() returns trigger language plpgsql security definer set search_path='' as $$
declare owner_id integer;
begin
 update public.products set revision=revision+1
 where id=new.product_id and published and price=new.unit_price and name=new.product_name
 returning brand_id into owner_id;
 if not found then raise exception 'Listing changed'; end if;
 update public.product_variants set stock=stock-new.quantity
 where product_id=new.product_id and position=new.variant_position and label=new.variant_label
 and active and stock>=new.quantity;
 if not found then raise exception 'Insufficient inventory'; end if;
 insert into public.seller_orders as s(order_id,brand_id,reference,placed_at,service,lines,status)
 select o.id,owner_id,o.reference,o.placed_at,o.delivery_service,
 jsonb_build_array(jsonb_build_object('name',new.product_name,'variant',new.variant_label,
 'quantity',new.quantity,'price',new.unit_price,'image',new.image)),o.status from public.orders o where o.id=new.order_id
 on conflict(order_id,brand_id) do update set lines=s.lines||excluded.lines;
 return new;
end $$;
revoke all on function private.reserve_inventory() from public,anon,authenticated;
create trigger reserve_inventory after insert on public.order_items for each row execute function private.reserve_inventory();

create function private.sync_delivery() returns trigger language plpgsql security definer set search_path='' as $$
declare stages text[]:=array['placed','preparing','in_transit','delivered'];
begin
 if array_position(stages,new.status)<>array_position(stages,old.status)+1 then raise exception 'Invalid status transition'; end if;
 perform 1 from public.orders where id=new.order_id for update;
 update public.orders set status=stages[(select min(array_position(stages,s.status)) from public.seller_orders s where s.order_id=new.order_id)]
 where id=new.order_id;
 return new;
end $$;
revoke all on function private.sync_delivery() from public,anon,authenticated;
create trigger sync_delivery after update of status on public.seller_orders for each row execute function private.sync_delivery();

