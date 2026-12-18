WITH apps(slug, zh, en, intro, description, tag, label) AS (
  VALUES
    ('pet-service', '爪邻', 'Paw Neighbor', '为宠物预约洗护、上门喂养、寄养、遛狗和接送服务', 'Book grooming, feeding, boarding, dog walking and pet rides', '宠物', 'Pets'),
    ('sports', '动场', 'Dongchang Sports', '预订运动场地、发起约球、预约教练与报名赛事', 'Book courts, organize games, find coaches and enter tournaments', '体育', 'Sports')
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
  ('爪邻','宠物档案','Pet profiles','管理宠物资料和照护日历。','Manage pet profiles and care reminders.','layers',0),
  ('爪邻','服务预约','Bookings','按宠物需求挑选门店和照护师。','Choose a store or caregiver for each pet.','workflow',1),
  ('爪邻','照护记录','Care log','查看订单、服务进度与评价。','Track orders, service progress and reviews.','mobile',2),
  ('动场','场馆预订','Venues','查找附近场馆，选场地和时段。','Find nearby venues and book available slots.','layers',0),
  ('动场','组局约球','Games','发起球局，邀请球友并签到。','Organize games and check in with teammates.','workflow',1),
  ('动场','课程与赛事','Training and events','预约教练、练习课程和报名比赛。','Book coaching, practice and join tournaments.','mobile',2)
) AS features(app,zh,en,detail_zh,detail_en,icon,position) ON name_zh=app;
