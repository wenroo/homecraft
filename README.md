# 家装方案预览

## 运行

需要 Node.js 20.19+ 或 22.12+，浏览器需要支持 WebGL 2。

```sh
npm ci
npm run dev
```

在浏览器打开 [本地全屋预览](http://localhost:5173/#home)，并保持开发服务运行。Vite 会自动监听改动并刷新页面。依赖已安装时，每次只需运行 `npm run dev`。

运行 `npm run build` 生成 `dist/`，可托管到静态站点，或用 `npm run preview` 本地验证。旧地址 `1_1_3d.html` 会跳转到淋浴区。开发和生产页面均通过 HTTP 打开，构建后的静态文件无需访问 CDN。

## 服务器部署与 iPad

1. 在本地或构建机运行 `npm ci && npm run build`。
2. 将 `dist/` 内的 `index.html`、`1_1_3d.html`、`assets/` 和施工资料的 `construction-files.php` 上传到已有 HTTPS 站点下的 `homecraft/`。各场景通过 URL 的 `#` 片段切换。
3. 如果发布到 `/homecraft/`，iPad Safari 打开 `https://你的域名/homecraft/#home`。也可以收藏 `#bathroom`、`#shower` 或 `#ceiling` 的直达地址。建议使用当前版本的 iPadOS Safari，生产构建目标包含 Safari 16.4。

用一根手指转动，双指捏合缩放，双指拖动平移。紧凑布局下点击「参数与尺寸」展开设置，收起后可继续操作模型。导出对比图时先生成，再点「保存 PNG」。

### 从 GitHub 更新服务器

服务器从 `deploy` 分支读取已构建的静态网页。首次在 Drupal 的公开目录之外克隆一次。

```sh
git clone --branch deploy --single-branch https://github.com/wenroo/homecraft.git ~/homecraft-deploy
```

首次部署和后续更新都使用同一条命令。将末尾路径换成服务器上现有的 `homecraft` 目录。

```sh
cd ~/homecraft-deploy && git pull --ff-only && sh publish.sh "$HOME/juniorgrade3/web/homecraft"
```

发布命令使用 Git 和 Shell，施工资料由 Drupal 所在站点的 PHP 服务提供。发布时先复制资源，再更新网页入口。

源码更新后，在开发机的 Git 检出目录运行 `npm ci && npm run release`，即可构建并更新 GitHub 的 `deploy` 分支。开发机需要 Node.js 和该仓库的推送权限。也可以在具备 Node.js 的服务器上从源码运行 `npm run deploy -- /网站目录/homecraft`。

## 施工资料

「施工资料」输入共享口令后打开清单、工作表和 PDF。切到其他菜单时锁定，返回需要重新输入口令。服务端对清单和每份文件都验证浏览器会话。资料和口令文件独立于 GitHub。

- 本地把资料包放在项目的 `documents/`，口令单独写在 `documents/.pin`。Vite 开发及预览服务提供验证。
- Drupal 站点首次启用时，把原来的 `~/juniorgrade3/web/homecraft/documents` 移到 `~/juniorgrade3/homecraft-documents`。如果资料尚未上传，直接上传到后者。把口令单独写入该目录的 `.pin`，让 PHP 服务账户有读取权限。保留原清单 `index.json` 和对应文件名。
- 站点需通过 HTTPS 提供页面，并让现有 PHP 服务执行 `/homecraft/construction-files.php`。用未登录窗口检查原 `/homecraft/documents/` 链接已失效，直接请求 `/homecraft/construction-files.php?file=lighting-final.pdf` 返回 401，再从「施工资料」验证口令和 PDF 预览。

## 全屋模型

[plan.js](assets/scenes/home/plan.js) 记录了根据墙体定位图 P-01 转录的底板外轮廓、墙段、洞口、梁和分区定位。坐标单位为毫米，X 向东，Z 向南。图纸标注的 8914 × 11112 mm 是平面基准跨度，包含外墙后的模型外包尺寸有所不同。

进入总览后可在鸟瞰和北向俯视之间切换，从参数面板进入各分区，或查看完整墙高及梁位。已注册详情的分区沿用场景名称，其余分区按方位命名。墙高暂取 2800 mm，门洞高暂取 2100 mm。窗洞标高和少数未标注的平面边线集中在同一文件，实测后可直接替换。

侧栏通过 [navigation.js](assets/scenes/navigation.js) 按全屋、区域和细节组织。既有的场景链接保持可用，细节视角也可直接收藏，如 `#cabinets/cabinet-wine`。部署包的脚本、贴图、样板和模型都由站点本地提供。参考照片保留在源文件中，构建版使用裁切和压缩后的 WebP 纹理。

照明参考资料见 [易来青空灯](https://page.yeelight.com/skylight.html)、[易来 190 mm 系列](https://sdj.alighting.com/Product/show/6655.html)、[D 系列筒射灯](https://en.yeelight.com/d-series-spotlight-downlight/) 和 [E20 磁吸格栅](https://cn.yeelight.com/zh_CN/pro-detail?id=49)。

详细场景可在场景目录声明 `overview: { region, load }`，按分区 ID 接入总览。总览生成详情链接，并按需调用预览模块的 `buildOverview(region)`。返回的 `walls` 替换分区 `draftWalls` 中登记的草图墙段，`contents` 加入摆位模型。粗略墙段保留为模块加载失败时的底图。

西侧卫生间的 B 墙窗和 C 墙门洞直接读取详图的洞口尺寸与边距。总览与详图共用 [tiling.js](assets/scenes/bathroom/tiling.js) 的墙地砖和排缝参数，俯视剖切时保留砖高，缩小预览时适度加粗分缝线。总览用 P-01 定位与邻室相接的墙线，内部摆位适配该分区的范围，精确的室内范围见卫生间详图。

[隐形门墙一体](http://localhost:5173/#hidden-door) 的外墙饰面以追加模型接入卫生间分区，门洞和开合方案与总览共用。[东侧入户](http://localhost:5173/#entry)采用深灰竖纹高门头防盗门，公共侧高 2100 mm、室内侧约 1950 mm，沿用 P-01 的 907 mm 门洞定位。室内周边橡木墙板到顶 2600 mm。总览与入户分栏使用同一防盗门模型。新增或细化分栏时同步总览，详见 [AGENTS.md](AGENTS.md)。

## 卫生间与瓷砖

[卫生间总览](http://localhost:5173/#bathroom) 按铺贴图第 1 页单独建立 1870 × 2195 mm 内部模型。全屋图继续使用 P-01 的定位，分区入口连到卫生间详情。局部空间、窗门和待复核尺寸位于 [bathroom/plan.js](assets/scenes/bathroom/plan.js)。

[淋浴区](http://localhost:5173/#shower) 和卫生间总览复用花洒、净距计算和当前方案。商家铺贴图用于参考分砖；以实砌 800 mm 为准，湿区与 D 墙左起默认按 600 + 200 mm 排砖。[瓷砖专栏](http://localhost:5173/#tiles) 可更换各面用砖和 D 墙排法。白桃、桂馥、半夏的砖面取自用户提供的色卡，由 [tiles/config.js](assets/scenes/tiles/config.js) 定义取样区域和默认值。D 墙和湿区地面默认半夏，其余墙地面默认桂馥，三个预览共用当前选择。

淋浴默认沛适飞 260 的 413 mm 款。方形地漏按当前顶喷中心投影预览，回字形线条表示裁砖构图。可切换左侧壁龛，暂按 120 mm 完成面净深示意。地漏尺寸、管道定位及壁龛净空以现场复核为准。

## 对比两个方案

1. 设置花洒、管位、瓷砖和颜色，点击 **设为方案 A**。
2. 调整到第二个方案，选择希望出现在导出图里的视角。
3. 点击 **导出 A/B 对比图**。两栏按相同视角渲染。淋浴区附上管位、净距和预警，瓷砖专栏附上型号和铺法。

方案 A 保存在当前页面会话中，刷新后需重新设定。尺寸以完成面为基准。花洒几何用于方案展示，施工前以现场实测和产品安装图为准。

## 增加场景

- 在 `assets/scenes/` 下为新空间建立目录。模型、纹理图片和现场照片可与该场景放在一起。
- 在 [catalog.js](assets/scenes/catalog.js) 注册场景的 `id`、空间名称、标题、说明和动态加载函数。侧栏和 `#场景-id` 入口由这份目录生成。
- 场景模块导出 `mount({ viewport, panel, viewButtons })`，返回带 `dispose()` 的对象。需要对比图时，再返回 `getOptions()` 和 `captureComparison(reference)`。后者返回 A/B 两项，每项包括 `image` 和用于图注的 `lines`。
- [淋浴区配置](assets/scenes/shower/config.js) 集中维护毫米值、型号、铺法和尺寸计算。[公共视图](assets/shared/viewer.js) 统一处理相机、画布尺寸、渲染和资源清理。
