-- Create products table for services and products
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('service', 'product')),
  price DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2),
  duration VARCHAR(50), -- for services only
  image_url TEXT,
  description TEXT,
  features TEXT[], -- array of features
  rating DECIMAL(3,2) DEFAULT 0,
  reviews_count INTEGER DEFAULT 0,
  is_popular BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create RLS policies
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "Allow public read access" ON products
  FOR SELECT USING (is_active = true);

-- Allow authenticated users to manage products (for admin)
CREATE POLICY "Allow authenticated users to manage products" ON products
  FOR ALL USING (auth.role() = 'authenticated');

-- Insert sample data
INSERT INTO products (name, category, type, price, original_price, duration, image_url, description, features, rating, reviews_count, is_popular) VALUES
-- Services
('基础美容套餐', 'basic', 'service', 88.00, 108.00, '60分钟', '/basic-grooming-service-with-cute-dog-getting-bat.jpg', '包含专业洗浴、吹干、指甲修剪、耳部清洁等基础护理服务', ARRAY['天然洗护产品', '专业吹干造型', '指甲修剪', '耳部清洁', '基础造型'], 4.8, 156, false),
('精致造型套餐', 'styling', 'service', 168.00, 198.00, '90分钟', '/professional-pet-styling-session-with-adorable.jpg', '个性化造型设计，包含基础美容加专业造型修剪', ARRAY['个性化设计', '专业造型修剪', '毛发护理', '造型定型', '拍照留念'], 4.9, 203, true),
('奢华SPA体验', 'spa', 'service', 288.00, 328.00, '120分钟', '/luxury-pet-spa-experience-with-relaxed-pets-i.jpg', '全方位SPA护理体验，包含深层清洁、皮肤护理、香薰放松', ARRAY['深层清洁护理', '皮肤保养', '香薰SPA', '按摩放松', '高端产品'], 5.0, 89, false),
('宠物摄影套餐', 'photo', 'service', 198.00, 238.00, '45分钟', '/professional-pet-photography-session-with-stu.jpg', '专业宠物摄影服务，记录您宠物最美的瞬间', ARRAY['专业摄影师', '多种背景选择', '精修照片', '电子相册', '实体照片'], 4.7, 124, false),
('节日主题造型', 'styling', 'service', 228.00, 268.00, '100分钟', '/festive-themed-pet-grooming-with-holiday-deco.jpg', '节日主题特色造型，让您的宠物成为节日焦点', ARRAY['节日主题设计', '特色装饰', '主题摄影', '纪念品赠送', '社交分享'], 4.9, 67, false),
('健康护理套餐', 'health', 'service', 158.00, 188.00, '75分钟', '/health-focused-pet-care-with-veterinary-chec.jpg', '注重健康的护理服务，包含健康检查和预防护理', ARRAY['健康状况检查', '皮肤护理', '口腔清洁', '营养建议', '护理报告'], 4.8, 178, false),
-- Products
('天然洗护套装', 'shampoo', 'product', 128.00, 158.00, NULL, '/natural-pet-shampoo-and-conditioner-set-with-.jpg', '温和无刺激的天然洗护产品，适合敏感肌肤宠物', ARRAY['天然成分', '无刺激配方', '深层清洁', '毛发柔顺'], 4.9, 234, false),
('专业美容工具套装', 'tools', 'product', 298.00, 358.00, NULL, '/professional-pet-grooming-tools-set-with-sci.jpg', '专业级美容工具，在家也能给宠物做专业护理', ARRAY['不锈钢材质', '人体工学设计', '多功能组合', '便携收纳'], 4.7, 156, false),
('营养护毛精华', 'care', 'product', 88.00, 108.00, NULL, '/pet-coat-nutrition-serum-bottle-with-healthy.jpg', '深层滋养毛发，让宠物毛发更加亮泽健康', ARRAY['深层滋养', '增加光泽', '强韧毛发', '天然提取'], 4.8, 189, false);
