/**
 * Local storage for the cycling-course library.
 *
 * Folder layout (default: <harness>/cycling-course-library if present,
 * otherwise this plugin's bundled course-library/):
 *   source/                  raw CyclingHub snapshot (read-only reference)
 *   normalized/courses.json  portable cycling-course-collection/v1
 *   normalized/catalog.json  lightweight summaries used by the UI
 *   custom/*.json            edited copies and locally-created courses
 *   sync-state.json          course id -> iGPSPORT custom-workout id/hash
 *   exports/                 optional portable exports for other apps
 *
 * The source snapshot is never changed by edits. A custom/<id>.json overlay
 * shadows the source course of the same id; resetting simply removes it.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash, randomBytes } from 'node:crypto';
import {
  BLOCK_TYPE_LABELS,
  COURSE_FORMAT_VERSION,
  blockFromSource,
  courseContentFingerprint,
  coursePreviewBars,
} from './course-format.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SIBLING_COURSE_LIBRARY_DIR = path.resolve(HERE, '..', 'cycling-course-library');
const BUNDLED_COURSE_LIBRARY_DIR = path.resolve(HERE, 'course-library');
export const DEFAULT_COURSE_LIBRARY_DIR = process.env.CYCLING_COURSE_LIBRARY_DIR
  ? path.resolve(process.env.CYCLING_COURSE_LIBRARY_DIR)
  : fs.existsSync(SIBLING_COURSE_LIBRARY_DIR)
    ? SIBLING_COURSE_LIBRARY_DIR
    : BUNDLED_COURSE_LIBRARY_DIR;

const BLOCK_TYPES = new Set(Object.keys(BLOCK_TYPE_LABELS));
const MAX_BLOCKS = 500;
const MAX_TEXT = 20000;

export class CourseStoreError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = 'CourseStoreError';
    this.status = status;
  }
}

function round1(value) {
  return Math.round(Number(value) * 10) / 10;
}

function cleanText(value, fallback = '') {
  return typeof value === 'string' ? value : value === undefined || value === null ? fallback : String(value);
}

function cleanList(value, maxItems = 80, maxLength = 80) {
  let list;
  if (Array.isArray(value)) list = value;
  else if (typeof value === 'string') list = value.split(/[,，]/g);
  else list = [];
  const out = [];
  for (const item of list) {
    const text = cleanText(item).trim().slice(0, maxLength);
    if (text && !out.includes(text)) out.push(text);
    if (out.length >= maxItems) break;
  }
  return out;
}

function writeJsonAtomic(file, value, pretty = true) {
  const tmp = `${file}.tmp-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  fs.writeFileSync(tmp, pretty ? JSON.stringify(value, null, 2) : JSON.stringify(value), 'utf8');
  fs.renameSync(tmp, file);
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function customFileName(id) {
  const safe = String(id).replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100) || 'course';
  const hash = createHash('sha1').update(String(id)).digest('hex').slice(0, 12);
  return `${safe}-${hash}.json`;
}

function publicSyncInfo(course, state) {
  const saved = state?.courses?.[course.id];
  if (!saved || saved.igpsportId === undefined || saved.igpsportId === null) {
    return { status: 'unsynced', igpsportId: null, syncedAt: null };
  }
  const current = courseContentFingerprint(course);
  return {
    status: saved.contentHash === current ? 'synced' : 'modified',
    igpsportId: saved.igpsportId,
    syncedAt: saved.syncedAt || null,
  };
}

function summaryFromCourse(course) {
  return {
    id: course.id,
    name: course.name,
    description: course.description,
    category: course.category,
    tags: course.tags,
    intensityTags: course.intensityTags,
    author: course.author,
    sportType: course.sportType,
    durationSeconds: course.durationSeconds,
    normalizedPowerFtpPercent: course.normalizedPowerFtpPercent,
    previewBars: coursePreviewBars(course),
  };
}

/** Validate and normalize editable fields; duration is always derived from blocks. */
export function normalizeEditableCourse(input, base = {}) {
  const raw = input && typeof input === 'object' ? input : {};
  const pick = (key, fallback) => (raw[key] === undefined ? fallback : raw[key]);
  const name = cleanText(pick('name', base.name)).trim();
  if (!name) throw new CourseStoreError('课程名称不能为空。');
  if (name.length > 200) throw new CourseStoreError('课程名称不能超过 200 个字符。');
  const description = cleanText(pick('description', base.description)).slice(0, MAX_TEXT);
  const category = cleanText(pick('category', base.category || 'other')).trim().slice(0, 60) || 'other';
  const tags = cleanList(pick('tags', base.tags || []));
  const intensityTags = cleanList(pick('intensityTags', base.intensityTags || []));
  const author = cleanText(pick('author', base.author || '')).trim().slice(0, 120);
  const sportType = cleanText(pick('sportType', base.sportType || 'bike')).trim().slice(0, 30) || 'bike';
  const normalizedPowerFtpPercent = Number(
    pick('normalizedPowerFtpPercent', base.normalizedPowerFtpPercent ?? 75),
  );
  if (!Number.isFinite(normalizedPowerFtpPercent) || normalizedPowerFtpPercent < 0 || normalizedPowerFtpPercent > 300) {
    throw new CourseStoreError('标准化功率（%FTP）需为 0–300 的数字。');
  }
  const rawBlocks = pick('blocks', base.blocks || []);
  if (!Array.isArray(rawBlocks) || !rawBlocks.length) {
    throw new CourseStoreError('课程至少需要一个训练块。');
  }
  if (rawBlocks.length > MAX_BLOCKS) throw new CourseStoreError(`训练块不能超过 ${MAX_BLOCKS} 个。`);
  const blocks = rawBlocks.map((rawBlock, index) => {
    const source = rawBlock && typeof rawBlock === 'object' ? rawBlock : {};
    const type = String(source.type || 'steady').toLowerCase();
    if (!BLOCK_TYPES.has(type)) throw new CourseStoreError(`第 ${index + 1} 个训练块类型无效。`);
    const durationSeconds = Math.trunc(Number(source.durationSeconds ?? source.duration));
    if (!Number.isFinite(durationSeconds) || durationSeconds < 1 || durationSeconds > 86400) {
      throw new CourseStoreError(`第 ${index + 1} 个训练块时长需为 1–86400 秒。`);
    }
    if (type === 'free') return { type, durationSeconds };
    let start = Number(source.ftpPercentStart);
    let end = Number(source.ftpPercentEnd);
    if (!Number.isFinite(start)) start = Number(source.ftpPercentAvg);
    if (!Number.isFinite(end)) end = start;
    if (!Number.isFinite(start)) start = 50;
    if (!Number.isFinite(end)) end = start;
    if (start < 1 || start > 300 || end < 1 || end > 300) {
      throw new CourseStoreError(`第 ${index + 1} 个训练块的 %FTP 目标需在 1–300 之间。`);
    }
    return {
      type,
      durationSeconds,
      ftpPercentStart: round1(start),
      ftpPercentEnd: round1(end),
      ftpPercentAvg: round1((start + end) / 2),
    };
  });
  const durationSeconds = blocks.reduce((sum, block) => sum + block.durationSeconds, 0);
  return {
    formatVersion: COURSE_FORMAT_VERSION,
    id: String(base.id || raw.id || ''),
    name,
    description,
    category,
    tags,
    intensityTags,
    author,
    sportType,
    durationSeconds,
    normalizedPowerFtpPercent: round1(normalizedPowerFtpPercent),
    blocks,
  };
}

export class CourseStore {
  constructor(dir = DEFAULT_COURSE_LIBRARY_DIR) {
    this.dir = path.resolve(dir);
    this.sourceDir = path.join(this.dir, 'source');
    this.chunksDir = path.join(this.sourceDir, 'chunks');
    this.normalizedDir = path.join(this.dir, 'normalized');
    this.customDir = path.join(this.dir, 'custom');
    this.exportsDir = path.join(this.dir, 'exports');
    this.catalogPath = path.join(this.normalizedDir, 'catalog.json');
    this.coursesPath = path.join(this.normalizedDir, 'courses.json');
    this.syncPath = path.join(this.dir, 'sync-state.json');
    this._catalog = null;
    this._baseMap = null;
    this._customMap = null;
    this._syncState = null;
  }

  exists() {
    return fs.existsSync(this.catalogPath) && fs.existsSync(this.coursesPath);
  }

  ensureDirs() {
    fs.mkdirSync(this.customDir, { recursive: true });
    fs.mkdirSync(this.exportsDir, { recursive: true });
    if (!fs.existsSync(this.syncPath)) {
      this._syncState = { schema: 'cycling-course-sync/v1', updatedAt: null, courses: {} };
      writeJsonAtomic(this.syncPath, this._syncState);
    }
  }

  _loadCatalog() {
    if (!this._catalog) this._catalog = readJson(this.catalogPath);
    return this._catalog;
  }

  _loadBaseMap() {
    if (!this._baseMap) {
      const collection = readJson(this.coursesPath);
      this._baseMap = new Map((collection.courses || []).map(course => [course.id, course]));
    }
    return this._baseMap;
  }

  _loadCustomMap() {
    if (this._customMap) return this._customMap;
    this._customMap = new Map();
    if (fs.existsSync(this.customDir)) {
      for (const name of fs.readdirSync(this.customDir)) {
        if (!name.endsWith('.json') || name.includes('.tmp-')) continue;
        const file = path.join(this.customDir, name);
        try {
          const course = readJson(file);
          if (course && typeof course.id === 'string') this._customMap.set(course.id, course);
        } catch (error) {
          console.error(`[intervalssync] ignoring unreadable custom course ${name}: ${error.message}`);
        }
      }
    }
    return this._customMap;
  }

  _loadSyncState() {
    if (this._syncState) return this._syncState;
    if (!fs.existsSync(this.syncPath)) {
      this._syncState = { schema: 'cycling-course-sync/v1', updatedAt: null, courses: {} };
    } else {
      try {
        const state = readJson(this.syncPath);
        this._syncState = {
          schema: 'cycling-course-sync/v1',
          updatedAt: state.updatedAt || null,
          courses: state.courses && typeof state.courses === 'object' ? state.courses : {},
        };
      } catch {
        this._syncState = { schema: 'cycling-course-sync/v1', updatedAt: null, courses: {} };
      }
    }
    return this._syncState;
  }

  listCourses() {
    if (!this.exists()) {
      return {
        schema: 'cycling-course-catalog/v1',
        total: 0,
        courses: [],
        taxonomy: { categories: [], tags: [], durationBuckets: [], intensityBuckets: [] },
        missingLibrary: true,
      };
    }
    this.ensureDirs();
    const catalog = this._loadCatalog();
    const base = this._loadBaseMap();
    const custom = this._loadCustomMap();
    const syncState = this._loadSyncState();
    const courses = [];
    for (const summary of catalog.courses || []) {
      const edit = custom.get(summary.id);
      const plain = edit ? summaryFromCourse(edit) : summary;
      const course = {
        ...plain,
        edited: Boolean(edit),
        origin: edit ? 'edited' : 'source',
        hasOriginal: base.has(summary.id),
      };
      courses.push({ ...course, sync: publicSyncInfo(edit || base.get(summary.id) || summary, syncState) });
    }
    for (const [id, course] of custom.entries()) {
      if (base.has(id)) continue;
      courses.push({
        ...summaryFromCourse(course),
        edited: false,
        origin: 'custom',
        hasOriginal: false,
        sync: publicSyncInfo(course, syncState),
      });
    }
    return {
      schema: catalog.schema,
      generatedAt: catalog.generatedAt,
      source: catalog.source,
      taxonomy: catalog.taxonomy,
      total: courses.length,
      courses,
    };
  }

  getCourse(id) {
    const key = String(id || '');
    const base = this.exists() ? this._loadBaseMap().get(key) : null;
    const edit = this._loadCustomMap().get(key);
    const course = edit || base;
    if (!course) throw new CourseStoreError('找不到这门课程。', 404);
    return {
      ...course,
      edited: Boolean(edit),
      origin: edit ? (base ? 'edited' : 'custom') : 'source',
      hasOriginal: Boolean(base),
      sync: publicSyncInfo(course, this._loadSyncState()),
    };
  }

  _writeCustom(course) {
    this.ensureDirs();
    const file = path.join(this.customDir, customFileName(course.id));
    writeJsonAtomic(file, course);
    this._loadCustomMap().set(course.id, course);
  }

  saveCourse(id, input) {
    const key = String(id || '');
    const baseCourse = this.exists() ? this._loadBaseMap().get(key) : null;
    const current = this._loadCustomMap().get(key) || baseCourse;
    if (!current) throw new CourseStoreError('找不到这门课程。', 404);
    const editable = normalizeEditableCourse(input, current);
    const now = new Date().toISOString();
    const next = {
      ...editable,
      id: key,
      source: current.source || { provider: 'local', createdAt: now },
      updatedAt: now,
    };
    this._writeCustom(next);
    return this.getCourse(key);
  }

  resetCourse(id) {
    const key = String(id || '');
    if (!this.exists() || !this._loadBaseMap().has(key)) {
      throw new CourseStoreError('这门课程没有可恢复的原始版本。');
    }
    const file = path.join(this.customDir, customFileName(key));
    const custom = this._loadCustomMap();
    if (custom.has(key)) {
      if (fs.existsSync(file)) fs.unlinkSync(file);
      custom.delete(key);
    }
    return this.getCourse(key);
  }

  duplicateCourse(id, newName) {
    const source = this.getCourse(id);
    const now = new Date().toISOString();
    const newId = `custom_${Date.now().toString(36)}_${randomBytes(3).toString('hex')}`;
    const editable = normalizeEditableCourse(
      { ...source, id: newId, name: String(newName || `${source.name}（副本）`).trim() },
      { ...source, id: newId },
    );
    const copy = {
      ...editable,
      id: newId,
      source: {
        provider: 'local',
        derivedFrom: source.id,
        createdAt: now,
      },
      updatedAt: now,
    };
    this._writeCustom(copy);
    return this.getCourse(newId);
  }

  deleteCustomCourse(id) {
    const key = String(id || '');
    if (!this.exists() || this._loadBaseMap().has(key)) {
      throw new CourseStoreError('这是原始课程，不能删除；可以恢复原版。');
    }
    if (!this._loadCustomMap().has(key)) throw new CourseStoreError('找不到这门自建课程。', 404);
    const file = path.join(this.customDir, customFileName(key));
    if (fs.existsSync(file)) fs.unlinkSync(file);
    this._loadCustomMap().delete(key);
    const state = this._loadSyncState();
    if (state.courses[key]) {
      delete state.courses[key];
      state.updatedAt = new Date().toISOString();
      writeJsonAtomic(this.syncPath, state);
    }
    return { ok: true, id: key };
  }

  /** Called after each successful iGPSPORT upload/update so progress is durable. */
  markCourseSynced(courseId, info) {
    this.ensureDirs();
    const state = this._loadSyncState();
    const course = this.getCourse(courseId);
    state.courses[String(courseId)] = {
      igpsportId: info.igpsportId,
      contentHash: info.contentHash || courseContentFingerprint(course),
      syncedAt: info.syncedAt || new Date().toISOString(),
      name: info.name || course.name,
    };
    state.updatedAt = new Date().toISOString();
    writeJsonAtomic(this.syncPath, state);
  }

  exportCollection() {
    if (!this.exists()) throw new CourseStoreError('课程库尚未导入。', 404);
    const catalog = this.listCourses();
    const base = this._loadBaseMap();
    const custom = this._loadCustomMap();
    const courses = [];
    for (const summary of catalog.courses) {
      const id = summary.id;
      const course = custom.get(id) || base.get(id);
      if (!course) continue;
      courses.push({
        ...course,
        edited: Boolean(custom.get(id)),
        origin: custom.get(id) ? (base.has(id) ? 'edited' : 'custom') : 'source',
      });
    }
    return {
      schema: 'cycling-course-collection/v1',
      exportedAt: new Date().toISOString(),
      source: catalog.source,
      taxonomy: catalog.taxonomy,
      count: courses.length,
      courses,
    };
  }

  writeExport(filename = 'cycling-courses-portable.json') {
    const data = this.exportCollection();
    this.ensureDirs();
    const file = path.join(this.exportsDir, path.basename(filename));
    writeJsonAtomic(file, data);
    return { file, count: data.count, exportedAt: data.exportedAt };
  }
}

export function safeSyncError(error) {
  return error instanceof CourseStoreError ? error : new CourseStoreError(error?.message || String(error), 500);
}
