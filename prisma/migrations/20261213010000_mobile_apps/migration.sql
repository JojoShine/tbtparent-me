-- Split the published collection without changing the original project or its assets.
WITH apps(slug, zh, en, summary_zh, summary_en, features) AS (VALUES
  ('library', '图书馆服务', 'Library', '查询馆藏、续借图书和预约座位', 'Search the catalog, renew books and reserve seats',
   ARRAY[['馆藏查询','Catalog','检索图书，查看馆藏位置和借阅状态。','Find books and check their location and availability.'],
         ['借阅管理','Loans','查看在借图书，办理续借或预约。','Review, renew or reserve books.'],
         ['座位预约','Seats','选择馆舍和时段，预约阅读座位。','Pick a branch and time to reserve a seat.'],
         ['阅读活动','Events','浏览阅读活动，查看消息和阅读计划。','Explore events, messages and reading plans.']]),
  ('quiz', '通用答题', 'Quiz', '参与主题答题，查看解析与排行', 'Join quizzes, review answers and check rankings',
   ARRAY[['活动大厅','Challenges','按活动状态筛选，查看题量和答题时限。','Filter by status and check quiz length and time limits.'],
         ['在线作答','Questions','支持单选、多选和判断题。','Answer single choice, multiple choice and true or false questions.'],
         ['答案解析','Feedback','查看判题结果和答案说明。','See results and explanations for each answer.'],
         ['成绩回顾','Results','回顾参与记录、成绩和排行榜。','Review attempts, scores and leaderboards.']]),
  ('green-points', '积分商城', 'Points Store', '签到赚积分，兑换好礼和城市权益', 'Collect points and redeem local rewards',
   ARRAY[['签到任务','Check-in','每日签到，查看任务和积分明细。','Check in and track tasks and point balances.'],
         ['积分兑换','Rewards','使用积分兑换商品和城市权益。','Redeem points for products and local benefits.'],
         ['订单管理','Orders','查看优惠券、订单和收货地址。','Manage coupons, orders and delivery addresses.']]),
  ('coupon', '消费券', 'Vouchers', '领取消费券，查询适用商户和核销记录', 'Claim vouchers and find participating stores',
   ARRAY[['活动领券','Offers','浏览消费券活动，领取可用券包。','Browse offers and claim available vouchers.'],
         ['个人券包','Wallet','查看使用规则和适用商户。','See redemption rules and participating stores.'],
         ['商户核销','Redemption','支持扫码、手动核销和记录查询。','Scan codes, enter vouchers manually and review redemptions.']]),
  ('enrollment', '招生报名', 'School Enrollment', '查询学校、填写报名资料和跟踪审核进度', 'Find schools, apply and track enrollment',
   ARRAY[['政策查询','School finder','查询招生政策和学校信息。','Look up admission policies and school details.'],
         ['在线报名','Application','分步填报入学信息，提交报名材料。','Complete the application and upload documents.'],
         ['进度查询','Progress','查看报名记录、审核状态及结果。','Track submissions, reviews and decisions.']]),
  ('policy-match', '政策智能匹配', 'Policy Match', '匹配个人与企业政策，查看申报条件', 'Find relevant policies and check eligibility',
   ARRAY[['智能匹配','Matching','根据个人或企业信息推荐政策。','Match policies to a personal or business profile.'],
         ['条件对比','Eligibility','查看匹配原因，收藏和比较政策。','Review eligibility, save and compare policies.'],
         ['申报办理','Applications','查看办理指南，模拟提交材料并跟踪进度。','Read guides, simulate an application and track its progress.']])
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
