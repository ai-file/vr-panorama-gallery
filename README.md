# 环景 · 360° 全景图库

静态 360° 图片图库。分享图库内任一照片的查看链接，收件人打开页面就会进入该照片的交互式全景。桌面使用鼠标拖动，手机使用触屏拖动，支持沉浸式 WebXR 的头显可通过画面中的 VR 按钮进入头显模式。浏览器要求用户主动点击按钮才可开启沉浸模式。

## 添加与分享

1. 将 2∶1 的等距柱状全景 JPG、PNG 或 WebP 上传至 `panoramas/`。
2. 在 `panoramas.json` 中添加该图片，使用唯一且稳定的 `id`：

   ```json
   {"id":"lake","title":"湖畔","src":"panoramas/lake.jpg"}
   ```

3. GitHub Pages 部署后，打开图库、选择照片，再点击「复制分享链接」。链接形如 `?p=lake`。
4. 「打开本地图」可在当前浏览器临时预览。文件保留在设备上。需要分享时，先将照片添加到图库。

示例全景取自 [A-Frame 360° Gallery](https://aframe.io/aframe/examples/boilerplate/360-image-gallery/)。如果使用外部图源，采用允许跨域读取的 HTTPS 图片地址。

## 部署

在 GitHub 仓库的 **Settings → Pages** 中选择 **Deploy from a branch**，使用 `main` 分支的 `/(root)`。将 Pages 页面提供的 HTTPS 地址用于分享。

本地可在目录中运行 `python3 -m http.server 8000`，再打开 `http://localhost:8000/`。
