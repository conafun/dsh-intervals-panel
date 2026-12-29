#!/usr/bin/env node
/**
 * One-time importer for the public CyclingHub workout catalogue.
 *
 * It snapshots the site's public index/chunks and writes a portable,
 * platform-neutral course collection. Existing custom/ edits and sync state
 * are never overwritten by a re-import.
 *
 * Usage: node tools/import-cyclinghub.mjs [library-dir]
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { DEFAULT_COURSE_LIBRARY_DIR } from '../course-core.js';

const OUT_DIR = process.argv[2]
  ? path.resolve(process.argv[2])
  : process.env.CYCLING_COURSE_LIBRARY_DIR
    ? path.resolve(process.env.CYCLING_COURSE_LIBRARY_DIR)
    : DEFAULT_COURSE_LIBRARY_DIR;
const ORIGIN = 'https://hub.cycline.top';
const INDEX_URL = `${ORIGIN}/data/workouts-index.json`;
const CHUNK_URL = chunk => `${ORIGIN}/data/chunks/${chunk}.json`;

const BLOCK_TYPES = {
  Warmup: 'warmup',
  SteadyState: 'steady',
  Ramp: 'ramp',
  Cooldown: 'cooldown',
  FreeRide: 'free',
};

const round1 = value => Math.round(Number(value) * 10) / 10;

function normalizeBlock(block) {
  const type = BLOCK_TYPES[block.type] || String(block.type || 'steady').toLowerCase();
  const out = { type, durationSeconds: Math.trunc(Number(block.duration)) };
  if (type !== 'free') {
    const start = round1(Number(block.powerLow ?? block.power) * 100);
    const end = round1(Number(block.powerHigh ?? block.power) * 100);
    const avg = round1(Number(block.power ?? (start + end) / 2) * 100);
    if (![start, end, avg].every(Number.isFinite)) {
      throw new Error(`Invalid power target in block: ${JSON.stringify(block)}`);
    }
    out.ftpPercentStart = start;
    out.ftpPercentEnd = end;
    out.ftpPercentAvg = avg;
  }
  return out;
}

function summarize(course) {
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
    previewBars: course.blocks.map(block =>
      block.type === 'free'
        ? [block.durationSeconds, null, null]
        : [block.durationSeconds, block.ftpPercentStart, block.ftpPercentEnd],
    ),
  };
}

async function fetchJson(url, attempts = 4) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { Accept: 'application/json', 'User-Agent': 'DSH-Intervals-Sync course importer' },
        signal: AbortSignal.timeout(120000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      lastError = error;
      if (attempt < attempts) {
        await new Promise(resolve => setTimeout(resolve, attempt * 1500));
      }
    }
  }
  throw new Error(`Fetch failed: ${url}: ${lastError?.message || lastError}`);
}

async function main() {
  console.log(`Importing CyclingHub public catalogue into ${OUT_DIR}`);
  const index = await fetchJson(INDEX_URL);
  if (!Array.isArray(index) || !index.length) throw new Error('The public index is empty or not an array');
  const chunks = [...new Set(index.map(item => item.chunk))].sort();
  const details = {};
  for (const chunk of chunks) {
    const data = await fetchJson(CHUNK_URL(chunk));
    details[chunk] = data;
    console.log(`  fetched chunk ${chunk}: ${Object.keys(data).length} workouts`);
  }

  const importedAt = new Date().toISOString();
  const courses = [];
  const seen = new Set();
  for (const item of index) {
    if (!item || typeof item.id !== 'string' || !item.id) throw new Error('Index entry missing id');
    if (seen.has(item.id)) throw new Error(`Duplicate workout id: ${item.id}`);
    seen.add(item.id);
    const detail = details[item.chunk]?.[item.id];
    if (!detail || !Array.isArray(detail.blocks) || !detail.blocks.length) {
      throw new Error(`Missing workout detail for ${item.id}`);
    }
    const blocks = detail.blocks.map(normalizeBlock);
    const durationSeconds = blocks.reduce((sum, block) => sum + block.durationSeconds, 0);
    if (durationSeconds !== Number(item.duration_seconds)) {
      throw new Error(
        `Duration mismatch for ${item.id}: blocks=${durationSeconds}, index=${item.duration_seconds}`,
      );
    }
    courses.push({
      formatVersion: 1,
      id: item.id,
      name: String(item.name || item.id),
      description: String(detail.description || item.description || ''),
      category: String(item.category || 'other'),
      tags: Array.isArray(item.tags) ? item.tags.map(String) : [],
      intensityTags: Array.isArray(item.intensity_tags) ? item.intensity_tags.map(String) : [],
      author: String(item.author || ''),
      sportType: String(item.sportType || 'bike'),
      durationSeconds,
      normalizedPowerFtpPercent: round1(Number(item.normalized_power_pct) * 100),
      blocks,
      source: {
        provider: 'CyclingHub',
        page: `${ORIGIN}/library`,
        originalId: item.id,
        chunk: item.chunk,
        importedAt,
      },
    });
  }

  const categoryCounts = {};
  const tagCounts = {};
  for (const course of courses) {
    categoryCounts[course.category] = (categoryCounts[course.category] || 0) + 1;
    for (const tag of course.tags) tagCounts[tag] = (tagCounts[tag] || 0) + 1;
  }
  const sortCounts = counts =>
    Object.entries(counts)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([id, count]) => ({ id, count }));

  const durationBuckets = [
    { id: 'short', label: '< 60m', minSeconds: 0, maxSecondsExclusive: 3600 },
    { id: 'medium', label: '60-90m', minSeconds: 3600, maxSecondsExclusive: 5400 },
    { id: 'long', label: '90-120m', minSeconds: 5400, maxSecondsExclusive: 7200 },
    { id: 'extralong', label: '120m+', minSeconds: 7200, maxSecondsExclusive: null },
  ].map(bucket => ({
    ...bucket,
    count: courses.filter(
      course =>
        course.durationSeconds >= bucket.minSeconds &&
        (bucket.maxSecondsExclusive === null || course.durationSeconds < bucket.maxSecondsExclusive),
    ).length,
  }));

  const intensityBuckets = [
    { id: 'easy', label: '轻松', labelEn: 'Easy', minPct: 0, maxPctExclusive: 55 },
    { id: 'medium', label: '中等', labelEn: 'Medium', minPct: 55, maxPctExclusive: 85 },
    { id: 'hard', label: '高强度', labelEn: 'Hard', minPct: 85, maxPctExclusive: null },
  ].map(bucket => ({
    ...bucket,
    count: courses.filter(
      course =>
        course.normalizedPowerFtpPercent >= bucket.minPct &&
        (bucket.maxPctExclusive === null || course.normalizedPowerFtpPercent < bucket.maxPctExclusive),
    ).length,
  }));

  const taxonomy = {
    categories: sortCounts(categoryCounts),
    tags: sortCounts(tagCounts),
    durationBuckets,
    intensityBuckets,
  };
  const source = {
    provider: 'CyclingHub',
    page: `${ORIGIN}/library`,
    indexUrl: INDEX_URL,
    chunkUrlPattern: `${ORIGIN}/data/chunks/{chunk}.json`,
    snapshotAt: importedAt,
    count: courses.length,
  };

  await fs.mkdir(path.join(OUT_DIR, 'source', 'chunks'), { recursive: true });
  await fs.mkdir(path.join(OUT_DIR, 'normalized'), { recursive: true });
  await fs.mkdir(path.join(OUT_DIR, 'custom'), { recursive: true });
  await fs.mkdir(path.join(OUT_DIR, 'exports'), { recursive: true });

  await fs.writeFile(
    path.join(OUT_DIR, 'source', 'workouts-index.json'),
    JSON.stringify(index),
    'utf8',
  );
  for (const chunk of chunks) {
    await fs.writeFile(
      path.join(OUT_DIR, 'source', 'chunks', `${chunk}.json`),
      JSON.stringify(details[chunk]),
      'utf8',
    );
  }

  const collection = {
    schema: 'cycling-course-collection/v1',
    generatedAt: importedAt,
    source,
    taxonomy,
    count: courses.length,
    courses,
  };
  const catalog = {
    schema: 'cycling-course-catalog/v1',
    generatedAt: importedAt,
    source,
    taxonomy,
    count: courses.length,
    courses: courses.map(summarize),
  };
  await fs.writeFile(
    path.join(OUT_DIR, 'normalized', 'courses.json'),
    JSON.stringify(collection),
    'utf8',
  );
  await fs.writeFile(
    path.join(OUT_DIR, 'normalized', 'catalog.json'),
    JSON.stringify(catalog),
    'utf8',
  );

  const syncStatePath = path.join(OUT_DIR, 'sync-state.json');
  try {
    await fs.access(syncStatePath);
  } catch {
    await fs.writeFile(
      syncStatePath,
      JSON.stringify({
        schema: 'cycling-course-sync/v1',
        updatedAt: null,
        courses: {},
      }),
      'utf8',
    );
  }

  console.log(`Imported ${courses.length} courses.`);
  for (const item of taxonomy.categories) console.log(`  category ${item.id}: ${item.count}`);
  console.log(`  blocks: ${courses.reduce((sum, course) => sum + course.blocks.length, 0)}`);
  console.log(`  output: ${OUT_DIR}`);
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
