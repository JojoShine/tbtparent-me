export const taskSpriteProjectData = {
  name_zh: 'Task Sprite',
  name_en: 'Task Sprite',
  description_zh: '陪你推进工作的像素桌宠。用项目标签归拢任务，在资料库关联、预览和交付文件，把待办和成果都放在桌边。支持 macOS 与 Windows。',
  description_en: 'A pixel desktop companion for your work. Group tasks with project tags, then link, preview, and share files from the library. For macOS and Windows.',
  tags_zh: ['项目关联', '资料库', '像素桌宠', '任务管理', 'macOS / Windows'],
  tags_en: ['Project Tags', 'File Library', 'Pixel Pet', 'Task Management', 'macOS / Windows'],
  deadline_zh: '已完成',
  deadline_en: 'Completed',
  link: 'https://tbtparent.me/task-sprite/',
  pc_url: 'https://tbtparent.me/task-sprite/',
  project_type: 'pc',
  status: 'completed',
  is_open_source: false,
  recent_focus: true,
  content_zh: `## 桌宠，也是任务伙伴

Task Sprite 是我开发的像素桌面任务伙伴。小精灵陪你推进待办，在休息时安静下来，也会在任务完成时为你庆祝。用项目标签归拢同一项目的待办，再把参考资料和交付文件关联到对应的任务。

## 项目关联

新建或编辑任务时，可以创建或复用项目标签，让同一项目的任务显示统一标记。项目标签支持 CSV 导出，开启微信小程序同步后也能在桌面和手机之间双向同步。

## 资料库

把文档、图片或 HTML 原型拖到桌宠底部的资料库入口即可上传。资料可按项目筛选，也可关联到具体任务，从任务面板直接打开。资料库支持预览 PDF、图片、表格、Markdown 和 HTML 原型，保留文件版本历史，也能为指定版本生成交付链接，方便对方查看你选定的那一版。

## 让事情一点点完成

新增和编辑任务，开始、暂停、继续或完成；同一工作区一次推进一项任务。托盘与浮动任务面板让待办随手可见，不必反复切换窗口。

工作时段内累计有效活动时间，暂停与非工作时段不计入；搭配任务提醒、免打扰和减少动态效果，让陪伴适应自己的节奏。

## 给桌面一点生命力

像素伙伴拥有待机、工作、休息、提醒、庆祝和互动动作。可以选择不同伙伴与界面皮肤，让桌宠、任务面板和气泡保持一致的风格。

## 本地使用与跨端同步

支持 macOS 与 Windows。基础任务、提醒、工作时段计时和 CSV 导出免费使用，任务默认保存在本机。激活授权后可使用扩展装扮、微信小程序同步和资料库。资料库可使用默认云空间，也可以配置自有阿里云 OSS。

## 使用与下载

可通过[官网](https://tbtparent.me/task-sprite/)查看介绍与当前可用下载。

封面为基于现有像素伙伴生成的概念插画，界面以实际版本为准。`,
  content_en: `## A desktop pet with a purpose

Task Sprite is a pixel desktop task companion I developed. The sprite keeps you company while you work, rests when you do, and celebrates completed tasks. Use project tags to group related work, then link reference material and deliverables to the tasks they belong to.

## Organize tasks by project

Create or reuse a project tag when editing a task so related tasks carry the same label. Project tags are included in CSV exports and sync both ways between the desktop app and the WeChat mini program when sync is enabled.

## Keep files with their tasks

Drop a document, image, or HTML prototype onto the library shortcut below the desktop pet to upload it. Filter files by project, link them to a specific task, and open them from the task panel. Preview PDFs, images, spreadsheets, Markdown, and HTML prototypes, browse earlier versions, and share a delivery link pinned to the exact version you choose.

## Make progress, one task at a time

Create and edit tasks, then start, pause, resume, or complete them. Each workspace keeps one task active at a time. A tray menu and floating task panel keep everyday work within reach.

Track active time during working hours, excluding pauses and time outside the schedule. Reminders, do-not-disturb settings, and reduced motion let the companion fit your rhythm.

## Bring your desktop to life

Pixel companions have idle, working, resting, reminder, celebration, and interaction animations. Choose companions and interface skins to give the pet, task panel, and speech bubbles a consistent look.

## Local tasks and cross-device sync

Available for macOS and Windows. Basic tasks, reminders, working-hours tracking, and CSV export are free, with tasks stored locally by default. An active license unlocks extra appearances, WeChat mini program sync, and the file library. The library supports the default cloud storage service or your own Alibaba Cloud OSS bucket.

## Access and downloads

Visit the [official website](https://tbtparent.me/task-sprite/) for details and currently available downloads.

The cover is a generated concept illustration based on the existing pixel companion; the actual interface may differ.`,
}

export const taskSpriteCapabilities = [
  {
    title_zh: '项目关联',
    title_en: 'Project Tags',
    description_zh: '用可复用的项目标签标记同一项目的任务，支持 CSV 导出和微信小程序双向同步。',
    description_en: 'Group related tasks with reusable project tags that carry through to CSV exports and WeChat sync.',
    icon: 'layers',
  },
  {
    title_zh: '任务资料库',
    title_en: 'Task File Library',
    description_zh: '按项目整理文件并关联任务，预览多种格式、查看版本历史，还能分享指定版本。',
    description_en: 'Organize files by project, link them to tasks, preview multiple formats, and share a specific version.',
    icon: 'database',
  },
]
