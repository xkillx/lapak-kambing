-- Add breed and vaccination_complete columns to products table
-- Migration: 007_add_breed_and_vaccination_complete

-- Add breed column (optional string for animal breed)
ALTER TABLE products
ADD COLUMN IF NOT EXISTS breed VARCHAR(100);

-- Add vaccination_complete column (optional boolean for vaccination status)
ALTER TABLE products
ADD COLUMN IF NOT EXISTS vaccination_complete BOOLEAN;

-- Add comments for documentation
COMMENT ON COLUMN products.breed IS 'Animal breed (e.g., Boer, Etawa, Saanen, Limousin, Brahman)';
COMMENT ON COLUMN products.vaccination_complete IS 'Indicates if all vaccinations are complete';
