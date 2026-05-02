-- Create products table for livestock listings
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL CHECK (type IN ('kambing', 'sapi', 'domba')),
    name VARCHAR(255) NOT NULL,
    price DOUBLE PRECISION NOT NULL CHECK (price >= 0),
    weight_kg DOUBLE PRECISION NOT NULL CHECK (weight_kg > 0),
    age_years DOUBLE PRECISION NOT NULL CHECK (age_years > 0),
    gender VARCHAR(50) NOT NULL CHECK (gender IN ('jantan', 'betina')),
    vaccine_status VARCHAR(255),
    description TEXT,
    location VARCHAR(255) NOT NULL,
    image_url VARCHAR(500),
    available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on seller_id for faster seller lookups
CREATE INDEX IF NOT EXISTS idx_products_seller_id ON products(seller_id);

-- Create index on available for filtering active listings
CREATE INDEX IF NOT EXISTS idx_products_available ON products(available);

-- Create index on type for filtering by animal type
CREATE INDEX IF NOT EXISTS idx_products_type ON products(type);

-- Create index on created_at for sorting
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at DESC);

-- Trigger to automatically update updated_at
CREATE TRIGGER update_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
