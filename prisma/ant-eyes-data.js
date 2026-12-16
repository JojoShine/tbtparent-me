export const antEyesProjectData = {
  name_zh: 'ant-eyes',
  name_en: 'ant-eyes',
  description_zh: '在 Linux 终端里巡检服务器、跟着向导排查故障，或部署单机中间件。用完即退出，无需常驻进程或额外的管理端口。',
  description_en: 'Inspect a Linux server, troubleshoot problems step by step and deploy middleware from the terminal. No background agent or management port required.',
  tags_zh: ['Linux 运维', '命令行', '故障排查', 'Docker Compose'],
  tags_en: ['Linux Operations', 'CLI', 'Troubleshooting', 'Docker Compose'],
  deadline_zh: 'v4.0.0',
  deadline_en: 'v4.0.0',
  link: '',
  pc_url: 'https://www.npmjs.com/package/ant-eyes',
  category: 'security',
  project_type: 'pc',
  status: 'in_progress',
  content_zh: `## 系统巡检

服务器突然变慢时，运行 **ant-eyes sys status** 就能一起查看系统负载、内存、磁盘和进程。比如磁盘还有空间却写不进文件，可以对照 inode 使用率，判断文件数量是否已达上限。

## 故障排查

运行 **ant-eyes guide**，从五种常见故障中选择现场遇到的症状。例如服务启动后仍然连不上，向导会依次检查进程监听的地址、主机防火墙规则和网络连通性，帮助判断问题出在哪一步。

## 安全运维

在终端管理防火墙与访问白名单，检查本机证书何时到期。远程维护时，可以先用 **--dry-run** 预览变更。配置白名单时，工具还会检查新规则是否会阻断当前 SSH 连接。

## 中间件部署

通过 Docker Compose 在单台服务器上部署 Redis、PostgreSQL、RabbitMQ 等服务。部署后可以查看实例和日志，或直接使用生成的 Compose 文件维护服务。

## 离线使用与脚本集成

内网服务器可以通过离线包安装。临时排查时直接运行 **ant-eyes** 打开交互向导，定期巡检时可用 **--json** 把结果交给脚本处理。`,
  content_en: `## System inspection

When a server slows down, **ant-eyes sys status** shows load, memory, disk usage and processes together. If writes fail despite free disk space, check inode usage to see whether the file system has run out of entries.

## Guided troubleshooting

Run **ant-eyes guide** and choose one of five scenarios. For a service that starts but remains unreachable, the guide checks the listening address, host firewall rules and network connectivity in sequence.

## Security operations

Manage firewall rules and allowlists, and check when local certificates expire. Preview changes with **--dry-run**. When you edit an allowlist remotely, ant-eyes checks whether the new rules would block your current SSH session.

## Middleware deployment

Deploy Redis, PostgreSQL, RabbitMQ and other services on one host with Docker Compose. Inspect instances and logs from the terminal or maintain the services directly through the generated Compose files.

## Offline use and scripting

Use an offline bundle to install ant-eyes on an isolated server. Run **ant-eyes** for the interactive menu or pass **--json** to feed inspection results into a scheduled script.`,
}
