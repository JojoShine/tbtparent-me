WITH apps(slug, zh, en, intro, description, tag, label) AS (
  VALUES
    ('haian-food', '海安美食', 'Hai’an Food', '从小吃榜和探店手记发现海安味道，在地图上找店，体验团购和到店核销', 'Explore local favorites and dining notes, find restaurants on a map and try the voucher flow', '美食', 'Dining'),
    ('haian-tour', '乐游海安', 'Explore Hai’an', '按上午、午后和入夜挑选景点、小店与游玩路线，安排海安一日游', 'Plan a day in Hai’an with sights, local shops and routes for morning, afternoon and evening', '旅游', 'Travel')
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
  ('海安美食','小吃榜与探店','Local favorites','浏览小吃榜和探店手记，收藏想去的店。','Browse snack rankings and dining notes, then save places to visit.','layers',0),
  ('海安美食','地图找店','Restaurant map','按早茶、夜宵和甜品等分类筛选街区门店。','Filter nearby places by breakfast, late-night food or desserts.','mobile',1),
  ('海安美食','团购与核销','Dining vouchers','选择套餐，模拟下单、查看餐券和商家核销。','Choose a set meal and try ordering, viewing and redeeming a voucher.','workflow',2),
  ('乐游海安','分时游览','Explore by time','切换上午、午后和入夜，发现不同时段的海安。','Discover Hai’an in the morning, afternoon and evening.','layers',0),
  ('乐游海安','行程规划','Trip planning','挑选游玩路线，把想去的景点加入行程。','Choose a route and add sights to your itinerary.','workflow',1),
  ('乐游海安','门票与研学','Tickets and workshops','查看景点门票和研学活动，体验预约流程。','Browse tickets and hands-on workshops and try the booking flow.','mobile',2)
) AS features(app,zh,en,detail_zh,detail_en,icon,position) ON name_zh=app;
