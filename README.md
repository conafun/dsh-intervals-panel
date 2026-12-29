# Intervals Sync panel

## 从 GitHub 恢复（Windows / DSH 桌面版）

本仓库是「训练与教练」插件的完整备份，**课程库也一并内置**在
`course-library/`，因此只需克隆本仓库即可恢复插件和 956 门课程。体积较大的
Android 便携导出 JSON 属于可再生成文件，不纳入 Git；恢复后在课程库点
「导出通用 JSON」即可重新生成。

```powershell
git clone https://github.com/conafun/dsh-intervals-panel.git F:\DeepseekHarness\dsh-intervals-panel
```

然后使用 DSH 桌面版自带的 CLI 以本地目录方式重新装入 `desktop` profile：

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" `
  plugin --profile desktop add F:\DeepseekHarness\dsh-intervals-panel
```

如果遇到 `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION`，在项目路径前加上
`--config.minimumReleaseAge=0` 再执行。安装后重启 DSH，侧边栏会出现
「训练与教练」。**账号凭据不在仓库中**，需要重新填写 iGPSPORT 和
intervals.icu 的登录信息；课程库修改与同步状态保留在 `course-library/`
中，若本机已有外部 `..\cycling-course-library`，插件仍会优先使用外部目录，
也可以用 `CYCLING_COURSE_LIBRARY_DIR` 指定其他位置。

## 功能

A DeepSeek Harness bundle that adds a **训练与教练 / Training & coach** entry to
the left sidebar. It connects iGPSPORT and intervals.icu, syncs riding activities,
structured cycling workouts from a chosen folder in the intervals.icu workout
library, and training thresholds/zones, and lets the configured DSH model act
as an AI road-cycling coach using recent intervals.icu data.

The coach model is switchable between the profile default and any
OpenAI-compatible API (Xiaomi MiMo official/Token Plan endpoints are prefilled)
from the **Coach model** card in the AI coach tab.

The AI coach tab is a persistent chat: quick-action chips and free-form
questions share one conversation thread, and every turn includes the earlier
conversation as context.

Any assistant answer can be previewed and then synced to the intervals.icu
calendar with its **Sync to calendar** button, using the saved intervals.icu
API key. The preview lets the rider change each session's date, start time,
type, duration, name and content before confirming. A sync bar below the chat
keeps the action visible after a new answer is generated.

Structured cycling sessions are written as native intervals.icu workout text
(including repeats and %FTP/watt/zone targets), so intervals.icu builds a real
structured workout. Strength sessions keep the line-by-line text format.

The training-sync tab lists the folders in the athlete's intervals.icu workout
library. **Upload library workouts** sends the structured cycling workouts in
the selected folder directly to iGPSPORT custom workouts (the app's **My
workouts** area), without adding them to the calendar first. Calendar events
created by the AI coach are a separate flow and are not read by this upload.

The panel uses the Host plugin's authenticated `/intervalssync-api` routes and
stores credentials as a DSH credential record. See [docs/DETAIL.md](docs/DETAIL.md)
for the user-visible capabilities and limitations.

## Offline cycling course library

The **课程库 / Courses** tab is a local library of 956 CyclingHub public cycling
workouts. It is a one-time snapshot stored in the bundled `course-library/`
folder. An external sibling `../cycling-course-library` takes precedence when
present (`CYCLING_COURSE_LIBRARY_DIR` can override either):

- filter/search by duration, normalized-power intensity band, type/tags;
- preview every structured `%FTP` profile;
- edit metadata and blocks in the UI (local `custom/` overlay, source untouched);
- duplicate a course into a personal editable copy, or reset it to the original;
- single- or multi-select courses and upload them to iGPSPORT custom workouts
  (App → 我的课程), with update-in-place after edits;
- export a portable `cycling-course-collection/v1` JSON for an Android app.

The portable format and folder layout are documented in the course library's
`README.md`/`course.schema.json`; `tools/import-cyclinghub.mjs` re-runs the
one-time import without overwriting `custom/` or sync state. The generated
`exports/cycling-courses-portable.json` is intentionally ignored by Git and can
be recreated with **导出通用 JSON** in the course library.
