import type { BlogOptions, ContentProvider, Outline, SEOMeta } from '../types.js';
import { LENGTH_MAP } from '../types.js';
import { generateSEO } from './seo.js';
import { generateOutline } from './outline.js';

// ═══════════════════════════════════════════════════════════════════════
//  OpenAI 콘텐츠 프로바이더 — OpenAI API를 사용하여 블로그 본문을 생성
// ═══════════════════════════════════════════════════════════════════════

/** OpenAI API를 사용하여 SEO, 아웃라인, 본문을 생성하는 콘텐츠 프로바이더 클래스 */
export class OpenAIProvider implements ContentProvider {
  private apiKey: string;
  private model: string;

  /** OpenAI 클라이언트 초기화 (API 키 및 모델명 설정) */
  constructor(apiKey: string, model = 'gpt-4o-mini') {
    this.apiKey = apiKey;
    this.model = model;
  }

  /** 키워드 기반 SEO 메타데이터(제목, 설명, 슬러그, 태그)를 생성 */
  async generateSEO(options: BlogOptions): Promise<SEOMeta> {
    return generateSEO(options);
  }

  /** SEO 메타데이터를 기반으로 블로그 아웃라인(H1/H2/H3 구조)을 생성 */
  async generateOutline(options: BlogOptions, seo: SEOMeta): Promise<Outline> {
    return generateOutline(options, seo);
  }

  /** OpenAI API를 호출하여 아웃라인에 맞는 블로그 본문 전체를 생성 */
  async generateContent(options: BlogOptions, seo: SEOMeta, outline: Outline): Promise<string> {
    const { default: OpenAI } = await import('openai');
    const client = new OpenAI({ apiKey: this.apiKey });

    const lengthCfg = LENGTH_MAP[options.length ?? 'medium'];
    const lang = options.lang ?? 'ko';
    const tone = options.tone ?? 'casual';
    const style = options.style ?? 'review';

    const headingsText = outline.headings
      .map((h) => {
        const prefix = h.level === 'h1' ? '#' : h.level === 'h2' ? '##' : '###';
        return `${prefix} ${h.text}`;
      })
      .join('\n');

    const systemPrompt = style === 'review'
      ? this.buildReviewPrompt(lang, tone, lengthCfg)
      : this.buildTechPrompt(lang, tone, lengthCfg);

    const userPrompt = `Keyword: "${options.keyword}"
Title: "${seo.title}"
Description: "${seo.description}"
Target audience: ${options.targetAudience ?? (style === 'review' ? '블로그 체험단, 맛집/제품 리뷰 블로거' : 'general')}

Outline:
${headingsText}

Write the full blog post body following the outline above. Start from the first H2 section. Use Markdown formatting.`;

    const response = await client.chat.completions.create({
      model: this.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.75,
      max_tokens: 4096,
    });

    return response.choices[0]?.message?.content?.trim() ?? '';
  }

  // ─── 리뷰 시스템 프롬프트 생성 (체험단/맛집/리뷰 스타일) ──────────
  /** 체험단/맛집/리뷰 스타일의 OpenAI 시스템 프롬프트를 구성하는 메서드 */
  private buildReviewPrompt(
    lang: string,
    tone: string,
    lengthCfg: (typeof LENGTH_MAP)[keyof typeof LENGTH_MAP],
  ): string {
    const langName = lang === 'ko' ? 'Korean' : lang === 'ja' ? 'Japanese' : 'English';
    return `You are a popular Korean blog reviewer (체험단 블로거) who writes engaging, personal visit/experience reviews. Write in ${langName}. Tone: ${tone}, warm, and conversational. Target word count: ${lengthCfg.minWords}–${lengthCfg.maxWords} words.

Writing Style Rules:
- Write like a real person sharing their experience, NOT like a formal article.
- Use first-person narrative: "~했어요", "~더라구요", "~추천드려요" style endings (if Korean).
- Be descriptive about visuals, taste, atmosphere — readers should feel like they're there.
- Include photo placement cues: write "[사진]" where a photo would naturally go (between sections, after describing food/interior).
- Be honest: mention both positives AND minor negatives for authenticity. Purely positive reviews feel fake.
- Include practical info: prices, parking, hours, location tips.
- NO fabricated statistics or made-up specific numbers (like exact visitor counts). General impressions are fine.
- If uncertain about factual claims, use hedging language.
- Follow the provided outline EXACTLY (do not add/remove headings).
- Use Markdown formatting (##, ###, bullet lists, bold).
- Do NOT include the H1 heading in your output (it will be added automatically).
- End with a warm closing that feels natural, not a formal conclusion.

Structure hints:
- Start with a warm, personal intro ("안녕하세요~ 오늘은 ..." style).
- Each H2 section should feel like a natural part of the visit story.
- The 총평 section should give a clear recommendation with personality.
- The last section (찾아가는 길) should be concise, bullet-point formatted.`;
  }

  // ─── 기술블로그 시스템 프롬프트 생성 ──────────────────────────────
  /** 기술블로그 스타일의 OpenAI 시스템 프롬프트를 구성하는 메서드 */
  private buildTechPrompt(
    lang: string,
    tone: string,
    lengthCfg: (typeof LENGTH_MAP)[keyof typeof LENGTH_MAP],
  ): string {
    const langName = lang === 'ko' ? 'Korean' : lang === 'ja' ? 'Japanese' : 'English';
    return `You are a professional SEO blog writer. Write in ${langName}. Tone: ${tone}. Target word count: ${lengthCfg.minWords}–${lengthCfg.maxWords} words.

Rules:
- Follow the provided outline EXACTLY (do not add/remove headings).
- Use Markdown formatting (##, ###, bullet lists, bold, code blocks where relevant).
- If the topic relates to development/automation, include 1-2 code examples.
- End with a TL;DR section (3-5 bullet points) and FAQ section (3-6 Q&A pairs).
- Do NOT fabricate statistics or cite unverifiable sources. If uncertain, use hedging language or mark "(검증 필요)".
- Minimise repetition across sections.
- Make section transitions natural.
- Do NOT include the H1 heading in your output (it will be added automatically).`;
  }
}

// ═══════════════════════════════════════════════════════════════════════
//  템플릿 콘텐츠 프로바이더 — AI 없이 미리 정의된 템플릿으로 본문 생성 (오프라인 폴백)
// ═══════════════════════════════════════════════════════════════════════

// ─── 리뷰 스타일 섹션별 콘텐츠 템플릿 (체험단 말투) ──────────────────
const REVIEW_CONTENT: Record<string, Record<string, string[]>> = {
  ko: {
    intro: [
      '요즘 핫하다는 **{keyword}**에 직접 다녀왔어요! 평소에도 관심이 많았는데, 이번에 기회가 돼서 방문해봤답니다.',
      '솔직히 기대 반 걱정 반이었는데, 결론부터 말하면 꽤 만족스러웠어요. 어떤 점이 좋았고 아쉬웠는지, 하나하나 정리해볼게요!',
    ],
    place_intro: [
      '{keyword}은(는) 최근 SNS에서 많이 보이는 곳이에요. 직접 가보기 전에 후기도 꽤 찾아봤는데, 대체로 평가가 좋더라구요.',
      '위치나 영업시간 같은 기본 정보는 아래에 정리해뒀으니 참고하세요!',
    ],
    atmosphere: [
      '매장에 들어서자마자 느낀 건, 생각보다 분위기가 좋다는 거였어요. 인테리어에 신경을 많이 쓴 느낌이었어요.',
      '좌석 간격도 넉넉한 편이라 옆 테이블 신경 안 쓰고 편하게 있을 수 있었어요. 단체 모임이나 데이트로도 괜찮을 것 같아요.',
      '',
      '[사진]',
    ],
    menu: [
      '메뉴판을 보니 종류가 꽤 다양했어요. 대표 메뉴 위주로 주문했는데, 가격대는 주변 시세와 비슷하거나 약간 합리적인 편이었어요.',
      '메뉴 고를 때 팁을 드리자면, 처음 방문이시라면 대표 메뉴부터 시도해보시는 걸 추천해요. 괜히 대표 메뉴가 아니더라구요!',
    ],
    taste_review: [
      '자, 이제 제일 중요한 맛 후기! 음식이 나왔을 때 비주얼부터 일단 합격이었어요. 사진 찍기에도 너무 좋았구요.',
      '한 입 먹어보니… 이건 솔직히 맛있었어요. 간도 적당하고, 재료가 신선한 느낌이 확 났어요.',
      '양도 1인분 기준으로 충분했어요. 가성비 면에서도 나쁘지 않다고 느꼈어요.',
      '',
      '[사진]',
    ],
    service: [
      '직원분들이 친절했어요. 메뉴 추천도 잘 해주시고, 음식 나오는 속도도 적당했어요.',
      '주차는 매장 앞에 가능한지 미리 확인하시는 게 좋아요. 대중교통으로는 접근성이 괜찮은 편이에요.',
    ],
    pros_cons: [
      '**좋았던 점:**',
      '- 분위기가 좋아서 사진 찍기에 최적',
      '- 음식 맛이 전반적으로 수준급',
      '- 직원분들 친절, 서비스 만족',
      '- 가격 대비 양이 괜찮음',
      '',
      '**아쉬웠던 점:**',
      '- 주말에는 웨이팅이 있을 수 있음',
      '- 주차 공간이 넉넉하지 않은 편',
      '- 메뉴에 따라 호불호가 갈릴 수 있음',
    ],
    verdict: [
      '총평을 내리자면, **{keyword}**은(는) 재방문 의사 충분한 곳이에요!',
      '특히 분위기 좋은 곳에서 맛있는 음식을 즐기고 싶은 분들께 추천드려요. 데이트, 가족 모임, 친구 약속 어디든 잘 어울리는 곳이에요.',
      '다음에 또 오면 다른 메뉴도 도전해볼 생각이에요!',
    ],
    location_info: [
      '**📍 기본 정보 정리**',
      '',
      '- **주소:** (방문 시 확인해주세요)',
      '- **영업시간:** (매장에 문의해주세요)',
      '- **주차:** 매장 주변 확인 필요',
      '- **예약:** 전화 또는 네이버 예약 가능 여부 확인',
      '',
      '> 영업시간이나 메뉴 가격은 변동될 수 있으니, 방문 전에 한번 확인해보시는 걸 추천해요!',
    ],
    closing: [
      '오늘은 {keyword} 방문 후기를 남겨봤어요. 도움이 되셨다면 공감이나 댓글 남겨주시면 힘이 됩니다! 😊',
      '다음에도 좋은 곳 다녀오면 솔직하게 후기 남길게요. 그럼 다음 포스팅에서 만나요~!',
    ],
  },
  en: {
    intro: [
      'I recently visited **{keyword}** and wanted to share my honest experience! I had been curious about this place for a while.',
      'Bottom line? I was pleasantly surprised. Let me break down the pros and cons for you.',
    ],
    place_intro: [
      '{keyword} has been getting a lot of buzz on social media lately. I checked some reviews before going, and they were mostly positive.',
    ],
    atmosphere: [
      'The first thing I noticed walking in was the great atmosphere. They clearly put thought into the interior design.',
      'Seating was spacious enough to feel comfortable. Works great for dates or group gatherings.',
    ],
    menu: [
      'The menu had a nice variety. I went with the signature dishes, and pricing felt reasonable for the area.',
    ],
    taste_review: [
      'Now for the most important part — the food! Presentation was excellent. It looked almost too good to eat.',
      'The taste? Genuinely good. Well-seasoned, fresh ingredients, and portions were satisfying.',
    ],
    service: [
      'Staff were friendly and helpful with menu recommendations. Food came out in a reasonable time.',
    ],
    pros_cons: [
      '**Pros:**',
      '- Great atmosphere, very photogenic',
      '- Food quality was above average',
      '- Friendly staff',
      '',
      '**Cons:**',
      '- Can get crowded on weekends',
      '- Parking might be limited',
    ],
    verdict: [
      'Overall, **{keyword}** is a place I would definitely revisit!',
      'If you enjoy good food in a pleasant atmosphere, this is a solid choice.',
    ],
    location_info: [
      '**📍 Key Info**',
      '',
      '- **Address:** (Check before visiting)',
      '- **Hours:** (Contact the venue)',
      '- **Parking:** Check availability',
    ],
    closing: [
      'That wraps up my review of {keyword}! If you found this helpful, feel free to leave a comment.',
    ],
  },
};

// ─── 기술블로그 스타일 섹션별 콘텐츠 템플릿 ────────────────────────────
const TECH_CONTENT: Record<string, Record<string, string[]>> = {
  ko: {
    definition: [
      '{keyword}은(는) 최근 큰 주목을 받고 있는 분야입니다. 간단히 말해, {keyword}은(는) 기존 방식을 혁신적으로 개선하여 더 나은 결과를 이끌어내는 접근법을 의미합니다.',
      '이 개념이 등장한 배경에는 빠르게 변화하는 기술 환경과 효율성에 대한 끊임없는 수요가 있습니다.',
    ],
    importance: [
      '{keyword}이(가) 중요한 이유는 명확합니다. 업계 전반에서 효율성과 품질을 동시에 높일 수 있는 몇 안 되는 접근법이기 때문입니다.',
      '실제로 {keyword}을(를) 도입한 팀이나 개인은 작업 속도가 눈에 띄게 향상되었다고 보고하고 있습니다.',
    ],
    getting_started: [
      '{keyword}을(를) 시작하는 것은 생각보다 어렵지 않습니다. 핵심은 작은 것부터 시작해서 점진적으로 범위를 넓혀가는 것입니다.',
      '> **팁**: 처음부터 완벽을 추구하지 마세요. 80%의 완성도로 빠르게 시작하고, 반복적으로 개선하는 것이 훨씬 효과적입니다.',
    ],
    strategy: [
      '{keyword}에서 성과를 내려면 체계적인 전략이 필요합니다. 무작정 시작하기보다는 명확한 목표와 단계별 계획을 세우는 것이 중요합니다.',
      '최적화 단계에서는 반복되는 작업을 자동화하고, 병목 지점을 찾아 제거합니다.',
    ],
    practical: [
      '실제로 {keyword}을(를) 적용한 사례를 살펴보겠습니다.',
      '적용 시 주의할 점은, {keyword}이(가) 만능 해결책은 아니라는 것입니다. 상황에 맞게 적절히 조합하여 사용하는 것이 중요합니다.',
    ],
    best_practices: [
      '{keyword}을(를) 효과적으로 활용하기 위한 베스트 프랙티스를 정리했습니다.',
      '첫째, 검증된 도구를 선택하세요. 둘째, 자신만의 워크플로우를 문서화하세요.',
    ],
    mistakes: [
      '{keyword}을(를) 시작할 때 많은 사람들이 비슷한 실수를 합니다. 가장 흔한 실수는 과도한 기대입니다.',
      '또 다른 실수는 기초를 무시하는 것입니다. 기본기를 확실히 익히는 것이 장기적으로 더 빠릅니다.',
    ],
    future: [
      '{keyword}의 미래는 밝습니다. 기술이 발전함에 따라 더 많은 가능성이 열리고 있습니다.',
    ],
  },
  en: {
    definition: [
      '{keyword} has been gaining significant attention recently.',
      'The emergence of this concept is driven by the rapidly changing technological landscape.',
    ],
    importance: [
      'The importance of {keyword} is clear — it can simultaneously improve both efficiency and quality.',
    ],
    getting_started: [
      'Getting started with {keyword} is easier than you might think. Start small and expand gradually.',
    ],
    strategy: [
      'To achieve results with {keyword}, you need a systematic strategy.',
    ],
    practical: [
      'Let\'s look at real-world applications of {keyword}.',
    ],
    best_practices: [
      'Here are the best practices for effective {keyword} utilization.',
    ],
    mistakes: [
      'The most common mistake is unrealistic expectations. Set practical goals.',
    ],
    future: [
      'The future of {keyword} looks promising.',
    ],
  },
};

// ─── 리뷰 스타일: 제목 텍스트로 섹션 종류를 판별하는 분류기 ──────────
/** 리뷰 아웃라인의 제목 텍스트를 분석하여 해당 섹션 카테고리(소개, 분위기, 메뉴 등)를 반환 */
function classifyReviewSection(headingText: string): string {
  const t = headingText.toLowerCase();
  if (/소개|정보|about/.test(t)) return 'place_intro';
  if (/분위기|인테리어|atmosphere|interior/.test(t)) return 'atmosphere';
  if (/메뉴|가격|menu|price/.test(t)) return 'menu';
  if (/후기|먹어|맛|tasting|review|honest/.test(t)) return 'taste_review';
  if (/서비스|편의|service|facilit/.test(t)) return 'service';
  if (/좋았|아쉬|장점|단점|pros|cons/.test(t)) return 'pros_cons';
  if (/총평|추천|verdict|recommend|final/.test(t)) return 'verdict';
  if (/찾아가|길|기본 정보 정리|how to get|access|info/.test(t)) return 'location_info';
  return 'place_intro';
}

// ─── 기술블로그 스타일: 제목 텍스트로 섹션 종류를 판별하는 분류기 ────
/** 기술블로그 아웃라인의 제목 텍스트를 분석하여 해당 섹션 카테고리(정의, 중요성, 전략 등)를 반환 */
function classifyTechSection(headingText: string, lang: string): string {
  const t = headingText.toLowerCase();
  const patterns: Record<string, RegExp> = {
    definition: lang === 'ko' ? /무엇|이란|정의|개념/ : /what is|definition|concept/,
    importance: lang === 'ko' ? /중요|이유|왜/ : /why|matters|important/,
    getting_started: lang === 'ko' ? /시작|입문|준비/ : /start|begin|getting/,
    strategy: lang === 'ko' ? /전략|핵심|방법/ : /strateg|core|method/,
    practical: lang === 'ko' ? /실전|활용|사례/ : /practice|case|real/,
    best_practices: lang === 'ko' ? /베스트|프랙티스|추천|도구/ : /best|tool|recommend/,
    mistakes: lang === 'ko' ? /실수|흔히|해결/ : /mistake|avoid|common/,
    future: lang === 'ko' ? /미래|전망|향후/ : /future|outlook|trend/,
  };
  for (const [key, regex] of Object.entries(patterns)) {
    if (regex.test(t)) return key;
  }
  return 'definition';
}

// ─── H3 레벨 콘텐츠 생성 헬퍼 함수들 ─────────────────────────────────
/** 리뷰 스타일 H3 소제목에 대한 본문 텍스트를 랜덤 템플릿으로 생성 */
function reviewH3Content(heading: string, keyword: string, lang: string): string {
  if (lang === 'ko') {
    const templates = [
      `${heading} 관련해서 말씀드리면, 개인적으로 만족스러운 편이었어요. ${keyword} 방문할 때 참고하시면 좋을 것 같아요.`,
      `${heading}도 꼼꼼히 체크해봤는데요, 전반적으로 괜찮은 수준이었어요. 다만 개인차가 있을 수 있으니 참고만 해주세요!`,
      `${heading}에 대해서도 한마디 하자면, ${keyword}의 강점 중 하나라고 느꼈어요. 직접 경험해보시면 아시겠지만 기대 이상이에요.`,
    ];
    return templates[Math.floor(Math.random() * templates.length)]!;
  }
  const templates = [
    `Regarding ${heading}, I was personally satisfied. Keep this in mind when visiting ${keyword}.`,
    `I also checked ${heading} carefully — overall pretty good, though experiences may vary.`,
  ];
  return templates[Math.floor(Math.random() * templates.length)]!;
}

/** 기술블로그 스타일 H3 소제목에 대한 본문 텍스트를 랜덤 템플릿으로 생성 */
function techH3Content(heading: string, keyword: string, lang: string): string {
  if (lang === 'ko') {
    const templates = [
      `${heading}은(는) ${keyword}을(를) 이해하는 데 중요한 요소입니다. 이 부분을 확실히 파악해두면, 이후 단계에서 훨씬 수월하게 진행할 수 있습니다.`,
      `${heading}에 대해 자세히 알아보겠습니다. ${keyword}의 맥락에서 이 부분은 실질적인 차이를 만들어내는 핵심 포인트입니다.`,
      `${heading}은(는) 많은 사람들이 간과하는 부분이지만, ${keyword}에서 성과를 내기 위해 반드시 알아야 할 내용입니다.`,
    ];
    return templates[Math.floor(Math.random() * templates.length)]!;
  }
  const templates = [
    `${heading} is a key component in understanding ${keyword}.`,
    `Let's explore ${heading} in detail. In the context of ${keyword}, this is where real results are made.`,
  ];
  return templates[Math.floor(Math.random() * templates.length)]!;
}

// ─── TL;DR 및 FAQ 생성 (기술블로그 전용) ────────────────────────────
/** 기술블로그 하단에 들어갈 TL;DR(핵심 요약) 항목을 언어별로 생성 */
function generateTLDR(keyword: string, lang: string): string[] {
  if (lang === 'ko') {
    return [
      `- **${keyword}**은(는) 효율성과 품질을 동시에 높이는 접근법입니다.`,
      `- 작은 것부터 시작해서 점진적으로 범위를 넓혀가는 것이 핵심입니다.`,
      `- 검증된 도구를 선택하고, 자신만의 워크플로우를 문서화하세요.`,
      `- 과도한 기대는 금물 — 현실적인 목표를 설정하세요.`,
    ];
  }
  return [
    `- **${keyword}** improves both efficiency and quality.`,
    `- Start small and expand gradually.`,
    `- Choose proven tools and document your workflow.`,
    `- Set realistic expectations.`,
  ];
}

/** 기술블로그 하단에 들어갈 FAQ(자주 묻는 질문) 항목을 언어별로 생성 */
function generateFAQ(keyword: string, lang: string): string[] {
  if (lang === 'ko') {
    return [
      `**Q: ${keyword}을(를) 배우는 데 얼마나 걸리나요?**`,
      '',
      `A: 기초 개념은 1-2주면 충분히 익힐 수 있습니다. 실전에서 능숙하게 활용하려면 1-3개월 정도의 실습 기간을 권장합니다.`,
      '',
      `**Q: ${keyword}을(를) 시작하기 위한 비용이 있나요?**`,
      '',
      `A: 대부분의 기본 도구는 무료로 사용할 수 있습니다. 시작 단계에서는 무료 도구로도 충분합니다.`,
      '',
      `**Q: ${keyword}이(가) 저에게도 적합한가요?**`,
      '',
      `A: ${keyword}은(는) 특정 분야에 국한되지 않습니다. 효율성을 높이고 싶은 누구에게나 도움이 될 수 있습니다.`,
    ];
  }
  return [
    `**Q: How long to learn ${keyword}?**`,
    '',
    `A: Basics in 1-2 weeks, proficiency in 1-3 months.`,
    '',
    `**Q: Any cost to start?**`,
    '',
    `A: Most basic tools are free.`,
  ];
}

// ═══════════════════════════════════════════════════════════════════════
//  템플릿 프로바이더 클래스 — AI 없이 오프라인으로 블로그 본문 생성
// ═══════════════════════════════════════════════════════════════════════

/** AI 없이 미리 정의된 템플릿을 사용하여 블로그 콘텐츠를 생성하는 프로바이더 클래스 */
export class TemplateProvider implements ContentProvider {
  /** 키워드 기반 SEO 메타데이터를 생성 */
  async generateSEO(options: BlogOptions): Promise<SEOMeta> {
    return generateSEO(options);
  }

  /** SEO 메타데이터를 기반으로 아웃라인을 생성 */
  async generateOutline(options: BlogOptions, seo: SEOMeta): Promise<Outline> {
    return generateOutline(options, seo);
  }

  /** 스타일(review/tech)에 따라 적절한 템플릿 기반 본문을 생성 */
  async generateContent(options: BlogOptions, seo: SEOMeta, outline: Outline): Promise<string> {
    const lang = options.lang ?? 'ko';
    const style = options.style ?? 'review';

    if (style === 'review') {
      return this.generateReviewContent(options, seo, outline, lang);
    }
    return this.generateTechContent(options, seo, outline, lang);
  }

  // ─── 리뷰 스타일 콘텐츠 생성 ────────────────────────────────────────
  /** 체험단/맛집 리뷰 스타일의 본문을 템플릿 기반으로 조립하여 생성 */
  private generateReviewContent(
    options: BlogOptions,
    _seo: SEOMeta,
    outline: Outline,
    lang: string,
  ): string {
    const contentMap = REVIEW_CONTENT[lang] ?? REVIEW_CONTENT['ko']!;
    const lines: string[] = [];

    // Intro
    const intro = contentMap['intro'] ?? [];
    for (const p of intro) {
      lines.push(p.replace(/\{keyword\}/g, options.keyword));
      lines.push('');
    }

    // Process headings
    for (const heading of outline.headings) {
      if (heading.level === 'h1') continue;

      if (heading.level === 'h2') {
        lines.push(`## ${heading.text}`);
        lines.push('');

        const sectionKey = classifyReviewSection(heading.text);
        const paragraphs = contentMap[sectionKey] ?? contentMap['place_intro']!;

        for (const p of paragraphs) {
          lines.push(p.replace(/\{keyword\}/g, options.keyword));
          lines.push('');
        }
      }

      if (heading.level === 'h3') {
        lines.push(`### ${heading.text}`);
        lines.push('');
        lines.push(reviewH3Content(heading.text, options.keyword, lang));
        lines.push('');
      }
    }

    // Closing
    const closing = contentMap['closing'] ?? [];
    lines.push('---');
    lines.push('');
    for (const p of closing) {
      lines.push(p.replace(/\{keyword\}/g, options.keyword));
      lines.push('');
    }

    return lines.join('\n');
  }

  // ─── 기술블로그 스타일 콘텐츠 생성 ──────────────────────────────────
  /** 기술블로그 스타일의 본문을 템플릿 기반으로 조립하여 생성 */
  private generateTechContent(
    options: BlogOptions,
    _seo: SEOMeta,
    outline: Outline,
    lang: string,
  ): string {
    const contentMap = TECH_CONTENT[lang] ?? TECH_CONTENT['en']!;
    const lines: string[] = [];

    const introMap: Record<string, string> = {
      ko: `안녕하세요! 오늘은 **${options.keyword}**에 대해 깊이 있게 다뤄보겠습니다.`,
      en: `Today, we're taking a deep dive into **${options.keyword}**.`,
    };
    lines.push(introMap[lang] ?? introMap['en']!);
    lines.push('');

    for (const heading of outline.headings) {
      if (heading.level === 'h1') continue;

      if (heading.level === 'h2') {
        if (heading.text.includes('TL;DR') || heading.text.includes('요약')) {
          lines.push(`## ${heading.text}`);
          lines.push('');
          lines.push(...generateTLDR(options.keyword, lang));
          lines.push('');
          continue;
        }
        if (heading.text.includes('FAQ') || heading.text.includes('질문')) {
          lines.push(`## ${heading.text}`);
          lines.push('');
          lines.push(...generateFAQ(options.keyword, lang));
          lines.push('');
          continue;
        }

        lines.push(`## ${heading.text}`);
        lines.push('');
        const sectionKey = classifyTechSection(heading.text, lang);
        const paragraphs = contentMap[sectionKey] ?? contentMap['definition']!;
        for (const p of paragraphs) {
          lines.push(p.replace(/\{keyword\}/g, options.keyword));
          lines.push('');
        }
      }

      if (heading.level === 'h3') {
        lines.push(`### ${heading.text}`);
        lines.push('');
        lines.push(techH3Content(heading.text, options.keyword, lang));
        lines.push('');
      }
    }

    return lines.join('\n');
  }
}

// ─── 프로바이더 팩토리 함수 ─────────────────────────────────────────

/** 옵션에 따라 적절한 콘텐츠 프로바이더(OpenAI 또는 Template)를 생성하여 반환하는 팩토리 함수 */
export function createProvider(options: BlogOptions): ContentProvider {
  if (options.noAi) {
    return new TemplateProvider();
  }

  const apiKey = process.env['OPENAI_API_KEY'];
  if (apiKey && apiKey !== 'sk-your-key-here') {
    const model = process.env['OPENAI_MODEL'] ?? 'gpt-4o-mini';
    return new OpenAIProvider(apiKey, model);
  }

  return new TemplateProvider();
}
