insert into public.brands(name,description) values
('Aveline','Structured leather and tortoiseshell frames lend a quiet precision to Aveline’s everyday accessories.'),
('Studio N°8','Soft knits meet brushed suede in a wardrobe built around texture, warm neutrals and easy layering.'),
('Élan','Élan pairs sculpted gold with clean watch dials, exploring the balance between curves and fine lines.'),
('Maison Terre','Rounded ceramics and pleated shades bring soft light and a sense of calm to the home.'),
('Atelier Bois','A fragrance studio drawn to the warmth of amber, the dry grain of cedar and the softness of musk.');

insert into public.categories(name) values
('Accessories'),('Fashion'),('Jewelry'),('Living'),('Beauty');

insert into public.products(id,brand_id,category_id,name,description,price,material,size,image,detail_image,related,published)
select v.id,b.id,c.id,v.name,v.description,v.price,v.material,v.size,v.image,v.detail_image,v.related,true
from (values
(0,'Aveline','Accessories','Mara Leather Bag','Polished leather, a sculpted top handle and gold-tone hardware. A structured silhouette with room for daily essentials.',348,'Full-grain leather, cotton lining and gold-tone hardware.','26 × 18 × 10 cm · Top handle','/0.webp','/detail0.webp',array[4,6,2,7]),
(1,'Studio N°8','Fashion','Cloud Knit','A cashmere-blend knit with a relaxed fit. One size with a generous drape.',165,'70% wool, 30% cashmere. Hand wash cold and dry flat.','One size · 64 cm back length','/1.webp','/detail1.webp',array[6,0,5,2]),
(2,'Élan','Jewelry','Forma Hoops','A pair of rounded hoops with a hollow core for lightweight everyday wear.',98,'Sterling silver base with a polished silver or gold vermeil finish.','20 mm diameter · Sold as a pair','/2.webp','/detail2.webp',array[7,0,4,5]),
(3,'Maison Terre','Living','Loop Vessel','A sculptural ceramic vase finished in a warm glaze. Display alone or with a single stem.',84,'Glazed stoneware. Wipe with a damp cloth.','22 cm high · 16 cm wide','/3.webp','/detail3.webp',array[8,5,1,7]),
(4,'Aveline','Accessories','Sol Sunglasses','Slim oval frames in polished acetate with smoke tinted lenses.',129,'Polished acetate frame with tinted lenses.','51 mm lens · 19 mm bridge · 145 mm temples','/4.webp','/detail4.webp',array[0,7,6,2]),
(5,'Atelier Bois','Beauty','Ambre 04','A warm eau de parfum of amber, cedar and soft musk.',115,'Amber, cedar and musk fragrance blend in a glass flacon.','Eau de parfum · Spray applicator','/5.webp','/detail5.webp',array[3,8,2,1]),
(6,'Studio N°8','Fashion','Siena Loafers','Chocolate suede penny loafers with a supple lining and low stacked heel.',220,'Suede upper, leather lining and rubber outsole.','Regular fit · 2 cm heel','/6.webp','/detail6.webp',array[1,0,4,7]),
(7,'Élan','Jewelry','Linea Watch','A brushed steel case paired with a slender leather strap and a minimal dial.',245,'Stainless steel case and leather strap.','32 mm case · Quartz movement','/7.webp','/detail7.webp',array[2,4,0,6]),
(8,'Maison Terre','Living','Plissé Lamp','A pleated table lamp that casts a soft pool of light. Compact enough for a bedside shelf.',190,'Pleated fabric shade and powder-coated steel frame.','34 cm high · E26 fitting · Bulb sold separately','/8.webp','/detail8.webp',array[3,5,1,2])
) as v(id,brand,category,name,description,price,material,size,image,detail_image,related)
join public.brands b on b.name=v.brand
join public.categories c on c.name=v.category;

select setval(pg_get_serial_sequence('public.products','id'),(select max(id) from public.products));

insert into public.product_variants(product_id,position,label) values
(0,0,'Oxblood'),
(0,1,'Espresso'),
(1,0,'Oatmeal'),
(1,1,'Stone'),
(2,0,'Gold vermeil'),
(2,1,'Sterling silver'),
(3,0,'Ivory'),
(3,1,'Sand'),
(4,0,'Tortoiseshell'),
(4,1,'Black'),
(5,0,'50 ml'),
(5,1,'30 ml'),
(6,0,'EU 39'),
(6,1,'EU 37'),
(6,2,'EU 38'),
(6,3,'EU 40'),
(6,4,'EU 41'),
(7,0,'Brown'),
(7,1,'Black'),
(8,0,'Ivory'),
(8,1,'Natural linen');

insert into public.profiles(id,display_name,address)
values ('00000000-0000-4000-8000-000000000001','Alex Taylor','12 Sample Lane, Portland, OR 97205');
insert into public.orders(reference,profile_id,placed_at,status,recipient,destination,delivery_service)
select v.ref,p.id,v.placed,v.status,p.display_name,p.address,'Standard delivery'
from public.profiles p cross join (values
 ('VL-1048',now()-interval '3 days','in_transit'),
 ('VL-1031',now()-interval '24 days','delivered')
) v(ref,placed,status)
where p.id='00000000-0000-4000-8000-000000000001';
insert into public.order_items(order_id,product_id,variant_position,quantity,unit_price)
select o.id,p.id,0,1,p.price from (values
 ('VL-1048',0),('VL-1048',2),('VL-1031',3),('VL-1031',8)
) v(ref,product) join public.orders o on o.reference=v.ref join public.products p on p.id=v.product;

