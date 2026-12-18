WITH apps(slug, zh, en, intro, description, tag, label) AS (
  VALUES
    ('canteen', '幸福食堂', 'Community Canteen', '自选配餐或预订套餐，支持堂食、自提、配送和家人代订', 'Build a meal or choose a set menu for dine-in, pickup or delivery', '助餐', 'Meals'),
    ('car-care', '洗车养护', 'Car Care', '查看附近门店排队情况，比较价格，预约洗车、保养、美容和轮胎服务', 'Compare nearby shops and wait times, then book a wash, maintenance, detailing or tire service', '养车', 'Car care')
), inserted AS (
  INSERT INTO "Project" (name_zh, name_en, description_zh, description_en, tags_zh, tags_en,
    deadline_zh, deadline_en, link, mobile_url, project_type, status, category, "sortOrder", "createdAt", "updatedAt")
  SELECT zh, en, intro, description, ARRAY['移动应用','H5',tag], ARRAY['Mobile','H5',label],
    '已完成', 'Completed', '', 'https://tbtparent.me/app-portfolio/' || slug, 'mobile', 'completed', 'mobile',
    parent."sortOrder", parent."createdAt", NOW()
  FROM apps CROSS JOIN (SELECT "sortOrder","createdAt" FROM "Project" WHERE name_en='app-portfolio' AND deleted_at IS NULL LIMIT 1) parent
  WHERE NOT EXISTS (SELECT 1 FROM "Project" WHERE rtrim(mobile_url,'/')='https://tbtparent.me/app-portfolio/' || slug)
  RETURNING id, name_zh
)
INSERT INTO "ProjectCapability" ("projectId", title_zh, title_en, description_zh, description_en, icon, "sortOrder", "updatedAt")
SELECT id, zh, en, detail_zh, detail_en, icon, position, NOW()
FROM inserted JOIN (VALUES
  ('幸福食堂','自选配餐','Meal selection','查看菜单，搭配荤素菜品或选择固定套餐。','Browse dishes and build a meal or pick a set menu.','layers',0),
  ('幸福食堂','预约用餐','Meal orders','选择堂食、自提或配送，跟踪订单进度。','Schedule dine-in, pickup or delivery and track orders.','workflow',1),
  ('幸福食堂','关怀模式','Accessible ordering','使用大字和语音菜单，帮家人订餐。','Use larger text and spoken menus to order for family.','mobile',2),
  ('洗车养护','地图找店','Find shops','查看附近门店的距离、报价与等候时间。','Compare distances, prices and wait times by shop.','layers',0),
  ('洗车养护','预约与排队','Booking and queues','预约到店时段或即时排队，查看核销码。','Reserve a time or join the queue and view the check-in code.','workflow',1),
  ('洗车养护','养护档案','Service history','管理车辆资料、查看施工进度与保养记录。','Manage vehicles, track service progress and review maintenance history.','mobile',2)
) AS features(app,zh,en,detail_zh,detail_en,icon,position) ON name_zh=app;
