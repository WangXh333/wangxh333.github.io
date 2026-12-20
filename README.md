# WangXh333 的个人主页

这是通过 GitHub Pages 发布的个人主页站点。

- 主页面：`index.html`
- 样式：`style.css`
- 实时视频观看页：`live/index.html`（地址 `https://wangxh333.github.io/live/`）
- 实时视频推流页：`live/push.html`（地址 `https://wangxh333.github.io/live/push.html`）
- 实时视频脚本与样式：`live/live.js`、`live/live.css`

实时视频页面通过公开的 Jitsi Meet（meet.jit.si）WebRTC 房间实现，房间码放在链接的 `#room=` 后面，不会提交到仓库；观看页和推流页进入同一房间即可看到实时画面。公开的 meet.jit.si 单场会议有 95 分钟时长限制，并且依赖公共服务器，网络不稳定时请换用其他方案。

修改 `index.html`、`style.css` 或 `live/` 下的文件后提交到 `main` 分支，GitHub Pages 会自动更新。
