-- Add phone column to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(20);

-- Add index on phone for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);

-- Add comment for documentation
COMMENT ON COLUMN users.phone IS 'WhatsApp phone number for seller contact (optional)';
