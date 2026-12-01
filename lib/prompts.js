export const STYLE_PRESETS = {
  series: [
    {
      id: 'studio-minimal',
      label: 'Студийный минимализм',
      prompt:
        'Clean modern e-commerce studio backdrop in soft neutral warm-gray and alabaster tones, subtle architectural podium, crisp softbox lighting, soft realistic ground shadow, cohesive minimalist Wildberries/Ozon brand system.'
    },
    {
      id: 'premium-dark',
      label: 'Премиум тёмный',
      prompt:
        'Luxury dark graphite and matte obsidian studio aesthetic, dramatic rim lighting highlighting edges and textures, subtle accent highlights matching the product branding, cohesive high-contrast marketplace brand system.'
    },
    {
      id: 'warm-interior',
      label: 'Тёплый интерьер',
      prompt:
        'Bright cozy Scandinavian home interior with natural sunlight, oak wood and linen textures, soft depth-of-field background, cohesive warm lifestyle marketplace brand system.'
    },
    {
      id: 'eco-nature',
      label: 'Эко / Природа',
      prompt:
        'Organic botanical aesthetic with travertine stone pedestal, soft sunlit leaf shadows, fresh natural color palette, cohesive eco-marketplace brand system.'
    },
    {
      id: 'tech-neon',
      label: 'Неон / Tech',
      prompt:
        'Sleek futuristic tech aesthetic with dark matte geometric surfaces, subtle glowing rim accents, crisp reflections, dynamic high-tech marketplace brand system.'
    },
    {
      id: 'pastel-pop',
      label: 'Яркий маркетплейс',
      prompt:
        'Vibrant high-CTR marketplace aesthetic with clean pastel gradient background, bold modern graphic shapes, punchy commercial lighting, cohesive graphic identity.'
    }
  ],
  card: [
    {
      id: 'studio-minimal',
      label: 'Студийный минимализм',
      prompt:
        'Clean modern e-commerce studio backdrop in soft neutral warm-gray and alabaster tones, subtle architectural podium, crisp softbox lighting, soft realistic ground shadow, premium minimalist Wildberries/Ozon infographic layout.'
    },
    {
      id: 'premium-dark',
      label: 'Премиум тёмный',
      prompt:
        'Luxury dark graphite and matte obsidian studio setting, dramatic rim lighting highlighting edges and textures, subtle warm gold or soft brand accents, high-contrast commercial infographic composition.'
    },
    {
      id: 'warm-interior',
      label: 'Тёплый интерьер',
      prompt:
        'Bright cozy Scandinavian home interior with natural sunlight streaming through a window, natural oak wood and linen textures, soft depth-of-field background, inviting lifestyle marketplace card design.'
    },
    {
      id: 'eco-nature',
      label: 'Эко / Природа',
      prompt:
        'Organic botanical aesthetic with natural stone pedestal, soft sunlit foliage shadows, subtle botanical elements, fresh natural color palette, clean eco-marketplace infographic look.'
    },
    {
      id: 'tech-neon',
      label: 'Неон / Tech',
      prompt:
        'Sleek futuristic tech aesthetic with dark matte geometric surfaces, subtle cool cyan and electric lime rim glow, crisp reflections, dynamic high-tech marketplace card presentation.'
    },
    {
      id: 'pastel-pop',
      label: 'Яркий маркетплейс',
      prompt:
        'Vibrant high-CTR marketplace aesthetic with clean pastel gradient background, bold modern graphic shapes, punchy commercial lighting, energetic yet uncluttered visual hierarchy.'
    }
  ],
  photo: [
    {
      id: 'studio-minimal',
      label: 'Студийный минимализм',
      prompt:
        'Professional commercial product photography on a seamless matte studio cyclorama with subtle geometric stone pedestal, soft diffused key light, crisp natural contact shadows, ultra-sharp product details.'
    },
    {
      id: 'warm-interior',
      label: 'В интерьере',
      prompt:
        'Editorial interior lifestyle product photography in a sunlit modern apartment, tasteful decor softly blurred in background (shallow depth of field, f/2.8), natural warm daylight, authentic shadows.'
    },
    {
      id: 'premium-dark',
      label: 'Тёмный люкс',
      prompt:
        'High-end luxury advertising still life photography on dark slate surface, sculpted moody studio lighting, subtle specular highlights, crisp reflections, magazine-grade commercial photo.'
    },
    {
      id: 'eco-nature',
      label: 'Природа / Камень',
      prompt:
        'Outdoor sunlit natural setting with travertine stone, dappled leaf shadows, soft golden hour light, fresh organic atmosphere, sharp commercial focus on the product.'
    },
    {
      id: 'splash-dynamic',
      label: 'Динамика / Эффекты',
      prompt:
        'Dynamic high-speed advertising photography with subtle floating studio props or crisp light rays, energetic composition, studio strobe sharpness, spotless commercial finish.'
    },
    {
      id: 'white-catalog',
      label: 'Белый каталог',
      prompt:
        'Pure crisp white (#FFFFFF) e-commerce catalog studio background, even soft shadowless commercial lighting with a very subtle natural contact shadow directly under the product, marketplace main-photo compliant.'
    }
  ],
  reference: [
    {
      id: 'exact-transfer',
      label: 'Точный перенос стиля',
      prompt:
        'Closely match the reference card layout, background palette, lighting direction, prop placement, and graphic typography style while seamlessly replacing the reference item with the exact uploaded product.'
    },
    {
      id: 'creative-adapt',
      label: 'Адаптация под товар',
      prompt:
        'Adopt the overall aesthetic mood, color harmony, lighting, and visual hierarchy of the reference image, thoughtfully adapting the props and framing to suit the uploaded product naturally.'
    }
  ],
  review: [
    {
      id: 'kitchen-table',
      label: 'На кухонном столе',
      prompt:
        'Authentic candid smartphone photo taken by a real buyer on a lived-in wooden kitchen table, soft natural daylight from a side window, ordinary home items softly visible in background, zero studio polish.'
    },
    {
      id: 'in-hand',
      label: 'В руке дома',
      prompt:
        'Natural first-person smartphone photo of a real customer holding the product in their hand inside a normal cozy apartment hallway or living room, natural indoor lighting, authentic casual framing.'
    },
    {
      id: 'office-desk',
      label: 'На рабочем столе',
      prompt:
        'Genuine everyday customer photo of the product sitting on a home or office desk next to a laptop edge and notebook, casual smartphone camera angle, natural ambient room light.'
    },
    {
      id: 'car-interior',
      label: 'В автомобиле',
      prompt:
        'Candid real-buyer smartphone photo of the product inside a car interior (on dashboard, seat, or cupholder area), natural overcast daylight through car windows, authentic everyday texture.'
    }
  ],
  model: [
    {
      id: 'loft-studio',
      label: 'Лофт-студия',
      prompt:
        'Editorial fashion lookbook photoshoot in a bright industrial loft studio with large windows, textured plaster/concrete walls, natural directional daylight, confident relaxed model pose.'
    },
    {
      id: 'clean-cyclorama',
      label: 'Светлая циклорама',
      prompt:
        'Clean e-commerce fashion studio shoot on a light neutral grey/beige seamless cyclorama backdrop, soft diffused commercial fashion lighting, full/three-quarter framing showcasing fit and silhouette clearly.'
    },
    {
      id: 'city-street',
      label: 'Городская улица',
      prompt:
        'Street-style fashion photography on a clean European city street with soft natural daylight, shallow depth of field architectural background, natural candid walking pose.'
    },
    {
      id: 'cozy-cafe',
      label: 'Уютная кофейня',
      prompt:
        'Lifestyle fashion photography in a stylish sunlit modern cafe, warm natural tones, relaxed authentic pose, shallow depth of field, crisp focus on the garment/accessory.'
    }
  ],
  video: [
    {
      id: 'smooth-orbit',
      label: 'Плавный облёт камеры',
      prompt:
        'Smooth cinematic slow orbital camera movement around the product on a clean studio surface, gentle light reflections gliding across materials, crisp focus, high-end commercial product video.'
    },
    {
      id: 'push-in-glow',
      label: 'Наезд + акценты света',
      prompt:
        'Slow dramatic camera push-in toward the hero product with subtle dynamic lighting reveal, soft ambient glow and realistic micro-reflections, clean e-commerce promo clip.'
    },
    {
      id: 'lifestyle-motion',
      label: 'Живая презентация',
      prompt:
        'Gentle natural handheld-feel commercial lifestyle motion with soft sunlight rays shifting across the product and subtle floating atmospheric depth, realistic physics, no distortion.'
    }
  ]
};

export const SERIES_SLIDE_TEMPLATES = [
  {
    role: 'cover',
    roleLabel: 'Обложка',
    defaultHeadline: '',
    defaultBullets: [],
    composition:
      'HERO COVER SLIDE (Slide 1): High-CTR main marketplace card. Place the product (and its branded box if uploaded) prominently in the center-lower area on a sleek pedestal with bold bold top headline and 2-3 clean callout pills matching the product brand palette.'
  },
  {
    role: 'specs',
    roleLabel: 'Характеристики',
    defaultHeadline: 'Ключевые характеристики',
    defaultBullets: ['Точные параметры', 'Надёжная конструкция'],
    composition:
      'TECHNICAL SPECS SLIDE: Show the product at a dynamic slight three-quarter angle with clean thin pointer lines or structured minimalist spec cards highlighting its key technical parameters clearly and legibly.'
  },
  {
    role: 'benefit',
    roleLabel: 'Главная выгода',
    defaultHeadline: 'Максимум пользы',
    defaultBullets: ['Экономичность', 'Долгий срок службы'],
    composition:
      'MAIN BENEFIT SPOTLIGHT SLIDE: Emphasize the strongest practical buyer benefit with dramatic expressive lighting, clean bold metric/stat badge, and crisp visual storytelling around the exact product.'
  },
  {
    role: 'lifestyle',
    roleLabel: 'В интерьере',
    defaultHeadline: 'Идеально в интерьере',
    defaultBullets: ['Комфортное использование', 'Стильный внешний вид'],
    composition:
      'LIFESTYLE / REAL-USE SLIDE: Place the exact product naturally in a stylish modern interior or real usage environment with soft natural depth of field, realistic lighting interaction, and 1-2 clean minimalist caption pills.'
  },
  {
    role: 'closeup',
    roleLabel: 'Детали и качество',
    defaultHeadline: 'Продуманные детали',
    defaultBullets: ['Качественные материалы', 'Аккуратная сборка'],
    composition:
      'MACRO / QUALITY DETAILS SLIDE: Crisp close-up hero angle highlighting surface texture, finish, branding marks, and build quality of the exact product, paired with 2 subtle minimalist detail badges.'
  },
  {
    role: 'package',
    roleLabel: 'Комплектация',
    defaultHeadline: 'Комплектация',
    defaultBullets: ['Фирменная упаковка', 'Готово к использованию'],
    composition:
      'WHAT IS IN THE BOX / PACKAGING SLIDE: Clean organized studio flat-lay or pedestal composition showcasing the exact product right next to its original packaging box cleanly, showing exactly what the buyer receives.'
  },
  {
    role: 'summary',
    roleLabel: 'Почему выбрать',
    defaultHeadline: 'Надёжный выбор',
    defaultBullets: ['Проверенное качество', 'Оптимальная цена', 'Гарантия'],
    composition:
      'FINAL SUMMARY SLIDE: Confident closing marketplace card with the product on one side and a crisp vertical stack of 3-4 clean icon-pill advantages on the other side, balanced negative space.'
  }
];

export const ASPECT_RATIO_HINTS = {
  '3:4': {
    label: '3:4 (WB / Ozon)',
    promptHint: 'Vertical 3:4 portrait marketplace card composition.',
    videoRatio: '3:4'
  },
  '1:1': {
    label: '1:1 (Квадрат)',
    promptHint: 'Balanced 1:1 square composition.',
    videoRatio: '1:1'
  },
  '9:16': {
    label: '9:16 (Сторис / Reels)',
    promptHint: 'Tall 9:16 vertical composition.',
    videoRatio: '9:16'
  },
  '16:9': {
    label: '16:9 (Баннер)',
    promptHint: 'Wide 16:9 horizontal banner composition.',
    videoRatio: '16:9'
  }
};

export function formatSpecsGuardrails({ confirmedSpecs = [], skippedSpecs = [] }) {
  const lines = [];
  const cleanConfirmed = (Array.isArray(confirmedSpecs) ? confirmedSpecs : [])
    .filter((s) => s && String(s.value || '').trim())
    .map((s) => ({
      id: String(s.id || ''),
      label: String(s.label || s.id || 'Параметр').trim(),
      value: String(s.value || '').trim()
    }));

  const cleanSkipped = (Array.isArray(skippedSpecs) ? skippedSpecs : [])
    .filter((s) => s && (s.label || s.id))
    .map((s) => ({
      id: String(s.id || ''),
      label: String(s.label || s.id).trim()
    }));

  const hasConfirmedDimensions = cleanConfirmed.some((s) =>
    /dimension|size|height|размер|габарит|высот/i.test(`${s.id} ${s.label}`)
  );
  const skippedDimensions = cleanSkipped.some((s) =>
    /dimension|size|height|размер|габарит|высот/i.test(`${s.id} ${s.label}`)
  );

  if (cleanConfirmed.length > 0) {
    lines.push(
      `CONFIRMED PRODUCT SPECS FROM USER (exact verified facts — display accurately where relevant):`,
      ...cleanConfirmed.map((s) => `- ${s.label}: "${s.value}"`)
    );
  }

  if (cleanSkipped.length > 0) {
    lines.push(
      `SKIPPED / OMITTED ATTRIBUTES (STRICTLY FORBIDDEN — DO NOT display, mention, estimate, or draw graphics for these): ${cleanSkipped
        .map((s) => s.label)
        .join(', ')}.`
    );
  }

  if (skippedDimensions || !hasConfirmedDimensions) {
    lines.push(
      `STRICT ANTI-HALLUCINATION RULE FOR DIMENSIONS: Do NOT invent, guess, or render any physical dimensions, sizes, heights, widths, weights, volumes (cm, mm, g, ml), ruler lines, or measurement arrows anywhere on the card unless exact numbers are explicitly provided in the slide text or CONFIRMED PRODUCT SPECS.`
    );
  } else {
    lines.push(
      `STRICT ANTI-HALLUCINATION RULE: Only display exact numbers explicitly listed in CONFIRMED PRODUCT SPECS or the slide text. Never fabricate additional specs, fake prices, or unverified claims.`
    );
  }

  return lines;
}

export function buildGenerationPrompt({
  mode = 'card',
  style = 'studio-minimal',
  aspectRatio = '3:4',
  title = '',
  benefits = [],
  userPrompt = '',
  confirmedSpecs = [],
  skippedSpecs = [],
  hasReference = false,
  productImageCount = 1
}) {
  const modePresets = STYLE_PRESETS[mode] || STYLE_PRESETS.card;
  const preset = modePresets.find((p) => p.id === style) || modePresets[0];
  const ratioInfo = ASPECT_RATIO_HINTS[aspectRatio] || ASPECT_RATIO_HINTS['3:4'];
  const cleanTitle = (title || '').trim();
  const cleanBenefits = (Array.isArray(benefits) ? benefits : [])
    .map((b) => String(b || '').trim())
    .filter(Boolean)
    .slice(0, 4);
  const cleanUserPrompt = (userPrompt || '').trim();

  const parts = [];

  if (mode === 'reference' && hasReference) {
    parts.push(
      `You are given ${productImageCount} photo(s) of the USER'S PRODUCT followed by 1 REFERENCE DESIGN image (the very last image).`,
      `CRITICAL PRODUCT FIDELITY: Preserve the user's exact product from the first image(s) — its exact shape, color, branding, labels, proportions, and materials. Do NOT copy the object from the reference image.`,
      `STYLE TRANSFER GOAL: ${preset.prompt}`
    );
  } else if (productImageCount > 0) {
    parts.push(
      `CRITICAL PRODUCT FIDELITY: Keep the exact product shown in the uploaded reference photo(s) completely faithful in shape, geometry, color, texture, labels, and proportions. Do NOT alter, distort, or replace the product design.`
    );
  }

  if (mode === 'card') {
    parts.push(
      `TASK: Create a high-converting Russian e-commerce marketplace product card (Wildberries / Ozon quality).`,
      `VISUAL STYLE: ${preset.prompt}`,
      `COMPOSITION: Place the product prominently as the crisp, well-lit hero subject occupying ~55-65% of the frame with clean breathing room for typography.`
    );

    if (cleanTitle || cleanBenefits.length > 0) {
      parts.push(
        `TYPOGRAPHY & INFOGRAPHICS: Render clean, modern, ultra-legible Russian (Cyrillic) sans-serif typography with high contrast and zero spelling errors or gibberish:`
      );
      if (cleanTitle) {
        parts.push(`- Main bold headline at the top: "${cleanTitle}"`);
      }
      if (cleanBenefits.length > 0) {
        parts.push(
          `- Clean minimalist infographic callout pills/badges neatly aligned along the side or bottom (do not cover the product): ${cleanBenefits
            .map((b, i) => `${i + 1}) "${b}"`)
            .join('; ')}.`
        );
      }
      parts.push(
        `Do NOT add any extra unrequested text, random numbers, fake prices, watermarks, or illegible small print.`
      );
    } else {
      parts.push(
        `Clean visual hero product card with polished lighting and modern graphic backdrop accents. Do NOT add random gibberish text, fake specs, prices, or watermarks.`
      );
    }

    parts.push(...formatSpecsGuardrails({ confirmedSpecs, skippedSpecs }));
  } else if (mode === 'photo') {
    parts.push(
      `TASK: Create a photorealistic commercial product photograph.`,
      `SCENE & LIGHTING: ${preset.prompt}`,
      `STRICT RULE: Pure photography only — NO text, NO typography, NO infographic badges, NO logos or watermarks.`
    );
  } else if (mode === 'reference') {
    if (cleanTitle || cleanBenefits.length > 0) {
      parts.push(`Include clean Russian text matching the reference typography style:`);
      if (cleanTitle) parts.push(`- Headline: "${cleanTitle}"`);
      if (cleanBenefits.length > 0) {
        parts.push(`- Badges/bullets: ${cleanBenefits.map((b) => `"${b}"`).join(', ')}`);
      }
    } else {
      parts.push(
        `Do NOT keep text from the reference that belongs to the old product; keep the layout clean and adapted for the user's product.`
      );
    }
    parts.push(...formatSpecsGuardrails({ confirmedSpecs, skippedSpecs }));
  } else if (mode === 'review') {
    parts.push(
      `TASK: Create a realistic, authentic everyday customer review photo taken on a smartphone.`,
      `ENVIRONMENT: ${preset.prompt}`,
      `STRICT RULE: Must look like a genuine casual buyer photo — natural imperfect framing, realistic room lighting, real shadows, NO studio perfection, NO text, NO watermarks, NO collage.`
    );
  } else if (mode === 'model') {
    parts.push(
      `TASK: Virtual try-on editorial fashion photograph featuring a natural, photorealistic model wearing or using the exact uploaded item(s).`,
      `LOCATION & LIGHTING: ${preset.prompt}`,
      `Keep the uploaded garment/accessory's exact fabric, cut, color, pattern, and details faithful on the model. Natural anatomy, realistic fabric drape and shadows. NO text or watermarks.`
    );
  }

  parts.push(`FRAMING: ${ratioInfo.promptHint}`);

  if (cleanUserPrompt) {
    parts.push(`ADDITIONAL USER INSTRUCTIONS: ${cleanUserPrompt}`);
  }

  return parts.join('\n');
}

export function buildSeriesSlidePrompt({
  slideIndex,
  totalSlides,
  slideSpec,
  style = 'studio-minimal',
  aspectRatio = '3:4',
  globalTitle = '',
  globalBenefits = [],
  userPrompt = '',
  confirmedSpecs = [],
  skippedSpecs = [],
  hasStyleAnchor = false,
  productImageCount = 1
}) {
  const tpl =
    SERIES_SLIDE_TEMPLATES.find((t) => t.role === slideSpec?.role) ||
    SERIES_SLIDE_TEMPLATES[slideIndex % SERIES_SLIDE_TEMPLATES.length];
  const preset =
    (STYLE_PRESETS.series || STYLE_PRESETS.card).find((p) => p.id === style) ||
    STYLE_PRESETS.series[0];
  const ratioInfo = ASPECT_RATIO_HINTS[aspectRatio] || ASPECT_RATIO_HINTS['3:4'];

  const headline = (slideSpec?.headline || (slideIndex === 0 ? globalTitle : tpl.defaultHeadline) || '').trim();
  const bullets = (
    Array.isArray(slideSpec?.bullets) && slideSpec.bullets.length > 0
      ? slideSpec.bullets
      : slideIndex === 0
      ? globalBenefits
      : tpl.defaultBullets
  )
    .map((b) => String(b || '').trim())
    .filter(Boolean)
    .slice(0, 4);
  const sceneHint = (slideSpec?.sceneHint || '').trim();

  const parts = [];

  if (hasStyleAnchor) {
    parts.push(
      `You are given ${productImageCount} original photo(s) of the USER'S PRODUCT followed by 1 STYLE ANCHOR image (the last image — Slide 1 of this exact product card series).`,
      `CRITICAL CONSISTENCY: Keep the exact product faithful to the original product photo(s), AND strictly match the color palette, accent pill colors, typography style, lighting mood, and graphic system of the last image (Slide 1) so this feels like Slide ${slideIndex + 1} of ${totalSlides} in one unified brand carousel!`,
      `IMPORTANT: Create a FRESH, DISTINCT composition and angle for Slide ${slideIndex + 1} — do NOT simply duplicate Slide 1.`
    );
  } else {
    parts.push(
      `CRITICAL PRODUCT FIDELITY: Keep the exact product shown in the uploaded photo(s) completely faithful in shape, branding, labels, proportions, and materials.`
    );
  }

  parts.push(
    `TASK: Create Slide ${slideIndex + 1} of ${totalSlides} ("${slideSpec?.roleLabel || tpl.roleLabel}") for a cohesive Russian marketplace product card series (Wildberries / Ozon).`,
    `BRAND VISUAL STYLE: ${preset.prompt}`,
    `SLIDE ROLE & LAYOUT: ${tpl.composition}`
  );

  if (sceneHint) {
    parts.push(`SLIDE SCENE DIRECTION: ${sceneHint}`);
  }

  if (headline || bullets.length > 0) {
    parts.push(
      `TYPOGRAPHY & INFOGRAPHICS: Render sharp, modern, perfectly spelled Russian (Cyrillic) sans-serif typography with clean contrast and zero gibberish:`
    );
    if (headline) parts.push(`- Slide headline: "${headline}"`);
    if (bullets.length > 0) {
      parts.push(
        `- Clean infographic callout pills/badges (never covering the product): ${bullets
          .map((b, i) => `${i + 1}) "${b}"`)
          .join('; ')}.`
      );
    }
    parts.push(`Do NOT invent fake prices, watermarks, or random illegible text.`);
  }

  parts.push(...formatSpecsGuardrails({ confirmedSpecs, skippedSpecs }));
  parts.push(`FRAMING: ${ratioInfo.promptHint}`);

  if (userPrompt && userPrompt.trim()) {
    parts.push(`OVERALL SERIES BRIEF: ${userPrompt.trim()}`);
  }

  return parts.join('\n');
}

export function buildVideoPrompt({
  style = 'smooth-orbit',
  userVideoPrompt = '',
  productName = '',
  fromCoverCard = false
}) {
  const preset =
    STYLE_PRESETS.video.find((p) => p.id === style) || STYLE_PRESETS.video[0];
  const parts = [
    `Commercial e-commerce product showcase video${productName ? ` featuring ${productName}` : ''}.`,
    preset.prompt,
    `Keep the exact product geometry, branding, and proportions rock-steady and undistorted throughout the entire clip. Smooth natural lighting and realistic motion.`
  ];
  if (fromCoverCard) {
    parts.push(
      `Maintain any visible layout and typography completely stable and readable while subtly animating camera parallax, product lighting sheen, and soft ambient glow.`
    );
  }
  if (userVideoPrompt && userVideoPrompt.trim()) {
    parts.push(`Specific motion direction: ${userVideoPrompt.trim()}`);
  }
  return parts.join(' ');
}
