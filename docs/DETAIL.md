# Intervals Sync panel

Adds a **训练与教练 / Training & coach** entry to the left sidebar. Open it to
connect iGPSPORT and intervals.icu once, run sync actions, or open the **AI
教练 / AI coach** tab for training, strength and recovery advice.

## Accounts

- **iGPSPORT** — sign in with the account name (email for the international
  region, phone number for China) and password. Choose the account region before
  connecting: international and China accounts use separate backends.
- **intervals.icu** — connect with an API key created under Settings → Developer.

Connecting verifies the credentials against the service before saving them.
Secrets are kept in the local DSH credential store; the page only ever receives
non-secret account labels (username, region, athlete name/id) and connection
state. Disconnecting removes the saved credentials for that service.

## Sync actions

- **Sync rides** — lists recent iGPSPORT activities, downloads their original
  FIT files, and uploads them to intervals.icu. Uploads use
  `igpsport_<rideId>` as the external id, so already-uploaded rides are skipped
  unless *Force re-upload* is enabled. Optionally sets the activity type on
  intervals.icu after a new upload. FIT files stay in memory and are not
  written to disk.
- **Upload library workouts** — lets the rider pick a folder from the
  intervals.icu workout library and creates its structured cycling workouts as
  iGPSPORT custom workouts (shown in the app's **My workouts** area). It reads
  the folder contents from `GET /api/v1/athlete/0/folders`; calendar events are
  not used by this upload. Only cycling types with structured `workout_doc`
  steps are uploaded. Existing uploads are skipped unless forced; workouts
  without structured steps are reported separately. Uploads are remembered by
  library workout id. On the first run after upgrading from the old
  calendar-based version, live iGPSPORT ids recorded by that version are
  matched to library courses by title so previously uploaded courses are reused
  instead of duplicated.
- **Sync thresholds & zones** — reads FTP, LTHR, max HR, power zones, HR zones,
  and athlete weight from the selected intervals.icu sport settings and writes
  them to the iGPSPORT profile (weight is rounded to whole kilograms).
- **Sync all** — runs the three actions above in sequence.

Each action runs in the background on the Host. The panel polls for progress and
shows a live log, result counters, completed threshold comparisons, and a short
history of recent runs. Only one sync job runs at a time.

## AI cycling coach

The **AI coach** tab needs only the intervals.icu connection. It reads data that
is already on intervals.icu — recent rides and strength sessions (including
strength descriptions with exercises/volume), athlete profile and ride settings,
load/fitness/form values, and available wellness entries — for a selectable
7–28 day window (default 14 days). It sends this data to the profile's default
DSH model and asks for road-cycling coaching with strength & conditioning and
recovery expertise.

The main surface is a chat panel. Four compact quick-action chips above the
conversation start a comprehensive analysis, a day-by-day training plan (7 or
14 days), a cycling-specific strength plan, or recovery guidance. Their reports
appear in the same conversation thread, so every follow-up question builds on
earlier reports and answers. The conversation keeps the last 20 messages in the
panel's local credential record and sends them as context on every turn;
**New chat** clears it. Optional context (available training time, equipment,
target events, injuries, fatigue) is included in the request. The layout keeps
model settings, data window/horizon, and notes compact so the chat stays the
primary work area. Previously saved one-click reports are imported into the
chat once on first load after the upgrade.

The coach does not parse FIT files or draw charts — the rider already has
intervals.icu for that. It uses the activity summaries, descriptions, load and
recovery values available from the intervals.icu API. Advice is a training
reference, not medical advice.

### Sync a coach plan to the intervals.icu calendar

Every assistant answer offers **Sync to calendar**. The Host asks the configured
coach model to extract the concrete, dated sessions from that answer, shows an
editable preview, and only writes to intervals.icu after the rider confirms.
Before confirming, the rider can change each session's date (today up to 365
days ahead), start time, activity type, duration, name and content. Full rest
days and old dates are skipped; strength sessions are stored as `WeightTraining`
events, and other activity types use Intervals.icu's own type names. For
structured cycling sessions with power/HR steps, the description is written as
native Intervals.icu workout text so intervals.icu can build the workout
structure (and the existing upload-to-iGPSPORT flow can use it too). Editing a
structured session's duration or content turns it into a plain-text session
with the rider's edited wording.

The chat prompt also tells the coach that the panel owns this sync action: the
model should not claim it lacks permission to write the calendar or ask for
manual copy-paste. Instead it should provide a dated final plan and point to
the always-visible sync bar below the conversation (and the per-answer
**Sync to calendar** button). The panel performs the actual write only after
the rider confirms the preview.

Plan extraction is anchored to the selected answer: only the rider's latest
request is sent as date/intent context, never earlier assistant plans, so a
final dated plan is not replaced by a similar session from an older message.
For non-structured events (notably strength sessions), single newlines in the
description are converted to Markdown hard breaks (two trailing spaces) because
intervals.icu collapses single line breaks in its description renderer; leading
Markdown bullet dashes are also changed to bullet characters so intervals.icu
does not parse exercise lines as workout steps. The description therefore keeps
one exercise per line in the calendar view.

For structured cycling plans the extractor emits per-step durations and targets
with explicit units. Percent-of-FTP targets, absolute watts, power zones (Z1–Z7)
and heart-rate zones are kept distinct; when the answer provides both %FTP and
watts, the %FTP target is used. Repeated sets are rendered with `Nx` plus step
lines. The resulting native Intervals.icu workout text is sent in the workout
description so intervals.icu parses it into a structured workout (with
`workout_doc` steps) instead of a plain note.

Writes use `POST /api/v1/athlete/{id}/events/bulk?upsert=true` with the saved
intervals.icu API key and a stable per-session `external_id` derived from the
chat answer and the session, so syncing the same answer again (even after
moving a session to another date) updates those sessions instead of duplicating
them. This feature needs an intervals.icu API key that can write the athlete's
calendar; 401/403 responses are reported in the preview. It does not delete
events or overwrite sessions that came from another answer.

### Coach model settings

The **教练模型 / Coach model** card lets the rider choose the model source:

- **DSH default** — the default model configured in the current Harness profile.
- **Custom API** — an OpenAI-compatible chat completions endpoint. The API base
  URL, model name and API key are saved in the panel's local credential record;
  the page only reports whether a key is configured and never returns the key.
  The default fields target Xiaomi MiMo: base URL
  `https://api.xiaomimimo.com/v1` and model `mimo-v2.6-pro` (other MiMo models
  such as `mimo-v2.6-flash` can be entered or picked from the suggestions).
  Token Plan base URLs and other OpenAI-compatible APIs can be entered instead.

For Xiaomi MiMo endpoints the request sends both `Authorization: Bearer` and
`api-key` headers, enables thinking, and uses `max_completion_tokens`. A full
`/chat/completions` endpoint is also accepted. Non-Xiaomi APIs fall back from
`max_completion_tokens` to `max_tokens` when a server rejects the newer field.

## Limitations

- iGPSPORT is the only activity source and the only zone-sync target in this
  panel; Bryton Active and Dropbox mirroring from the upstream project are not
  included.
- Workout upload is limited to cycling types and structured workouts.
- Activities flow from iGPSPORT to intervals.icu only; workouts, thresholds, and
  zones flow from intervals.icu to iGPSPORT only.
- Both services are accessed through unofficial/private APIs. Requests may fail
  when those APIs change, and syncing should be kept at a reasonable frequency.
- The panel requires the DSH credential service to store account credentials.
- The AI coach requires a default model configured in the current DSH profile
  (or a saved custom API model) and consumes model usage when generating advice.
  Its quality depends on the intervals.icu data present (for example, no power
  meter, missing HRV/sleep data, or incomplete RPE limits how precise the
  advice can be). API keys for custom models are stored only on this machine;
  the custom API is called directly from the Host, not through the DSH model
  services.

## Offline cycling course library

The **课程库 / Courses** tab reads a local, one-time snapshot of the public
CyclingHub catalogue (956 workouts), stored by default in
the plugin's bundled `course-library/` folder. A sibling
`../cycling-course-library` is preferred when present; override either with
`CYCLING_COURSE_LIBRARY_DIR`. No website account is needed and the original
site is never written to.

- Every course carries category, tags, intensity tags, duration,
  normalized-power `%FTP`, and fully expanded blocks with duration and
  `%FTP` start/end targets.
- The UI mirrors the source filter dimensions: duration (`<60m`, `60–90m`,
  `90–120m`, `120m+`), intensity (`<55%`, `55–<85%`, `≥85%` NP%FTP) and
  type/tags, plus text search and sorting.
- Editing happens in `custom/`: a local overlay shadows the normalized source
  course with the same id. The source snapshot is immutable; restoring removes
  the overlay, and duplicating creates a separate custom-only course.
- Selecting one or more courses and pressing **同步选中到 iGPSPORT** uploads
  them through the iGPSPORT custom-workout API into `我的课程`.
  `sync-state.json` stores the resulting iGPSPORT workout id and a content
  fingerprint: unchanged courses are skipped, edited courses update the same
  iGPSPORT workout, and the force option re-uploads even when unchanged.
- `exports/cycling-courses-portable.json` is a self-contained
  `cycling-course-collection/v1` export containing source + edits. The format
  uses percentages of FTP and has no DSH/iGPSPORT dependency; see the
  course-library `README.md` and `course.schema.json` for the Android contract.
