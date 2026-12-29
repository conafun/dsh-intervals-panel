# 骑行课程库（本地）

这里是「训练与教练」插件的新课程库，也是以后给 Android 骑行训练 APK 复用的数据源。
数据来自 CyclingHub 公开课表页 <https://hub.cycline.top/library> 的一次性快照（2026-12-29，956 门课）。

## 目录结构

| 路径 | 用途 |
|---|---|
| `source/` | 网站公开索引和 6 个详情分片的原始快照，只读归档，便于追溯/重新归一化 |
| `normalized/catalog.json` | 给界面和移动端列表使用的摘要（名称、说明、分类、标签、时长、NP%、预览曲线） |
| `normalized/courses.json` | 完整通用课程集合 `cycling-course-collection/v1` |
| `custom/` | 本地编辑版或自建课程，一个可编辑的本地版本一个文件；不会修改 `normalized/` 或 `source/` |
| `sync-state.json` | 每门课同步到 iGPSPORT 的记录：iGPSPORT workoutId、内容指纹、同步时间 |
| `exports/cycling-courses-portable.json` | 插件中「导出通用 JSON」生成的便携包，已合并本地编辑版 |
| `course.schema.json` | `cycling-course-collection/v1` 的 JSON Schema |

## 通用课程格式 `cycling-course-collection/v1`

顶层：`schema`、`generatedAt`、`source`、`taxonomy`、`count`、`courses[]`。
每门课程：

```json
{
  "formatVersion": 1,
  "id": "Sweet_Spot_20min",
  "name": "紧凑甜区 25m · 高效巡航",
  "description": "2x6min at 90% FTP with 3min recovery",
  "category": "sweetspot",
  "tags": ["sweetspot"],
  "intensityTags": [],
  "author": "",
  "sportType": "bike",
  "durationSeconds": 1500,
  "normalizedPowerFtpPercent": 78.7,
  "blocks": [
    { "type": "warmup", "durationSeconds": 300, "ftpPercentStart": 50, "ftpPercentEnd": 70, "ftpPercentAvg": 60 },
    { "type": "steady", "durationSeconds": 360, "ftpPercentStart": 90, "ftpPercentEnd": 90, "ftpPercentAvg": 90 }
  ]
}
```

### 字段约定

- **全部功率均为 `%FTP` 数值**：`90` 就是 90% FTP，不是 0–1 的小数。Android 端用 `功率 = FTP × ftpPercent / 100`。
- `durationSeconds`：秒。课程的 `durationSeconds` 等于所有 `blocks[].durationSeconds` 的总和。
- `blocks`：按骑行顺序排列的完整展开步骤，不依赖接口/插件代码即可直接播放或画图。
  - `type`: `warmup` 热身、`steady` 稳态、`ramp` 渐进、`cooldown` 冷身、`free` 自由骑。
  - `ftpPercentStart` / `ftpPercentEnd`: 该段起始/结束目标（%FTP）。稳态段两者相等；渐进段表示从 start 到 end 的线性渐进。
  - `ftpPercentAvg`: `(start + end) / 2`，保存时自动计算。
  - `free`: 没有功率目标，只有时长。
- `normalizedPowerFtpPercent`：课程预计 NP（%FTP），用于强度筛选和估算训练压力。
- `category`：主训练类型：`recovery`, `endurance`, `tempo`, `sweetspot`, `threshold`, `vo2max`, `anaerobic`, `sprint`, `test` 等。
- `tags` / `intensityTags`：源网站的标签与强度标签，保留用于更细筛选。
- **筛选口径（与源网页一致）**：
  - 时长：`<60m`、`60–90m`、`90–120m`、`120m+`
  - 强度：轻松（NP <55% FTP）、中等（55–<85%）、高强度（≥85%）
  - 类型：`category` 与 `tags` 的并集
- `custom/<文件名>.json` 是覆盖层：其中的课程和 `normalized/courses.json` 同 `id` 时，界面与导出优先使用 custom 版本；自建课程只存在 custom 中。
- `sync-state.json` 仅记录本机同步状态，不属于通用课程格式，可以在给 Android 的导出包中忽略。

## 给 Android 的建议

1. 直接读取 `exports/cycling-courses-portable.json`（或运行时从插件导出），它是一个自包含的 `courses[]` 数组。
2. 用 `blocks` 展开的步骤直接渲染/执行或转换成 ZWO；`ftpPercentStart/End` 已经是 `%FTP`，无需了解 iGPSPORT。
3. 保留 `formatVersion`/`schema` 以兼容以后字段扩展；新增字段只做向后兼容追加。
4. 需要稳定 ID 做进度/收藏/同步映射时使用 `course.id`，不要用名称。
