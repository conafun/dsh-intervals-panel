/**
 * Host half of the Intervals Sync panel.
 *
 * Exposes a small authenticated HTTP API under /intervalssync-api for the
 * Client panel. Secrets live in the DSH credential store as a plugin grant
 * record; they are never returned to the browser or written to configuration.
 */

import { randomUUID } from 'node:crypto';
import {
  SyncError,
  ACTIVITY_TYPES,
  SPORTS,
  loginIgpsport,
  fetchAthlete,
  fetchAthleteFtp,
  listWorkoutFolders,
  syncActivities,
  uploadWorkouts,
  syncLibraryCourses,
  syncZones,
  setLocale,
} from './sync-core.js';
import { CourseStore, CourseStoreError } from './course-core.js';
import {
  generateCoachAdvice,
  generateCoachChatReply,
  extractCoachPlan,
  syncCoachPlanToIntervals,
} from './coach-core.js';

export const inject = ['webServer'];

const API_PREFIX = '/intervalssync-api';
const RECORD_KEY = 'intervalssync-panel/accounts';
const JOB_LABELS = {
  sync: '同步活动',
  workouts: '上传资料库课程',
  zones: '同步阈值与区间',
  all: '一键同步',
  courses: '同步课程到 iGPSPORT',
};
const JOB_LABELS_EN = {
  sync: 'Sync activities',
  workouts: 'Upload library workouts',
  zones: 'Sync thresholds and zones',
  all: 'Sync all',
  courses: 'Sync courses to iGPSPORT',
};
const DEFAULT_COACH_API_BASE_URL = 'https://api.xiaomimimo.com/v1';
const DEFAULT_COACH_API_MODEL = 'mimo-v2.6-pro';
const COACH_API_MODELS = [
  'mimo-v2.6-pro',
  'mimo-v2.6-flash',
  'mimo-v2.6-pro-ultraspeed',
  'mimo-v2.5-pro',
  'mimo-v2.5',
];
const MAX_COACH_CHAT_MESSAGES = 20;

let hostLocale = 'zh';

function applyLocale(locale) {
  hostLocale = String(locale || '').toLowerCase().startsWith('en') ? 'en' : 'zh';
  setLocale(hostLocale);
}

function tr(zh, en) {
  return hostLocale === 'en' ? en : zh;
}

function localIsoDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
}

function jobLabel(type) {
  return hostLocale === 'en' ? JOB_LABELS_EN[type] || type : JOB_LABELS[type] || type;
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function clampInt(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(number)));
}

function normalizeFolderId(value) {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return null;
  return Math.trunc(number);
}

function normalizeSettings(payload) {
  const raw = isObject(payload?.settings) ? payload.settings : {};
  return {
    maxActivities: clampInt(raw.maxActivities, 1, 50, 5),
    activityType: typeof raw.activityType === 'string' ? raw.activityType : '',
    workoutFolderId: normalizeFolderId(raw.workoutFolderId),
    sport: typeof raw.sport === 'string' && raw.sport.trim() ? raw.sport.trim() : 'Ride',
  };
}

function normalizeOptions(rawOptions, payload) {
  const raw = isObject(rawOptions) ? rawOptions : {};
  const settings = normalizeSettings(payload);
  const activityType =
    typeof raw.activityType === 'string' ? raw.activityType.trim() : settings.activityType;
  if (activityType && !ACTIVITY_TYPES.some(type => type.value === activityType)) {
    throw new SyncError(
      tr(`不支持的运动类型：${activityType}`, `Unsupported activity type: ${activityType}`),
    );
  }
  const sport =
    typeof raw.sport === 'string' && raw.sport.trim() ? raw.sport.trim() : settings.sport;
  if (!/^[A-Za-z0-9_ .-]{1,40}$/.test(sport)) {
    throw new SyncError(tr('运动类型名称格式不正确', 'The sport name is not valid'));
  }
  const forceAll = raw.forceResync === true;
  return {
    maxActivities: clampInt(raw.maxActivities ?? settings.maxActivities, 1, 50, 5),
    activityType,
    workoutFolderId: normalizeFolderId(raw.workoutFolderId ?? settings.workoutFolderId),
    sport,
    forceActivities: forceAll || raw.forceActivities === true,
    forceWorkouts: forceAll || raw.forceWorkouts === true,
  };
}

function hasProvider(payload, provider) {
  if (provider === 'igpsport') {
    return Boolean(payload?.igpsport?.username && payload?.igpsport?.password);
  }
  if (provider === 'intervals') return Boolean(payload?.intervals?.apiKey);
  return false;
}

function publicState(payload, jobs, activeJobId) {
  const safe = isObject(payload) ? payload : {};
  const igConnected = hasProvider(safe, 'igpsport');
  const intervalsConnected = hasProvider(safe, 'intervals');
  const recentJobs = [...jobs.values()]
    .sort((a, b) => b.startedAt - a.startedAt)
    .slice(0, 8)
    .map(jobView);
  return {
    ok: true,
    connected: { igpsport: igConnected, intervals: intervalsConnected },
    accounts: {
      igpsport: igConnected
        ? {
            username: safe.igpsport.username,
            region: safe.igpsport.region === 'china' ? 'china' : 'international',
            memberId: safe.igpsport.memberId ?? null,
            connectedAt: safe.igpsport.connectedAt ?? null,
          }
        : null,
      intervals: intervalsConnected
        ? {
            athlete: safe.intervals.athlete ?? null,
            connectedAt: safe.intervals.connectedAt ?? null,
          }
        : null,
    },
    settings: normalizeSettings(safe),
    history: Array.isArray(safe.history) ? safe.history.slice(-12) : [],
    activeJobId: activeJobId ?? null,
    jobs: recentJobs,
    options: { activityTypes: ACTIVITY_TYPES, sports: SPORTS },
  };
}

function jobView(job) {
  return {
    id: job.id,
    type: job.type,
    label: job.label,
    status: job.status,
    startedAt: job.startedAt,
    finishedAt: job.finishedAt ?? null,
    logs: job.logs.slice(-500),
    result: job.result ?? null,
    error: job.error ?? null,
  };
}

function summaryFor(type, results) {
  const parts = [];
  if (results.sync) {
    const r = results.sync;
    if (r.error) {
      parts.push(tr(`活动同步失败：${r.error}`, `Activity sync failed: ${r.error}`));
    }
    else {
      parts.push(
        tr(
          `活动：上传 ${r.uploaded} · 关联 ${r.linked} · 跳过 ${r.skipped} · 失败 ${r.failed}`,
          `Rides: uploaded ${r.uploaded} · linked ${r.linked} · skipped ${r.skipped} · failed ${r.failed}`,
        ),
      );
    }
  }
  if (results.workouts) {
    const r = results.workouts;
    if (r.error) {
      parts.push(tr(`资料库课程失败：${r.error}`, `Workout library sync failed: ${r.error}`));
    }
    else {
      parts.push(
        tr(
          `资料库「${r.folderName || ''}」：上传 ${r.uploaded} · 跳过 ${r.skipped} · 无步骤 ${r.noSteps} · 失败 ${r.failed}`,
          `Library “${r.folderName || ''}”: uploaded ${r.uploaded} · skipped ${r.skipped} · no steps ${r.noSteps} · failed ${r.failed}`,
        ),
      );
    }
  }
  if (results.zones) {
    const r = results.zones;
    if (r.error) {
      parts.push(tr(`阈值区间失败：${r.error}`, `Threshold sync failed: ${r.error}`));
    }
    else if (r.before) {
      parts.push(
        tr(
          `阈值：FTP ${r.before.ftp}→${r.after?.ftp ?? r.ftp} · LTHR ${r.before.lthr}→${
            r.after?.lthr ?? r.lthr
          } · 最大心率 ${r.before.mhr}→${r.after?.mhr ?? r.mhr}`,
          `Thresholds: FTP ${r.before.ftp}→${r.after?.ftp ?? r.ftp} · LTHR ${r.before.lthr}→${
            r.after?.lthr ?? r.lthr
          } · max HR ${r.before.mhr}→${r.after?.mhr ?? r.mhr}`,
        ),
      );
    } else {
      parts.push(tr('阈值与区间：已同步', 'Thresholds and zones: synced'));
    }
  }
  if (results.courses) {
    const r = results.courses;
    if (r.error) {
      parts.push(tr(`课程同步失败：${r.error}`, `Course sync failed: ${r.error}`));
    } else {
      parts.push(
        tr(
          `课程：新上传 ${r.uploaded} · 更新 ${r.updated} · 跳过 ${r.skipped} · 失败 ${r.failed}`,
          `Courses: uploaded ${r.uploaded} · updated ${r.updated} · skipped ${r.skipped} · failed ${r.failed}`,
        ),
      );
    }
  }
  if (type === 'sync' && results.sync && !results.sync.error) {
    // keep the complete single-operation summary concise
    const r = results.sync;
    return tr(
      `上传 ${r.uploaded} · 关联 ${r.linked} · 跳过 ${r.skipped} · 失败 ${r.failed}`,
      `Uploaded ${r.uploaded} · linked ${r.linked} · skipped ${r.skipped} · failed ${r.failed}`,
    );
  }
  if (type === 'workouts' && results.workouts && !results.workouts.error) {
    const r = results.workouts;
    return tr(
      `资料库「${r.folderName || ''}」：上传 ${r.uploaded} · 跳过 ${r.skipped} · 无步骤 ${r.noSteps} · 失败 ${r.failed}`,
      `Library “${r.folderName || ''}”: uploaded ${r.uploaded} · skipped ${r.skipped} · no steps ${r.noSteps} · failed ${r.failed}`,
    );
  }
  if (type === 'zones' && results.zones && !results.zones.error && results.zones.before) {
    const r = results.zones;
    return tr(
      `FTP ${r.before.ftp}→${r.after?.ftp ?? r.ftp} · LTHR ${r.before.lthr}→${
        r.after?.lthr ?? r.lthr
      } · 最大心率 ${r.before.mhr}→${r.after?.mhr ?? r.mhr}`,
      `FTP ${r.before.ftp}→${r.after?.ftp ?? r.ftp} · LTHR ${r.before.lthr}→${
        r.after?.lthr ?? r.lthr
      } · max HR ${r.before.mhr}→${r.after?.mhr ?? r.mhr}`,
    );
  }
  if (type === 'courses' && results.courses && !results.courses.error) {
    const r = results.courses;
    return tr(
      `新上传 ${r.uploaded} · 更新 ${r.updated} · 跳过 ${r.skipped} · 失败 ${r.failed}`,
      `Uploaded ${r.uploaded} · updated ${r.updated} · skipped ${r.skipped} · failed ${r.failed}`,
    );
  }
  return parts.join(tr('；', '; ')) || tr('已完成', 'Done');
}

export function apply(ctx) {
  const jobs = new Map();
  const courseStore = new CourseStore();
  let activeJobId = null;
  let coachBusy = false;
  let disposed = false;

  function credentialsService() {
    const service = ctx.get('credentials');
    if (!service) {
      throw new SyncError(
        tr(
          '当前 DSH 配置没有凭据服务，无法保存 iGPSPORT / intervals.icu 账号。',
          'This DSH profile has no credential service, so iGPSPORT / intervals.icu accounts cannot be stored.',
        ),
      );
    }
    return service;
  }

  function payloadFromRecord(record) {
    if (!record || record.kind !== 'grant') return {};
    return isObject(record.payload) ? record.payload : {};
  }

  async function readPayload() {
    const service = credentialsService();
    return payloadFromRecord(await service.readRecord(RECORD_KEY));
  }

  async function updatePayload(mutator) {
    const service = credentialsService();
    let changed = false;
    const record = await service.modifyRecord(RECORD_KEY, async current => {
      const base = payloadFromRecord(current);
      const next = await mutator(base);
      if (next === undefined) return undefined;
      changed = true;
      return { kind: 'grant', payload: next };
    });
    return { payload: payloadFromRecord(record), changed };
  }

  function trimJobs() {
    if (jobs.size <= 24) return;
    const ordered = [...jobs.values()].sort((a, b) => a.startedAt - b.startedAt);
    for (const job of ordered.slice(0, jobs.size - 24)) {
      if (job.status !== 'running') jobs.delete(job.id);
    }
  }

  async function readBody(req) {
    return new Promise((resolve, reject) => {
      const limit = 256 * 1024;
      let size = 0;
      const chunks = [];
      req.on('data', chunk => {
        size += chunk.length;
        if (size > limit) {
          reject(new SyncError(tr('请求内容过大', 'The request body is too large')));
          req.destroy();
          return;
        }
        chunks.push(chunk);
      });
      req.on('end', () => {
        if (!chunks.length) {
          resolve({});
          return;
        }
        try {
          const value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          if (!isObject(value)) {
            reject(new SyncError(tr('请求格式不正确', 'The request format is invalid')));
            return;
          }
          resolve(value);
        } catch {
          reject(new SyncError(tr('请求格式不正确', 'The request format is invalid')));
        }
      });
      req.on('error', reject);
    });
  }

  function sendJson(res, status, body) {
    if (res.destroyed) return;
    const payload = JSON.stringify(body);
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(payload);
  }

  async function connectProvider(provider, raw) {
    if (provider === 'igpsport') {
      const username = String(raw?.username ?? '').trim();
      const password = String(raw?.password ?? '');
      const region = raw?.region === 'china' ? 'china' : 'international';
      if (!username || !password) {
        throw new SyncError(
          tr('请填写 iGPSPORT 账号和密码。', 'Enter the iGPSPORT account and password.'),
        );
      }
      if (username.length > 200 || password.length > 500) {
        throw new SyncError(
          tr('iGPSPORT 账号或密码过长。', 'The iGPSPORT account or password is too long.'),
        );
      }
      const login = await loginIgpsport({ username, password, region });
      return {
        igpsport: {
          username,
          password,
          region: login.region,
          memberId: login.memberId,
          connectedAt: Date.now(),
        },
      };
    }
    if (provider === 'intervals') {
      const apiKey = String(raw?.apiKey ?? '').trim();
      if (!apiKey) {
        throw new SyncError(tr('请填写 intervals.icu API Key。', 'Enter the intervals.icu API key.'));
      }
      if (apiKey.length > 500) {
        throw new SyncError(tr('intervals.icu API Key 过长。', 'The intervals.icu API key is too long.'));
      }
      const athlete = await fetchAthlete(apiKey);
      return {
        intervals: {
          apiKey,
          athlete,
          connectedAt: Date.now(),
        },
      };
    }
    throw new SyncError(tr('未知的服务类型。', 'Unknown service type.'));
  }

  async function handleConnect(body) {
    applyLocale(body.locale);
    const targets = [];
    if (body.provider === 'both' || isObject(body.igpsport)) targets.push('igpsport');
    if (body.provider === 'both' || isObject(body.intervals)) targets.push('intervals');
    if (!targets.length) {
      throw new SyncError(
        tr('缺少要连接的账号信息。', 'No account details were provided for connection.'),
      );
    }
    const changes = {};
    for (const provider of targets) {
      if (provider === 'igpsport') {
        Object.assign(changes, await connectProvider('igpsport', body.igpsport));
      } else {
        Object.assign(changes, await connectProvider('intervals', body.intervals));
      }
    }
    const { payload } = await updatePayload(current => ({ ...current, ...changes }));
    return { ok: true, state: publicState(payload, jobs, activeJobId) };
  }

  async function handleDisconnect(body) {
    applyLocale(body.locale);
    const provider = body.provider;
    if (provider !== 'igpsport' && provider !== 'intervals') {
      throw new SyncError(tr('未知的服务类型。', 'Unknown service type.'));
    }
    const { payload } = await updatePayload(current => {
      const next = { ...current };
      delete next[provider];
      return next;
    });
    return { ok: true, state: publicState(payload, jobs, activeJobId) };
  }

  function coachHistoryOf(payload) {
    const coach = isObject(payload?.coach) ? payload.coach : {};
    return Array.isArray(coach.history) ? coach.history.slice(-5) : [];
  }

  function coachChatOf(payload) {
    const coach = isObject(payload?.coach) ? payload.coach : {};
    const chat = isObject(coach.chat) ? coach.chat : {};
    if (!Array.isArray(chat.messages)) return [];
    return chat.messages
      .filter(
        message =>
          message &&
          (message.role === 'user' || message.role === 'assistant') &&
          typeof message.text === 'string',
      )
      .slice(-MAX_COACH_CHAT_MESSAGES);
  }

  function resolveModelBackend(payload) {
    const config = coachModelConfig(payload);
    if (config.mode === 'api') {
      if (!config.api.apiKey) {
        throw new SyncError(
          tr(
            '已选择自定义 API 模型，但还没有配置 API Key，请先在“模型设置”中填写并保存。',
            'A custom API model is selected but no API key is configured. Enter and save it in Model settings first.',
          ),
        );
      }
      return { apiModel: config.api, llm: null, selection: null };
    }
    const llm = ctx.get('llm');
    const selector = ctx.get('agentDefaultModel');
    if (
      !llm ||
      typeof llm.stream !== 'function' ||
      !selector ||
      typeof selector.currentSelection !== 'function'
    ) {
      throw new SyncError(
        tr(
          '当前 Harness 配置没有可用的 AI 模型服务。',
          'No AI model service is available in this Harness profile.',
        ),
      );
    }
    const selection = selector.currentSelection();
    if (!selection || !selection.provider || !selection.model) {
      throw new SyncError(
        tr(
          '当前 Harness 没有配置默认模型，请先在模型设置中选择模型。',
          'No default model is configured in this Harness profile.',
        ),
      );
    }
    return { apiModel: null, llm, selection };
  }

  function coachModelConfig(payload) {
    const raw = isObject(payload?.coachModel) ? payload.coachModel : {};
    const rawApi = isObject(raw.api) ? raw.api : {};
    const baseUrl =
      typeof rawApi.baseUrl === 'string' && rawApi.baseUrl.trim()
        ? rawApi.baseUrl.trim()
        : DEFAULT_COACH_API_BASE_URL;
    const model =
      typeof rawApi.model === 'string' && rawApi.model.trim()
        ? rawApi.model.trim()
        : DEFAULT_COACH_API_MODEL;
    const apiKey = typeof rawApi.apiKey === 'string' ? rawApi.apiKey : '';
    return {
      mode: raw.mode === 'api' ? 'api' : 'dsh',
      api: { baseUrl, model, apiKey },
    };
  }

  function currentDshModel() {
    try {
      const selector = ctx.get('agentDefaultModel');
      if (!selector || typeof selector.currentSelection !== 'function') return null;
      const selection = selector.currentSelection();
      if (!selection || !selection.provider || !selection.model) return null;
      return {
        provider: selection.provider,
        model: selection.model,
        reasoningEffort: selection.reasoningEffort ?? null,
      };
    } catch {
      return null;
    }
  }

  function publicCoachModel(payload) {
    const config = coachModelConfig(payload);
    return {
      mode: config.mode,
      api: {
        baseUrl: config.api.baseUrl,
        model: config.api.model,
        apiKeyConfigured: Boolean(config.api.apiKey),
      },
      defaults: {
        baseUrl: DEFAULT_COACH_API_BASE_URL,
        model: DEFAULT_COACH_API_MODEL,
        models: COACH_API_MODELS.slice(),
      },
      dsh: currentDshModel(),
    };
  }

  function publicCoachState(payload) {
    return {
      ok: true,
      connected: hasProvider(payload, 'intervals'),
      history: coachHistoryOf(payload),
      chat: coachChatOf(payload),
      options: {
        daysOptions: [7, 14, 21, 28],
        horizonOptions: [7, 14],
        defaultDays: 14,
        defaultHorizon: 7,
      },
      model: publicCoachModel(payload),
    };
  }

  async function handleCoachState() {
    let payload = await readPayload();
    const coach = isObject(payload.coach) ? payload.coach : {};
    if (coach.chatMigrated !== true) {
      const existingChat = coachChatOf(payload);
      const reports = coachHistoryOf(payload).filter(
        entry =>
          entry &&
          entry.mode !== 'question' &&
          typeof entry.text === 'string' &&
          entry.text.trim(),
      );
      if (!existingChat.length && reports.length) {
        const modeLabels = {
          analysis: ['综合分析', 'Analysis'],
          training: ['训练计划', 'Training plan'],
          strength: ['力量训练计划', 'Strength plan'],
          recovery: ['恢复建议', 'Recovery'],
        };
        const messages = [];
        for (const entry of reports.slice(-3)) {
          const pair = modeLabels[entry.mode] || [entry.mode, entry.mode];
          const createdAt = Number(entry.createdAt) || Date.now();
          messages.push({
            id: randomUUID(),
            role: 'user',
            text: tr(`历史报告：${pair[0]}`, `Previous report: ${pair[1]}`),
            mode: entry.mode,
            createdAt,
            migrated: true,
          });
          messages.push({
            id: randomUUID(),
            role: 'assistant',
            text: entry.text,
            createdAt,
            provider: entry.provider,
            model: entry.model,
            meta: entry.meta,
            migrated: true,
          });
        }
        const { payload: latest } = await updatePayload(current => {
          const currentCoach = isObject(current.coach) ? current.coach : {};
          const chat = isObject(currentCoach.chat) ? currentCoach.chat : {};
          return {
            ...current,
            coach: {
              ...currentCoach,
              chat: {
                ...chat,
                messages: messages.slice(-MAX_COACH_CHAT_MESSAGES),
                updatedAt: Date.now(),
              },
              chatMigrated: true,
            },
          };
        });
        payload = latest;
      } else {
        const { payload: latest } = await updatePayload(current => ({
          ...current,
          coach: {
            ...(isObject(current.coach) ? current.coach : {}),
            chatMigrated: true,
          },
        }));
        payload = latest;
      }
    }
    return publicCoachState(payload);
  }

  async function handleCoachModel(body) {
    applyLocale(body.locale);
    const payload = await readPayload();
    const mode = body.mode === 'api' ? 'api' : 'dsh';
    if (mode === 'dsh') {
      const { payload: latest } = await updatePayload(current => ({
        ...current,
        coachModel: {
          ...(isObject(current.coachModel) ? current.coachModel : {}),
          mode: 'dsh',
        },
      }));
      return { ok: true, model: publicCoachModel(latest) };
    }
    const baseUrl = typeof body.baseUrl === 'string' ? body.baseUrl.trim() : '';
    const model = typeof body.model === 'string' ? body.model.trim() : '';
    if (!baseUrl) {
      throw new SyncError(tr('请填写 API Base URL。', 'Enter the API base URL.'));
    }
    if (baseUrl.length > 500) {
      throw new SyncError(tr('API Base URL 过长。', 'The API base URL is too long.'));
    }
    let parsed;
    try {
      parsed = new URL(baseUrl);
    } catch {
      throw new SyncError(
        tr(
          'API Base URL 格式不正确，请填写以 http:// 或 https:// 开头的地址。',
          'The API base URL is not valid. Enter an address starting with http:// or https://.',
        ),
      );
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new SyncError(
        tr(
          'API Base URL 必须以 http:// 或 https:// 开头。',
          'The API base URL must start with http:// or https://.',
        ),
      );
    }
    if (parsed.username || parsed.password) {
      throw new SyncError(
        tr(
          'API Base URL 不能包含用户名或密码。',
          'The API base URL must not include a username or password.',
        ),
      );
    }
    if (!model) {
      throw new SyncError(tr('请填写模型名称。', 'Enter the model name.'));
    }
    if (model.length > 200) {
      throw new SyncError(tr('模型名称过长。', 'The model name is too long.'));
    }
    const raw = isObject(payload.coachModel) ? payload.coachModel : {};
    const rawApi = isObject(raw.api) ? raw.api : {};
    const enteredKey = typeof body.apiKey === 'string' ? body.apiKey.trim() : '';
    const existingKey = typeof rawApi.apiKey === 'string' ? rawApi.apiKey : '';
    const apiKey = enteredKey || existingKey;
    if (!apiKey) {
      throw new SyncError(
        tr(
          '请填写 API Key（小米 MiMo 的 API Key 可在控制台创建）。',
          'Enter an API key (create a Xiaomi MiMo API key in the console).',
        ),
      );
    }
    if (apiKey.length > 1000) {
      throw new SyncError(tr('API Key 过长。', 'The API key is too long.'));
    }
    const { payload: latest } = await updatePayload(current => ({
      ...current,
      coachModel: {
        mode: 'api',
        api: { baseUrl, model, apiKey },
      },
    }));
    return { ok: true, model: publicCoachModel(latest) };
  }

  async function handleCoach(body) {
    applyLocale(body.locale);
    if (coachBusy) {
      throw new SyncError(
        tr(
          'AI 教练正在生成上一条建议，请稍候。',
          'The AI coach is still generating the previous answer. Please wait.',
        ),
      );
    }
    const mode = typeof body.mode === 'string' ? body.mode : 'analysis';
    if (!['analysis', 'training', 'strength', 'recovery', 'question'].includes(mode)) {
      throw new SyncError(tr('未知的教练任务。', 'Unknown coach task.'));
    }
    const days = clampInt(body.days, 7, 28, 14);
    const horizon = clampInt(body.horizon, 7, 14, 7);
    const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 1500) : '';
    const question = typeof body.question === 'string' ? body.question.trim().slice(0, 1000) : '';
    if (mode === 'question' && !question) {
      throw new SyncError(tr('请输入要问教练的问题。', 'Enter a question for the coach.'));
    }
    const payload = await readPayload();
    if (!hasProvider(payload, 'intervals')) {
      throw new SyncError(
        tr('请先连接 intervals.icu 账号。', 'Connect the intervals.icu account first.'),
      );
    }
    const backend = resolveModelBackend(payload);
    coachBusy = true;
    try {
      const result = await generateCoachAdvice({
        apiKey: payload.intervals.apiKey,
        athleteId: payload.intervals.athlete?.id || '0',
        mode,
        days,
        horizon,
        notes,
        question,
        locale: hostLocale,
        ...backend,
      });
      const entry = {
        id: randomUUID(),
        mode,
        createdAt: Date.now(),
        days,
        horizon,
        notes,
        question,
        text: result.text,
        meta: result.meta,
        provider: result.provider,
        model: result.model,
      };
      const { payload: latest } = await updatePayload(current => {
        const coach = isObject(current.coach) ? current.coach : {};
        const history = Array.isArray(coach.history) ? coach.history.slice() : [];
        history.push(entry);
        return { ...current, coach: { ...coach, history: history.slice(-5) } };
      });
      return { ok: true, entry, history: coachHistoryOf(latest) };
    } finally {
      coachBusy = false;
    }
  }

  async function handleCoachChat(body) {
    applyLocale(body.locale);
    if (coachBusy) {
      throw new SyncError(
        tr(
          'AI 教练正在生成上一条建议，请稍候。',
          'The AI coach is still generating the previous answer. Please wait.',
        ),
      );
    }
    const mode = ['question', 'analysis', 'training', 'strength', 'recovery'].includes(body.mode)
      ? body.mode
      : 'question';
    const question = typeof body.question === 'string' ? body.question.trim().slice(0, 2000) : '';
    if (mode === 'question' && !question) {
      throw new SyncError(tr('请输入要问教练的问题。', 'Enter a question for the coach.'));
    }
    const days = clampInt(body.days, 7, 28, 14);
    const horizon = clampInt(body.horizon, 7, 14, 7);
    const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 1500) : '';
    const payload = await readPayload();
    if (!hasProvider(payload, 'intervals')) {
      throw new SyncError(
        tr('请先连接 intervals.icu 账号。', 'Connect the intervals.icu account first.'),
      );
    }
    const backend = resolveModelBackend(payload);
    const previousMessages = coachChatOf(payload);
    coachBusy = true;
    try {
      const result = await generateCoachChatReply({
        apiKey: payload.intervals.apiKey,
        athleteId: payload.intervals.athlete?.id || '0',
        mode,
        days,
        horizon,
        notes,
        question,
        history: previousMessages,
        locale: hostLocale,
        ...backend,
      });
      const now = Date.now();
      const userMessage = {
        id: randomUUID(),
        role: 'user',
        text: result.userText || question,
        mode,
        createdAt: now,
      };
      const assistantMessage = {
        id: randomUUID(),
        role: 'assistant',
        text: result.text,
        createdAt: Date.now(),
        provider: result.provider,
        model: result.model,
        meta: result.meta,
      };
      const { payload: latest } = await updatePayload(current => {
        const coach = isObject(current.coach) ? current.coach : {};
        const chat = isObject(coach.chat) ? coach.chat : {};
        const messages = Array.isArray(chat.messages) ? chat.messages.slice() : [];
        messages.push(userMessage, assistantMessage);
        return {
          ...current,
          coach: {
            ...coach,
            chat: {
              ...chat,
              messages: messages.slice(-MAX_COACH_CHAT_MESSAGES),
              updatedAt: Date.now(),
            },
          },
        };
      });
      return { ok: true, messages: coachChatOf(latest), answer: assistantMessage };
    } finally {
      coachBusy = false;
    }
  }

  async function handleCoachChatReset(body) {
    applyLocale(body.locale);
    if (coachBusy) {
      throw new SyncError(
        tr(
          'AI 教练正在生成上一条建议，请稍候。',
          'The AI coach is still generating the previous answer. Please wait.',
        ),
      );
    }
    const { payload: latest } = await updatePayload(current => {
      const coach = isObject(current.coach) ? current.coach : {};
      const chat = isObject(coach.chat) ? coach.chat : {};
      return {
        ...current,
        coach: { ...coach, chat: { ...chat, messages: [], updatedAt: Date.now() } },
      };
    });
    return { ok: true, messages: coachChatOf(latest) };
  }

  async function handleCoachPlanExtract(body) {
    applyLocale(body.locale);
    if (coachBusy) {
      throw new SyncError(
        tr(
          'AI 教练正在处理上一条请求，请稍候。',
          'The AI coach is still working on the previous request. Please wait.',
        ),
      );
    }
    const messageId = typeof body.messageId === 'string' ? body.messageId.trim().slice(0, 200) : '';
    if (!messageId) {
      throw new SyncError(
        tr('找不到要同步的教练回答。', 'Could not identify the coach answer to sync.'),
      );
    }
    const payload = await readPayload();
    if (!hasProvider(payload, 'intervals')) {
      throw new SyncError(
        tr('请先连接 intervals.icu 账号。', 'Connect the intervals.icu account first.'),
      );
    }
    const messages = coachChatOf(payload);
    const index = messages.findIndex(message => message.id === messageId && message.role === 'assistant');
    if (index < 0) {
      throw new SyncError(
        tr(
          '找不到这条教练回答，可能对话已更新，请刷新后重试。',
          'That coach answer is no longer available. Refresh the page and try again.',
        ),
      );
    }
    // Only the rider's latest request is needed to resolve the intent/date.
    // Earlier assistant answers may contain other plans and can confuse the
    // extraction model, so they are deliberately not sent.
    const previousUser = messages
      .slice(0, index)
      .reverse()
      .find(message => message && message.role === 'user' && typeof message.text === 'string');
    const context = previousUser ? [{ role: 'user', text: previousUser.text }] : [];
    const backend = resolveModelBackend(payload);
    coachBusy = true;
    try {
      const result = await extractCoachPlan({
        message: messages[index].text,
        context,
        today: localIsoDate(),
        locale: hostLocale,
        ...backend,
      });
      return { ok: true, messageId, events: result.events };
    } finally {
      coachBusy = false;
    }
  }

  async function handleCoachPlanSync(body) {
    applyLocale(body.locale);
    if (coachBusy) {
      throw new SyncError(
        tr(
          'AI 教练正在处理上一条请求，请稍候。',
          'The AI coach is still working on the previous request. Please wait.',
        ),
      );
    }
    const payload = await readPayload();
    if (!hasProvider(payload, 'intervals')) {
      throw new SyncError(
        tr('请先连接 intervals.icu 账号。', 'Connect the intervals.icu account first.'),
      );
    }
    const messageId = typeof body.messageId === 'string' ? body.messageId.trim().slice(0, 200) : '';
    if (!messageId) {
      throw new SyncError(
        tr('找不到要同步的教练回答。', 'Could not identify the coach answer to sync.'),
      );
    }
    if (!Array.isArray(body.events)) {
      throw new SyncError(
        tr('没有可写入日历的训练安排。', 'There are no training sessions to write to the calendar.'),
      );
    }
    coachBusy = true;
    try {
      const result = await syncCoachPlanToIntervals({
        apiKey: payload.intervals.apiKey,
        athleteId: payload.intervals.athlete?.id || '0',
        events: body.events,
        messageId,
        locale: hostLocale,
      });
      return { ok: true, count: result.count, events: result.events };
    } finally {
      coachBusy = false;
    }
  }

  async function handleCreateJob(body) {
    applyLocale(body.locale);
    const type = body.type;
    if (!Object.prototype.hasOwnProperty.call(JOB_LABELS, type)) {
      throw new SyncError(tr('未知的同步操作。', 'Unknown sync operation.'));
    }
    if (activeJobId) {
      const active = jobs.get(activeJobId);
      if (active && active.status === 'running') {
        throw new SyncError(
          tr(
            '已有同步任务正在运行，请等待完成后再试。',
            'Another sync job is already running. Wait for it to finish.',
          ),
        );
      }
    }
    const payload = await readPayload();
    const isCourseSync = type === 'courses';
    if (!hasProvider(payload, 'igpsport') || (!isCourseSync && !hasProvider(payload, 'intervals'))) {
      throw new SyncError(
        tr(
          isCourseSync
            ? '请先在训练同步页连接 iGPSPORT 账号。'
            : '请先连接 iGPSPORT 和 intervals.icu 两个账号。',
          isCourseSync
            ? 'Connect your iGPSPORT account on the training sync page first.'
            : 'Connect both iGPSPORT and intervals.icu first.',
        ),
      );
    }
    let options;
    if (isCourseSync) {
      const raw = isObject(body.options) ? body.options : {};
      const courseIds = [
        ...new Set(
          (Array.isArray(raw.courseIds) ? raw.courseIds : [])
            .map(id => String(id || '').trim())
            .filter(Boolean),
        ),
      ];
      if (!courseIds.length) {
        throw new SyncError(
          tr('请至少选择一门要同步的课程。', 'Select at least one course to sync.'),
        );
      }
      options = { courseIds, forceCourses: raw.force === true };
    } else {
      options = normalizeOptions(body.options, payload);
    }
    if ((type === 'workouts' || type === 'all') && options.workoutFolderId === null) {
      throw new SyncError(
        tr(
          '请先选择一个 intervals.icu 资料库文件夹。',
          'Select an intervals.icu workout-library folder first.',
        ),
      );
    }
    // Re-check after the awaited credential read: two concurrent requests could
    // both have passed the earlier check. From here to activeJobId assignment
    // there is no await, so exactly one job can start.
    if (activeJobId) {
      const active = jobs.get(activeJobId);
      if (active && active.status === 'running') {
        throw new SyncError(
          tr(
            '已有同步任务正在运行，请等待完成后再试。',
            'Another sync job is already running. Wait for it to finish.',
          ),
        );
      }
    }
    const job = {
      id: randomUUID(),
      type,
      label: jobLabel(type),
      locale: hostLocale,
      status: 'running',
      startedAt: Date.now(),
      finishedAt: null,
      logs: [],
      result: null,
      error: null,
      options,
    };
    jobs.set(job.id, job);
    activeJobId = job.id;
    trimJobs();
    void runJob(job, payload, options);
    return { ok: true, job: jobView(job) };
  }

  async function runJob(job, payload, options) {
    applyLocale(job.locale);
    const log = text => {
      applyLocale(job.locale);
      if (job.logs.length >= 600) job.logs.shift();
      job.logs.push({ t: Date.now(), text: String(text) });
    };
    const state = {
      uploadedActivities: { ...(isObject(payload.uploadedActivities) ? payload.uploadedActivities : {}) },
      uploadedWorkouts: { ...(isObject(payload.uploadedWorkouts) ? payload.uploadedWorkouts : {}) },
      uploadedCourses: { ...(isObject(payload.uploadedCourses) ? payload.uploadedCourses : {}) },
    };
    const results = {};
    const errors = [];
    let anyFailed = false;
    const steps =
      job.type === 'all' ? ['sync', 'workouts', 'zones'] : [job.type];

    for (const step of steps) {
      if (disposed) {
        anyFailed = true;
        errors.push(tr('插件已卸载，任务中断', 'The plugin was unloaded; the job stopped.'));
        break;
      }
      try {
        if (step === 'sync') {
          const result = await syncActivities({
            auth: payload.igpsport,
            apiKey: payload.intervals.apiKey,
            options: {
              maxActivities: options.maxActivities,
              forceResync: options.forceActivities,
              activityType: options.activityType,
            },
            state,
            log,
          });
          results.sync = result;
          if (result.failed > 0) {
            anyFailed = true;
            errors.push(
              tr(
                `活动同步：${result.failed} 项失败`,
                `Activity sync: ${result.failed} failed`,
              ),
            );
          }
        } else if (step === 'workouts') {
          const result = await uploadWorkouts({
            auth: payload.igpsport,
            apiKey: payload.intervals.apiKey,
            options: {
              workoutFolderId: options.workoutFolderId,
              forceResync: options.forceWorkouts,
            },
            state,
            log,
          });
          results.workouts = result;
          if (result.failed > 0) {
            anyFailed = true;
            errors.push(
              tr(
                `资料库课程：${result.failed} 项失败`,
                `Workout library sync: ${result.failed} failed`,
              ),
            );
          }
        } else if (step === 'courses') {
          const selected = [];
          const missing = [];
          for (const id of options.courseIds) {
            try {
              selected.push(courseStore.getCourse(id));
            } catch {
              missing.push(id);
            }
          }
          if (missing.length) {
            throw new SyncError(
              tr(
                `课程库中找不到所选课程：${missing.join(', ')}`,
                `Selected courses were not found: ${missing.join(', ')}`,
              ),
            );
          }
          const result = await syncLibraryCourses({
            auth: payload.igpsport,
            courses: selected,
            state,
            log,
            force: options.forceCourses === true,
            onCourseSynced: (course, info) => {
              try {
                courseStore.markCourseSynced(course.id, info);
              } catch (error) {
                log(
                  tr(
                    `⚠ 无法写入课程同步状态文件：${error?.message || String(error)}`,
                    `⚠ Could not write course sync state: ${error?.message || String(error)}`,
                  ),
                );
              }
            },
          });
          results.courses = result;
          if (result.failed > 0) {
            anyFailed = true;
            errors.push(
              tr(
                `课程同步：${result.failed} 项失败`,
                `Course sync: ${result.failed} failed`,
              ),
            );
          }
        } else if (step === 'zones') {
          const result = await syncZones({
            auth: payload.igpsport,
            apiKey: payload.intervals.apiKey,
            options: { sport: options.sport },
            log,
          });
          results.zones = result;
        }
      } catch (error) {
        const message = error?.message || String(error);
        if (job.type !== 'all') {
          // A single-operation job fails as a whole with a clear error.
          errors.push(message);
          results[step] = { error: message };
          anyFailed = true;
        } else {
          const label = jobLabel(step);
          errors.push(tr(`${label}：${message}`, `${label}: ${message}`));
          results[step] = { error: message };
          anyFailed = true;
          log(tr(`✗ ${label}失败：${message}`, `✗ ${label} failed: ${message}`));
        }
      }
    }

    job.status = anyFailed ? 'failed' : 'succeeded';
    job.error = errors.length ? errors.join(tr('；', '; ')) : null;
    job.result = results;
    job.finishedAt = Date.now();
    if (job.error) log(`✗ ${job.error}`);

    applyLocale(job.locale);
    const summary = summaryFor(job.type, results);
    const historyEntry = {
      id: job.id,
      type: job.type,
      label: job.label,
      status: job.status,
      startedAt: job.startedAt,
      finishedAt: job.finishedAt,
      summary,
    };
    try {
      await updatePayload(current => {
        const history = Array.isArray(current.history) ? current.history.slice() : [];
        history.push(historyEntry);
        return {
          ...current,
          uploadedActivities: state.uploadedActivities,
          uploadedWorkouts: state.uploadedWorkouts,
          uploadedCourses: state.uploadedCourses,
          settings:
            job.type === 'courses'
              ? isObject(current.settings)
                ? current.settings
                : {}
              : {
                  ...(isObject(current.settings) ? current.settings : {}),
                  maxActivities: options.maxActivities,
                  activityType: options.activityType,
                  workoutFolderId: options.workoutFolderId,
                  sport: options.sport,
                },
          history: history.slice(-20),
        };
      });
    } catch (error) {
      log(
        tr(
          `⚠ 无法保存同步状态：${error?.message || String(error)}`,
          `⚠ Could not save the sync state: ${error?.message || String(error)}`,
        ),
      );
    }
    if (activeJobId === job.id) activeJobId = null;
  }

  async function route(req, res, url) {
    const sub = url.pathname.slice(API_PREFIX.length) || '/';
    if (sub === '/state' && req.method === 'GET') {
      const payload = await readPayload();
      sendJson(res, 200, publicState(payload, jobs, activeJobId));
      return;
    }
    if (sub === '/athlete-ftp' && req.method === 'GET') {
      const payload = await readPayload();
      const apiKey = payload?.intervals?.apiKey;
      if (!apiKey) {
        throw new SyncError(
          tr('请先连接 intervals.icu 账号。', 'Connect an intervals.icu account first.'),
        );
      }
      const sport = url.searchParams.get('sport') || normalizeSettings(payload).sport || 'Ride';
      const profile = await fetchAthleteFtp({ apiKey, sport });
      sendJson(res, 200, { ok: true, ...profile });
      return;
    }
    if (sub === '/courses' && req.method === 'GET') {
      sendJson(res, 200, { ok: true, ...courseStore.listCourses() });
      return;
    }
    if (sub === '/courses/export' && req.method === 'GET') {
      sendJson(res, 200, courseStore.exportCollection());
      return;
    }
    if (sub === '/courses/export' && req.method === 'POST') {
      sendJson(res, 200, { ok: true, ...courseStore.writeExport() });
      return;
    }
    if (sub.startsWith('/courses/')) {
      const parts = sub.slice('/courses/'.length).split('/');
      let courseId;
      try {
        courseId = decodeURIComponent(parts[0] || '');
      } catch {
        throw new CourseStoreError('课程 ID 格式不正确。');
      }
      const action = parts[1] || '';
      if (!courseId) throw new CourseStoreError('缺少课程 ID。');
      if (!action && req.method === 'GET') {
        sendJson(res, 200, { ok: true, course: courseStore.getCourse(courseId) });
        return;
      }
      if (!action && req.method === 'PUT') {
        const body = await readBody(req);
        const input = isObject(body.course) ? body.course : body;
        sendJson(res, 200, { ok: true, course: courseStore.saveCourse(courseId, input) });
        return;
      }
      if (!action && req.method === 'DELETE') {
        sendJson(res, 200, courseStore.deleteCustomCourse(courseId));
        return;
      }
      if (action === 'reset' && req.method === 'POST') {
        sendJson(res, 200, { ok: true, course: courseStore.resetCourse(courseId) });
        return;
      }
      if (action === 'duplicate' && req.method === 'POST') {
        const body = await readBody(req);
        const newName = typeof body.name === 'string' && body.name.trim() ? body.name.trim() : undefined;
        sendJson(res, 200, { ok: true, course: courseStore.duplicateCourse(courseId, newName) });
        return;
      }
      throw new CourseStoreError('课程操作不存在。', 404);
    }
    if (sub === '/workout-folders' && req.method === 'GET') {
      const payload = await readPayload();
      if (!hasProvider(payload, 'intervals')) {
        throw new SyncError(tr('请先连接 intervals.icu。', 'Connect intervals.icu first.'));
      }
      const folders = await listWorkoutFolders(payload.intervals.apiKey);
      sendJson(res, 200, { ok: true, folders });
      return;
    }
    if (sub === '/connect' && req.method === 'POST') {
      const body = await readBody(req);
      sendJson(res, 200, await handleConnect(body));
      return;
    }
    if (sub === '/disconnect' && req.method === 'POST') {
      const body = await readBody(req);
      sendJson(res, 200, await handleDisconnect(body));
      return;
    }
    if (sub === '/coach/state' && req.method === 'GET') {
      sendJson(res, 200, await handleCoachState());
      return;
    }
    if (sub === '/coach/model' && req.method === 'POST') {
      const body = await readBody(req);
      sendJson(res, 200, await handleCoachModel(body));
      return;
    }
    if (sub === '/coach/chat' && req.method === 'POST') {
      const body = await readBody(req);
      sendJson(res, 200, await handleCoachChat(body));
      return;
    }
    if (sub === '/coach/chat/reset' && req.method === 'POST') {
      const body = await readBody(req);
      sendJson(res, 200, await handleCoachChatReset(body));
      return;
    }
    if (sub === '/coach/plan/extract' && req.method === 'POST') {
      const body = await readBody(req);
      sendJson(res, 200, await handleCoachPlanExtract(body));
      return;
    }
    if (sub === '/coach/plan/sync' && req.method === 'POST') {
      const body = await readBody(req);
      sendJson(res, 200, await handleCoachPlanSync(body));
      return;
    }
    if (sub === '/coach' && req.method === 'POST') {
      const body = await readBody(req);
      sendJson(res, 200, await handleCoach(body));
      return;
    }
    if (sub === '/jobs' && req.method === 'POST') {
      const body = await readBody(req);
      sendJson(res, 200, await handleCreateJob(body));
      return;
    }
    if (sub.startsWith('/jobs/') && req.method === 'GET') {
      const id = decodeURIComponent(sub.slice('/jobs/'.length));
      const job = jobs.get(id);
      if (!job) {
        sendJson(res, 404, {
          ok: false,
          error: tr(
            '同步任务不存在或已过期。',
            'The sync job does not exist or has expired.',
          ),
        });
        return;
      }
      sendJson(res, 200, { ok: true, job: jobView(job) });
      return;
    }
    if (sub === '/jobs' && req.method === 'GET') {
      sendJson(res, 200, {
        ok: true,
        activeJobId: activeJobId ?? null,
        jobs: [...jobs.values()]
          .sort((a, b) => b.startedAt - a.startedAt)
          .slice(0, 12)
          .map(jobView),
      });
      return;
    }
    sendJson(res, 404, { ok: false, error: tr('接口不存在。', 'Endpoint not found.') });
  }

  const routeDisposer = ctx.webServer.register({
    kind: 'prefix',
    path: API_PREFIX,
    auth: 'required',
    async handler(req, res) {
      try {
        const url = new URL(req.url || '/', 'http://intervalssync.invalid');
        await route(req, res, url);
      } catch (error) {
        const status =
          error instanceof SyncError ? 400 : error instanceof CourseStoreError ? error.status : 500;
        const message =
          error instanceof SyncError || error instanceof CourseStoreError
            ? error.message
            : tr(
                `服务器错误：${error?.message || String(error)}`,
                `Server error: ${error?.message || String(error)}`,
              );
        if (!res.headersSent) sendJson(res, status, { ok: false, error: message });
        else if (!res.destroyed) res.end();
      }
    },
  });

  ctx.effect(() => {
    return () => {
      disposed = true;
      routeDisposer();
    };
  }, 'intervalssync-panel: API route');
}
