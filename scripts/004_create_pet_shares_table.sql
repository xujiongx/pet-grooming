-- 创建宠物分享表
CREATE TABLE IF NOT EXISTS pet_shares (
  id SERIAL PRIMARY KEY,
  pet_name VARCHAR(100) NOT NULL,
  owner_name VARCHAR(100) NOT NULL,
  owner_contact VARCHAR(100),
  image_url TEXT,
  description TEXT NOT NULL,
  service VARCHAR(200),
  tags TEXT[], -- PostgreSQL数组类型存储标签
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  status VARCHAR(20) DEFAULT 'pending', -- pending, approved, rejected
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by VARCHAR(100)
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_pet_shares_status ON pet_shares(status);
CREATE INDEX IF NOT EXISTS idx_pet_shares_created_at ON pet_shares(created_at DESC);

-- 插入一些示例数据（已审核通过的）
INSERT INTO pet_shares (pet_name, owner_name, image_url, description, service, tags, likes_count, comments_count, status, created_at) VALUES
('小白', '张小姐', '/adorable-white-fluffy-dog-after-professional-groom.jpg', '小白今天做了SPA护理，毛发变得超级柔顺！感谢PawSpa的专业服务 ✨', '奢华SPA体验', ARRAY['SPA护理', '毛发护理', '小型犬'], 24, 8, 'approved', NOW() - INTERVAL '2 hours'),
('橘子', '李先生', '/beautiful-orange-cat-with-professional-grooming.jpg', '橘子的新造型太帅了！专业造型师的手艺真的很棒，橘子也很配合呢～', '精致造型套餐', ARRAY['专业造型', '猫咪', '造型设计'], 31, 12, 'approved', NOW() - INTERVAL '5 hours'),
('豆豆', '王女士', '/happy-golden-retriever-after-grooming-session.jpg', '豆豆第一次来PawSpa，从紧张到享受，看它现在多开心！下次还会再来的', '基础美容套餐', ARRAY['基础美容', '大型犬', '第一次体验'], 18, 6, 'approved', NOW() - INTERVAL '1 day'),
('咪咪', '陈小姐', '/elegant-persian-cat-with-beautiful-grooming-and-ch.jpg', '咪咪的节日造型太可爱了！圣诞主题的装饰让它看起来像个小天使 🎄', '节日主题造型', ARRAY['节日造型', '长毛猫', '圣诞主题'], 42, 15, 'approved', NOW() - INTERVAL '2 days'),
('黑妞', '赵先生', '/sleek-black-dog-after-professional-styling.jpg', '黑妞做完造型后气质完全不一样了！朋友们都说它变得更帅了', '精致造型套餐', ARRAY['专业造型', '中型犬', '气质提升'], 27, 9, 'approved', NOW() - INTERVAL '3 days'),
('雪球', '孙女士', '/fluffy-white-pomeranian-with-cute-bow-after-groomi.jpg', '雪球今天拍了专业照片，每一张都超级可爱！摄影师很有耐心', '宠物摄影套餐', ARRAY['宠物摄影', '小型犬', '专业拍摄'], 35, 11, 'approved', NOW() - INTERVAL '4 days');
