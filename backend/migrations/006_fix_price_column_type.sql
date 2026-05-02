-- Fix price column type from NUMERIC to DOUBLE PRECISION for f64 compatibility
-- This fixes the type mismatch: "Rust type `f64` is not compatible with SQL type `NUMERIC`"

ALTER TABLE products ALTER COLUMN price TYPE DOUBLE PRECISION;

-- Fix weight_kg column as well for consistency
ALTER TABLE products ALTER COLUMN weight_kg TYPE DOUBLE PRECISION;

-- Fix age_years column as well
ALTER TABLE products ALTER COLUMN age_years TYPE DOUBLE PRECISION;
