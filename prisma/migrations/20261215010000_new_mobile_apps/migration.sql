UPDATE "Project" SET name_zh = '消费券-专项场景', name_en = 'Campaign Vouchers', "updatedAt" = NOW()
WHERE rtrim(mobile_url, '/') = 'https://tbtparent.me/app-portfolio/coupon'
  AND name_zh = '消费券' AND name_en = 'Vouchers' AND deleted_at IS NULL;

WITH apps(slug, zh, en, summary_zh, summary_en, features) AS (VALUES
  ('city-coupon', '消费券-通用场景', 'City Vouchers', '分时领券，查找商户并到店用券', 'Claim city vouchers and find participating stores',
   ARRAY[['分时领券','Timed releases','查看每日场次，设置开抢提醒。','Check release times and set reminders.'],
         ['商户查询','Nearby stores','按分类和距离查找适用商户。','Find stores by category and distance.'],
         ['到店用券','Voucher wallet','查看券包、出示券码并查询使用记录。','Show a voucher code and check redemption history.']]),
  ('home-service', '橙邻到家', 'Chenglin Home Services', '挑选服务人员，预约上门服务', 'Choose a provider and book a home service',
   ARRAY[['选择服务','Services','浏览保洁、家电清洗和收纳等服务。','Browse cleaning, appliance care and organizing services.'],
         ['预约上门','Booking','查看人员评价，选择地址与上门时间。','Compare reviews and choose an address and time.'],
         ['订单管理','Orders','跟踪服务进度，提交评价或申请售后。','Track progress, leave reviews and request support.']]),
  ('mahjong', '雀喜自助麻将', 'Quexi Mahjong', '预约麻将包间，到店开门与续时', 'Reserve a mahjong room and extend your stay',
   ARRAY[['挑选包间','Rooms','查看门店、包间设施和小时价格。','Compare rooms, amenities and hourly rates.'],
         ['预约时段','Reservations','选择可用时段和时长，核对费用。','Choose a time and duration and review the total.'],
         ['自助使用','Self-service','在订单中体验模拟开门、倒计时和续时。','Try simulated door access, check time remaining and extend a booking.']])
), inserted AS (
  INSERT INTO "Project" (name_zh, name_en, description_zh, description_en, tags_zh, tags_en,
    deadline_zh, deadline_en, link, mobile_url, project_type, status, category, "sortOrder", "createdAt", "updatedAt")
  SELECT a.zh, a.en, a.summary_zh, a.summary_en, ARRAY['移动应用','H5'], ARRAY['Mobile','H5'],
    '已完成', 'Completed', '', 'https://tbtparent.me/app-portfolio/' || a.slug,
    'mobile', 'completed', 'mobile', p."sortOrder", p."createdAt", NOW()
  FROM apps a CROSS JOIN (
    SELECT "sortOrder", "createdAt" FROM "Project" WHERE name_en = 'app-portfolio' AND deleted_at IS NULL LIMIT 1
  ) p
  WHERE NOT EXISTS (SELECT 1 FROM "Project" WHERE rtrim(mobile_url, '/') = 'https://tbtparent.me/app-portfolio/' || a.slug)
  RETURNING id, mobile_url
)
INSERT INTO "ProjectCapability" ("projectId", title_zh, title_en, description_zh, description_en, icon, "sortOrder", "updatedAt")
SELECT p.id, a.features[i][1], a.features[i][2], a.features[i][3], a.features[i][4],
  (ARRAY['layers','mobile','workflow','database'])[i], i - 1, NOW()
FROM inserted p JOIN apps a ON p.mobile_url = 'https://tbtparent.me/app-portfolio/' || a.slug
CROSS JOIN LATERAL generate_subscripts(a.features, 1) i;
