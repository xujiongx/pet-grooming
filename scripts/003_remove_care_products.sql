-- Remove care products from the database
-- Delete all product type entries, keep only services
DELETE FROM products WHERE type = 'product';

-- Update sample data to remove product categories from services
-- This ensures no service uses product-related categories
UPDATE products 
SET category = 'basic' 
WHERE category IN ('shampoo', 'tools', 'care');
