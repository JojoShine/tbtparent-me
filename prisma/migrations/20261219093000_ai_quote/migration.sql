WITH inserted AS (
  INSERT INTO "Project" (name_zh, name_en, description_zh, description_en, tags_zh, tags_en,
    deadline_zh, deadline_en, link, mobile_url, project_type, status, category, "sortOrder", "createdAt", "updatedAt")
  SELECT 'AI智能报价', 'AI Quote', '说出项目需求，按业务功能、团队投入和硬件采购生成报价单',
    'Describe your project and quote features, team effort and hardware costs',
    ARRAY['移动应用','H5','AI','报价'], ARRAY['Mobile','H5','AI','Quoting'], '已完成', 'Completed', '',
    'https://tbtparent.me/app-portfolio/ai-quote', 'mobile', 'completed', 'mobile', "sortOrder", "createdAt", NOW()
  FROM "Project"
  WHERE name_en = 'app-portfolio' AND deleted_at IS NULL
    AND NOT EXISTS (SELECT 1 FROM "Project" WHERE rtrim(mobile_url, '/') = 'https://tbtparent.me/app-portfolio/ai-quote')
  LIMIT 1
  RETURNING id
)
INSERT INTO "ProjectCapability" ("projectId", title_zh, title_en, description_zh, description_en, icon, "sortOrder", "updatedAt")
SELECT id, zh, en, detail_zh, detail_en, icon, position, NOW()
FROM inserted CROSS JOIN (VALUES
  ('需求梳理','Requirements','用语音、文字或附件描述需求，随时按已确认的范围报价。','Describe requirements by voice, text or file. Quote confirmed features at any point.','mobile',0),
  ('分项核价','Itemized costs','按功能核算人天和 AI 辅助节省的工时，单独列出硬件采购费用。','Estimate labor by feature, adjust for AI assistance and list hardware separately.','layers',1),
  ('导出与分享','Export and share','导出长图、PDF 或 Excel，分享指定版本并收集客户反馈。','Export an image, PDF or Excel file, share a version and collect feedback.','workflow',2)
) AS features(zh, en, detail_zh, detail_en, icon, position);
