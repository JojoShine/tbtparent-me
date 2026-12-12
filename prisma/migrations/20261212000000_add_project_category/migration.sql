BEGIN;

ALTER TABLE "Project" ADD COLUMN "category" TEXT NOT NULL DEFAULT 'other';

-- Preserve the existing catalog groups when moving them into project records.
WITH project_names AS (
  SELECT "id", ARRAY[
    regexp_replace(lower("name_zh"), '[[:space:]_-]+', '', 'g'),
    regexp_replace(lower("name_en"), '[[:space:]_-]+', '', 'g')
  ] AS names
  FROM "Project"
)
UPDATE "Project" AS project
SET "category" = CASE
  WHEN project_names.names && ARRAY['lockora', 'passwordmanager', 'inkflow', 'aroundme'] THEN 'personal'
  WHEN project_names.names && ARRAY['flowcraft', 'owl', 'customapp', 'customwechatapp', 'appportfolio', 'taskhub'] THEN 'development'
  WHEN project_names.names && ARRAY['datamesh', '轻问', 'qingwen', 'commonrag'] THEN 'data'
  WHEN project_names.names && ARRAY['selfguard', 'anteyes', 'ocula'] THEN 'security'
  ELSE 'other'
END
FROM project_names
WHERE project."id" = project_names."id";

COMMIT;
