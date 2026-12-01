import 'dotenv/config';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import express from 'express';
import multer from 'multer';
import {
  ASPECT_RATIO_HINTS,
  SERIES_SLIDE_TEMPLATES,
  STYLE_PRESETS,
  buildGenerationPrompt,
  buildSeriesSlidePrompt,
  buildVideoPrompt
} from './lib/prompts.js';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3456);
const API_KEY = process.env.VIBECODE_API_KEY || '';
const BASE_URL = (process.env.VIBECODE_BASE_URL || 'https://vibecode.moe/v1').replace(/\/+$/, '');

if (!API_KEY) {
  console.warn('[WARN] VIBECODE_API_KEY is not set in .env');
}

const OUTPUTS_DIR = path.join(__dirname, 'outputs');
const DATA_DIR = path.join(__dirname, 'data');
const HISTORY_FILE = path.join(DATA_DIR, 'history.json');

await fs.mkdir(OUTPUTS_DIR, { recursive: true });
await fs.mkdir(DATA_DIR, { recursive: true });

const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/outputs', express.static(OUTPUTS_DIR));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 20 * 1024 * 1024,
    files: 5
  },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/png', 'image/jpeg', 'image/webp'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Поддерживаются только PNG, JPEG и WebP изображения'));
    }
  }
});

// --- Model Catalogs ---

const FALLBACK_IMAGE_MODELS = [
  { id: 'nano-banana-2', display_name: 'Nano Banana 2 (1K/2K/4K)', price: 0.0394, badge: 'Рекомендуем', supports2k: true },
  { id: 'gpt-image-2.5', display_name: 'GPT Image 2.5 (1K)', price: 0.0197, badge: 'Быстро и выгодно', supports2k: false },
  { id: 'nano-banana-pro', display_name: 'Nano Banana Pro (1K/2K/4K)', price: 0.059, badge: 'Макс. качество', supports2k: true },
  { id: 'gpt-image-2.6-flare', display_name: 'GPT Image 2.6 Flare', price: 0.0548, badge: '1K/2K/4K', supports2k: true },
  { id: 'gpt-image-2', display_name: 'GPT Image 2 (1K)', price: 0.0131, badge: 'Эконом', supports2k: false }
];

const FALLBACK_VIDEO_MODELS = [
  {
    id: 'seedance-2.0-mini',
    display_name: 'Seedance 2.0 Mini',
    badge: 'Быстро и выгодно',
    durations: [4, 5, 6, 8, 10],
    defaultDuration: 5,
    resolutions: ['480p', '720p'],
    defaultResolution: '480p',
    pricePerSecond: { '480p': 0.04, '720p': 0.08 }
  },
  {
    id: 'minimax-h3',
    display_name: 'MiniMax H3',
    badge: 'HD 768p',
    durations: [4, 6, 8, 10],
    defaultDuration: 6,
    resolutions: ['768p', '2k'],
    defaultResolution: '768p',
    pricePerSecond: { '768p': 0.0538, '2k': 0.0862 }
  },
  {
    id: 'seedance-2.0-fast',
    display_name: 'Seedance 2.0 Fast',
    badge: 'Ускоренный',
    durations: [4, 5, 6, 8, 10],
    defaultDuration: 5,
    resolutions: ['480p', '720p'],
    defaultResolution: '720p',
    pricePerSecond: { '480p': 0.06, '720p': 0.12 }
  },
  {
    id: 'wan-3.0',
    display_name: 'Wan 3.0',
    badge: '1080p',
    durations: [5, 10],
    defaultDuration: 5,
    resolutions: ['480p', '720p', '1080p'],
    defaultResolution: '720p',
    pricePerSecond: { '480p': 0.074, '720p': 0.148, '1080p': 0.296 }
  }
];

const MODEL_PRIORITY = [
  'nano-banana-2',
  'gpt-image-2.5',
  'nano-banana-pro',
  'gpt-image-2.6-flare',
  'gpt-image-2.6-sunburst',
  'gpt-image-2',
  'gpt-image-2-vip',
  'nano-banana-2.1',
  'gpt-image-2.5-flare',
  'gpt-image-2.5-sunburst',
  'nano-banana-2-lite'
];

const MODEL_BADGES = {
  'nano-banana-2': 'Рекомендуем',
  'gpt-image-2.5': 'Быстро и выгодно',
  'nano-banana-pro': 'Макс. качество',
  'gpt-image-2': 'Эконом'
};

const VIDEO_PRIORITY = [
  'seedance-2.0-mini',
  'minimax-h3',
  'seedance-2.0-fast',
  'wan-3.0',
  'happyhorse-1.1',
  'seedance-2.0',
  'wan-3.0-prime',
  'grok-imagine-video-1.5',
  'kling-3.0'
];

const VIDEO_BADGES = {
  'seedance-2.0-mini': 'Оптимально',
  'minimax-h3': 'HD 768p/2K',
  'seedance-2.0-fast': 'Быстрый',
  'wan-3.0': 'До 1080p',
  'kling-3.0': 'Кино'
};

let modelsCache = { ts: 0, images: null, videos: null };

async function getAllModels() {
  const now = Date.now();
  if (modelsCache.images && modelsCache.videos && now - modelsCache.ts < 10 * 60 * 1000) {
    return { images: modelsCache.images, videos: modelsCache.videos };
  }

  let images = FALLBACK_IMAGE_MODELS;
  let videos = FALLBACK_VIDEO_MODELS;

  try {
    const [imgRes, vidRes] = await Promise.all([
      fetch(`${BASE_URL}/models`, {
        headers: { Authorization: `Bearer ${API_KEY}` },
        signal: AbortSignal.timeout(15_000)
      }),
      fetch(`${BASE_URL}/media/models`, {
        headers: { Authorization: `Bearer ${API_KEY}` },
        signal: AbortSignal.timeout(15_000)
      })
    ]);

    if (imgRes.ok) {
      const payload = await imgRes.json();
      const list = Array.isArray(payload) ? payload : payload.data || [];
      const parsed = list
        .filter((m) => m.is_image || m.pricing?.usd_per_image != null)
        .map((m) => ({
          id: m.id,
          display_name: m.display_name || m.id,
          price: Number(m.pricing?.usd_per_image ?? 0),
          pricesBySize: m.pricing?.usd_per_image_by_size || null,
          badge: MODEL_BADGES[m.id] || '',
          supports2k: Boolean(
            /2K|4K/i.test(m.display_name || '') || m.pricing?.usd_per_image_by_size?.['2K']
          )
        }))
        .sort((a, b) => {
          const ia = MODEL_PRIORITY.indexOf(a.id);
          const ib = MODEL_PRIORITY.indexOf(b.id);
          return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
        });
      if (parsed.length > 0) images = parsed;
    }

    if (vidRes.ok) {
      const payload = await vidRes.json();
      const list = Array.isArray(payload) ? payload : payload.data || [];
      const parsedVideos = list
        .filter(
          (m) =>
            m.type === 'video' &&
            Array.isArray(m.operations) &&
            m.operations.includes('image_to_video')
        )
        .map((m) => {
          const durations = Array.isArray(m.durations)
            ? m.durations.filter((d) => d <= 15)
            : [4, 5, 6, 8, 10].filter(
                (d) =>
                  d >= (m.duration_range?.min ?? 4) && d <= (m.duration_range?.max ?? 15)
              );
          const perSecond = m.price?.per_second || null;
          const perCall = m.price?.per_call || null;
          const resolutions = perSecond
            ? Object.keys(perSecond)
            : Array.isArray(m.modes)
            ? m.modes
            : ['720p'];
          const defaultResolution =
            m.default_resolution && resolutions.includes(m.default_resolution)
              ? m.default_resolution
              : resolutions[0];
          const defaultDuration = durations.includes(5)
            ? 5
            : durations.includes(4)
            ? 4
            : durations[0] || 5;

          return {
            id: m.id,
            display_name: m.display_name || m.id,
            badge: VIDEO_BADGES[m.id] || '',
            durations,
            defaultDuration,
            resolutions,
            defaultResolution,
            isModeBased: Array.isArray(m.modes) && !perSecond,
            pricePerSecond: perSecond,
            pricePerCall: perCall
          };
        })
        .sort((a, b) => {
          const ia = VIDEO_PRIORITY.indexOf(a.id);
          const ib = VIDEO_PRIORITY.indexOf(b.id);
          return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
        });
      if (parsedVideos.length > 0) videos = parsedVideos;
    }

    modelsCache = { ts: now, images, videos };
  } catch (err) {
    console.warn('[models] Live fetch partial/failed, using cache/fallback:', err.message);
  }

  return { images, videos };
}

// --- Persistence Helpers ---

let historyWriteChain = Promise.resolve();

async function readHistory() {
  try {
    const raw = await fs.readFile(HISTORY_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function appendHistoryItem(item) {
  historyWriteChain = historyWriteChain.then(async () => {
    const items = await readHistory();
    const updated = [item, ...items].slice(0, 120);
    await fs.writeFile(HISTORY_FILE, JSON.stringify(updated, null, 2), 'utf8');
  });
  return historyWriteChain;
}

function replaceHistory(items) {
  historyWriteChain = historyWriteChain.then(async () => {
    await fs.writeFile(HISTORY_FILE, JSON.stringify(items.slice(0, 120), null, 2), 'utf8');
  });
  return historyWriteChain;
}

function extFromMime(mime) {
  if (mime === 'image/jpeg') return 'jpg';
  if (mime === 'image/webp') return 'webp';
  return 'png';
}

function resolveRequestedSize(aspectRatio, quality, modelId) {
  const is2k = quality === '2K';
  const supports2k = /nano-banana-2$|nano-banana-pro|gpt-image-2\.6|gpt-image-2-vip/i.test(modelId);
  if (is2k && supports2k) {
    return aspectRatio === '1:1' ? '2048x2048' : '2K';
  }
  if (aspectRatio === '1:1') {
    return '1024x1024';
  }
  return undefined;
}

// --- vibecode.moe Image & Video Callers ---

async function callVibecodeImageEdit({ model, prompt, files, size }) {
  const sendRequest = async (sizeParam) => {
    const form = new FormData();
    form.append('model', model);
    form.append('prompt', prompt);
    form.append('response_format', 'url');
    if (sizeParam) form.append('size', sizeParam);

    for (const f of files.slice(0, 4)) {
      const blob = new Blob([f.buffer], { type: f.mimetype || 'image/png' });
      const safeName = f.originalname || `image.${extFromMime(f.mimetype)}`;
      form.append('image', blob, safeName);
    }

    const res = await fetch(`${BASE_URL}/images/edits`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${API_KEY}` },
      body: form,
      signal: AbortSignal.timeout(300_000)
    });

    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      // ignore
    }

    if (!res.ok) {
      const msg = json?.error?.message || json?.message || text || `HTTP ${res.status}`;
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }

    return json;
  };

  try {
    return await sendRequest(size);
  } catch (err) {
    if (size && (err.status === 400 || err.status === 502)) {
      console.warn(`[generate] Size "${size}" failed for ${model}, retrying with default size...`);
      return await sendRequest(undefined);
    }
    throw err;
  }
}

async function callVibecodeImageGenerate({ model, prompt, size }) {
  const sendRequest = async (sizeParam) => {
    const body = { model, prompt, n: 1, response_format: 'url' };
    if (sizeParam) body.size = sizeParam;

    const res = await fetch(`${BASE_URL}/images/generations`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(180_000)
    });

    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      // ignore
    }

    if (!res.ok) {
      const msg = json?.error?.message || json?.message || text || `HTTP ${res.status}`;
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }

    return json;
  };

  try {
    return await sendRequest(size);
  } catch (err) {
    if (size && (err.status === 400 || err.status === 502)) {
      return await sendRequest(undefined);
    }
    throw err;
  }
}

async function persistOutputImage(itemData, id) {
  const filename = `${id}.png`;
  const destPath = path.join(OUTPUTS_DIR, filename);

  let buf;
  if (itemData.b64_json) {
    buf = Buffer.from(itemData.b64_json, 'base64');
  } else if (itemData.url) {
    const imgRes = await fetch(itemData.url, { signal: AbortSignal.timeout(60_000) });
    if (!imgRes.ok) {
      throw new Error(`Не удалось скачать изображение (HTTP ${imgRes.status})`);
    }
    buf = Buffer.from(await imgRes.arrayBuffer());
  } else {
    throw new Error('API не вернуло ни url, ни b64_json');
  }

  await fs.writeFile(destPath, buf);
  return { localUrl: `/outputs/${filename}`, buffer: buf, filePath: destPath };
}

/**
 * Compress an image buffer to a crisp JPEG <= 600 KB (vibecode.moe video first_frame limit is 700 KB)
 * using macOS built-in `sips`, falling back gracefully if already under limit.
 */
async function prepareFirstFrameDataUrl(buffer, mimetype = 'image/png') {
  if (buffer.length <= 620 * 1024 && (mimetype === 'image/jpeg' || mimetype === 'image/png')) {
    return `data:${mimetype};base64,${buffer.toString('base64')}`;
  }

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'aid-frame-'));
  const inPath = path.join(tmpDir, `in.${extFromMime(mimetype)}`);
  const outPath = path.join(tmpDir, 'out.jpg');

  try {
    await fs.writeFile(inPath, buffer);
    const qualities = [82, 68, 52];
    const maxDims = [1280, 1024, 840];

    for (let i = 0; i < qualities.length; i++) {
      await execFileAsync('sips', [
        '-s',
        'format',
        'jpeg',
        '-s',
        'formatOptions',
        String(qualities[i]),
        '-Z',
        String(maxDims[i]),
        inPath,
        '--out',
        outPath
      ]);
      const compressed = await fs.readFile(outPath);
      if (compressed.length <= 650 * 1024) {
        return `data:image/jpeg;base64,${compressed.toString('base64')}`;
      }
    }

    const fallback = await fs.readFile(outPath);
    return `data:image/jpeg;base64,${fallback.toString('base64')}`;
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

async function generateVideoTask({
  model,
  prompt,
  firstFrameBuffer,
  firstFrameMime,
  duration,
  resolution,
  aspectRatio,
  videoModelMeta,
  onProgress
}) {
  const frameDataUrl = await prepareFirstFrameDataUrl(firstFrameBuffer, firstFrameMime);
  const idempotencyKey = `aid-vid-${crypto.randomBytes(8).toString('hex')}`;

  const parameters = { duration: Number(duration || videoModelMeta?.defaultDuration || 5) };
  if (videoModelMeta?.isModeBased) {
    parameters.mode = resolution || videoModelMeta.defaultResolution || 'std';
  } else if (resolution) {
    parameters.resolution = resolution;
  }
  const ratioVal = ASPECT_RATIO_HINTS[aspectRatio]?.videoRatio;
  if (ratioVal && !/kling/i.test(model)) {
    parameters.aspect_ratio = ratioVal;
  }

  const createPayload = {
    model,
    operation: 'image_to_video',
    input: {
      prompt,
      media: [{ type: 'first_frame', url: frameDataUrl }]
    },
    parameters
  };

  const createRes = await fetch(`${BASE_URL}/media/tasks`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey
    },
    body: JSON.stringify(createPayload),
    signal: AbortSignal.timeout(45_000)
  });

  const createText = await createRes.text();
  let createJson = null;
  try {
    createJson = JSON.parse(createText);
  } catch {
    // ignore
  }

  if (!createRes.ok) {
    const msg =
      createJson?.error?.message || createJson?.message || createText || `HTTP ${createRes.status}`;
    throw new Error(`Видео-API: ${msg}`);
  }

  const taskId = createJson?.id;
  if (!taskId) {
    throw new Error('Видео-API не вернуло ID задачи');
  }

  onProgress?.(`Видео в очереди (${taskId.slice(0, 14)}…)`);

  const maxWaitMs = 8 * 60 * 1000;
  const startedAt = Date.now();

  while (Date.now() - startedAt < maxWaitMs) {
    await new Promise((r) => setTimeout(r, 4000));

    const pollRes = await fetch(`${BASE_URL}/media/tasks/${encodeURIComponent(taskId)}`, {
      headers: { Authorization: `Bearer ${API_KEY}` },
      signal: AbortSignal.timeout(20_000)
    });
    const pollJson = await pollRes.json().catch(() => null);
    if (!pollRes.ok || !pollJson) {
      continue;
    }

    const status = String(pollJson.status || '').toLowerCase();
    const elapsedSec = Math.floor((Date.now() - startedAt) / 1000);

    if (status === 'succeeded' || status === 'completed' || status === 'done') {
      const assetUrl = pollJson.assets?.[0]?.url || pollJson.output?.url || pollJson.url;
      if (!assetUrl) {
        throw new Error('Видео готово, но ссылка на mp4 не найдена в ответе');
      }
      onProgress?.('Скачиваю готовое видео MP4…');
      const vidFetch = await fetch(assetUrl, { signal: AbortSignal.timeout(90_000) });
      if (!vidFetch.ok) {
        throw new Error(`Не удалось скачать mp4 (HTTP ${vidFetch.status})`);
      }
      const mp4Buf = Buffer.from(await vidFetch.arrayBuffer());
      const outId = `vid_${crypto.randomBytes(6).toString('hex')}`;
      const mp4Name = `${outId}.mp4`;
      await fs.writeFile(path.join(OUTPUTS_DIR, mp4Name), mp4Buf);
      return {
        id: outId,
        videoUrl: `/outputs/${mp4Name}`,
        remoteTaskId: taskId,
        price: pollJson.price || createJson.price || null,
        durationMs: Date.now() - startedAt
      };
    }

    if (status === 'failed' || status === 'error' || status === 'cancelled') {
      const reason =
        pollJson.error?.message || pollJson.error?.code || 'Генерация видео завершилась с ошибкой';
      throw new Error(`${reason}${pollJson.refunded ? ' (средства возвращены)' : ''}`);
    }

    onProgress?.(`Рендер видео (${status || 'processing'}, ${elapsedSec} сек)…`);
  }

  throw new Error('Таймаут ожидания генерации видео');
}

// --- In-Memory Async Job Manager ---

const jobs = new Map();

function sanitizeJob(job) {
  return {
    id: job.id,
    status: job.status,
    progressText: job.progressText,
    totalTasks: job.totalTasks,
    completedTasks: job.completedTasks,
    results: job.results,
    errors: job.errors,
    startedAt: job.startedAt,
    finishedAt: job.finishedAt
  };
}

async function runGenerationJob(job, payload) {
  const {
    productFiles,
    refFiles,
    mode,
    style,
    aspectRatio,
    quality,
    model,
    title,
    benefits,
    userPrompt,
    cardCount,
    slidesPlan,
    confirmedSpecs = [],
    skippedSpecs = [],
    includeVideo,
    videoModel,
    videoDuration,
    videoResolution,
    videoStyle,
    videoSource,
    videoPrompt
  } = payload;

  const batchId = job.id;
  const startedAt = Date.now();
  const { videos: videoModelsCatalog } = await getAllModels();
  const videoModelMeta = videoModelsCatalog.find((v) => v.id === videoModel) || videoModelsCatalog[0];

  // Save primary uploaded product photo for Before/After comparison & video fallback
  let sourceUrl = null;
  if (productFiles[0]) {
    const srcExt = extFromMime(productFiles[0].mimetype);
    const srcName = `${batchId}_src.${srcExt}`;
    await fs.writeFile(path.join(OUTPUTS_DIR, srcName), productFiles[0].buffer);
    sourceUrl = `/outputs/${srcName}`;
  }

  let coverBuffer = null;
  let coverUrl = null;

  try {
    const requestedSize = resolveRequestedSize(aspectRatio, quality, model);

    // --- PART 1: CARDS / PHOTOS ---
    const dimensionsSkipped = (skippedSpecs || []).some((s) =>
      /dimension|size|height|размер|габарит|высот/i.test(`${s?.id || ''} ${s?.label || ''}`)
    );
    const stripDimensionNoise = (str) =>
      String(str || '')
        .replace(/с\s+аккуратными\s+инфографическими\s+линиями\s+размеров/gi, 'с акцентом на детали и фактуру')
        .replace(/линиями\s+размеров|стрелками\s+размеров|габаритными\s+линиями/gi, 'аккуратными выносками особенностей')
        .trim();

    if (mode === 'series' && cardCount > 0) {
      const slides = Array.from({ length: cardCount }, (_, idx) => {
        const custom = Array.isArray(slidesPlan) ? slidesPlan[idx] : null;
        const tpl = SERIES_SLIDE_TEMPLATES[idx % SERIES_SLIDE_TEMPLATES.length];
        let slideBullets =
          Array.isArray(custom?.bullets) && custom.bullets.length > 0
            ? custom.bullets
            : idx === 0
            ? benefits
            : tpl.defaultBullets;
        let sceneHint = custom?.sceneHint || '';

        if (dimensionsSkipped) {
          slideBullets = slideBullets.filter(
            (b) => !/(размер|габарит|высот|ширин|\d+\s*[×xх]\s*\d+|\b\d+[\.,]?\d*\s*(см|мм)\b)/i.test(String(b))
          );
          sceneHint = stripDimensionNoise(sceneHint);
        }

        return {
          role: custom?.role || tpl.role,
          roleLabel: custom?.roleLabel || tpl.roleLabel,
          headline:
            custom?.headline !== undefined
              ? custom.headline
              : idx === 0
              ? title || ''
              : tpl.defaultHeadline,
          bullets: slideBullets,
          sceneHint
        };
      });

      const generateOneSlide = async (idx, anchorBuf) => {
        const slideSpec = slides[idx];
        const slideStart = Date.now();
        const hasAnchor = Boolean(anchorBuf);
        const filesToSend = hasAnchor
          ? [
              ...productFiles.slice(0, 3),
              {
                buffer: anchorBuf,
                mimetype: 'image/png',
                originalname: 'slide1_style_anchor.png'
              }
            ]
          : productFiles.slice(0, 4);

        const compiledPrompt = buildSeriesSlidePrompt({
          slideIndex: idx,
          totalSlides: slides.length,
          slideSpec,
          style,
          aspectRatio,
          globalTitle: title,
          globalBenefits: benefits,
          userPrompt,
          confirmedSpecs,
          skippedSpecs,
          hasStyleAnchor: hasAnchor,
          productImageCount: hasAnchor
            ? Math.min(productFiles.length, 3)
            : Math.min(productFiles.length, 4)
        });

        const apiResp =
          filesToSend.length > 0
            ? await callVibecodeImageEdit({
                model,
                prompt: compiledPrompt,
                files: filesToSend,
                size: requestedSize
              })
            : await callVibecodeImageGenerate({
                model,
                prompt: compiledPrompt,
                size: requestedSize
              });

        const firstItem = apiResp?.data?.[0];
        if (!firstItem) throw new Error(`Пустой ответ API на слайде ${idx + 1}`);

        const outId = `${batchId}_s${idx + 1}`;
        const saved = await persistOutputImage(firstItem, outId);

        const record = {
          id: outId,
          batchId,
          mediaType: 'image',
          imageUrl: saved.localUrl,
          sourceUrl,
          model,
          mode: 'series',
          slideIndex: idx + 1,
          totalSlides: slides.length,
          slideRole: slideSpec.roleLabel,
          style,
          aspectRatio,
          quality,
          title: slideSpec.headline || title,
          benefits: slideSpec.bullets,
          userPrompt,
          compiledPrompt,
          durationMs: Date.now() - slideStart,
          createdAt: new Date().toISOString()
        };

        await appendHistoryItem(record);
        job.results.push(record);
        job.completedTasks += 1;

        return { record, buffer: saved.buffer };
      };

      // Step 1: Always generate Slide 1 first to serve as visual style anchor for Slides 2..N
      job.progressText = `Генерирую слайд 1 из ${slides.length} (${slides[0].roleLabel})…`;
      try {
        const first = await generateOneSlide(0, null);
        coverBuffer = first.buffer;
        coverUrl = first.record.imageUrl;
      } catch (err) {
        job.errors.push(`Слайд 1 (${slides[0].roleLabel}): ${err.message}`);
        job.completedTasks += 1;
      }

      // Step 2: Generate Slides 2..N in parallel batches of 2 with Slide 1 style anchor
      for (let i = 1; i < slides.length; i += 2) {
        const batchIndices = [i, i + 1].filter((n) => n < slides.length);
        job.progressText = `Генерирую слайды ${batchIndices.map((n) => n + 1).join(', ')} из ${slides.length} в едином стиле…`;

        await Promise.all(
          batchIndices.map(async (slideIdx) => {
            try {
              await generateOneSlide(slideIdx, coverBuffer);
            } catch (err) {
              job.errors.push(
                `Слайд ${slideIdx + 1} (${slides[slideIdx].roleLabel}): ${err.message}`
              );
              job.completedTasks += 1;
            }
          })
        );
      }
    } else if (mode !== 'video' && cardCount > 0) {
      // Single mode with 1..4 variants
      const combinedFiles =
        mode === 'reference' && refFiles.length > 0
          ? [...productFiles.slice(0, 3), refFiles[0]]
          : productFiles.slice(0, 4);

      const compiledPrompt = buildGenerationPrompt({
        mode,
        style,
        aspectRatio,
        title,
        benefits,
        userPrompt,
        confirmedSpecs,
        skippedSpecs,
        hasReference: mode === 'reference' && refFiles.length > 0,
        productImageCount:
          mode === 'reference' && refFiles.length > 0
            ? Math.min(productFiles.length, 3)
            : Math.min(productFiles.length, 4)
      });

      job.progressText =
        cardCount > 1
          ? `Генерирую ${cardCount} варианта…`
          : 'Генерирую изображение…';

      await Promise.all(
        Array.from({ length: cardCount }, async (_v, idx) => {
          const itemStart = Date.now();
          try {
            const apiResp =
              combinedFiles.length > 0
                ? await callVibecodeImageEdit({
                    model,
                    prompt: compiledPrompt,
                    files: combinedFiles,
                    size: requestedSize
                  })
                : await callVibecodeImageGenerate({
                    model,
                    prompt: compiledPrompt,
                    size: requestedSize
                  });

            const firstItem = apiResp?.data?.[0];
            if (!firstItem) throw new Error('Пустой ответ от API');

            const outId = `${batchId}_${idx + 1}`;
            const saved = await persistOutputImage(firstItem, outId);

            if (!coverBuffer) {
              coverBuffer = saved.buffer;
              coverUrl = saved.localUrl;
            }

            const record = {
              id: outId,
              batchId,
              mediaType: 'image',
              imageUrl: saved.localUrl,
              sourceUrl,
              model,
              mode,
              style,
              aspectRatio,
              quality,
              title,
              benefits,
              userPrompt,
              compiledPrompt,
              durationMs: Date.now() - itemStart,
              createdAt: new Date().toISOString()
            };

            await appendHistoryItem(record);
            job.results.push(record);
          } catch (err) {
            job.errors.push(`Вариант ${idx + 1}: ${err.message}`);
          } finally {
            job.completedTasks += 1;
          }
        })
      );
    }

    // --- PART 2: OPTIONAL / DEDICATED VIDEO ---
    if (includeVideo || mode === 'video') {
      const useCover = Boolean(coverBuffer && videoSource !== 'original');
      const frameBuf = useCover ? coverBuffer : productFiles[0]?.buffer;
      const frameMime = useCover ? 'image/png' : productFiles[0]?.mimetype || 'image/jpeg';

      if (!frameBuf) {
        job.errors.push('Видео: нет исходного кадра (загрузите фото товара)');
        job.completedTasks += 1;
      } else {
        job.progressText = `Запускаю генерацию видео (${videoModelMeta?.display_name || videoModel})…`;
        const compiledVideoPrompt = buildVideoPrompt({
          style: videoStyle || 'smooth-orbit',
          userVideoPrompt: videoPrompt || userPrompt,
          productName: title,
          fromCoverCard: useCover
        });

        try {
          const vid = await generateVideoTask({
            model: videoModel || videoModelMeta?.id || 'seedance-2.0-mini',
            prompt: compiledVideoPrompt,
            firstFrameBuffer: frameBuf,
            firstFrameMime: frameMime,
            duration: videoDuration,
            resolution: videoResolution,
            aspectRatio,
            videoModelMeta,
            onProgress: (msg) => {
              job.progressText = msg;
            }
          });

          const record = {
            id: vid.id,
            batchId,
            mediaType: 'video',
            videoUrl: vid.videoUrl,
            posterUrl: useCover ? coverUrl : sourceUrl,
            sourceUrl,
            model: videoModel || videoModelMeta?.id || 'seedance-2.0-mini',
            mode: 'video',
            videoDuration: Number(videoDuration || videoModelMeta?.defaultDuration || 5),
            videoResolution: videoResolution || videoModelMeta?.defaultResolution || '480p',
            aspectRatio,
            title: title || 'Видео-обложка товара',
            userPrompt: videoPrompt || userPrompt,
            compiledPrompt: compiledVideoPrompt,
            durationMs: vid.durationMs,
            createdAt: new Date().toISOString()
          };

          await appendHistoryItem(record);
          job.results.push(record);
        } catch (err) {
          job.errors.push(`Видео: ${err.message}`);
        } finally {
          job.completedTasks += 1;
        }
      }
    }

    if (job.results.length === 0 && job.errors.length > 0) {
      job.status = 'failed';
      job.progressText = job.errors[0];
    } else if (job.errors.length > 0) {
      job.status = 'partial';
      job.progressText = `Готово ${job.results.length} из ${job.totalTasks}`;
    } else {
      job.status = 'completed';
      const totalSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      job.progressText = `Готово! Создано: ${job.results.length} (${totalSec} сек)`;
    }
  } catch (err) {
    console.error('[job] Unhandled error:', err);
    job.status = 'failed';
    job.errors.push(err.message || 'Непредвиденная ошибка генерации');
    job.progressText = err.message || 'Ошибка генерации';
  } finally {
    job.finishedAt = Date.now();
  }
}

// --- API Routes ---

app.get('/api/config', async (_req, res) => {
  const { images, videos } = await getAllModels();
  res.json({
    models: images,
    videoModels: videos,
    presets: STYLE_PRESETS,
    slideTemplates: SERIES_SLIDE_TEMPLATES.map((t) => ({
      role: t.role,
      roleLabel: t.roleLabel,
      defaultHeadline: t.defaultHeadline,
      defaultBullets: t.defaultBullets
    })),
    aspectRatios: Object.entries(ASPECT_RATIO_HINTS).map(([id, info]) => ({
      id,
      label: info.label
    }))
  });
});

app.get('/api/history', async (_req, res) => {
  const items = await readHistory();
  res.json({ items });
});

app.delete('/api/history/:id', async (req, res) => {
  const { id } = req.params;
  const items = await readHistory();
  const target = items.find((i) => i.id === id);
  const next = items.filter((i) => i.id !== id);
  await replaceHistory(next);

  if (target) {
    for (const rel of [target.imageUrl, target.videoUrl]) {
      if (rel && rel.startsWith('/outputs/')) {
        const filePath = path.join(OUTPUTS_DIR, path.basename(rel));
        await fs.unlink(filePath).catch(() => {});
      }
    }
  }
  res.json({ ok: true });
});

async function prepareAnalyzeDataUrl(buffer, mimetype = 'image/jpeg') {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'aid-analyze-'));
  const inPath = path.join(tmpDir, `in.${extFromMime(mimetype)}`);
  const outPath = path.join(tmpDir, 'out.jpg');

  try {
    await fs.writeFile(inPath, buffer);
    await execFileAsync('sips', [
      '-s',
      'format',
      'jpeg',
      '-s',
      'formatOptions',
      '75',
      '-Z',
      '768',
      inPath,
      '--out',
      outPath
    ]);
    const small = await fs.readFile(outPath);
    return `data:image/jpeg;base64,${small.toString('base64')}`;
  } catch {
    return `data:${mimetype};base64,${buffer.toString('base64')}`;
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

// Smart AI Analyzer + Series Plan Generator
app.post('/api/analyze', upload.array('image', 2), async (req, res) => {
  try {
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({ error: 'Загрузите фото товара для анализа' });
    }

    const slideCount = Math.max(1, Math.min(7, Number(req.body?.cardCount || 5)));
    const rolesList = SERIES_SLIDE_TEMPLATES.slice(0, slideCount)
      .map((t, i) => `${i + 1}. role="${t.role}" (${t.roleLabel})`)
      .join('\n');

    const dataUrls = await Promise.all(
      files.slice(0, 2).map((f) => prepareAnalyzeDataUrl(f.buffer, f.mimetype))
    );

    const systemPrompt = `Ты — опытный арт-директор карточек товаров для Wildberries и Ozon (как Aidentika).
Проанализируй фото товара и верни СТРОГО валидный JSON без markdown-обёрток:
{
  "productName": "короткое название товара (2-4 слова)",
  "headline": "цепляющий заголовок обложки (до 4 слов)",
  "benefits": ["факт/выгода 1 (2-4 слова)", "факт/выгода 2 (2-4 слова)", "факт/выгода 3 (2-4 слова)"],
  "suggestedPrompt": "общее пожелание к стилю, цветам и свету серии (1 предложение на русском)",
  "recommendedStyle": "один из: studio-minimal | premium-dark | warm-interior | eco-nature | tech-neon | pastel-pop",
  "videoPrompt": "короткий сценарий для 5-секундной видео-обложки товара (1 предложение на русском)",
  "questions": [
    {
      "id": "dimensions",
      "label": "Указать размеры / габариты товара?",
      "detectedValue": "если размер/высота явно видны на фото или скриншоте, укажи их здесь, иначе пустая строка",
      "options": ["3-4 реалистичных варианта для этого товара на русском, например 10×10×15 см"],
      "placeholder": "Свой размер, напр. 15 × 10 × 18 см",
      "slideTarget": "specs"
    }
  ],
  "slides": [
    {
      "role": "role из списка ниже",
      "roleLabel": "название слайда на русском",
      "headline": "короткий заголовок слайда (2-4 слова)",
      "bullets": ["короткий тезис 1", "короткий тезис 2"],
      "sceneHint": "что показать в кадре на этом слайде (1 короткое предложение)"
    }
  ]
}
ВАЖНЫЕ ПРАВИЛА:
1. В "questions" сформируй 2–4 коротких уточняющих вопроса по важным характеристикам, которые стоит подтвердить у продавца перед генерацией. ПЕРВЫМ вопросом ВСЕГДА добавь "dimensions" (размеры / габариты товара). Если на фото/скриншоте видны цифры размеров (например, из 3D-программы или коробки), вынеси их в detectedValue и первым элементом options, чтобы пользователь мог подтвердить, поправить или пропустить! Остальные 1–3 вопроса подбери под категорию товара (например: материал, количество в комплекте, цоколь/мощность, вес/объём, гарантия).
2. В "benefits" и "slides" НЕ подставляй выдуманные или неподтверждённые габариты (см/мм), вес или количество штук и НЕ пиши в sceneHint про «линии размеров» — до подтверждения пользователем описывай только реально видимые особенности и преимущества.
3. Сформируй ровно ${slideCount} слайд(ов) в массиве "slides" по ролям:
${rolesList}`;

    const userContent = [
      {
        type: 'text',
        text: 'Проанализируй этот товар и составь продающий план карточек и видео-обложки.'
      },
      ...dataUrls.map((url) => ({ type: 'image_url', image_url: { url } }))
    ];

    const candidateModels = ['gemini-4-hydrogen', 'gemini-4-carbon', 'gpt-6-sol', 'gpt-6-astra'];
    let lastError = null;
    let content = '';

    for (const model of candidateModels) {
      try {
        const apiRes = await fetch(`${BASE_URL}/chat/completions`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model,
            max_tokens: 1800,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userContent }
            ]
          }),
          signal: AbortSignal.timeout(35_000)
        });

        const text = await apiRes.text();
        if (!apiRes.ok) {
          throw new Error(`HTTP ${apiRes.status}: ${text.slice(0, 180)}`);
        }
        const completion = JSON.parse(text);
        content = completion.choices?.[0]?.message?.content || '';
        if (content) break;
      } catch (err) {
        lastError = err;
        console.warn(`[analyze] Model ${model} failed:`, err.message);
      }
    }

    if (!content) {
      throw lastError || new Error('Не удалось проанализировать изображение');
    }

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Некорректный формат ответа от модели анализа');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    let questions = Array.isArray(parsed.questions)
      ? parsed.questions
          .filter((q) => q && q.label)
          .slice(0, 4)
          .map((q, i) => ({
            id: String(q.id || `q_${i + 1}`),
            label: String(q.label).trim(),
            detectedValue: String(q.detectedValue || '').trim(),
            options: Array.isArray(q.options)
              ? q.options.map((o) => String(o || '').trim()).filter(Boolean).slice(0, 4)
              : [],
            placeholder: String(q.placeholder || 'Свой вариант…').trim(),
            slideTarget: String(q.slideTarget || 'specs').trim()
          }))
      : [];

    // Guarantee a dimensions/size question is always offered so user can confirm, edit, or skip
    if (!questions.some((q) => /dimension|size|height|размер|габарит|высот/i.test(`${q.id} ${q.label}`))) {
      questions.unshift({
        id: 'dimensions',
        label: 'Указать размеры / габариты товара?',
        detectedValue: '',
        options: ['10 × 10 см', '15 × 12 см', '20 × 15 см'],
        placeholder: 'Например: 15 × 10 × 18 см',
        slideTarget: 'specs'
      });
      questions = questions.slice(0, 4);
    }

    res.json({
      productName: parsed.productName || '',
      headline: parsed.headline || parsed.productName || '',
      benefits: Array.isArray(parsed.benefits) ? parsed.benefits.slice(0, 3) : [],
      suggestedPrompt: parsed.suggestedPrompt || '',
      recommendedStyle: parsed.recommendedStyle || 'studio-minimal',
      videoPrompt: parsed.videoPrompt || '',
      questions,
      slides: Array.isArray(parsed.slides) ? parsed.slides.slice(0, 7) : []
    });
  } catch (err) {
    console.error('[analyze] Error:', err);
    res.status(500).json({ error: err.message || 'Ошибка анализа фото' });
  }
});

// Start Async Series / Card / Video Job
app.post(
  '/api/jobs',
  upload.fields([
    { name: 'images', maxCount: 4 },
    { name: 'reference', maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      const productFiles = req.files?.images || [];
      const refFiles = req.files?.reference || [];

      const mode = req.body.mode || 'series';
      const style = req.body.style || 'studio-minimal';
      const aspectRatio = req.body.aspectRatio || '3:4';
      const quality = req.body.quality || '1K';
      const model = req.body.model || 'nano-banana-2';
      const title = (req.body.title || '').trim();
      const userPrompt = (req.body.prompt || '').trim();
      const includeVideo = req.body.includeVideo === 'true' || mode === 'video';
      const videoModel = req.body.videoModel || 'seedance-2.0-mini';
      const videoDuration = Number(req.body.videoDuration || 5);
      const videoResolution = req.body.videoResolution || '480p';
      const videoStyle = req.body.videoStyle || 'smooth-orbit';
      const videoSource = req.body.videoSource || 'cover';
      const videoPrompt = (req.body.videoPrompt || '').trim();

      let benefits = [];
      if (req.body.benefits) {
        try {
          const parsed = JSON.parse(req.body.benefits);
          if (Array.isArray(parsed)) benefits = parsed;
        } catch {
          benefits = String(req.body.benefits)
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean);
        }
      }

      let slidesPlan = [];
      if (req.body.slidesPlan) {
        try {
          const parsed = JSON.parse(req.body.slidesPlan);
          if (Array.isArray(parsed)) slidesPlan = parsed;
        } catch {
          // ignore
        }
      }

      let confirmedSpecs = [];
      if (req.body.confirmedSpecs) {
        try {
          const parsed = JSON.parse(req.body.confirmedSpecs);
          if (Array.isArray(parsed)) confirmedSpecs = parsed;
        } catch {
          // ignore
        }
      }

      let skippedSpecs = [];
      if (req.body.skippedSpecs) {
        try {
          const parsed = JSON.parse(req.body.skippedSpecs);
          if (Array.isArray(parsed)) skippedSpecs = parsed;
        } catch {
          // ignore
        }
      }

      const rawCount =
        mode === 'video'
          ? 0
          : mode === 'series'
          ? Number(req.body.cardCount || 3)
          : Number(req.body.variants || req.body.cardCount || 1);
      const cardCount =
        mode === 'video'
          ? 0
          : mode === 'series'
          ? Math.max(1, Math.min(7, rawCount))
          : Math.max(1, Math.min(4, rawCount));

      if (productFiles.length === 0 && !userPrompt) {
        return res.status(400).json({
          error: 'Загрузите хотя бы одно фото товара (или введите текстовое описание)'
        });
      }
      if (mode === 'video' && productFiles.length === 0) {
        return res.status(400).json({
          error: 'Для генерации видео загрузите фото товара'
        });
      }
      if (mode === 'reference' && refFiles.length === 0) {
        return res.status(400).json({
          error: 'Для режима «По референсу» загрузите также изображение-референс'
        });
      }

      const jobId = crypto.randomBytes(6).toString('hex');
      const totalTasks = cardCount + (includeVideo ? 1 : 0);

      const job = {
        id: jobId,
        status: 'running',
        progressText: 'Подготавливаю генерацию…',
        totalTasks,
        completedTasks: 0,
        results: [],
        errors: [],
        startedAt: Date.now(),
        finishedAt: null
      };

      jobs.set(jobId, job);

      // Kick off background pipeline (do not block HTTP response)
      runGenerationJob(job, {
        productFiles,
        refFiles,
        mode,
        style,
        aspectRatio,
        quality,
        model,
        title,
        benefits,
        userPrompt,
        cardCount,
        slidesPlan,
        confirmedSpecs,
        skippedSpecs,
        includeVideo,
        videoModel,
        videoDuration,
        videoResolution,
        videoStyle,
        videoSource,
        videoPrompt
      });

      res.status(202).json(sanitizeJob(job));
    } catch (err) {
      console.error('[jobs] Error:', err);
      res.status(500).json({ error: err.message || 'Ошибка запуска генерации' });
    }
  }
);

app.get('/api/jobs/:id', (req, res) => {
  const job = jobs.get(req.params.id);
  if (!job) {
    return res.status(404).json({ error: 'Задача не найдена' });
  }
  res.json(sanitizeJob(job));
});

// Multer & global error handler
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: `Ошибка загрузки файла: ${err.message}` });
  }
  if (err) {
    return res.status(400).json({ error: err.message || 'Ошибка запроса' });
  }
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

app.listen(PORT, () => {
  console.log(`\n✦ Aidentika Studio Generator running at http://localhost:${PORT}`);
  console.log(`  API endpoint: ${BASE_URL}`);
});
