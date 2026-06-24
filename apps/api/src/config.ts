export const config = {
  port: Number(process.env.PORT ?? 8787),
  host: process.env.HOST ?? '127.0.0.1',
  zhipuApiKey: process.env.ZHIPU_API_KEY ?? '',
  zhipuModel: process.env.ZHIPU_MODEL ?? 'glm-4-flash',
  zhipuBaseUrl: process.env.ZHIPU_BASE_URL ?? 'https://open.bigmodel.cn/api/paas/v4',
  zhipuTimeoutMs: Number(process.env.ZHIPU_TIMEOUT_MS ?? 30000)
}
