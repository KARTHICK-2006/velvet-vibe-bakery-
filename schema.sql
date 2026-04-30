-- VelvetVibe Database Schema
-- This file is auto-loaded by Docker Compose on first run

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'ROLE_CUSTOMER'
);

CREATE TABLE IF NOT EXISTS bakeries (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id),
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    image_url TEXT NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    pincode VARCHAR(20) NOT NULL,
    gstin VARCHAR(50),
    fssai VARCHAR(100),
    contact_number VARCHAR(20) NOT NULL,
    is_shop_open BOOLEAN NOT NULL DEFAULT TRUE,
    location_coords VARCHAR(100),
    delivery_radius_km DECIMAL(5, 2) NOT NULL DEFAULT 5.00
);

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    bakery_id INT NOT NULL REFERENCES bakeries(id),
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    image_url TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    flavor VARCHAR(100) NOT NULL,
    occasion VARCHAR(100) NOT NULL,
    is_eggless BOOLEAN NOT NULL DEFAULT FALSE,
    weight VARCHAR(50) NOT NULL,
    is_out_of_stock BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id),
    bakery_id INT NOT NULL REFERENCES bakeries(id),
    total_amount DECIMAL(10, 2) NOT NULL,
    commission_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Received',
    delivery_date VARCHAR(50) NOT NULL,
    delivery_slot VARCHAR(50) NOT NULL,
    delivery_pincode VARCHAR(20) NOT NULL,
    reference_image VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id INT NOT NULL REFERENCES orders(id),
    product_id INT NOT NULL REFERENCES products(id),
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    customization JSONB
);

CREATE TABLE IF NOT EXISTS reviews (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id),
    bakery_id INT NOT NULL REFERENCES bakeries(id),
    rating INT NOT NULL,
    comment TEXT,
    image_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    sender_id INT NOT NULL REFERENCES users(id),
    receiver_id INT NOT NULL REFERENCES users(id),
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS wishlists (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id),
    product_id INT NOT NULL REFERENCES products(id)
);