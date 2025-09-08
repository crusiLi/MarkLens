// R2 直传（纯前端）固定配置
// 警告：以下配置包含凭据，前端打包后会暴露在客户端。
// 若应用将公开发布，请确保使用“桶作用域凭据（Bucket Scoped Tokens）”，并严格限制：
// - 仅允许 Object Write（可选：限制到特定前缀，如 images/）
// - 配置 R2 CORS 仅允许你的站点来源
// - 定期轮换凭据，监控写入操作
// 参考文档：https://developers.cloudflare.com/r2

export const R2_CONFIG = {
  // Cloudflare 账户 ID（在 Cloudflare 控制台右侧栏可见）
  accountId: '6fcba2aaa6084a323e4807f5b122f1ea',
  // R2 桶作用域访问密钥（Access Key ID / Secret Access Key）
  accessKeyId: 'Y2b945a6f96f016d1f59679c1a4eb81dc',
  secretAccessKey: 'd5ee023eb2dafb0fa40b368eb4a06a4b6024182ff663b5db5b4c28dccd57da7c',
  // R2 存储桶名称
  bucketName: 'marklens',
  // 可选：你的公开访问域名（自定义域指向 R2 或公开网关）。若留空则返回 R2 路径样式 URL。
  publicBaseUrl: 'https://marklens.lihaolin2006.top',
  // 可选：对象键前缀，用于将所有上传放入特定目录
  keyPrefix: 'images/',
} 