WITH inserted AS (
  INSERT INTO "Project" (name_zh, name_en, description_zh, description_en, tags_zh, tags_en,
    deadline_zh, deadline_en, link, mobile_url, project_type, status, category, "sortOrder", "createdAt", "updatedAt")
  SELECT '舞房预约', 'Zero Beat Dance Studio', '体验团课、私教预约、舞房租赁与会员卡管理',
    'Try class bookings, private lessons, studio rentals and dance passes',
    ARRAY['移动应用','H5','舞蹈'], ARRAY['Mobile','H5','Dance'], '已完成', 'Completed', '',
    'https://tbtparent.me/app-portfolio/dance-studio', 'mobile', 'completed', 'mobile', "sortOrder", "createdAt", NOW()
  FROM "Project"
  WHERE name_en = 'app-portfolio' AND deleted_at IS NULL
    AND NOT EXISTS (SELECT 1 FROM "Project" WHERE rtrim(mobile_url, '/') = 'https://tbtparent.me/app-portfolio/dance-studio')
  LIMIT 1
  RETURNING id
)
INSERT INTO "ProjectCapability" ("projectId", title_zh, title_en, description_zh, description_en, icon, "sortOrder", "updatedAt")
SELECT id, zh, en, detail_zh, detail_en, icon, position, NOW()
FROM inserted CROSS JOIN (VALUES
  ('团课与私教', 'Dance classes', '按舞种和教练选课，体验预约与候补。', 'Filter by style and coach, book a class or join the waitlist.', 'layers', 0),
  ('舞房租赁', 'Studio rentals', '查看教室和空闲时段，按小时预约。', 'Find a free time slot and reserve a room by the hour.', 'workflow', 1),
  ('会员卡', 'Dance passes', '比较次数与有效期，体验模拟购卡与签到。', 'Compare visit limits and validity, then try demo checkout and check-in.', 'mobile', 2)
) AS features(zh, en, detail_zh, detail_en, icon, position);
