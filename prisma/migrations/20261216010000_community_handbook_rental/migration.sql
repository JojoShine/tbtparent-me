WITH apps(slug, zh, en, summary_zh, summary_en, features) AS (VALUES
  ('smart-community', '智慧社区', 'Smart Community', '物业报修、访客通行与邻里互动', 'Manage repairs, visitor access and neighborhood updates',
   ARRAY[['物业服务','Property services','提交报修、跟踪进度并查看物业账单。','Submit repairs, follow progress and view bills.'],
         ['访客通行','Visitor access','预约访客，查看通行凭证。','Schedule visits and view visitor passes.'],
         ['邻里圈','Community feed','浏览邻里动态和周边商户。','Explore local posts and businesses.']]),
  ('first-aid', '急救手册', 'First Aid Handbook', '按症状查找成人急救步骤与呼救指南', 'Find adult first aid instructions and emergency call guidance',
   ARRAY[['紧急速查','Quick reference','按症状或意外情况查找条目。','Look up a symptom or emergency.'],
         ['步骤朗读','Read aloud','听取现场处理步骤和注意事项。','Listen to instructions and precautions.'],
         ['资料来源','References','查看每个条目的参考资料和适用范围。','Review sources and the scope of each entry.']]),
  ('rental', '租房服务', 'Haian Rentals', '在海安找房、预约看房与体验在线签约', 'Explore rentals in Haian, arrange viewings and try a demo lease',
   ARRAY[['找房','Search','按位置、户型和预算筛选房源。','Filter homes by location, layout and budget.'],
         ['预约看房','Viewings','选择看房时段，管理预约。','Choose a time and manage appointments.'],
         ['租住服务','Tenant services','体验模拟签约、租金账单、报修与续租。','Try a demo lease, bills, repairs and renewals.']])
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
