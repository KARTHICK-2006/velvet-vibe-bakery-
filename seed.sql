-- VelvetVibe Seed Script

-- 1. Create a Test Customer
INSERT INTO users (username, password, role) 
VALUES ('customer1', 'password123', 'ROLE_CUSTOMER')
ON CONFLICT (username) DO NOTHING;

-- 2. Create a Test Bakery Owner
INSERT INTO users (username, password, role) 
VALUES ('chocolate_room_owner', 'password123', 'ROLE_BUSINESS')
ON CONFLICT (username) DO NOTHING;

-- 3. Create a Sample Bakery (The Chocolate Room)
-- Assumes the owner ID is 2 (adjust if needed or use subqueries)
INSERT INTO bakeries (user_id, name, description, image_url, address, city, pincode, contact_number, is_shop_open)
SELECT id, 'The Chocolate Room', 'Artisanal chocolates and premium cakes made with the finest cocoa.', 
'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800&q=80', 
'123 Cocoa Lane', 'Mumbai', '400001', '9876543210', true
FROM users WHERE username = 'chocolate_room_owner'
ON CONFLICT DO NOTHING;

-- 4. Create Sample Cakes (5 varieties)
-- Assumes the bakery ID is 1
INSERT INTO products (bakery_id, name, description, price, image_url, category, flavor, occasion, is_eggless, weight, is_out_of_stock)
SELECT id, 'Belgian Dark Chocolate Cake', 'Rich, moist dark chocolate cake with Belgian ganache.', 899.00, 
'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80', 'Cakes', 'Chocolate', 'Birthday', false, '1 Kg', false
FROM bakeries WHERE name = 'The Chocolate Room'
UNION ALL
SELECT id, 'Red Velvet Romance', 'Classic red velvet with cream cheese frosting.', 749.00, 
'https://images.unsplash.com/photo-1586788680434-30d324b2d46e?w=800&q=80', 'Cakes', 'Red Velvet', 'Anniversary', true, '500g', false
FROM bakeries WHERE name = 'The Chocolate Room'
UNION ALL
SELECT id, 'Truffle Sensation', 'Decadent chocolate truffle with a silky smooth finish.', 999.00, 
'https://images.unsplash.com/photo-1621303837174-89787a7d4729?w=800&q=80', 'Cakes', 'Chocolate', 'Celebration', false, '1.5 Kg', false
FROM bakeries WHERE name = 'The Chocolate Room'
UNION ALL
SELECT id, 'Ferrero Rocher Exotic', 'Hazelnut flavored cake topped with Ferrero Rocher.', 1499.00, 
'https://images.unsplash.com/photo-1464347744102-11db6282f854?w=800&q=80', 'Cakes', 'Hazelnut', 'Wedding', true, '2 Kg', false
FROM bakeries WHERE name = 'The Chocolate Room'
UNION ALL
SELECT id, 'Death by Chocolate Cupcake', 'Overloaded with chocolate chips and cocoa.', 99.00, 
'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?w=800&q=80', 'Cupcakes', 'Chocolate', 'Party', false, 'Single Piece', true
FROM bakeries WHERE name = 'The Chocolate Room';

-- 5. Create a Wishlist item for the customer
INSERT INTO wishlists (user_id, product_id)
SELECT u.id, p.id
FROM users u, products p
WHERE u.username = 'customer1' AND p.name = 'Belgian Dark Chocolate Cake'
ON CONFLICT DO NOTHING;
