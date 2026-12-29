/**
 * Portable cycling-course format helpers.
 *
 * The on-disk format (`cycling-course-collection/v1`) is deliberately
 * independent of DSH, intervals.icu and iGPSPORT. Power targets are stored as
 * plain percentages of FTP so any cycling app can consume them.
 *
 * This module is pure (no filesystem / app state), so it is safe to import from
 * the Host plugin and from standalone tools.
 */
import { createHash } from 'node:crypto';

export const COURSE_FORMAT_VERSION = 1;

export const BLOCK_TYPE_LABELS = {
  warmup: '热身',
  steady: '稳态',
  ramp: '渐进',
  cooldown: '冷身',
  free: '自由骑',
};

export const BLOCK_TYPE_DEVICE_LABELS = {
  warmup: 'Warmup',
  steady: 'Steady',
  ramp: 'Ramp',
  cooldown: 'Cooldown',
  free: 'Free Ride',
};

function finiteNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

/** Convert a portable course to an intervals.icu-compatible workout_doc. */
export function courseToIntervalsWorkoutDoc(course) {
  const blocks = Array.isArray(course?.blocks) ? course.blocks : [];
  const steps = [];
  for (const block of blocks) {
    const duration = Math.trunc(finiteNumber(block?.durationSeconds) ?? 0);
    if (duration <= 0) continue;
    const type = String(block.type || 'steady');
    const step = {
      duration,
      text: BLOCK_TYPE_DEVICE_LABELS[type] || type,
    };
    if (type === 'warmup') step.warmup = true;
    if (type === 'cooldown') step.cooldown = true;
    if (type !== 'free') {
      const start = finiteNumber(block.ftpPercentStart);
      const end = finiteNumber(block.ftpPercentEnd);
      const avg = finiteNumber(block.ftpPercentAvg);
      if (start !== null && end !== null && Math.abs(start - end) >= 0.05) {
        step.power = { units: '%ftp', start, end };
      }
      else {
        const value = start ?? end ?? avg;
        if (value !== null) step.power = { units: '%ftp', value };
      }
    }
    steps.push(step);
  }
  return {
    steps,
    duration: steps.reduce((sum, step) => sum + step.duration, 0),
    description: String(course?.description || ''),
  };
}

/** Hash only user-editable course data, ignoring import/sync timestamps. */
export function courseContentFingerprint(course) {
  const payload = {
    formatVersion: COURSE_FORMAT_VERSION,
    id: String(course?.id || ''),
    name: String(course?.name || ''),
    description: String(course?.description || ''),
    category: String(course?.category || ''),
    tags: Array.isArray(course?.tags) ? course.tags.map(String) : [],
    intensityTags: Array.isArray(course?.intensityTags) ? course.intensityTags.map(String) : [],
    author: String(course?.author || ''),
    sportType: String(course?.sportType || 'bike'),
    durationSeconds: Math.trunc(Number(course?.durationSeconds) || 0),
    normalizedPowerFtpPercent: Number(course?.normalizedPowerFtpPercent) || 0,
    blocks: (Array.isArray(course?.blocks) ? course.blocks : []).map(block => ({
      type: String(block?.type || ''),
      durationSeconds: Math.trunc(Number(block?.durationSeconds) || 0),
      ...(block?.type === 'free'
        ? {}
        : {
            ftpPercentStart: Number(block?.ftpPercentStart) || 0,
            ftpPercentEnd: Number(block?.ftpPercentEnd) || 0,
            ftpPercentAvg: Number(block?.ftpPercentAvg) || 0,
          }),
    })),
  };
  return createHash('sha256').update(JSON.stringify(payload)).digest('hex');
}

/** Small preview model used by the course cards/editor (pairs, not graphics). */
export function coursePreviewBars(course) {
  return (Array.isArray(course?.blocks) ? course.blocks : []).map(block =>
    block.type === 'free'
      ? [block.durationSeconds, null, null]
      : [block.durationSeconds, block.ftpPercentStart, block.ftpPercentEnd],
  );
}

/** Convert a possibly source-format block ($.powerLow = fraction) to percent. */
export function blockFromSource(block) {
  const type = String(block?.type || 'steady');
  const out = {
    type,
    durationSeconds: Math.max(1, Math.round(Number(block?.durationSeconds ?? block?.duration) || 0)),
  };
  if (type !== 'free') {
    const startValue = block?.ftpPercentStart ?? (finiteNumber(block?.powerLow) !== null ? finiteNumber(block.powerLow) * 100 : null);
    const endValue = block?.ftpPercentEnd ?? (finiteNumber(block?.powerHigh) !== null ? finiteNumber(block.powerHigh) * 100 : null);
    const avgValue = block?.ftpPercentAvg ?? (finiteNumber(block?.power) !== null ? finiteNumber(block.power) * 100 : null);
    const start = startValue ?? avgValue ?? endValue ?? 100;
    const end = endValue ?? avgValue ?? start;
    out.ftpPercentStart = Math.round(start * 10) / 10;
    out.ftpPercentEnd = Math.round(end * 10) / 10;
    out.ftpPercentAvg = Math.round((avgValue ?? (out.ftpPercentStart + out.ftpPercentEnd) / 2) * 10) / 10;
  }
  return out;
}
