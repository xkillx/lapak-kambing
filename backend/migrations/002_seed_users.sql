-- Seed users for testing
-- Password: 'password123' for all users

-- Test buyer user
INSERT INTO users (email, password_hash, role, name)
VALUES (
    'buyer@test.com',
    '$2b$12$qy7wWu8XV3lzs.uI9vkQ0eSRF7BwBnXU17.0SMyqOVw7xLKZpE2CK',
    'buyer',
    'Test Buyer'
) ON CONFLICT (email) DO NOTHING;

-- Test seller user
INSERT INTO users (email, password_hash, role, name)
VALUES (
    'seller@test.com',
    '$2b$12$qy7wWu8XV3lzs.uI9vkQ0eSRF7BwBnXU17.0SMyqOVw7xLKZpE2CK',
    'seller',
    'Test Seller'
) ON CONFLICT (email) DO NOTHING;

-- Additional buyer
INSERT INTO users (email, password_hash, role, name)
VALUES (
    'john@example.com',
    '$2b$12$qy7wWu8XV3lzs.uI9vkQ0eSRF7BwBnXU17.0SMyqOVw7xLKZpE2CK',
    'buyer',
    'John Doe'
) ON CONFLICT (email) DO NOTHING;

-- Additional seller
INSERT INTO users (email, password_hash, role, name)
VALUES (
    'jane@farm.com',
    '$2b$12$qy7wWu8XV3lzs.uI9vkQ0eSRF7BwBnXU17.0SMyqOVw7xLKZpE2CK',
    'seller',
    'Jane Farm'
) ON CONFLICT (email) DO NOTHING;
