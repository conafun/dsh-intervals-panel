/**
 * Sync core for the Intervals Sync panel.
 *
 * Protocol-compatible with jorge-huxley/intervalssync:
 *   - iGPSPORT rides -> original FIT -> intervals.icu (dedupe by external_id)
 *   - intervals.icu workout-library folders -> iGPSPORT custom workouts
 *   - intervals.icu sport settings + athlete weight -> iGPSPORT profile
 *
 * This module is Host-only (Node): it uses native fetch/FormData/Buffer.
 */

import { randomUUID } from 'node:crypto';
import { courseContentFingerprint, courseToIntervalsWorkoutDoc } from './course-format.js';

const INTERVALS = 'https://intervals.icu/api/v1';

export class SyncError extends Error {}

let runtimeLocale = 'zh';

/** Select the language for user-facing logs and errors (single active job). */
export function setLocale(locale) {
  runtimeLocale = String(locale || '').toLowerCase().startsWith('en') ? 'en' : 'zh';
}

function tr(zh, en) {
  return runtimeLocale === 'en' ? en : zh;
}

export const IGPSPORT_REGIONS = {
  international: {
    name: 'international',
    loginUrl: 'https://prod.en.igpsport.com/service/auth/account/login',
    activityQueryUrl:
      'https://prod.en.igpsport.com/service/web-gateway/web-analyze/activity/queryMyActivity',
    gatewayBase: 'https://prod.en.igpsport.com/service/web-gateway/web-analyze/activity',
    mobileApiBase: 'https://prod.en.igpsport.com/service/mobile/api',
    acceptLanguage: 'en',
  },
  china: {
    name: 'china',
    loginUrl: 'https://prod.zh.igpsport.com/service/auth/account/login',
    activityQueryUrl:
      'https://prod.zh.igpsport.com/service/web-gateway/web-analyze/activity/queryMyActivity',
    gatewayBase: 'https://prod.zh.igpsport.com/service/web-gateway/web-analyze/activity',
    mobileApiBase: 'https://prod.zh.igpsport.com/service/mobile/api',
    acceptLanguage: 'zh-CN',
  },
};

export const ACTIVITY_TYPES = [
  { value: 'Ride', label: '公路骑行' },
  { value: 'MountainBikeRide', label: '山地骑行' },
  { value: 'GravelRide', label: '砾石路骑行' },
  { value: 'VirtualRide', label: '虚拟骑行' },
  { value: 'EBikeRide', label: '电助力骑行' },
  { value: 'EMountainBikeRide', label: '电助力山地骑行' },
  { value: 'TrackRide', label: '场地骑行' },
  { value: 'Cyclocross', label: '公路越野' },
  { value: 'Handcycle', label: '手摇车骑行' },
  { value: 'Velomobile', label: '人力车' },
];
const CYCLING_TYPE_VALUES = new Set(ACTIVITY_TYPES.map(type => type.value));

export const SPORTS = [
  { value: 'Ride', label: '骑行（Ride）' },
  { value: 'MountainBikeRide', label: '山地骑行' },
  { value: 'GravelRide', label: '砾石路骑行' },
  { value: 'VirtualRide', label: '虚拟骑行' },
  { value: 'Run', label: '跑步（Run）' },
  { value: 'Swim', label: '游泳（Swim）' },
];

export function regionConfig(name) {
  return IGPSPORT_REGIONS[name === 'china' ? 'china' : 'international'];
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function describeNetworkError(error) {
  if (!error) return tr('未知网络错误', 'unknown network error');
  if (error.name === 'TimeoutError' || error.name === 'AbortError') {
    return tr('请求超时', 'request timed out');
  }
  return error.message || String(error);
}

async function request(url, init = {}, options = {}) {
  const { timeoutMs = 30000, retries = 1 } = options;
  let lastError = null;
  for (let attempt = 0; attempt < retries; attempt += 1) {
    try {
      const response = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
      if ((response.status === 429 || response.status >= 500) && attempt < retries - 1) {
        await sleep(1000 * (attempt + 1));
        continue;
      }
      return response;
    } catch (error) {
      lastError = error;
      if (attempt < retries - 1) await sleep(1000 * (attempt + 1));
    }
  }
  throw new SyncError(
    tr(
      `网络请求失败：${describeNetworkError(lastError)}`,
      `Network request failed: ${describeNetworkError(lastError)}`,
    ),
  );
}

async function readJson(response, what) {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new SyncError(
      tr(
        `${what}：服务器返回了非 JSON 响应（HTTP ${response.status}）`,
        `${what}: the server returned a non-JSON response (HTTP ${response.status})`,
      ),
    );
  }
}

function basicAuth(apiKey) {
  return `Basic ${Buffer.from(`API_KEY:${apiKey}`, 'utf8').toString('base64')}`;
}

function memberIdFromToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length < 2) return null;
  try {
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = JSON.parse(Buffer.from(b64, 'base64').toString('utf8'));
    for (const key of ['memberid', 'memberId', 'sub']) {
      const value = json[key];
      if (value !== undefined && value !== null && Number.isFinite(Number(value))) {
        return Math.trunc(Number(value));
      }
    }
  } catch {
    // not a JWT; the panel simply omits the member id
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* iGPSPORT auth + activity listing                                    */
/* ------------------------------------------------------------------ */

export async function loginIgpsport({ username, password, region }) {
  const cfg = regionConfig(region);
  const response = await request(
    cfg.loginUrl,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ appId: 'igpsport-web', username, password }),
    },
    { retries: 2 },
  );
  const body = await readJson(response, tr('iGPSPORT 登录', 'iGPSPORT sign-in'));
  let token = body?.data?.access_token || body?.data?.accessToken || '';
  if (!token) {
    const rawCookies =
      typeof response.headers.getSetCookie === 'function'
        ? response.headers.getSetCookie()
        : [response.headers.get('set-cookie') || ''];
    for (const cookie of rawCookies) {
      const match = /loginToken=([^;,\s]+)/i.exec(cookie || '');
      if (match) {
        try {
          token = decodeURIComponent(match[1]);
        } catch {
          token = match[1];
        }
        break;
      }
    }
  }
  if (!token) {
    const message = body?.message || body?.msg || `HTTP ${response.status}`;
    throw new SyncError(
      tr(
        `iGPSPORT 登录失败：${message}。请检查账号、密码和账号区域。`,
        `iGPSPORT sign-in failed: ${message}. Check the account, password, and account region.`,
      ),
    );
  }
  return {
    token,
    region: cfg.name,
    memberId: memberIdFromToken(token),
  };
}

function igpAuthHeaders(auth) {
  return {
    Authorization: `Bearer ${auth.token}`,
    Accept: 'application/json',
  };
}

function normalizeActivityRow(item) {
  const rideId = item?.rideId ?? item?.RideId;
  if (rideId === undefined || rideId === null || rideId === '') return null;
  return {
    rideId: String(rideId),
    title: String(item?.title ?? item?.Title ?? `iGPSPORT ${rideId}`),
    startTime: String(
      item?.startTime ??
        item?.StartTime ??
        item?.startTimeString ??
        item?.StartTimeString ??
        'unknown date',
    ),
    fitUrl: null,
  };
}

async function fetchActivityDetail(auth, rideId, cfg) {
  const response = await request(
    `${cfg.gatewayBase}/queryActivityDetail/${encodeURIComponent(rideId)}`,
    { headers: igpAuthHeaders(auth) },
    { retries: 2 },
  );
  if (!response.ok) return {};
  const body = await readJson(response, tr('iGPSPORT 活动详情', 'iGPSPORT activity detail'));
  return body?.data && typeof body.data === 'object' ? body.data : {};
}

function hasFullTimestamp(value) {
  return /(?:^|[ T])\d{2}:\d{2}(?::\d{2})?/.test(String(value || ''));
}

export async function listActivities(auth, maxActivities) {
  const cfg = regionConfig(auth.region);
  const limit = Math.max(1, Math.trunc(Number(maxActivities) || 5));
  const pageSize = Math.min(limit, 20);
  const activities = [];
  let page = 1;
  while (activities.length < limit) {
    const url = new URL(cfg.activityQueryUrl);
    url.searchParams.set('pageNo', String(page));
    url.searchParams.set('pageSize', String(pageSize));
    url.searchParams.set('sort', '1');
    url.searchParams.set('reqType', '0');
    const response = await request(url, { headers: igpAuthHeaders(auth) }, { retries: 2 });
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new SyncError(
          tr(
            'iGPSPORT 登录已失效，请重新连接账号。',
            'The iGPSPORT session has expired. Reconnect the account.',
          ),
        );
      }
      throw new SyncError(
        tr(
          `iGPSPORT 活动列表请求失败（HTTP ${response.status}）`,
          `iGPSPORT activity list request failed (HTTP ${response.status})`,
        ),
      );
    }
    const body = await readJson(response, tr('iGPSPORT 活动列表', 'iGPSPORT activity list'));
    const rows = Array.isArray(body?.data?.rows) ? body.data.rows : [];
    if (!rows.length) break;
    for (const row of rows) {
      if (activities.length >= limit) break;
      if (!row || typeof row !== 'object') continue;
      const activity = normalizeActivityRow(row);
      if (activity) activities.push(activity);
    }
    if (rows.length < pageSize) break;
    page += 1;
    if (page > 500) break;
  }
  for (const activity of activities) {
    if (hasFullTimestamp(activity.startTime)) continue;
    try {
      const detail = await fetchActivityDetail(auth, activity.rideId, cfg);
      const fullTime = detail?.startTime || detail?.StartTime;
      if (hasFullTimestamp(fullTime)) activity.startTime = String(fullTime);
      if (detail?.fitUrl) activity.fitUrl = String(detail.fitUrl);
    } catch {
      // Keep the list date; the detail lookup below will retry the FIT URL.
    }
  }
  return activities;
}

function parseFitUrl(data) {
  if (typeof data === 'string' && data.trim()) return data.trim();
  if (data && typeof data === 'object') {
    for (const key of ['fitUrl', 'url', 'downloadUrl', 'fileUrl']) {
      if (typeof data[key] === 'string' && data[key].trim()) return data[key].trim();
    }
  }
  return '';
}

export async function resolveFitUrl(auth, rideId) {
  const cfg = regionConfig(auth.region);
  const id = encodeURIComponent(rideId);
  const detail = await request(
    `${cfg.gatewayBase}/queryActivityDetail/${id}`,
    { headers: igpAuthHeaders(auth) },
    { retries: 2 },
  );
  if (detail.ok) {
    const body = await readJson(detail, tr('iGPSPORT 活动详情', 'iGPSPORT activity detail'));
    const url = parseFitUrl(body?.data?.fitUrl);
    if (url) return url;
  }
  const fallback = await request(
    `${cfg.gatewayBase}/getDownloadUrl/${id}`,
    { headers: igpAuthHeaders(auth) },
    { retries: 2 },
  );
  if (fallback.ok) {
    const body = await readJson(fallback, tr('iGPSPORT 下载地址', 'iGPSPORT download URL'));
    const url = parseFitUrl(body?.data);
    if (url) return url;
  }
  return '';
}

export async function downloadFit(fitUrl) {
  const response = await request(fitUrl, { headers: { Accept: '*/*' } }, { timeoutMs: 180000 });
  if (!response.ok) {
    throw new SyncError(
      tr(
        `FIT 文件下载失败（HTTP ${response.status}）`,
        `FIT file download failed (HTTP ${response.status})`,
      ),
    );
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  if (
    buffer.length < 12 ||
    buffer.subarray(8, 12).toString('latin1') !== '.FIT'
  ) {
    throw new SyncError(tr('下载内容不是有效的 FIT 文件', 'The download is not a valid FIT file'));
  }
  return buffer;
}

/* ------------------------------------------------------------------ */
/* intervals.icu helpers                                               */
/* ------------------------------------------------------------------ */

export async function fetchAthlete(apiKey) {
  const response = await request(
    `${INTERVALS}/athlete/0`,
    { headers: { Authorization: basicAuth(apiKey), Accept: 'application/json' } },
    { retries: 2 },
  );
  if (response.status === 401 || response.status === 403) {
    throw new SyncError(
      tr(
        'intervals.icu API Key 无效或没有访问权限。',
        'The intervals.icu API key is invalid or lacks permission.',
      ),
    );
  }
  if (!response.ok) {
    throw new SyncError(
      tr(
        `intervals.icu 验证失败（HTTP ${response.status}）`,
        `intervals.icu verification failed (HTTP ${response.status})`,
      ),
    );
  }
  const data = await readJson(response, tr('intervals.icu 账号', 'intervals.icu account'));
  return {
    id: data?.id !== undefined && data?.id !== null ? String(data.id) : null,
    name:
      data?.name ||
      data?.athlete?.name ||
      data?.display_name ||
      data?.email ||
      null,
  };
}

async function fetchActivityIdentities(apiKey, oldest, newest) {
  const url = new URL(`${INTERVALS}/athlete/0/activities`);
  url.searchParams.set('oldest', oldest);
  url.searchParams.set('newest', newest);
  const response = await request(
    url,
    { headers: { Authorization: basicAuth(apiKey), Accept: 'application/json' } },
    { retries: 2 },
  );
  if (response.status === 401 || response.status === 403) {
    throw new SyncError(
      tr(
        'intervals.icu API Key 已失效，请重新连接账号。',
        'The intervals.icu API key is no longer valid. Reconnect the account.',
      ),
    );
  }
  if (!response.ok) {
    throw new SyncError(
      tr(
        `检查 intervals.icu 已有活动失败（HTTP ${response.status}）`,
        `Could not check existing intervals.icu activities (HTTP ${response.status})`,
      ),
    );
  }
  const data = await readJson(response, tr('intervals.icu 活动列表', 'intervals.icu activity list'));
  if (!Array.isArray(data)) {
    throw new SyncError(
      tr(
        'intervals.icu 活动列表响应格式异常',
        'The intervals.icu activity list has an unexpected format',
      ),
    );
  }
  const activityIds = new Set();
  const externalIds = new Map();
  for (const activity of data) {
    if (!activity || typeof activity !== 'object') continue;
    if (activity.id === undefined || activity.id === null) continue;
    const id = String(activity.id).trim();
    if (!id) continue;
    activityIds.add(id);
    if (activity.external_id !== undefined && activity.external_id !== null) {
      const externalId = String(activity.external_id).trim();
      if (externalId) externalIds.set(externalId, id);
    }
  }
  return { activityIds, externalIds };
}

async function activityExists(apiKey, activityId) {
  const response = await request(
    `${INTERVALS}/activity/${encodeURIComponent(activityId)}`,
    { headers: { Authorization: basicAuth(apiKey), Accept: 'application/json' } },
    { retries: 2 },
  );
  if (response.status === 404) return false;
  if (response.status === 200) return true;
  throw new SyncError(
    tr(
      `验证 intervals.icu 活动 ${activityId} 失败（HTTP ${response.status}）`,
      `Could not verify intervals.icu activity ${activityId} (HTTP ${response.status})`,
    ),
  );
}

async function uploadFitToIntervals(apiKey, buffer, title, externalId) {
  const url = new URL(`${INTERVALS}/athlete/0/activities`);
  url.searchParams.set('name', title);
  url.searchParams.set('external_id', externalId);
  const form = new FormData();
  form.append(
    'file',
    new Blob([buffer], { type: 'application/octet-stream' }),
    `${externalId}.fit`,
  );
  const response = await request(
    url,
    {
      method: 'POST',
      headers: { Authorization: basicAuth(apiKey) },
      body: form,
    },
    { timeoutMs: 180000, retries: 1 },
  );
  if (response.status !== 200 && response.status !== 201) return null;
  const data = await readJson(response, tr('intervals.icu 上传活动', 'intervals.icu upload'));
  let activityId = data?.activities?.[0]?.id;
  if (activityId === undefined || activityId === null) activityId = data?.id;
  if (activityId === undefined || activityId === null) return null;
  const id = String(activityId).trim();
  if (!id) return null;
  return { activityId: id, created: response.status === 201 };
}

async function setIntervalsActivityType(apiKey, activityId, activityType) {
  const response = await request(
    `${INTERVALS}/activity/${encodeURIComponent(activityId)}`,
    {
      method: 'PUT',
      headers: {
        Authorization: basicAuth(apiKey),
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ type: activityType }),
    },
    { retries: 1 },
  );
  return response.ok;
}

/* ------------------------------------------------------------------ */
/* Dates                                                               */
/* ------------------------------------------------------------------ */

function pad2(value) {
  return String(value).padStart(2, '0');
}

function isoDate(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function parseActivityDate(value) {
  const text = String(value || '').trim();
  const match = /^(\d{4})[-.](\d{2})[-.](\d{2})/.exec(text);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

function activityDateRange(activities) {
  const dates = [];
  for (const activity of activities) {
    const date = parseActivityDate(activity.startTime);
    if (date) dates.push(date);
  }
  if (!dates.length) {
    const today = new Date();
    const oldest = new Date(today);
    oldest.setDate(oldest.getDate() - 365);
    const newest = new Date(today);
    newest.setDate(newest.getDate() + 1);
    return { oldest: isoDate(oldest), newest: isoDate(newest) };
  }
  const oldest = new Date(Math.min(...dates.map(date => date.getTime())));
  oldest.setDate(oldest.getDate() - 1);
  const newest = new Date(Math.max(...dates.map(date => date.getTime())));
  newest.setDate(newest.getDate() + 1);
  return { oldest: isoDate(oldest), newest: isoDate(newest) };
}

/* ------------------------------------------------------------------ */
/* Activity sync                                                       */
/* ------------------------------------------------------------------ */

export async function syncActivities({ auth, apiKey, options, state, log = () => {} }) {
  const result = {
    listed: 0,
    downloaded: 0,
    uploaded: 0,
    linked: 0,
    skipped: 0,
    failed: 0,
    activities: [],
  };
  const force = Boolean(options.forceResync);
  const activityType = typeof options.activityType === 'string' ? options.activityType : '';
  if (activityType && !CYCLING_TYPE_VALUES.has(activityType)) {
    throw new SyncError(
      tr(`不支持的运动类型：${activityType}`, `Unsupported activity type: ${activityType}`),
    );
  }

  log(tr('正在登录 iGPSPORT…', 'Signing in to iGPSPORT…'));
  const login = await loginIgpsport({
    username: auth.username,
    password: auth.password,
    region: auth.region,
  });
  log(tr('iGPSPORT 登录成功', 'Signed in to iGPSPORT'));
  const igp = { token: login.token, region: login.region };

  const activities = await listActivities(igp, options.maxActivities ?? 5);
  result.listed = activities.length;
  log(tr(`发现 ${activities.length} 条最近活动`, `Found ${activities.length} recent activities`));
  for (const activity of activities) {
    log(`  • ${activity.rideId} | ${activity.startTime} | ${activity.title}`);
  }

  state.uploadedActivities = { ...(state.uploadedActivities || {}) };
  const uploaded = state.uploadedActivities;
  const skip = new Set();

  if (!force) {
    const range = activityDateRange(activities);
    log(
      tr(
        `检查 intervals.icu 已有活动（${range.oldest} … ${range.newest}）…`,
        `Checking existing intervals.icu activities (${range.oldest} … ${range.newest})…`,
      ),
    );
    const identities = await fetchActivityIdentities(apiKey, range.oldest, range.newest);
    log(
      tr(
        `intervals.icu 在所选日期范围已有 ${identities.activityIds.size} 条活动`,
        `intervals.icu already has ${identities.activityIds.size} activities in the selected date range`,
      ),
    );
    for (const activity of activities) {
      const key = String(activity.rideId);
      const externalId = `igpsport_${key}`;
      const discovered = identities.externalIds.get(externalId);
      if (discovered) {
        skip.add(key);
        uploaded[key] = discovered;
        continue;
      }
      const mapped = uploaded[key];
      if (!mapped) continue;
      if (identities.activityIds.has(mapped)) {
        skip.add(key);
        continue;
      }
      const exists = await activityExists(apiKey, mapped);
      if (exists) skip.add(key);
      else delete uploaded[key];
    }
  }

  for (const activity of activities) {
    const key = String(activity.rideId);
    const entry = {
      ride_id: key,
      title: activity.title,
      start_time: activity.startTime,
      status: 'skipped',
    };
    result.activities.push(entry);
    if (!force && skip.has(key)) {
      log(tr(`↷ 跳过 ${key} — 已存在于 intervals.icu`, `↷ Skipping ${key} — already on intervals.icu`));
      result.skipped += 1;
      continue;
    }
    try {
      const fitUrl = activity.fitUrl || (await resolveFitUrl(igp, key));
      if (!fitUrl) {
        log(tr(`⚠ 无法获取 ${key} 的 FIT 下载地址`, `⚠ Could not resolve the FIT download URL for ${key}`));
        result.failed += 1;
        entry.status = 'failed';
        continue;
      }
      log(tr(`正在下载 ${key}…`, `Downloading ${key}…`));
      const buffer = await downloadFit(fitUrl);
      result.downloaded += 1;
      log(tr(`正在上传 ${key} 到 intervals.icu…`, `Uploading ${key} to intervals.icu…`));
      const upload = await uploadFitToIntervals(apiKey, buffer, activity.title, `igpsport_${key}`);
      if (!upload) {
        log(tr(`✗ ${key} 上传失败`, `✗ Failed to upload ${key}`));
        result.failed += 1;
        entry.status = 'failed';
        continue;
      }
      uploaded[key] = upload.activityId;
      if (upload.created) {
        log(tr(`✓ 已上传 ${key}：${activity.title}`, `✓ Uploaded ${key}: ${activity.title}`));
        result.uploaded += 1;
        entry.status = 'uploaded';
      } else {
        log(tr(`↔ 已关联 ${key}：${activity.title}`, `↔ Linked ${key}: ${activity.title}`));
        result.linked += 1;
        entry.status = 'linked';
      }
      if (upload.created && activityType) {
        const ok = await setIntervalsActivityType(apiKey, upload.activityId, activityType);
        if (ok) {
          log(
            tr(
              `↻ 设置 ${key} 运动类型 → ${activityType}`,
              `↻ Set activity type for ${key} → ${activityType}`,
            ),
          );
        } else {
          log(
            tr(
              `⚠ 无法设置 ${key} 的运动类型`,
              `⚠ Could not set the activity type for ${key}`,
            ),
          );
        }
      }
    } catch (error) {
      log(
        tr(
          `✗ ${key} 同步失败：${error.message || String(error)}`,
          `✗ ${key} sync failed: ${error.message || String(error)}`,
        ),
      );
      result.failed += 1;
      entry.status = 'failed';
    }
  }

  log(
    tr(
      `活动同步结束：上传 ${result.uploaded}，关联 ${result.linked}，跳过 ${result.skipped}，失败 ${result.failed}`,
      `Activity sync finished: uploaded ${result.uploaded}, linked ${result.linked}, skipped ${result.skipped}, failed ${result.failed}`,
    ),
  );
  return result;
}

/* ------------------------------------------------------------------ */
/* Planned workouts: intervals.icu -> iGPSPORT                         */
/* ------------------------------------------------------------------ */

function toNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function toInt(value) {
  const number = toNumber(value);
  return number === null ? null : Math.trunc(number);
}

function mapPowerTarget(step) {
  const resolved = step._power;
  if (resolved && typeof resolved === 'object') {
    const start = toNumber(resolved.start);
    const end = toNumber(resolved.end);
    const value = toNumber(resolved.value);
    let min = start !== null ? start : value;
    let max = end !== null ? end : value;
    if (min === null && max === null) return null;
    min = Math.trunc(min !== null ? min : max);
    max = Math.trunc(max !== null ? max : min);
    if (min > max) [min, max] = [max, min];
    return { unit: 'PowerCustom', value: 0, minValue: min, maxValue: max };
  }
  const power = step.power;
  if (!power || typeof power !== 'object') return null;
  const units = String(power.units || '').toLowerCase();
  const start = toNumber(power.start);
  const end = toNumber(power.end);
  const value = toNumber(power.value);
  let min = start !== null ? start : value;
  let max = end !== null ? end : value;
  if (min === null && max === null) return null;
  min = Math.trunc(min !== null ? min : max);
  max = Math.trunc(max !== null ? max : min);
  if (min > max) [min, max] = [max, min];
  if (units === '%ftp') {
    return { unit: 'PercentOfFTP', minValue: min, maxValue: max };
  }
  return { unit: 'PowerCustom', value: 0, minValue: min, maxValue: max };
}

function mapHrTarget(step) {
  const resolved = step._hr;
  if (resolved && typeof resolved === 'object') {
    const start = toNumber(resolved.start);
    const end = toNumber(resolved.end);
    const value = toNumber(resolved.value);
    if (start !== null && end !== null) {
      return {
        unit: 'HeartRateCustom',
        minValue: Math.trunc(start),
        maxValue: Math.trunc(end),
      };
    }
    if (value !== null) {
      if (value >= 1 && value <= 5 && value === Math.trunc(value)) {
        return { unit: 'HeartRate', value: Math.trunc(value) };
      }
      return {
        unit: 'HeartRateCustom',
        minValue: Math.trunc(value),
        maxValue: Math.trunc(value),
      };
    }
  }
  const hr = step.hr;
  if (!hr || typeof hr !== 'object') return null;
  const value = toNumber(hr.value);
  const start = toNumber(hr.start);
  const end = toNumber(hr.end);
  if (start !== null && end !== null) {
    return {
      unit: 'HeartRateCustom',
      minValue: Math.trunc(start),
      maxValue: Math.trunc(end),
    };
  }
  if (value !== null) {
    if (value >= 1 && value <= 5 && value === Math.trunc(value)) {
      return { unit: 'HeartRate', value: Math.trunc(value) };
    }
    return {
      unit: 'HeartRateCustom',
      minValue: Math.trunc(value),
      maxValue: Math.trunc(value),
    };
  }
  return null;
}

function mapCadenceTarget(step) {
  const cadence = step.cadence;
  if (!cadence || typeof cadence !== 'object') return null;
  const value = toNumber(cadence.value);
  const start = toNumber(cadence.start);
  const end = toNumber(cadence.end);
  let min = start !== null ? start : value;
  let max = end !== null ? end : value;
  if (min === null && max === null) return null;
  min = Math.trunc(min !== null ? min : max);
  max = Math.trunc(max !== null ? max : min);
  return { unit: 'Cadence', minValue: min, maxValue: max };
}

function stepName(step, index) {
  const text = String(step.text || '').trim();
  if (text) return text.slice(0, 64);
  return `Step ${index}`;
}

function intensityClass(step) {
  const intensity = String(step.intensity || '').toLowerCase();
  if (step.warmup || intensity === 'warmup') return 'WarmUp';
  if (step.cooldown || intensity === 'cooldown') return 'CoolDown';
  if (intensity === 'rest' || intensity === 'recovery') return 'Rest';
  return 'Active';
}

function mapIcuStep(step, index) {
  const reps = step.reps;
  const nested = step.steps;
  if (reps && Array.isArray(nested) && nested.length) {
    const childSteps = [];
    nested.forEach((child, childIndex) => {
      if (!child || typeof child !== 'object') return;
      const mapped = mapIcuStep(child, childIndex + 1);
      if (mapped) childSteps.push(mapped);
    });
    if (!childSteps.length) return null;
    return {
      type: 'Repetition',
      name: stepName(step, index),
      uuid: randomUUID(),
      intensityClass: 'Active',
      openDuration: 'false',
      length: { unit: 'Repetition', value: Math.trunc(Number(reps)) },
      steps: childSteps,
    };
  }
  const openDuration = Boolean(step.until_lap_press);
  const igpsStep = {
    type: 'Step',
    name: stepName(step, index),
    uuid: randomUUID(),
    intensityClass: intensityClass(step),
    openDuration: openDuration ? 'true' : 'false',
  };
  if (!openDuration) {
    const duration = toNumber(step.duration);
    if (duration === null) return null;
    igpsStep.length = { unit: 'Second', value: Math.trunc(duration) };
  }
  const powerTarget = mapPowerTarget(step);
  if (powerTarget) {
    igpsStep.intensityTarget = powerTarget;
  } else {
    const hrTarget = mapHrTarget(step);
    if (hrTarget) igpsStep.intensityTarget = hrTarget;
  }
  const cadenceTarget = mapCadenceTarget(step);
  if (cadenceTarget) igpsStep.cadenceTarget = cadenceTarget;
  return igpsStep;
}

function totalWorkoutTime(structure, workoutDoc) {
  const docDuration = workoutDoc?.duration;
  if (typeof docDuration === 'number' && docDuration > 0) return Math.trunc(docDuration);
  let total = 0;
  const walk = (steps, repeat = 1) => {
    for (const step of steps) {
      if (step.type === 'Repetition') {
        const reps = Math.trunc(Number(step.length?.value ?? 1)) || 1;
        walk(step.steps || [], repeat * reps);
      } else if (step.openDuration !== 'true') {
        if (step.length?.unit === 'Second') {
          total += Math.trunc(Number(step.length.value || 0)) * repeat;
        }
      }
    }
  };
  walk(structure);
  return total;
}

export function icuWorkoutDocToIgps(name, description, workoutDoc, existingWorkoutId) {
  const rawSteps = workoutDoc?.steps;
  if (!Array.isArray(rawSteps) || !rawSteps.length) return null;
  const structure = [];
  rawSteps.forEach((step, index) => {
    if (!step || typeof step !== 'object') return;
    const mapped = mapIcuStep(step, index + 1);
    if (mapped) structure.push(mapped);
  });
  if (!structure.length) return null;
  const docDescription = String(workoutDoc?.description || description || '');
  const data = {
    title: String(name || 'Workout').slice(0, 64),
    description: docDescription.slice(0, 500),
    totalTime: totalWorkoutTime(structure, workoutDoc),
    workoutType: 'bike',
    sportBigType: 1,
    allowDeletion: true,
    structure,
  };
  if (existingWorkoutId) data.id = String(existingWorkoutId);
  return { data };
}

function mobileHeaders(token, memberId, cfg) {
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
    'Accept-Language': cfg.acceptLanguage,
    'Content-Type': 'application/json; charset=UTF-8',
    'User-Agent': 'intervalssync/1.0',
    'qiwu-app-version': '8.06.36',
    timezone: 'UTC',
  };
  if (memberId !== null && memberId !== undefined) headers['qiwu-uid'] = String(memberId);
  return headers;
}

async function fetchLibraryFolders(apiKey) {
  const response = await request(
    `${INTERVALS}/athlete/0/folders`,
    { headers: { Authorization: basicAuth(apiKey), Accept: 'application/json' } },
    { retries: 2 },
  );
  if (response.status === 401 || response.status === 403) {
    throw new SyncError(
      tr(
        'intervals.icu API Key 已失效或没有读取资料库的权限，请重新连接账号。',
        'The intervals.icu API key is invalid or cannot read the workout library. Reconnect the account.',
      ),
    );
  }
  if (!response.ok) {
    throw new SyncError(
      tr(
        `读取 intervals.icu 资料库失败（HTTP ${response.status}）`,
        `Could not load the intervals.icu workout library (HTTP ${response.status})`,
      ),
    );
  }
  const folders = await readJson(
    response,
    tr('intervals.icu 资料库', 'intervals.icu workout library'),
  );
  if (!Array.isArray(folders)) {
    throw new SyncError(
      tr(
        'intervals.icu 资料库响应格式异常',
        'The intervals.icu workout library response has an unexpected format',
      ),
    );
  }
  return folders;
}

function libraryWorkoutIsStructured(workout) {
  return Boolean(
    workout &&
      typeof workout === 'object' &&
      workout.workout_doc &&
      typeof workout.workout_doc === 'object' &&
      Array.isArray(workout.workout_doc.steps) &&
      workout.workout_doc.steps.length,
  );
}

/**
 * List the athlete's own and shared workout-library folders. `/folders` is the
 * only library endpoint that returns the workouts inside each folder: the
 * per-folder GET route is not available and `/workouts` excludes shared
 * folders, so both the picker and the uploader read from this response.
 */
export async function listWorkoutFolders(apiKey) {
  const folders = await fetchLibraryFolders(apiKey);
  return folders
    .filter(folder => folder && folder.type === 'FOLDER' && Number.isFinite(Number(folder.id)))
    .map(folder => {
      const workouts = Array.isArray(folder.children) ? folder.children : [];
      const cycling = workouts.filter(workout => {
        if (!workout || typeof workout !== 'object') return false;
        if (!CYCLING_TYPE_VALUES.has(String(workout.type || 'Ride'))) return false;
        return libraryWorkoutIsStructured(workout);
      });
      return {
        id: Math.trunc(Number(folder.id)),
        name: String(folder.name || `Folder ${folder.id}`),
        workoutCount: workouts.length,
        cyclingCount: cycling.length,
        readOnly: folder.canEdit === false,
      };
    });
}

async function fetchFolderWorkouts(apiKey, folderId) {
  const wantedId = toInt(folderId);
  if (wantedId === null) {
    throw new SyncError(
      tr(
        '请选择 intervals.icu 资料库文件夹。',
        'Select an intervals.icu workout-library folder.',
      ),
    );
  }
  const folders = await fetchLibraryFolders(apiKey);
  const folder = folders.find(
    item => item && item.type === 'FOLDER' && toInt(item.id) === wantedId,
  );
  if (!folder) {
    throw new SyncError(
      tr(
        `在 intervals.icu 资料库中找不到所选文件夹（ID ${wantedId}）。请刷新文件夹列表后重试。`,
        `The selected folder (ID ${wantedId}) was not found in the intervals.icu workout library. Refresh the folder list and try again.`,
      ),
    );
  }
  const workouts = [];
  for (const item of Array.isArray(folder.children) ? folder.children : []) {
    if (!item || typeof item !== 'object') continue;
    const workoutId = toInt(item.id);
    if (workoutId === null) continue;
    workouts.push({
      workoutId,
      name: String(item.name || 'Workout'),
      description: String(item.description || ''),
      activityType: String(item.type || 'Ride'),
      workoutDoc: item.workout_doc && typeof item.workout_doc === 'object' ? item.workout_doc : null,
    });
  }
  return {
    folder: { id: wantedId, name: String(folder.name || `Folder ${wantedId}`) },
    workouts,
  };
}

async function fetchAllCustomWorkouts(auth) {
  const cfg = regionConfig(auth.region);
  const byId = new Map();
  let page = 1;
  while (page <= 200) {
    const url = new URL(`${cfg.mobileApiBase}/WorkOut/CustomWorkout`);
    url.searchParams.set('PageIndex', String(page));
    url.searchParams.set('PageSize', '50');
    const response = await request(
      url,
      { headers: { Authorization: `Bearer ${auth.token}`, Accept: 'application/json' } },
      { retries: 2 },
    );
    if (!response.ok) {
      throw new SyncError(
        tr(
          `获取 iGPSPORT 自定义训练失败（HTTP ${response.status}）`,
          `Could not load iGPSPORT custom workouts (HTTP ${response.status})`,
        ),
      );
    }
    const body = await readJson(response, tr('iGPSPORT 自定义训练', 'iGPSPORT custom workouts'));
    if (body?.code !== 0) break;
    const items = Array.isArray(body?.data?.items) ? body.data.items : [];
    if (!items.length) break;
    for (const item of items) {
      if (!item || typeof item !== 'object') continue;
      const id = item.workoutId ?? item.id ?? item.workout_id;
      const number = toInt(id);
      if (number !== null) {
        byId.set(number, String(item.title ?? item.name ?? item.workoutName ?? '').trim());
      }
    }
    if (items.length < 50) break;
    page += 1;
  }
  return byId;
}

async function uploadCustomWorkout(auth, body) {
  const cfg = regionConfig(auth.region);
  const response = await request(
    `${cfg.mobileApiBase}/WorkOut/EditCustomWorkOut`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${auth.token}`,
        'Content-Type': 'application/json; charset=UTF-8',
        Accept: 'application/json',
        'User-Agent': 'intervalssync/1.0',
      },
      body: JSON.stringify(body),
    },
    { retries: 1 },
  );
  if (!response.ok) return null;
  const data = await readJson(response, tr('iGPSPORT 创建训练', 'iGPSPORT workout creation'));
  if (data?.code !== 0) return null;
  const id = toInt(data?.data?.workoutId);
  return id !== null ? id : null;
}

function workoutTitleKey(name) {
  return String(name || '').trim().slice(0, 64).toLowerCase();
}

export async function uploadWorkouts({ auth, apiKey, options, state, log = () => {} }) {
  const result = {
    folderId: null,
    folderName: null,
    listed: 0,
    uploaded: 0,
    skipped: 0,
    failed: 0,
    noSteps: 0,
  };
  const folderId = toInt(options?.workoutFolderId);
  if (folderId === null) {
    throw new SyncError(
      tr(
        '请先在训练同步页选择一个 intervals.icu 资料库文件夹。',
        'Select an intervals.icu workout-library folder on the training sync page first.',
      ),
    );
  }

  log(tr('正在登录 iGPSPORT…', 'Signing in to iGPSPORT…'));
  const login = await loginIgpsport({
    username: auth.username,
    password: auth.password,
    region: auth.region,
  });
  log(tr('iGPSPORT 登录成功', 'Signed in to iGPSPORT'));
  const igp = { token: login.token, region: login.region };

  log(tr('读取 iGPSPORT 自定义训练列表…', 'Loading iGPSPORT custom workouts…'));
  const liveWorkouts = await fetchAllCustomWorkouts(igp);
  const liveIds = new Set(liveWorkouts.keys());
  log(
    tr(
      `iGPSPORT 现有 ${liveIds.size} 个自定义训练`,
      `iGPSPORT has ${liveIds.size} custom workouts`,
    ),
  );

  log(tr('读取 intervals.icu 资料库及所选文件夹…', 'Loading the intervals.icu workout library and selected folder…'));
  const source = await fetchFolderWorkouts(apiKey, folderId);
  result.folderId = source.folder.id;
  result.folderName = source.folder.name;
  result.listed = source.workouts.length;
  log(
    tr(
      `读取资料库文件夹「${source.folder.name}」：共 ${source.workouts.length} 个课程`,
      `Loaded library folder “${source.folder.name}”: ${source.workouts.length} workouts`,
    ),
  );

  state.uploadedWorkouts = { ...(state.uploadedWorkouts || {}) };
  const uploadedMap = state.uploadedWorkouts;
  const force = Boolean(options.forceResync);

  // Before this release, uploads were keyed by intervals.icu calendar event id.
  // Their live iGPSPORT ids + titles let the first library sync recognise those
  // already-uploaded courses instead of creating duplicates.
  const legacyIds = new Set();
  for (const [key, value] of Object.entries(uploadedMap)) {
    if (key.startsWith('library:')) continue;
    const id = toInt(value);
    if (id !== null && liveIds.has(id)) legacyIds.add(id);
  }
  const legacyByTitle = new Map();
  for (const id of legacyIds) {
    const key = workoutTitleKey(liveWorkouts.get(id));
    if (!key) continue;
    if (!legacyByTitle.has(key)) legacyByTitle.set(key, []);
    legacyByTitle.get(key).push(id);
  }

  for (const workout of source.workouts) {
    const mappingKey = `library:${workout.workoutId}`;
    if (!CYCLING_TYPE_VALUES.has(workout.activityType)) {
      log(
        tr(
          `↷ 跳过「${workout.name}」— 暂不支持的运动类型 ${workout.activityType}`,
          `↷ Skipping “${workout.name}” — unsupported type ${workout.activityType}`,
        ),
      );
      result.skipped += 1;
      continue;
    }

    let storedId = toInt(uploadedMap[mappingKey]);
    let onIgpsport = storedId !== null && liveIds.has(storedId);
    if (!onIgpsport) {
      const candidates = legacyByTitle.get(workoutTitleKey(workout.name));
      while (candidates && candidates.length) {
        const candidate = candidates.shift();
        if (!liveIds.has(candidate)) continue;
        storedId = candidate;
        onIgpsport = true;
        uploadedMap[mappingKey] = candidate;
        log(
          tr(
            `↔ 已关联旧版日历上传过的「${workout.name}」（iGPSPORT workoutId ${candidate}）`,
            `↔ Linked “${workout.name}” previously uploaded via the calendar (iGPSPORT workoutId ${candidate})`,
          ),
        );
        break;
      }
    }

    if (onIgpsport && !force) {
      log(
        tr(
          `↷ 跳过「${workout.name}」— 已存在于 iGPSPORT`,
          `↷ Skipping “${workout.name}” — already on iGPSPORT`,
        ),
      );
      result.skipped += 1;
      continue;
    }

    const updateId = force && onIgpsport ? storedId : null;
    const body = icuWorkoutDocToIgps(
      workout.name,
      workout.description,
      workout.workoutDoc,
      updateId,
    );
    if (!body) {
      log(
        tr(
          `⚠ 跳过「${workout.name}」— 没有结构化的训练步骤`,
          `⚠ Skipping “${workout.name}” — no structured steps`,
        ),
      );
      result.noSteps += 1;
      continue;
    }
    log(tr(`正在上传「${workout.name}」…`, `Uploading “${workout.name}”…`));
    try {
      const workoutId = await uploadCustomWorkout(igp, body);
      if (workoutId === null) {
        log(tr(`✗ 「${workout.name}」上传失败`, `✗ Failed to upload “${workout.name}”`));
        result.failed += 1;
        continue;
      }
      uploadedMap[mappingKey] = workoutId;
      liveIds.add(workoutId);
      result.uploaded += 1;
      log(
        tr(
          `${updateId !== null ? '✓ 已更新' : '✓ 已上传'}「${workout.name}」（workoutId ${workoutId}）`,
          `${updateId !== null ? '✓ Updated' : '✓ Uploaded'} “${workout.name}” (workoutId ${workoutId})`,
        ),
      );
    } catch (error) {
      log(
        tr(
          `✗ 「${workout.name}」上传失败：${error.message || String(error)}`,
          `✗ Failed to upload “${workout.name}”: ${error.message || String(error)}`,
        ),
      );
      result.failed += 1;
    }
  }

  for (const [workoutKey, value] of Object.entries(uploadedMap)) {
    const id = toInt(value);
    if (id === null || !liveIds.has(id)) delete uploadedMap[workoutKey];
  }

  log(
    tr(
      `资料库文件夹「${result.folderName}」上传结束：上传 ${result.uploaded}，跳过 ${result.skipped}，无步骤 ${result.noSteps}，失败 ${result.failed}`,
      `Library folder “${result.folderName}” upload finished: uploaded ${result.uploaded}, skipped ${result.skipped}, no steps ${result.noSteps}, failed ${result.failed}`,
    ),
  );
  return result;
}

/* ------------------------------------------------------------------ */
/* Local course library -> iGPSPORT custom workouts                    */
/* ------------------------------------------------------------------ */

/**
 * Upload selected local courses. The first upload creates a custom workout;
 * later syncs update the same iGPSPORT workout id when the local copy changed.
 */
export async function syncLibraryCourses({
  auth,
  courses,
  state,
  log = () => {},
  force = false,
  onCourseSynced = () => {},
}) {
  const list = Array.isArray(courses) ? courses : [];
  const result = {
    total: list.length,
    uploaded: 0,
    updated: 0,
    skipped: 0,
    failed: 0,
    courses: [],
  };

  log(tr('正在登录 iGPSPORT…', 'Signing in to iGPSPORT…'));
  const login = await loginIgpsport({
    username: auth.username,
    password: auth.password,
    region: auth.region,
  });
  log(tr('iGPSPORT 登录成功', 'Signed in to iGPSPORT'));
  const igp = { token: login.token, region: login.region };

  log(tr('读取 iGPSPORT「我的课程」列表…', 'Loading iGPSPORT custom workouts…'));
  const liveWorkouts = await fetchAllCustomWorkouts(igp);
  const liveIds = new Set(liveWorkouts.keys());
  log(
    tr(
      `iGPSPORT 现有 ${liveIds.size} 个自定义训练`,
      `iGPSPORT has ${liveIds.size} custom workouts`,
    ),
  );

  state.uploadedCourses =
    state.uploadedCourses && typeof state.uploadedCourses === 'object'
      ? { ...state.uploadedCourses }
      : {};
  const mapping = state.uploadedCourses;

  for (const course of list) {
    const entry = { id: course.id, name: course.name, status: 'skipped' };
    try {
      const hash = courseContentFingerprint(course);
      const stored = mapping[course.id];
      const oldId = toInt(stored && typeof stored === 'object' ? stored.igpsportId : stored);
      const hasLive = oldId !== null && liveIds.has(oldId);
      const unchanged =
        hasLive && stored && typeof stored === 'object' && stored.contentHash === hash;

      if (unchanged && !force) {
        log(
          tr(
            `↷ 跳过「${course.name}」— iGPSPORT 中已是最新（ID ${oldId}）`,
            `↷ Skipping “${course.name}” — already up to date on iGPSPORT (ID ${oldId})`,
          ),
        );
        result.skipped += 1;
        result.courses.push(entry);
        continue;
      }

      log(
        hasLive
          ? tr(`正在更新「${course.name}」…`, `Updating “${course.name}”…`)
          : tr(`正在上传「${course.name}」…`, `Uploading “${course.name}”…`),
      );
      const workoutDoc = courseToIntervalsWorkoutDoc(course);
      const body = icuWorkoutDocToIgps(
        course.name,
        course.description,
        workoutDoc,
        hasLive ? oldId : null,
      );
      if (!body) throw new Error(tr('没有可上传的结构化训练步骤', 'No structured steps to upload'));
      const workoutId = await uploadCustomWorkout(igp, body);
      if (workoutId === null) throw new Error(tr('iGPSPORT 拒绝了该课程', 'iGPSPORT rejected the workout'));

      const info = {
        igpsportId: workoutId,
        contentHash: hash,
        syncedAt: new Date().toISOString(),
        name: course.name,
      };
      mapping[course.id] = info;
      liveIds.add(workoutId);
      await onCourseSynced(course, info);
      if (hasLive) {
        result.updated += 1;
        entry.status = 'updated';
        entry.igpsportId = workoutId;
        log(
          tr(
            `✓ 已更新「${course.name}」（iGPSPORT workoutId ${workoutId}）`,
            `✓ Updated “${course.name}” (iGPSPORT workoutId ${workoutId})`,
          ),
        );
      } else {
        result.uploaded += 1;
        entry.status = 'uploaded';
        entry.igpsportId = workoutId;
        log(
          tr(
            `✓ 已上传「${course.name}」（iGPSPORT workoutId ${workoutId}）`,
            `✓ Uploaded “${course.name}” (iGPSPORT workoutId ${workoutId})`,
          ),
        );
      }
    } catch (error) {
      const message = error?.message || String(error);
      entry.status = 'failed';
      entry.error = message;
      result.failed += 1;
      log(
        tr(
          `✗ 「${course.name}」同步失败：${message}`,
          `✗ Could not sync “${course.name}”: ${message}`,
        ),
      );
    }
    result.courses.push(entry);
  }

  log(
    tr(
      `课程同步结束：新上传 ${result.uploaded}，更新 ${result.updated}，跳过 ${result.skipped}，失败 ${result.failed}`,
      `Course sync finished: uploaded ${result.uploaded}, updated ${result.updated}, skipped ${result.skipped}, failed ${result.failed}`,
    ),
  );
  return result;
}

/* ------------------------------------------------------------------ */
/* Zones: intervals.icu -> iGPSPORT profile                            */
/* ------------------------------------------------------------------ */

const POWER_INTERIOR_CAP = 1999;
const POWER_LAST_ZONE_END = 2500;
const OPEN_ZONE_SENTINEL_PCT = 999;

function enforceStrictlyIncreasing(ends, cap) {
  if (!ends.length) return ends;
  const out = ends.map(value => Math.trunc(value));
  for (let index = 1; index < out.length; index += 1) {
    if (out[index] <= out[index - 1]) out[index] = out[index - 1] + 1;
  }
  out[out.length - 1] = Math.min(out[out.length - 1], cap);
  if (out.length > 1 && out[out.length - 1] <= out[out.length - 2]) {
    let index = out.length - 2;
    while (index > 0 && out[index] >= out[index + 1]) {
      out[index] = out[index + 1] - 1;
      index -= 1;
    }
    if (out[0] >= out[1]) out[0] = Math.max(0, out[1] - 1);
  }
  return out;
}

function slotEndValues(intervalsEnds, slotCount, cap) {
  if (slotCount <= 0) return [];
  if (!intervalsEnds.length) {
    return Array.from({ length: slotCount }, (_, index) => cap - index);
  }
  let ends = intervalsEnds.map(value => Math.trunc(value));
  const n = ends.length;
  const padCount = slotCount - n;
  if (padCount > 0 && n >= 2 && ends[n - 1] >= cap - padCount) {
    ends = ends.slice(0, n - 1);
  }
  const m = ends.length;
  const pad = slotCount - m;
  let result;
  if (m === slotCount) {
    result = ends.slice();
  } else if (m < slotCount) {
    result = ends.slice();
    for (let index = 0; index < pad; index += 1) {
      result.push(cap - pad + 1 + index);
    }
  } else {
    result = ends.slice(0, slotCount - 1);
    result.push(ends[ends.length - 1]);
  }
  return enforceStrictlyIncreasing(result, cap);
}

function applyEndValues(endValues, igpsportZones) {
  const out = [];
  let start = 0;
  igpsportZones.forEach((zone, index) => {
    if (!zone || typeof zone !== 'object') return;
    const updated = { ...zone };
    updated.start = start;
    updated.end = endValues[index];
    start = endValues[index];
    out.push(updated);
  });
  return out;
}

export function mapPowerZones(intervalsPct, ftp, igpsportZones) {
  if (!Array.isArray(igpsportZones) || !igpsportZones.length) return [];
  if (!(ftp > 0) || !Array.isArray(intervalsPct) || !intervalsPct.length) return [];
  let ends = intervalsPct.map(pct => Math.round((ftp * pct) / 100));
  if (intervalsPct[intervalsPct.length - 1] >= OPEN_ZONE_SENTINEL_PCT && ends.length > 1) {
    ends = ends.slice(0, -1);
  }
  const slotCount = igpsportZones.length;
  if (slotCount === 1) {
    return applyEndValues([POWER_LAST_ZONE_END], igpsportZones);
  }
  let interior = slotEndValues(ends, slotCount - 1, POWER_INTERIOR_CAP);
  if (interior.length) {
    interior[interior.length - 1] = Math.min(
      interior[interior.length - 1],
      POWER_INTERIOR_CAP,
    );
  }
  interior = enforceStrictlyIncreasing(interior, POWER_INTERIOR_CAP);
  return applyEndValues([...interior, POWER_LAST_ZONE_END], igpsportZones);
}

export function mapHrZones(intervalsBpm, maxHr, igpsportZones) {
  if (!Array.isArray(igpsportZones) || !igpsportZones.length) return [];
  if (!(maxHr > 0) || !Array.isArray(intervalsBpm) || !intervalsBpm.length) return [];
  const cap = Math.round(maxHr);
  const ends = intervalsBpm.map(bpm => Math.round(bpm));
  ends[ends.length - 1] = Math.min(ends[ends.length - 1], cap);
  const slotEnds = slotEndValues(ends, igpsportZones.length, cap);
  return applyEndValues(slotEnds, igpsportZones);
}

function wholeKg(value) {
  const number = toNumber(value);
  if (number === null) return null;
  const kg = Math.round(number);
  return kg > 0 ? kg : null;
}

function zoneRangeSummary(zones) {
  if (!Array.isArray(zones) || !zones.length) return '(none)';
  return zones.map(zone => `${zone?.start}-${zone?.end}`).join(' | ');
}

function profileSummary(body, weight) {
  const member = body?.member && typeof body.member === 'object' ? body.member : {};
  const power = Array.isArray(body?.power) ? body.power : [];
  const heartRate = Array.isArray(body?.heartRate) ? body.heartRate : [];
  return {
    ftp: member.ftp ?? null,
    lthr: member.lthr ?? null,
    mhr: member.mhr ?? null,
    weight: weight !== undefined && weight !== null ? weight : member.weight ?? null,
    heartRateComputeMode: member.heartRateComputeMode ?? null,
    power_zones: zoneRangeSummary(power),
    hr_zones: zoneRangeSummary(heartRate),
  };
}

async function fetchSportSettings(apiKey, sport) {
  const response = await request(
    `${INTERVALS}/athlete/0/sport-settings/${encodeURIComponent(sport)}`,
    { headers: { Authorization: basicAuth(apiKey), Accept: 'application/json' } },
    { retries: 2 },
  );
  if (!response.ok) {
    throw new SyncError(
      tr(
        `获取 intervals.icu 运动设置失败（HTTP ${response.status}）`,
        `Could not load intervals.icu sport settings (HTTP ${response.status})`,
      ),
    );
  }
  const data = await readJson(response, tr('intervals.icu 运动设置', 'intervals.icu sport settings'));
  const numList = value =>
    Array.isArray(value)
      ? value.map(toNumber).filter(item => item !== null)
      : [];
  return {
    ftp: toNumber(data?.ftp),
    lthr: toNumber(data?.lthr),
    maxHr: toNumber(data?.max_hr),
    powerZones: numList(data?.power_zones),
    hrZones: numList(data?.hr_zones),
  };
}

/**
 * Read the athlete's current cycling FTP from intervals.icu. This is used only
 * for display (course charts show both %FTP and the equivalent watts); it never
 * changes the synced profile or the course data.
 */
export async function fetchAthleteFtp({ apiKey, sport = 'Ride' } = {}) {
  if (!apiKey) {
    throw new SyncError(
      tr('请先连接 intervals.icu 账号。', 'Connect an intervals.icu account first.'),
    );
  }
  const requestedSport = typeof sport === 'string' && sport.trim() ? sport.trim() : 'Ride';
  let settings = await fetchSportSettings(apiKey, requestedSport);
  let ftp = settings.ftp;
  let resolvedSport = requestedSport;
  if ((ftp === null || ftp <= 0) && requestedSport !== 'Ride') {
    settings = await fetchSportSettings(apiKey, 'Ride');
    ftp = settings.ftp;
    resolvedSport = 'Ride';
  }
  return {
    ftp: ftp !== null && Number.isFinite(ftp) && ftp > 0 ? Math.round(ftp) : null,
    sport: resolvedSport,
  };
}

async function fetchAthleteWeight(apiKey) {
  const response = await request(
    `${INTERVALS}/athlete/0`,
    { headers: { Authorization: basicAuth(apiKey), Accept: 'application/json' } },
    { retries: 2 },
  );
  if (!response.ok) {
    throw new SyncError(
      tr(
        `获取 intervals.icu 体重失败（HTTP ${response.status}）`,
        `Could not load intervals.icu athlete weight (HTTP ${response.status})`,
      ),
    );
  }
  const data = await readJson(response, tr('intervals.icu 账号', 'intervals.icu account'));
  return toNumber(data?.icu_weight) || toNumber(data?.weight);
}

function unwrapIntervalData(body) {
  if (!body || typeof body !== 'object') return null;
  if (body.code !== 0) return null;
  const data = body.data;
  if (data && typeof data === 'object') {
    if (data.member) return data;
    if (data.data && typeof data.data === 'object' && data.data.member) return data.data;
    for (const key of ['intervalInfo', 'userIntervalInfo', 'personalIntervalInfo']) {
      if (data[key] && typeof data[key] === 'object' && data[key].member) return data[key];
    }
  }
  return body.member ? body : null;
}

async function fetchPersonalIntervalInfo(cfg, headers) {
  const getHeaders = { ...headers };
  delete getHeaders['Content-Type'];
  const response = await request(`${cfg.mobileApiBase}/v2/User/UserIntervalInfo`, {
    headers: getHeaders,
  }, { retries: 2 });
  const body = await readJson(response, tr('iGPSPORT 个人区间', 'iGPSPORT personal zones'));
  const unwrapped = unwrapIntervalData(body);
  if (!unwrapped) {
    const message = body?.message || `HTTP ${response.status}`;
    throw new SyncError(
      tr(
        `读取 iGPSPORT 个人区间失败：${message}`,
        `Could not read iGPSPORT personal zones: ${message}`,
      ),
    );
  }
  return unwrapped;
}

async function fetchUserInfo(cfg, headers) {
  const getHeaders = { ...headers };
  delete getHeaders['Content-Type'];
  const response = await request(`${cfg.mobileApiBase}/User/UserInfo`, {
    headers: getHeaders,
  }, { retries: 2 });
  const body = await readJson(response, tr('iGPSPORT 用户信息', 'iGPSPORT user profile'));
  if (!body || typeof body !== 'object' || (body.code !== 0 && body.code !== null && body.code !== undefined)) {
    throw new SyncError(
      tr(
        `读取 iGPSPORT 用户信息失败：${body?.message || `HTTP ${response.status}`}`,
        `Could not read iGPSPORT user profile: ${body?.message || `HTTP ${response.status}`}`,
      ),
    );
  }
  if (!body.data || typeof body.data !== 'object') {
    throw new SyncError(
      tr('读取 iGPSPORT 用户信息失败：缺少 data', 'Could not read iGPSPORT user profile: missing data'),
    );
  }
  return body.data;
}

async function postIgpsport(cfg, headers, path, body, what) {
  const response = await request(`${cfg.mobileApiBase}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  }, { retries: 1 });
  const data = await readJson(response, what);
  if (!response.ok) {
    throw new SyncError(
      tr(`${what}失败（HTTP ${response.status}）`, `${what} failed (HTTP ${response.status})`),
    );
  }
  if (data && typeof data === 'object' && data.code !== 0 && data.code !== undefined && data.code !== null) {
    throw new SyncError(
      tr(
        `${what}失败：${data.message || data.msg || '未知错误'}`,
        `${what} failed: ${data.message || data.msg || 'unknown error'}`,
      ),
    );
  }
  return data;
}

function applyIntervalsSettings(current, settings) {
  const updated = structuredClone(current);
  const member = updated.member;
  if (!member || typeof member !== 'object') {
    throw new SyncError(
      tr(
        'iGPSPORT 个人资料缺少 member 字段',
        'The iGPSPORT profile payload has no member block',
      ),
    );
  }
  const ftp = Math.round(settings.ftp || 0);
  const maxHr = Math.round(settings.maxHr || 0);
  const lthr = settings.lthr !== null ? Math.round(settings.lthr || 0) : member.lthr;
  member.ftp = ftp;
  member.mhr = maxHr;
  if (lthr !== undefined && lthr !== null) member.lthr = lthr;
  member.heartRateComputeMode = 0;
  if (Array.isArray(updated.power) && updated.power.length) {
    updated.power = mapPowerZones(settings.powerZones, ftp, updated.power);
  }
  if (Array.isArray(updated.heartRate) && updated.heartRate.length) {
    updated.heartRate = mapHrZones(settings.hrZones, maxHr, updated.heartRate);
  }
  return updated;
}

function buildPersonalUserInfoPayload(userInfo, weightKg) {
  const rawArea = userInfo.cityId;
  const areaId =
    rawArea !== null && rawArea !== undefined && rawArea !== '' && rawArea !== 0 && rawArea !== '0'
      ? rawArea
      : userInfo.areaId;
  const gender = userInfo.gender ?? userInfo.sex;
  const intOrZero = value => {
    const number = toInt(value);
    return number === null ? 0 : number;
  };
  return {
    areaId: areaId !== null && areaId !== undefined && areaId !== '' ? intOrZero(areaId) : 0,
    birthDate: userInfo.birthDate || '',
    gender: gender !== null && gender !== undefined ? intOrZero(gender) : 0,
    height: userInfo.height !== null && userInfo.height !== undefined ? intOrZero(userInfo.height) : 0,
    nickName: userInfo.nickName || '',
    weight: Number(Math.trunc(weightKg)),
  };
}

export async function syncZones({ auth, apiKey, options, log = () => {} }) {
  const sport = typeof options.sport === 'string' && options.sport.trim() ? options.sport.trim() : 'Ride';
  log(tr('正在登录 iGPSPORT…', 'Signing in to iGPSPORT…'));
  const login = await loginIgpsport({
    username: auth.username,
    password: auth.password,
    region: auth.region,
  });
  log(tr('iGPSPORT 登录成功', 'Signed in to iGPSPORT'));
  const cfg = regionConfig(login.region);
  const headers = mobileHeaders(login.token, login.memberId, cfg);

  log(
    tr(
      `读取 intervals.icu 运动设置（${sport}）…`,
      `Loading intervals.icu sport settings (${sport})…`,
    ),
  );
  const settings = await fetchSportSettings(apiKey, sport);
  if (!(settings.ftp > 0)) {
    throw new SyncError(tr('intervals.icu 运动设置缺少 FTP', 'intervals.icu sport settings are missing FTP'));
  }
  if (!(settings.maxHr > 0)) {
    throw new SyncError(
      tr('intervals.icu 运动设置缺少最大心率', 'intervals.icu sport settings are missing max HR'),
    );
  }
  if (!settings.powerZones.length) {
    throw new SyncError(
      tr('intervals.icu 运动设置缺少功率区间', 'intervals.icu sport settings are missing power zones'),
    );
  }
  if (!settings.hrZones.length) {
    throw new SyncError(
      tr('intervals.icu 运动设置缺少心率区间', 'intervals.icu sport settings are missing HR zones'),
    );
  }

  log(tr('读取 intervals.icu 运动员体重…', 'Loading intervals.icu athlete weight…'));
  const weight = await fetchAthleteWeight(apiKey);
  const targetWeight = wholeKg(weight);

  log(tr('读取 iGPSPORT 个人资料…', 'Loading iGPSPORT profile…'));
  const current = await fetchPersonalIntervalInfo(cfg, headers);
  const userInfo = await fetchUserInfo(cfg, headers);
  const weightBefore = userInfo.weight ?? null;

  const updated = applyIntervalsSettings(current, settings);
  const before = profileSummary(current, weightBefore);
  const desired = profileSummary(
    updated,
    targetWeight !== null ? Number(targetWeight) : weightBefore,
  );
  log(
    tr(
      `同步前：FTP ${before.ftp}，LTHR ${before.lthr}，最大心率 ${before.mhr}，体重 ${before.weight}`,
      `Before: FTP ${before.ftp}, LTHR ${before.lthr}, max HR ${before.mhr}, weight ${before.weight}`,
    ),
  );
  log(
    tr(
      `目标值：FTP ${desired.ftp}，LTHR ${desired.lthr}，最大心率 ${desired.mhr}，体重 ${desired.weight}`,
      `Target: FTP ${desired.ftp}, LTHR ${desired.lthr}, max HR ${desired.mhr}, weight ${desired.weight}`,
    ),
  );

  log(tr('写入 iGPSPORT 阈值与区间…', 'Writing iGPSPORT thresholds and zones…'));
  await postIgpsport(
    cfg,
    headers,
    '/User/UpdatePersonalIntervalInfo',
    updated,
    tr('更新 iGPSPORT 阈值与区间', 'Update iGPSPORT thresholds and zones'),
  );

  if (targetWeight !== null && wholeKg(weightBefore) !== targetWeight) {
    log(tr('写入 iGPSPORT 体重…', 'Writing iGPSPORT weight…'));
    const payload = buildPersonalUserInfoPayload(userInfo, targetWeight);
    await postIgpsport(
      cfg,
      headers,
      '/User/UpdatePersonalUserInfo',
      payload,
      tr('更新 iGPSPORT 体重', 'Update iGPSPORT weight'),
    );
    try {
      const afterWeightInfo = await fetchUserInfo(cfg, headers);
      const hadLocation = userInfo.cityId && String(userInfo.cityId) !== '0';
      const hasLocation = afterWeightInfo.cityId && String(afterWeightInfo.cityId) !== '0';
      if (hadLocation && !hasLocation) {
        log(
          tr(
            '提示：更新体重后 iGPSPORT 清空了个人资料中的地区，请在 App 中重新设置。',
            'Note: iGPSPORT cleared the profile location after the weight update; set it again in the app.',
          ),
        );
      }
    } catch {
      // Verification below reports the final profile anyway.
    }
  }

  log(tr('校验 iGPSPORT 个人资料…', 'Verifying iGPSPORT profile…'));
  let after = null;
  let weightAfter = weightBefore;
  try {
    const afterBody = await fetchPersonalIntervalInfo(cfg, headers);
    const afterUserInfo = await fetchUserInfo(cfg, headers);
    weightAfter = afterUserInfo.weight ?? null;
    after = profileSummary(afterBody, weightAfter);
  } catch (error) {
    log(
      tr(
        `⚠ 读取回执失败：${error.message || String(error)}`,
        `⚠ Could not read the profile back: ${error.message || String(error)}`,
      ),
    );
  }
  if (after) {
    log(
      tr(
        `同步完成：FTP ${after.ftp}，LTHR ${after.lthr}，最大心率 ${after.mhr}，体重 ${after.weight}`,
        `Sync complete: FTP ${after.ftp}, LTHR ${after.lthr}, max HR ${after.mhr}, weight ${after.weight}`,
      ),
    );
  }
  return { before, after, ftp: after?.ftp ?? desired.ftp, lthr: after?.lthr ?? desired.lthr, mhr: after?.mhr ?? desired.mhr, weight: after?.weight ?? desired.weight, zones: { power: after?.power_zones ?? desired.power_zones, heartRate: after?.hr_zones ?? desired.hr_zones } };
}
