# 阿里云部署

## 服务器准备

安装 Node.js 20 或更高版本、Nginx 和 Certbot。安全组只开放 22、80 和 443，API 的 8787 端口仅监听 `127.0.0.1`。

## 构建

```bash
cd /var/www/qimen
npm ci
npm run build
cp .env.example .env
```

编辑 `.env`，设置真实的 `ZHIPU_API_KEY` 和可用模型。密钥不要写入 Git、前端源码或 Nginx 配置。

## 启动 API

```bash
sudo cp deploy/qimen-api.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now qimen-api
curl http://127.0.0.1:8787/api/health
```

健康检查应返回 `{"ok":true}`。

## 配置域名与 HTTPS

将 `deploy/nginx.conf` 中的 `example.com` 和 `www.example.com` 替换为已备案域名，然后：

```bash
sudo cp deploy/nginx.conf /etc/nginx/conf.d/qimen.conf
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d example.com -d www.example.com
```

网站与 `/api/*` 使用同一域名，浏览器无需跨域配置。

## 更新与回滚

每次发布前保留上一版目录：

```bash
cp -a /var/www/qimen /var/www/qimen-backup-$(date +%Y%m%d%H%M)
```

更新后执行 `npm ci && npm run build`，再运行 `sudo systemctl restart qimen-api` 和 `sudo systemctl reload nginx`。若验证失败，将 Nginx root 与 systemd WorkingDirectory 指回上一版目录。
