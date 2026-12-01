const MODE_META = {
  series: {
    label: 'Серия',
    description:
      'AI-воронка: серия от 1 до 7 карточек в едином брендовом стиле (+ опциональная видео-обложка).',
    placeholder:
      'Например: покажи товар вместе с фирменной коробкой на светлом подиуме, фиолетово-жёлтые акценты...',
    showSeries: true,
    showImageControls: true,
    showCopy: true,
    showRef: false,
    showVariants: false,
    allowVideoToggle: true
  },
  card: {
    label: 'Карточка',
    description: 'Отдельная продающая карточка для Wildberries / Ozon с инфографикой и светом.',
    placeholder: 'Например: мраморный подиум, мягкий дневной свет, акценты в цветах упаковки...',
    showSeries: false,
    showImageControls: true,
    showCopy: true,
    showRef: false,
    showVariants: true,
    allowVideoToggle: true
  },
  photo: {
    label: 'Фото',
    description: 'Чистая профессиональная предметная или интерьерная фотосессия товара без текста.',
    placeholder: 'Например: светлая скандинавская комната, мягкий дневной свет, естественные тени...',
    showSeries: false,
    showImageControls: true,
    showCopy: false,
    showRef: false,
    showVariants: true,
    allowVideoToggle: true
  },
  reference: {
    label: 'По референсу',
    description: 'Загрузите ваш товар и пример карточки — нейросеть перенесёт стиль, свет и композицию.',
    placeholder: 'Опционально: уточните, какие детали референса сохранить или изменить...',
    showSeries: false,
    showImageControls: true,
    showCopy: true,
    showRef: true,
    showVariants: true,
    allowVideoToggle: true
  },
  review: {
    label: 'Отзыв',
    description: 'Естественное «живое» фото покупателя на смартфон (на столе, в руке, в авто).',
    placeholder: 'Например: покупатель держит товар в руке у окна, обычный домашний интерьер...',
    showSeries: false,
    showImageControls: true,
    showCopy: false,
    showRef: false,
    showVariants: true,
    allowVideoToggle: false
  },
  model: {
    label: 'На модели',
    description: 'Примерка одежды, обуви или аксессуара на фотореалистичной модели в локации.',
    placeholder: 'Например: девушка 25 лет, расслабленная поза, фотосессия в светлой лофт-студии...',
    showSeries: false,
    showImageControls: true,
    showCopy: false,
    showRef: false,
    showVariants: true,
    allowVideoToggle: true
  },
  video: {
    label: 'Видео',
    description: 'Оживите фото товара в короткую видео-обложку MP4 для маркетплейса или рекламы.',
    placeholder: '',
    showSeries: false,
    showImageControls: false,
    showCopy: false,
    showRef: false,
    showVariants: false,
    allowVideoToggle: false,
    forceVideo: true
  }
};

const state = {
  productFiles: [],
  referenceFile: null,
  mode: 'series',
  style: 'studio-minimal',
  seriesCount: 3,
  slidesPlan: [], // [{ role, roleLabel, headline, bulletsText, sceneHint }]
  variants: 1,
  includeVideo: false,
  videoStyle: 'smooth-orbit',
  models: [],
  videoModels: [],
  presets: {},
  slideTemplates: [],
  history: [],
  resultFilter: 'all',
  questions: [], // [{ id, label, detectedValue, options, placeholder, slideTarget, answer, skipped }]
  analyzedSignature: '',
  questionsReviewed: false,
  activeJobId: null,
  jobPollTimer: null,
  activeModalItem: null,
  compareActive: false
};

const els = {
  themeToggle: document.getElementById('themeToggle'),
  themeIcon: document.getElementById('themeIcon'),
  themeLabel: document.getElementById('themeLabel'),

  productDropzone: document.getElementById('productDropzone'),
  productFileInput: document.getElementById('productFileInput'),
  productPreviewGrid: document.getElementById('productPreviewGrid'),
  uploadCounter: document.getElementById('uploadCounter'),
  aiAnalyzeBox: document.getElementById('aiAnalyzeBox'),
  analyzeBtn: document.getElementById('analyzeBtn'),
  analyzeBtnText: document.getElementById('analyzeBtnText'),

  referenceSection: document.getElementById('referenceSection'),
  refDropzone: document.getElementById('refDropzone'),
  refFileInput: document.getElementById('refFileInput'),
  refPreviewWrap: document.getElementById('refPreviewWrap'),

  modeTabs: document.getElementById('modeTabs'),
  modeDescription: document.getElementById('modeDescription'),

  seriesSection: document.getElementById('seriesSection'),
  seriesCountBadge: document.getElementById('seriesCountBadge'),
  seriesCountPicker: document.getElementById('seriesCountPicker'),
  slidesPlanDetails: document.getElementById('slidesPlanDetails'),
  slidesPlanList: document.getElementById('slidesPlanList'),

  questionsCard: document.getElementById('questionsCard'),
  skipAllInlineBtn: document.getElementById('skipAllInlineBtn'),
  inlineQuestionsList: document.getElementById('inlineQuestionsList'),
  askBeforeGenWrap: document.getElementById('askBeforeGenWrap'),
  askBeforeGenToggle: document.getElementById('askBeforeGenToggle'),

  clarifyModal: document.getElementById('clarifyModal'),
  clarifyBackdrop: document.getElementById('clarifyBackdrop'),
  closeClarifyBtn: document.getElementById('closeClarifyBtn'),
  modalQuestionsList: document.getElementById('modalQuestionsList'),
  clarifySkipAllBtn: document.getElementById('clarifySkipAllBtn'),
  clarifyConfirmBtn: document.getElementById('clarifyConfirmBtn'),

  imageStyleSection: document.getElementById('imageStyleSection'),
  styleChips: document.getElementById('styleChips'),
  infographicFields: document.getElementById('infographicFields'),
  titleInput: document.getElementById('titleInput'),
  benefitInputs: Array.from(document.querySelectorAll('.benefit-input')),
  clearCopyBtn: document.getElementById('clearCopyBtn'),
  imagePromptSection: document.getElementById('imagePromptSection'),
  promptInput: document.getElementById('promptInput'),
  imageParamsSection: document.getElementById('imageParamsSection'),
  aspectSelect: document.getElementById('aspectSelect'),
  qualitySelect: document.getElementById('qualitySelect'),
  modelAndVariantsRow: document.getElementById('modelAndVariantsRow'),
  modelSelect: document.getElementById('modelSelect'),
  variantsGroup: document.getElementById('variantsGroup'),
  variantsPicker: document.getElementById('variantsPicker'),

  videoSection: document.getElementById('videoSection'),
  videoToggleRow: document.getElementById('videoToggleRow'),
  includeVideoToggle: document.getElementById('includeVideoToggle'),
  videoSettingsBody: document.getElementById('videoSettingsBody'),
  videoStyleChips: document.getElementById('videoStyleChips'),
  videoModelSelect: document.getElementById('videoModelSelect'),
  videoDurationSelect: document.getElementById('videoDurationSelect'),
  videoResolutionSelect: document.getElementById('videoResolutionSelect'),
  videoSourceGroup: document.getElementById('videoSourceGroup'),
  videoSourceSelect: document.getElementById('videoSourceSelect'),
  videoPromptInput: document.getElementById('videoPromptInput'),

  errorBanner: document.getElementById('errorBanner'),
  generateBtn: document.getElementById('generateBtn'),
  generateBtnText: document.getElementById('generateBtnText'),
  costPill: document.getElementById('costPill'),

  resultsFilters: document.getElementById('resultsFilters'),
  countAll: document.getElementById('countAll'),
  countImage: document.getElementById('countImage'),
  countVideo: document.getElementById('countVideo'),
  jobProgressBanner: document.getElementById('jobProgressBanner'),
  jobProgressText: document.getElementById('jobProgressText'),
  jobProgressCounts: document.getElementById('jobProgressCounts'),
  jobProgressFill: document.getElementById('jobProgressFill'),
  emptyResults: document.getElementById('emptyResults'),
  resultsGrid: document.getElementById('resultsGrid'),

  modal: document.getElementById('lightboxModal'),
  modalBackdrop: document.getElementById('modalBackdrop'),
  closeModalBtn: document.getElementById('closeModalBtn'),
  modalModeBadge: document.getElementById('modalModeBadge'),
  modalModelBadge: document.getElementById('modalModelBadge'),
  modalTimeBadge: document.getElementById('modalTimeBadge'),
  toggleCompareBtn: document.getElementById('toggleCompareBtn'),
  modalDownloadBtn: document.getElementById('modalDownloadBtn'),
  modalSingleImg: document.getElementById('modalSingleImg'),
  modalVideoPlayer: document.getElementById('modalVideoPlayer'),
  modalPromptText: document.getElementById('modalPromptText'),

  compareContainer: document.getElementById('compareContainer'),
  compareBeforeWrap: document.getElementById('compareBeforeWrap'),
  compareBeforeImg: document.getElementById('compareBeforeImg'),
  compareAfterImg: document.getElementById('compareAfterImg'),
  compareHandle: document.getElementById('compareHandle'),
  compareSlider: document.getElementById('compareSlider'),

  toast: document.getElementById('toast')
};

let toastTimeout = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => els.toast.classList.add('hidden'), 3000);
}

function showError(msg) {
  if (!msg) {
    els.errorBanner.classList.add('hidden');
    els.errorBanner.textContent = '';
    return;
  }
  els.errorBanner.textContent = msg;
  els.errorBanner.classList.remove('hidden');
}

// --- Theme ---
function initTheme() {
  const saved = localStorage.getItem('aidentika_theme') || 'dark';
  applyTheme(saved);
  els.themeToggle.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem('aidentika_theme', next);
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  els.themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
  els.themeLabel.textContent = theme === 'dark' ? 'Светлая' : 'Тёмная';
}

// --- Upload & Clipboard ---
function getFilesSignature() {
  return state.productFiles
    .map((p) => `${p.file.name}:${p.file.size}:${p.file.lastModified}`)
    .join('|');
}

function resetQuestionsState() {
  state.questions = [];
  state.analyzedSignature = '';
  state.questionsReviewed = false;
  renderQuestionsUI();
}

function addProductFiles(fileList) {
  showError('');
  const incoming = Array.from(fileList || []).filter((f) =>
    ['image/png', 'image/jpeg', 'image/webp'].includes(f.type)
  );
  if (incoming.length === 0) {
    showToast('Поддерживаются только PNG, JPG и WebP');
    return;
  }
  const maxAllowed = state.mode === 'reference' ? 3 : 4;
  for (const file of incoming) {
    if (state.productFiles.length >= maxAllowed) {
      showToast(`Максимум ${maxAllowed} фото товара`);
      break;
    }
    state.productFiles.push({ file, previewUrl: URL.createObjectURL(file) });
  }
  resetQuestionsState();
  renderProductPreviews();
}

function removeProductFile(index) {
  const removed = state.productFiles.splice(index, 1)[0];
  if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
  resetQuestionsState();
  renderProductPreviews();
}

function renderProductPreviews() {
  const count = state.productFiles.length;
  const maxAllowed = state.mode === 'reference' ? 3 : 4;
  els.uploadCounter.textContent = `${count} / ${maxAllowed}`;

  if (count === 0) {
    els.productPreviewGrid.classList.add('hidden');
    els.productPreviewGrid.innerHTML = '';
    els.aiAnalyzeBox.classList.add('hidden');
    return;
  }

  els.productPreviewGrid.classList.remove('hidden');
  els.aiAnalyzeBox.classList.remove('hidden');
  els.productPreviewGrid.innerHTML = state.productFiles
    .map(
      (item, i) => `
      <div class="preview-item">
        <img src="${item.previewUrl}" alt="Товар ${i + 1}" />
        <span class="preview-idx">#${i + 1}</span>
        <button type="button" class="preview-remove" data-remove-idx="${i}" title="Удалить">✕</button>
      </div>`
    )
    .join('');

  els.productPreviewGrid.querySelectorAll('[data-remove-idx]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      removeProductFile(Number(btn.dataset.removeIdx));
    });
  });
}

function setReferenceFile(file) {
  if (!file || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    showToast('Для референса выберите PNG, JPG или WebP');
    return;
  }
  if (state.referenceFile?.previewUrl) URL.revokeObjectURL(state.referenceFile.previewUrl);
  state.referenceFile = { file, previewUrl: URL.createObjectURL(file) };
  renderReferencePreview();
}

function clearReferenceFile() {
  if (state.referenceFile?.previewUrl) URL.revokeObjectURL(state.referenceFile.previewUrl);
  state.referenceFile = null;
  renderReferencePreview();
}

function renderReferencePreview() {
  if (!state.referenceFile) {
    els.refPreviewWrap.classList.add('hidden');
    els.refPreviewWrap.innerHTML = '';
    els.refDropzone.classList.remove('hidden');
    return;
  }
  els.refDropzone.classList.add('hidden');
  els.refPreviewWrap.classList.remove('hidden');
  els.refPreviewWrap.innerHTML = `
    <img src="${state.referenceFile.previewUrl}" alt="Референс" />
    <span class="preview-idx">Референс</span>
    <button type="button" class="preview-remove" id="removeRefBtn" title="Удалить">✕</button>
  `;
  document.getElementById('removeRefBtn').addEventListener('click', clearReferenceFile);
}

function bindDropzone(zoneEl, inputEl, onFiles) {
  zoneEl.addEventListener('click', () => inputEl.click());
  zoneEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      inputEl.click();
    }
  });
  inputEl.addEventListener('change', () => {
    if (inputEl.files?.length) {
      onFiles(inputEl.files);
      inputEl.value = '';
    }
  });
  ['dragenter', 'dragover'].forEach((ev) =>
    zoneEl.addEventListener(ev, (e) => {
      e.preventDefault();
      zoneEl.classList.add('dragover');
    })
  );
  ['dragleave', 'drop'].forEach((ev) =>
    zoneEl.addEventListener(ev, (e) => {
      e.preventDefault();
      zoneEl.classList.remove('dragover');
    })
  );
  zoneEl.addEventListener('drop', (e) => {
    if (e.dataTransfer?.files?.length) onFiles(e.dataTransfer.files);
  });
}

function initClipboardPaste() {
  window.addEventListener('paste', (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    const files = [];
    for (const item of items) {
      if (item.type && item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) files.push(file);
      }
    }
    if (files.length > 0) {
      e.preventDefault();
      addProductFiles(files);
      showToast('Фото вставлено из буфера обмена');
    }
  });
}

// --- Series Slide Planner ---
function ensureSlidesPlanLength(count) {
  while (state.slidesPlan.length < count) {
    const idx = state.slidesPlan.length;
    const tpl = state.slideTemplates[idx % Math.max(1, state.slideTemplates.length)] || {
      role: 'cover',
      roleLabel: `Слайд ${idx + 1}`,
      defaultHeadline: '',
      defaultBullets: []
    };
    state.slidesPlan.push({
      role: tpl.role,
      roleLabel: tpl.roleLabel,
      headline: idx === 0 ? els.titleInput.value.trim() : tpl.defaultHeadline || '',
      bulletsText:
        idx === 0
          ? els.benefitInputs
              .map((i) => i.value.trim())
              .filter(Boolean)
              .join(' · ')
          : (tpl.defaultBullets || []).join(' · '),
      sceneHint: ''
    });
  }
}

function pluralSlides(n) {
  if (n === 1) return '1 карточка';
  if (n >= 2 && n <= 4) return `${n} карточки`;
  return `${n} карточек`;
}

function renderSlidesPlan() {
  ensureSlidesPlanLength(state.seriesCount);
  els.seriesCountBadge.textContent = pluralSlides(state.seriesCount);

  els.seriesCountPicker.querySelectorAll('.cnt-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.count) === state.seriesCount);
  });

  const activeSlides = state.slidesPlan.slice(0, state.seriesCount);
  els.slidesPlanList.innerHTML = activeSlides
    .map(
      (s, idx) => `
      <div class="slide-plan-item" data-slide-idx="${idx}">
        <div class="slide-plan-head">
          <span class="slide-num-pill">0${idx + 1} · ${escapeHtml(s.roleLabel)}</span>
        </div>
        <input
          type="text"
          class="slide-mini-input"
          data-field="headline"
          data-idx="${idx}"
          value="${escapeHtml(s.headline)}"
          placeholder="Заголовок слайда (опционально)"
        />
        <input
          type="text"
          class="slide-mini-input"
          data-field="bulletsText"
          data-idx="${idx}"
          value="${escapeHtml(s.bulletsText)}"
          placeholder="Тезисы через точку · (опционально)"
        />
        <input
          type="text"
          class="slide-mini-input"
          data-field="sceneHint"
          data-idx="${idx}"
          value="${escapeHtml(s.sceneHint)}"
          placeholder="Идея кадра (опционально)"
        />
      </div>`
    )
    .join('');

  els.slidesPlanList.querySelectorAll('.slide-mini-input').forEach((input) => {
    input.addEventListener('input', () => {
      const idx = Number(input.dataset.idx);
      const field = input.dataset.field;
      if (state.slidesPlan[idx]) {
        state.slidesPlan[idx][field] = input.value;
        // Keep slide 1 synced with main title input
        if (idx === 0 && field === 'headline') {
          els.titleInput.value = input.value;
        }
      }
    });
  });
}

// --- Modes, Styles & Video Controls ---
function selectMode(mode) {
  state.mode = mode;
  const meta = MODE_META[mode] || MODE_META.series;

  els.modeTabs.querySelectorAll('.mode-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });

  els.modeDescription.textContent = meta.description;
  if (meta.placeholder) els.promptInput.placeholder = meta.placeholder;

  els.seriesSection.classList.toggle('hidden', !meta.showSeries);
  els.imageStyleSection.classList.toggle('hidden', !meta.showImageControls);
  els.infographicFields.classList.toggle('hidden', !meta.showCopy);
  els.imagePromptSection.classList.toggle('hidden', !meta.showImageControls);
  els.imageParamsSection.classList.toggle('hidden', !meta.showImageControls);
  els.referenceSection.classList.toggle('hidden', !meta.showRef);

  els.variantsGroup.classList.toggle('hidden', !meta.showVariants);
  els.modelAndVariantsRow.classList.toggle('with-variants', Boolean(meta.showVariants));
  const supportsClarify = mode === 'series' || mode === 'card';
  els.askBeforeGenWrap.classList.toggle('hidden', !supportsClarify);
  renderQuestionsUI();

  // Video card visibility
  if (meta.forceVideo) {
    els.videoSection.classList.remove('hidden');
    els.videoToggleRow.classList.add('hidden');
    els.videoSettingsBody.classList.remove('hidden');
    els.videoSourceGroup.classList.add('hidden');
    els.videoSection.classList.add('enabled');
  } else if (meta.allowVideoToggle) {
    els.videoSection.classList.remove('hidden');
    els.videoToggleRow.classList.remove('hidden');
    els.videoSourceGroup.classList.remove('hidden');
    els.includeVideoToggle.checked = state.includeVideo;
    els.videoSettingsBody.classList.toggle('hidden', !state.includeVideo);
    els.videoSection.classList.toggle('enabled', state.includeVideo);
  } else {
    els.videoSection.classList.add('hidden');
  }

  renderStyleChips();
  renderProductPreviews();
  updateCtaSummary();
}

function renderStyleChips() {
  const list = state.presets[state.mode] || state.presets.card || [];
  if (!list.some((p) => p.id === state.style)) {
    state.style = list[0]?.id || 'studio-minimal';
  }
  els.styleChips.innerHTML = list
    .map(
      (p) => `
      <button type="button" class="style-chip ${p.id === state.style ? 'active' : ''}" data-style="${p.id}">
        ${p.label}
      </button>`
    )
    .join('');

  els.styleChips.querySelectorAll('.style-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.style = btn.dataset.style;
      renderStyleChips();
    });
  });
}

function renderVideoStyleChips() {
  const list = state.presets.video || [];
  if (!list.some((p) => p.id === state.videoStyle)) {
    state.videoStyle = list[0]?.id || 'smooth-orbit';
  }
  els.videoStyleChips.innerHTML = list
    .map(
      (p) => `
      <button type="button" class="style-chip ${p.id === state.videoStyle ? 'active' : ''}" data-vstyle="${p.id}">
        ${p.label}
      </button>`
    )
    .join('');

  els.videoStyleChips.querySelectorAll('.style-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.videoStyle = btn.dataset.vstyle;
      renderVideoStyleChips();
    });
  });
}

function populateVideoModelParams() {
  const vm = state.videoModels.find((m) => m.id === els.videoModelSelect.value) || state.videoModels[0];
  if (!vm) return;

  const prevDur = Number(els.videoDurationSelect.value);
  els.videoDurationSelect.innerHTML = (vm.durations || [5])
    .map((d) => `<option value="${d}">${d} сек</option>`)
    .join('');
  els.videoDurationSelect.value = vm.durations?.includes(prevDur)
    ? String(prevDur)
    : String(vm.defaultDuration || vm.durations?.[0] || 5);

  const prevRes = els.videoResolutionSelect.value;
  els.videoResolutionSelect.innerHTML = (vm.resolutions || ['480p'])
    .map((r) => `<option value="${r}">${r}</option>`)
    .join('');
  els.videoResolutionSelect.value = vm.resolutions?.includes(prevRes)
    ? prevRes
    : vm.defaultResolution || vm.resolutions?.[0] || '480p';

  updateCtaSummary();
}

function calcVideoCost() {
  const vm = state.videoModels.find((m) => m.id === els.videoModelSelect.value);
  if (!vm) return 0;
  const dur = Number(els.videoDurationSelect.value || vm.defaultDuration || 5);
  const res = els.videoResolutionSelect.value || vm.defaultResolution;
  if (vm.pricePerSecond && vm.pricePerSecond[res] != null) {
    return vm.pricePerSecond[res] * dur;
  }
  if (vm.pricePerCall) {
    const key = `${res}|${dur}`;
    if (vm.pricePerCall[key] != null) return vm.pricePerCall[key];
  }
  return 0;
}

function updateCtaSummary() {
  const meta = MODE_META[state.mode] || MODE_META.series;
  const imgModel = state.models.find((m) => m.id === els.modelSelect.value);
  const quality = els.qualitySelect.value;
  let imgUnit = imgModel?.price || 0;
  if (quality === '2K' && imgModel?.pricesBySize?.['2K']) {
    imgUnit = imgModel.pricesBySize['2K'];
  }

  const cardCount = meta.forceVideo
    ? 0
    : state.mode === 'series'
    ? state.seriesCount
    : state.variants;
  const wantVideo = Boolean(meta.forceVideo || (meta.allowVideoToggle && state.includeVideo));

  const totalCost = cardCount * imgUnit + (wantVideo ? calcVideoCost() : 0);

  if (state.activeJobId) {
    els.generateBtnText.textContent = 'Генерация в процессе…';
  } else if (meta.forceVideo) {
    const dur = els.videoDurationSelect.value || 5;
    els.generateBtnText.textContent = `Сгенерировать видео (${dur} сек)`;
  } else if (state.mode === 'series') {
    const label = pluralSlides(cardCount);
    els.generateBtnText.textContent = wantVideo
      ? `Сгенерировать (${label} + видео)`
      : `Сгенерировать (${label})`;
  } else {
    const label = cardCount > 1 ? `×${cardCount}` : '';
    els.generateBtnText.textContent = wantVideo
      ? `Сгенерировать ${label} + видео`.trim()
      : `Сгенерировать ${label}`.trim();
  }

  els.costPill.textContent = totalCost > 0 ? `~$${totalCost.toFixed(2)}` : '';
}

// --- Clarifying Questions (Sizes & Missing Specs) ---
function renderQuestionsListInto(container) {
  if (!container) return;
  container.innerHTML = state.questions
    .map((q, idx) => {
      const answered = Boolean(q.answer && q.answer.trim());
      const skipped = Boolean(q.skipped && !answered);
      const statusText = answered
        ? `✓ ${q.answer.trim()}`
        : skipped
        ? '↷ Пропущено'
        : 'Не указано';
      const statusClass = answered ? 'answered' : '';
      const cardClass = answered ? 'is-answered' : skipped ? 'is-skipped' : '';

      return `
        <div class="question-item ${cardClass}" data-q-idx="${idx}">
          <div class="question-head">
            <span class="question-label">${escapeHtml(q.label)}</span>
            <span class="question-status ${statusClass}" data-q-status="${idx}">${escapeHtml(statusText)}</span>
          </div>
          ${
            q.detectedValue
              ? `<div class="question-detected">На фото замечено: <strong>${escapeHtml(q.detectedValue)}</strong> — подтвердите, измените или пропустите.</div>`
              : ''
          }
          <div class="question-chips">
            ${(q.options || [])
              .map(
                (opt) => `
                <button type="button" class="q-chip ${q.answer === opt ? 'active' : ''}" data-q-opt="${idx}" data-val="${escapeHtml(opt)}">
                  ${escapeHtml(opt)}
                </button>`
              )
              .join('')}
            <button type="button" class="q-chip q-chip-skip ${skipped ? 'active' : ''}" data-q-skip="${idx}">
              Пропустить
            </button>
          </div>
          <input
            type="text"
            class="slide-mini-input"
            data-q-custom="${idx}"
            value="${escapeHtml(q.answer || '')}"
            placeholder="${escapeHtml(q.placeholder || 'Свой вариант…')}"
          />
        </div>`;
    })
    .join('');

  container.querySelectorAll('[data-q-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.qOpt);
      const val = btn.dataset.val;
      const q = state.questions[idx];
      if (!q) return;
      if (q.answer === val) {
        q.answer = '';
      } else {
        q.answer = val;
        q.skipped = false;
      }
      markQuestionsReviewedIfAllTouched();
      renderQuestionsUI();
    });
  });

  container.querySelectorAll('[data-q-skip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.qSkip);
      const q = state.questions[idx];
      if (!q) return;
      q.answer = '';
      q.skipped = true;
      markQuestionsReviewedIfAllTouched();
      renderQuestionsUI();
    });
  });

  container.querySelectorAll('[data-q-custom]').forEach((input) => {
    input.addEventListener('input', () => {
      const idx = Number(input.dataset.qCustom);
      const q = state.questions[idx];
      if (!q) return;
      q.answer = input.value;
      q.skipped = false;
      markQuestionsReviewedIfAllTouched();

      // Update live visual states in place without breaking input focus
      const card = input.closest('.question-item');
      const statusEl = card?.querySelector(`[data-q-status="${idx}"]`);
      const trimmed = q.answer.trim();
      if (card) {
        card.classList.toggle('is-answered', Boolean(trimmed));
        card.classList.remove('is-skipped');
      }
      if (statusEl) {
        statusEl.textContent = trimmed ? `✓ ${trimmed}` : 'Не указано';
        statusEl.classList.toggle('answered', Boolean(trimmed));
      }
      card?.querySelectorAll('[data-q-opt]').forEach((chip) => {
        chip.classList.toggle('active', chip.dataset.val === q.answer);
      });
      card?.querySelector(`[data-q-skip="${idx}"]`)?.classList.remove('active');

      // Keep the sibling container (inline vs modal) synced
      const sibling =
        container === els.inlineQuestionsList ? els.modalQuestionsList : els.inlineQuestionsList;
      if (sibling) {
        const sibInput = sibling.querySelector(`[data-q-custom="${idx}"]`);
        if (sibInput && sibInput.value !== q.answer) sibInput.value = q.answer;
      }
    });
  });
}

function markQuestionsReviewedIfAllTouched() {
  if (state.questions.length === 0) return;
  const allHandled = state.questions.every((q) => Boolean(q.answer?.trim()) || Boolean(q.skipped));
  if (allHandled) state.questionsReviewed = true;
}

function renderQuestionsUI() {
  const supportsClarify = state.mode === 'series' || state.mode === 'card';
  const showInline = supportsClarify && state.questions.length > 0;
  els.questionsCard.classList.toggle('hidden', !showInline);
  if (showInline) {
    renderQuestionsListInto(els.inlineQuestionsList);
  }
  if (!els.clarifyModal.classList.contains('hidden')) {
    renderQuestionsListInto(els.modalQuestionsList);
  }
}

function skipAllQuestions() {
  state.questions.forEach((q) => {
    q.answer = '';
    q.skipped = true;
  });
  state.questionsReviewed = true;
  renderQuestionsUI();
}

function openClarifyModal() {
  renderQuestionsListInto(els.modalQuestionsList);
  els.clarifyModal.classList.remove('hidden');
}

function closeClarifyModal() {
  els.clarifyModal.classList.add('hidden');
  renderQuestionsUI();
}

function applyConfirmedSpecsToSlides() {
  if (state.mode !== 'series') return;
  ensureSlidesPlanLength(state.seriesCount);

  for (const q of state.questions) {
    const val = (q.answer || '').trim();
    if (!val) continue;
    const targetIdx =
      state.slidesPlan
        .slice(0, state.seriesCount)
        .findIndex((s) => s.role === q.slideTarget) ?? -1;
    const idx = targetIdx >= 0 ? targetIdx : Math.min(1, state.seriesCount - 1);
    const slide = state.slidesPlan[idx];
    if (!slide) continue;
    if (!slide.bulletsText.toLowerCase().includes(val.toLowerCase())) {
      const shortPrefix = /dimension|size|height|размер|габарит/i.test(`${q.id} ${q.label}`)
        ? `Размер: ${val}`
        : val;
      slide.bulletsText = slide.bulletsText ? `${shortPrefix} · ${slide.bulletsText}` : shortPrefix;
    }
  }
  renderSlidesPlan();
}

function collectSpecsPayload() {
  const confirmedSpecs = [];
  const skippedSpecs = [];
  for (const q of state.questions) {
    const val = (q.answer || '').trim();
    if (val) {
      confirmedSpecs.push({ id: q.id, label: q.label, value: val });
    } else {
      // Unanswered or explicitly skipped => strictly forbid hallucinating it
      skippedSpecs.push({ id: q.id, label: q.label });
    }
  }
  return { confirmedSpecs, skippedSpecs };
}

// --- AI Analyze & Plan Series ---
async function analyzeCurrentPhotos({ silentToast = false } = {}) {
  if (state.productFiles.length === 0) return false;
  showError('');
  els.analyzeBtn.disabled = true;
  els.analyzeBtnText.textContent = 'Анализирую товар и параметры…';

  try {
    const form = new FormData();
    for (const item of state.productFiles.slice(0, 2)) {
      form.append('image', item.file);
    }
    form.append('cardCount', String(state.seriesCount));

    const res = await fetch('/api/analyze', { method: 'POST', body: form });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка анализа');

    if (data.headline && !els.titleInput.value.trim()) els.titleInput.value = data.headline;
    else if (data.headline && !silentToast) els.titleInput.value = data.headline;

    if (Array.isArray(data.benefits)) {
      const hasExistingBenefits = els.benefitInputs.some((i) => i.value.trim());
      if (!hasExistingBenefits || !silentToast) {
        els.benefitInputs.forEach((input, idx) => {
          input.value = data.benefits[idx] || '';
        });
      }
    }
    if (data.suggestedPrompt && (!els.promptInput.value.trim() || !silentToast)) {
      els.promptInput.value = data.suggestedPrompt;
    }
    if (data.videoPrompt && (!els.videoPromptInput.value.trim() || !silentToast)) {
      els.videoPromptInput.value = data.videoPrompt;
    }

    if (data.recommendedStyle && (state.mode === 'series' || state.mode === 'card')) {
      const list = state.presets[state.mode] || [];
      if (list.some((p) => p.id === data.recommendedStyle)) {
        state.style = data.recommendedStyle;
        renderStyleChips();
      }
    }

    if (Array.isArray(data.slides) && data.slides.length > 0) {
      state.slidesPlan = data.slides.map((s, idx) => {
        const fallback = state.slideTemplates[idx % Math.max(1, state.slideTemplates.length)] || {};
        return {
          role: s.role || fallback.role || 'cover',
          roleLabel: s.roleLabel || fallback.roleLabel || `Слайд ${idx + 1}`,
          headline: s.headline || '',
          bulletsText: Array.isArray(s.bullets) ? s.bullets.join(' · ') : '',
          sceneHint: s.sceneHint || ''
        };
      });
      renderSlidesPlan();
      if (!silentToast) els.slidesPlanDetails.open = true;
    }

    state.questions = Array.isArray(data.questions)
      ? data.questions.map((q) => ({
          ...q,
          answer: '',
          skipped: false
        }))
      : [];
    state.analyzedSignature = getFilesSignature();
    state.questionsReviewed = state.questions.length === 0;
    renderQuestionsUI();

    if (!silentToast) {
      showToast(`Готово! Определён товар: ${data.productName || data.headline}`);
    }
    return true;
  } catch (err) {
    showError(err.message);
    return false;
  } finally {
    els.analyzeBtn.disabled = false;
    els.analyzeBtnText.textContent = 'AI-анализ: план серии и тексты';
  }
}

async function handleAnalyzePhoto() {
  await analyzeCurrentPhotos({ silentToast: false });
}

// --- Async Job Generation & Live Polling ---
async function handleGenerate() {
  if (state.activeJobId) return;
  showError('');

  const meta = MODE_META[state.mode] || MODE_META.series;
  if (state.productFiles.length === 0 && !els.promptInput.value.trim()) {
    showError('Загрузите хотя бы одно фото товара слева');
    return;
  }
  if (meta.forceVideo && state.productFiles.length === 0) {
    showError('Для генерации видео загрузите фото товара слева');
    return;
  }
  if (state.mode === 'reference' && !state.referenceFile) {
    showError('Для режима «По референсу» загрузите изображение-референс слева');
    return;
  }

  // Catch missing specs (dimensions, pack qty, etc.) before generating cards/series
  const shouldAsk =
    els.askBeforeGenToggle.checked &&
    (state.mode === 'series' || state.mode === 'card') &&
    state.productFiles.length > 0;

  if (shouldAsk) {
    const currentSig = getFilesSignature();
    if (state.analyzedSignature !== currentSig) {
      els.generateBtn.disabled = true;
      els.generateBtnText.textContent = 'Проверяю параметры на фото…';
      const ok = await analyzeCurrentPhotos({ silentToast: true });
      els.generateBtn.disabled = false;
      updateCtaSummary();
      if (ok && state.questions.length > 0) {
        openClarifyModal();
        return;
      }
    } else if (state.questions.length > 0 && !state.questionsReviewed) {
      openClarifyModal();
      return;
    }
  }

  await submitGenerationJob();
}

async function submitGenerationJob() {
  if (state.activeJobId) return;
  showError('');

  const meta = MODE_META[state.mode] || MODE_META.series;
  applyConfirmedSpecsToSlides();
  const { confirmedSpecs, skippedSpecs } = collectSpecsPayload();

  const form = new FormData();
  for (const item of state.productFiles) {
    form.append('images', item.file);
  }
  if (state.mode === 'reference' && state.referenceFile) {
    form.append('reference', state.referenceFile.file);
  }

  const wantVideo = Boolean(meta.forceVideo || (meta.allowVideoToggle && state.includeVideo));
  form.append('mode', state.mode);
  form.append('style', state.style);
  form.append('aspectRatio', els.aspectSelect.value);
  form.append('quality', els.qualitySelect.value);
  form.append('model', els.modelSelect.value);
  form.append('cardCount', String(state.mode === 'series' ? state.seriesCount : state.variants));
  form.append('variants', String(state.variants));
  form.append('title', els.titleInput.value.trim());
  form.append(
    'benefits',
    JSON.stringify(els.benefitInputs.map((i) => i.value.trim()).filter(Boolean))
  );
  form.append('prompt', els.promptInput.value.trim());
  form.append('confirmedSpecs', JSON.stringify(confirmedSpecs));
  form.append('skippedSpecs', JSON.stringify(skippedSpecs));

  if (state.mode === 'series') {
    ensureSlidesPlanLength(state.seriesCount);
    const planPayload = state.slidesPlan.slice(0, state.seriesCount).map((s) => ({
      role: s.role,
      roleLabel: s.roleLabel,
      headline: s.headline.trim(),
      bullets: s.bulletsText
        .split(/[·\n;]+/)
        .map((b) => b.trim())
        .filter(Boolean),
      sceneHint: s.sceneHint.trim()
    }));
    form.append('slidesPlan', JSON.stringify(planPayload));
  }

  form.append('includeVideo', String(wantVideo));
  if (wantVideo) {
    form.append('videoModel', els.videoModelSelect.value);
    form.append('videoDuration', els.videoDurationSelect.value);
    form.append('videoResolution', els.videoResolutionSelect.value);
    form.append('videoStyle', state.videoStyle);
    form.append('videoSource', meta.forceVideo ? 'original' : els.videoSourceSelect.value);
    form.append('videoPrompt', els.videoPromptInput.value.trim());
  }

  els.generateBtn.disabled = true;

  try {
    const res = await fetch('/api/jobs', { method: 'POST', body: form });
    const job = await res.json();
    if (!res.ok) throw new Error(job.error || `Ошибка сервера (${res.status})`);

    state.activeJobId = job.id;
    updateCtaSummary();
    els.jobProgressBanner.classList.remove('hidden');
    els.emptyResults.classList.add('hidden');
    updateJobBannerUI(job);
    pollJob(job.id);
  } catch (err) {
    els.generateBtn.disabled = false;
    showError(err.message);
  }
}

function updateJobBannerUI(job) {
  const sec = Math.max(0, Math.floor((Date.now() - (job.startedAt || Date.now())) / 1000));
  const pct =
    job.totalTasks > 0
      ? Math.max(8, Math.min(100, Math.round((job.completedTasks / job.totalTasks) * 100)))
      : 10;
  els.jobProgressText.textContent = job.progressText || 'Генерирую…';
  els.jobProgressCounts.textContent = `${job.completedTasks} / ${job.totalTasks} · ${sec} сек`;
  els.jobProgressFill.style.width = `${pct}%`;
}

function mergeJobResultsIntoHistory(jobResults) {
  if (!Array.isArray(jobResults) || jobResults.length === 0) return;
  const existingIds = new Set(state.history.map((h) => h.id));
  const newlyAdded = jobResults.filter((r) => !existingIds.has(r.id));
  if (newlyAdded.length > 0) {
    state.history = [...newlyAdded.reverse(), ...state.history];
    renderResults();
  }
}

function pollJob(jobId) {
  clearInterval(state.jobPollTimer);
  state.jobPollTimer = setInterval(async () => {
    try {
      const res = await fetch(`/api/jobs/${encodeURIComponent(jobId)}`);
      if (!res.ok) return;
      const job = await res.json();

      updateJobBannerUI(job);
      mergeJobResultsIntoHistory(job.results);

      if (job.status !== 'running') {
        clearInterval(state.jobPollTimer);
        state.activeJobId = null;
        els.generateBtn.disabled = false;
        els.jobProgressBanner.classList.add('hidden');
        updateCtaSummary();

        if (job.status === 'failed') {
          showError(job.errors?.[0] || 'Генерация завершилась с ошибкой');
        } else if (job.status === 'partial') {
          showError(job.errors.join(' | '));
          showToast(`Готово ${job.results.length} из ${job.totalTasks}`);
        } else {
          showToast(job.progressText || 'Готово!');
        }
        renderResults();
      }
    } catch {
      // retry next tick
    }
  }, 2000);
}

// --- History Actions ---
async function useResultAsInput(item) {
  if (!item.imageUrl) return;
  try {
    const res = await fetch(item.imageUrl);
    const blob = await res.blob();
    const file = new File([blob], `generated_${item.id}.png`, { type: blob.type || 'image/png' });
    state.productFiles.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    state.productFiles = [{ file, previewUrl: URL.createObjectURL(file) }];
    renderProductPreviews();
    showToast('Результат добавлен в исходники для доработки');
  } catch {
    showToast('Не удалось загрузить изображение в исходники');
  }
}

async function deleteResult(id) {
  try {
    await fetch(`/api/history/${encodeURIComponent(id)}`, { method: 'DELETE' });
    state.history = state.history.filter((i) => i.id !== id);
    renderResults();
    showToast('Удалено из истории');
  } catch {
    showToast('Не удалось удалить');
  }
}

function renderResults() {
  const images = state.history.filter((i) => i.mediaType !== 'video');
  const videos = state.history.filter((i) => i.mediaType === 'video');
  els.countAll.textContent = String(state.history.length);
  els.countImage.textContent = String(images.length);
  els.countVideo.textContent = String(videos.length);

  const visible =
    state.resultFilter === 'image'
      ? images
      : state.resultFilter === 'video'
      ? videos
      : state.history;

  if (visible.length === 0 && !state.activeJobId) {
    els.emptyResults.classList.remove('hidden');
    els.resultsGrid.innerHTML = '';
    return;
  }

  els.emptyResults.classList.add('hidden');
  els.resultsGrid.innerHTML = visible
    .map((item) => {
      const secs = item.durationMs ? `${Math.max(1, Math.round(item.durationMs / 1000))} сек` : '';

      if (item.mediaType === 'video') {
        return `
          <article class="result-card is-video" data-id="${item.id}">
            <div class="result-media" data-open-id="${item.id}">
              <video src="${item.videoUrl}" poster="${item.posterUrl || ''}" muted loop playsinline preload="metadata" onmouseover="this.play()" onmouseout="this.pause()"></video>
              <div class="result-badges">
                <span class="badge-dark badge-video">🎬 Видео · ${item.videoDuration || 5}с</span>
                ${secs ? `<span class="badge-dark">${secs}</span>` : ''}
              </div>
            </div>
            <div class="result-info">
              <div class="result-title-line">${escapeHtml(item.title || 'Видео-обложка')}</div>
              <div class="result-sub">
                <span>${escapeHtml(item.model)}</span>
                <span>${escapeHtml(item.videoResolution || '')}</span>
              </div>
              <div class="result-actions">
                <button type="button" class="action-btn" data-open-id="${item.id}">▶ Смотреть</button>
                <a class="action-btn" href="${item.videoUrl}" download="aidentika_${item.id}.mp4">⬇ MP4</a>
                <button type="button" class="action-btn icon-only danger" data-del-id="${item.id}" title="Удалить">✕</button>
              </div>
            </div>
          </article>`;
      }

      const topBadge = item.slideIndex
        ? `Слайд ${item.slideIndex}/${item.totalSlides} · ${item.slideRole || ''}`
        : MODE_META[item.mode]?.label || item.mode;

      return `
        <article class="result-card" data-id="${item.id}">
          <div class="result-media" data-open-id="${item.id}">
            <img src="${item.imageUrl}" alt="${escapeHtml(item.title || topBadge)}" loading="lazy" />
            <div class="result-badges">
              <span class="badge-dark">${escapeHtml(topBadge)}</span>
              ${secs ? `<span class="badge-dark">${secs}</span>` : ''}
            </div>
          </div>
          <div class="result-info">
            ${item.title ? `<div class="result-title-line">${escapeHtml(item.title)}</div>` : ''}
            <div class="result-sub">
              <span>${escapeHtml(item.model)}</span>
              <span>${escapeHtml(item.aspectRatio || '3:4')}</span>
            </div>
            <div class="result-actions">
              ${
                item.sourceUrl
                  ? `<button type="button" class="action-btn" data-compare-id="${item.id}" title="Сравнить До / После">⇄ До/После</button>`
                  : ''
              }
              <a class="action-btn" href="${item.imageUrl}" download="aidentika_${item.id}.png">⬇ PNG</a>
              <button type="button" class="action-btn icon-only" data-reuse-id="${item.id}" title="Доработать это фото">↻</button>
              <button type="button" class="action-btn icon-only danger" data-del-id="${item.id}" title="Удалить">✕</button>
            </div>
          </div>
        </article>`;
    })
    .join('');

  els.resultsGrid.querySelectorAll('[data-open-id]').forEach((el) => {
    el.addEventListener('click', () => {
      const item = state.history.find((i) => i.id === el.dataset.openId);
      if (item) openModal(item, false);
    });
  });

  els.resultsGrid.querySelectorAll('[data-compare-id]').forEach((el) => {
    el.addEventListener('click', () => {
      const item = state.history.find((i) => i.id === el.dataset.compareId);
      if (item) openModal(item, true);
    });
  });

  els.resultsGrid.querySelectorAll('[data-reuse-id]').forEach((el) => {
    el.addEventListener('click', () => {
      const item = state.history.find((i) => i.id === el.dataset.reuseId);
      if (item) useResultAsInput(item);
    });
  });

  els.resultsGrid.querySelectorAll('[data-del-id]').forEach((el) => {
    el.addEventListener('click', () => deleteResult(el.dataset.delId));
  });
}

// --- Lightbox & Before/After / Video Modal ---
function openModal(item, startInCompare = false) {
  state.activeModalItem = item;
  const isVideo = item.mediaType === 'video';
  const badgeText = isVideo
    ? `🎬 Видео · ${item.videoDuration || 5} сек`
    : item.slideIndex
    ? `Слайд ${item.slideIndex}/${item.totalSlides} · ${item.slideRole || ''}`
    : MODE_META[item.mode]?.label || item.mode;

  els.modalModeBadge.textContent = badgeText;
  els.modalModelBadge.textContent = item.model;
  els.modalTimeBadge.textContent = item.durationMs
    ? `${Math.max(1, Math.round(item.durationMs / 1000))} сек`
    : '';
  els.modalPromptText.textContent = item.compiledPrompt || item.userPrompt || '';

  if (isVideo) {
    els.modalDownloadBtn.href = item.videoUrl;
    els.modalDownloadBtn.download = `aidentika_${item.id}.mp4`;
    els.modalDownloadBtn.textContent = '⬇ Скачать MP4';
    els.toggleCompareBtn.classList.add('hidden');
    els.modalSingleImg.classList.add('hidden');
    els.compareContainer.classList.add('hidden');
    els.modalVideoPlayer.src = item.videoUrl;
    els.modalVideoPlayer.poster = item.posterUrl || '';
    els.modalVideoPlayer.classList.remove('hidden');
    els.modalVideoPlayer.play().catch(() => {});
  } else {
    els.modalVideoPlayer.pause();
    els.modalVideoPlayer.classList.add('hidden');
    els.modalVideoPlayer.removeAttribute('src');

    els.modalDownloadBtn.href = item.imageUrl;
    els.modalDownloadBtn.download = `aidentika_${item.id}.png`;
    els.modalDownloadBtn.textContent = '⬇ Скачать PNG';
    els.modalSingleImg.src = item.imageUrl;

    const canCompare = Boolean(item.sourceUrl);
    els.toggleCompareBtn.classList.toggle('hidden', !canCompare);
    if (canCompare) {
      els.compareBeforeImg.src = item.sourceUrl;
      els.compareAfterImg.src = item.imageUrl;
      setCompareSlider(50);
    }
    setCompareMode(canCompare && startInCompare);
  }

  els.modal.classList.remove('hidden');
}

function setCompareMode(active) {
  state.compareActive = active;
  els.toggleCompareBtn.classList.toggle('active', active);
  els.modalSingleImg.classList.toggle('hidden', active);
  els.compareContainer.classList.toggle('hidden', !active);
  if (active) requestAnimationFrame(() => syncCompareImageWidth());
}

function syncCompareImageWidth() {
  const width = els.compareContainer.clientWidth;
  if (width > 0) els.compareBeforeImg.style.width = `${width}px`;
}

function setCompareSlider(percent) {
  const clamped = Math.max(0, Math.min(100, Number(percent)));
  els.compareSlider.value = String(clamped);
  els.compareBeforeWrap.style.width = `${clamped}%`;
  els.compareHandle.style.left = `${clamped}%`;
}

function closeModal() {
  els.modalVideoPlayer.pause();
  els.modal.classList.add('hidden');
  state.activeModalItem = null;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// --- Bootstrap ---
async function init() {
  initTheme();
  initClipboardPaste();

  bindDropzone(els.productDropzone, els.productFileInput, addProductFiles);
  bindDropzone(els.refDropzone, els.refFileInput, (files) => setReferenceFile(files[0]));

  els.modeTabs.querySelectorAll('.mode-tab').forEach((btn) => {
    btn.addEventListener('click', () => selectMode(btn.dataset.mode));
  });

  els.seriesCountPicker.querySelectorAll('.cnt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.seriesCount = Number(btn.dataset.count);
      renderSlidesPlan();
      updateCtaSummary();
    });
  });

  els.variantsPicker.querySelectorAll('.var-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.variants = Number(btn.dataset.val);
      els.variantsPicker.querySelectorAll('.var-btn').forEach((b) =>
        b.classList.toggle('active', b === btn)
      );
      updateCtaSummary();
    });
  });

  els.includeVideoToggle.addEventListener('change', () => {
    state.includeVideo = els.includeVideoToggle.checked;
    els.videoSettingsBody.classList.toggle('hidden', !state.includeVideo);
    els.videoSection.classList.toggle('enabled', state.includeVideo);
    updateCtaSummary();
  });

  els.titleInput.addEventListener('input', () => {
    if (state.slidesPlan[0]) {
      state.slidesPlan[0].headline = els.titleInput.value;
      const firstInput = els.slidesPlanList.querySelector('[data-idx="0"][data-field="headline"]');
      if (firstInput) firstInput.value = els.titleInput.value;
    }
  });

  els.clearCopyBtn.addEventListener('click', () => {
    els.titleInput.value = '';
    els.benefitInputs.forEach((i) => (i.value = ''));
  });

  els.modelSelect.addEventListener('change', updateCtaSummary);
  els.qualitySelect.addEventListener('change', updateCtaSummary);
  els.videoModelSelect.addEventListener('change', populateVideoModelParams);
  els.videoDurationSelect.addEventListener('change', updateCtaSummary);
  els.videoResolutionSelect.addEventListener('change', updateCtaSummary);

  els.analyzeBtn.addEventListener('click', handleAnalyzePhoto);
  els.generateBtn.addEventListener('click', handleGenerate);

  els.skipAllInlineBtn.addEventListener('click', () => {
    skipAllQuestions();
    showToast('Уточняющие параметры пропущены — нейросеть не будет их выдумывать');
  });
  els.closeClarifyBtn.addEventListener('click', closeClarifyModal);
  els.clarifyBackdrop.addEventListener('click', closeClarifyModal);
  els.clarifySkipAllBtn.addEventListener('click', () => {
    skipAllQuestions();
    closeClarifyModal();
    submitGenerationJob();
  });
  els.clarifyConfirmBtn.addEventListener('click', () => {
    // Mark any untouched questions as skipped so they won't be hallucinated
    state.questions.forEach((q) => {
      if (!q.answer?.trim()) q.skipped = true;
    });
    state.questionsReviewed = true;
    closeClarifyModal();
    submitGenerationJob();
  });

  els.resultsFilters.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.resultFilter = btn.dataset.filter;
      els.resultsFilters.querySelectorAll('.filter-pill').forEach((b) =>
        b.classList.toggle('active', b === btn)
      );
      renderResults();
    });
  });

  els.closeModalBtn.addEventListener('click', closeModal);
  els.modalBackdrop.addEventListener('click', closeModal);
  els.toggleCompareBtn.addEventListener('click', () => setCompareMode(!state.compareActive));
  els.compareSlider.addEventListener('input', (e) => setCompareSlider(e.target.value));
  window.addEventListener('resize', () => {
    if (state.compareActive) syncCompareImageWidth();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!els.clarifyModal.classList.contains('hidden')) closeClarifyModal();
      else if (!els.modal.classList.contains('hidden')) closeModal();
    }
  });

  try {
    const [cfgRes, histRes] = await Promise.all([fetch('/api/config'), fetch('/api/history')]);
    const cfg = await cfgRes.json();
    const hist = await histRes.json();

    state.models = cfg.models || [];
    state.videoModels = cfg.videoModels || [];
    state.presets = cfg.presets || {};
    state.slideTemplates = cfg.slideTemplates || [];
    state.history = hist.items || [];

    if (state.models.length > 0) {
      els.modelSelect.innerHTML = state.models
        .map((m) => {
          const priceStr = m.price ? `$${m.price.toFixed(3)}` : '';
          const badgeStr = m.badge ? ` · ${m.badge}` : '';
          return `<option value="${m.id}">${m.display_name} (${priceStr}${badgeStr})</option>`;
        })
        .join('');
    }

    if (state.videoModels.length > 0) {
      els.videoModelSelect.innerHTML = state.videoModels
        .map((vm) => {
          const basePrice = vm.pricePerSecond?.[vm.defaultResolution];
          const callPrice = vm.pricePerCall?.[`${vm.defaultResolution}|${vm.defaultDuration}`];
          const pStr =
            basePrice != null
              ? `$${basePrice}/с`
              : callPrice != null
              ? `$${callPrice}/ролик`
              : '';
          const parts = [pStr, vm.badge].filter(Boolean);
          return `<option value="${vm.id}">${vm.display_name}${parts.length ? ` (${parts.join(' · ')})` : ''}</option>`;
        })
        .join('');
      populateVideoModelParams();
    }

    renderVideoStyleChips();
    renderSlidesPlan();
    selectMode('series');
    renderResults();
  } catch (err) {
    showError('Не удалось загрузить конфигурацию сервера: ' + err.message);
  }
}

init();
