import type { BlogOptions, Outline, OutlineHeading, SEOMeta } from '../types.js';
import { LENGTH_MAP } from '../types.js';

// ─── 섹션 템플릿 인터페이스 ───────────────────────────────────────
interface SectionTemplate {
  h2: string;
  h3s: string[];
}

// ═══════════════════════════════════════════════════════════════════════
//  REVIEW style (체험단/맛집/리뷰)
// ═══════════════════════════════════════════════════════════════════════
const REVIEW_TEMPLATES: Record<string, SectionTemplate[]> = {
  ko: [
    { h2: '{keyword} 소개', h3s: ['기본 정보 (위치, 영업시간)', '예약 및 방문 팁'] },
    { h2: '매장 분위기 & 인테리어', h3s: ['외관 첫인상', '내부 좌석 & 공간', '포토존 / 인스타 감성'] },
    { h2: '메뉴 소개 & 가격대', h3s: ['대표 메뉴', '가격 정보', '메뉴 고르는 팁'] },
    { h2: '직접 먹어본 솔직 후기', h3s: ['비주얼 & 첫인상', '맛 평가', '양 & 가성비'] },
    { h2: '서비스 & 편의시설', h3s: ['직원 친절도', '주차 & 접근성', '편의시설 (와이파이, 콘센트 등)'] },
    { h2: '좋았던 점 & 아쉬운 점', h3s: ['장점 정리', '아쉬운 점 솔직하게'] },
    { h2: '총평 & 추천 포인트', h3s: ['이런 분들께 추천해요', '재방문 의사'] },
    { h2: '찾아가는 길 & 기본 정보 정리', h3s: ['주소 & 교통편', '영업시간 & 연락처'] },
  ],
  en: [
    { h2: 'About {keyword}', h3s: ['Basic Info (Location, Hours)', 'Reservation Tips'] },
    { h2: 'Atmosphere & Interior', h3s: ['First Impressions', 'Seating & Space'] },
    { h2: 'Menu & Pricing', h3s: ['Signature Dishes', 'Price Range', 'Ordering Tips'] },
    { h2: 'My Honest Tasting Review', h3s: ['Presentation', 'Taste', 'Portion & Value'] },
    { h2: 'Service & Facilities', h3s: ['Staff Friendliness', 'Parking & Access'] },
    { h2: 'Pros & Cons', h3s: ['What I Loved', 'What Could Be Better'] },
    { h2: 'Final Verdict & Recommendation', h3s: ['Who Should Visit', 'Would I Return?'] },
    { h2: 'How to Get There & Info', h3s: ['Address & Directions', 'Hours & Contact'] },
  ],
  ja: [
    { h2: '{keyword}の紹介', h3s: ['基本情報（場所・営業時間）', '予約のコツ'] },
    { h2: '雰囲気 & インテリア', h3s: ['外観の第一印象', '店内の座席'] },
    { h2: 'メニュー & 価格帯', h3s: ['おすすめメニュー', '価格情報'] },
    { h2: '実食レビュー', h3s: ['見た目の印象', '味の評価', '量 & コスパ'] },
    { h2: 'サービス & 設備', h3s: ['スタッフの対応', 'アクセス'] },
    { h2: '良かった点 & 残念だった点', h3s: ['良かった点', '残念だった点'] },
    { h2: '総評 & おすすめポイント', h3s: ['こんな方におすすめ', 'リピートしたい？'] },
    { h2: 'アクセス & 基本情報まとめ', h3s: ['住所・交通', '営業時間・連絡先'] },
  ],
};

// ═══════════════════════════════════════════════════════════════════════
//  TECH style (기술블로그) — 기존 그대로
// ═══════════════════════════════════════════════════════════════════════
const TECH_TEMPLATES: Record<string, SectionTemplate[]> = {
  ko: [
    { h2: '{keyword}이란 무엇인가', h3s: ['기본 개념', '등장 배경', '핵심 정의'] },
    { h2: '{keyword}이 중요한 이유', h3s: ['업계 트렌드', '실질적 이점', '데이터로 보는 효과'] },
    { h2: '{keyword} 시작하기', h3s: ['필요한 준비물', '첫 번째 단계', '초보자 팁'] },
    { h2: '{keyword} 핵심 전략', h3s: ['전략 1: 기초 다지기', '전략 2: 심화 적용', '전략 3: 최적화'] },
    { h2: '{keyword} 실전 활용법', h3s: ['사례 1', '사례 2', '적용 시 주의사항'] },
    { h2: '{keyword} 베스트 프랙티스', h3s: ['추천 도구', '워크플로우 팁', '자주 하는 실수'] },
    { h2: '흔히 하는 실수와 해결법', h3s: ['실수 1: 과도한 기대', '실수 2: 기초 무시', '해결 프레임워크'] },
    { h2: '{keyword}의 미래 전망', h3s: ['기술 발전 방향', '커뮤니티 동향'] },
  ],
  en: [
    { h2: 'What Is {keyword}', h3s: ['Core Concept', 'History & Background', 'Key Definitions'] },
    { h2: 'Why {keyword} Matters', h3s: ['Industry Trends', 'Key Benefits', 'The Data Behind It'] },
    { h2: 'Getting Started with {keyword}', h3s: ['Prerequisites', 'First Steps', 'Beginner Tips'] },
    { h2: 'Core Strategies for {keyword}', h3s: ['Strategy 1: Foundation', 'Strategy 2: Advanced', 'Strategy 3: Optimization'] },
    { h2: '{keyword} in Practice', h3s: ['Case Study 1', 'Case Study 2', 'Lessons Learned'] },
    { h2: 'Best Practices for {keyword}', h3s: ['Recommended Tools', 'Workflow Tips', 'Common Pitfalls'] },
    { h2: 'Common Mistakes to Avoid', h3s: ['Mistake 1', 'Mistake 2', 'How to Recover'] },
    { h2: 'The Future of {keyword}', h3s: ['Emerging Trends', 'Community Direction'] },
  ],
  ja: [
    { h2: '{keyword}とは何か', h3s: ['基本概念', '背景', '定義'] },
    { h2: '{keyword}が重要な理由', h3s: ['業界トレンド', 'メリット', 'データで見る効果'] },
    { h2: '{keyword}の始め方', h3s: ['準備するもの', '最初のステップ', '初心者向けヒント'] },
    { h2: '{keyword}の核心戦略', h3s: ['戦略1', '戦略2', '戦略3'] },
    { h2: '{keyword}の実践活用', h3s: ['事例1', '事例2', '注意点'] },
    { h2: '{keyword}のベストプラクティス', h3s: ['おすすめツール', 'ワークフローのコツ'] },
    { h2: 'よくある間違いと解決法', h3s: ['間違い1', '間違い2'] },
    { h2: '{keyword}の将来展望', h3s: ['技術の方向性', 'コミュニティ動向'] },
  ],
};

/**
 * 블로그 포스트의 아웃라인(H1 + H2 + H3 트리)을 생성한다.
 * - H1: 1개 (SEO 제목)
 * - H2: 길이 설정에 따라 4~8개
 * - H3: H2당 1~3개
 * - review 스타일: 소개→분위기→메뉴→후기→서비스→장단점→총평→기본정보
 * - tech 스타일: 개념→중요성→시작→전략→활용→TL;DR→FAQ
 */
export function generateOutline(options: BlogOptions, seo: SEOMeta): Outline {
  const lang = options.lang ?? 'ko';
  const style = options.style ?? 'review';
  const lengthCfg = LENGTH_MAP[options.length ?? 'medium'];

  const allTemplates = style === 'review' ? REVIEW_TEMPLATES : TECH_TEMPLATES;
  const templates = allTemplates[lang] ?? allTemplates['ko']!;

  const headings: OutlineHeading[] = [];

  // H1 — 항상 SEO 제목을 사용
  headings.push({ level: 'h1', text: seo.title });

  // 길이 설정에 따른 H2 개수 결정
  const h2Count = Math.min(
    lengthCfg.sections.h2Max,
    Math.max(lengthCfg.sections.h2Min, templates.length),
  );

  const selectedSections = templates.slice(0, h2Count);

  for (const section of selectedSections) {
    const h2Text = section.h2.replace(/\{keyword\}/g, options.keyword);
    headings.push({ level: 'h2', text: h2Text });

    const h3Count = Math.min(lengthCfg.sections.h3Max, section.h3s.length);
    const selectedH3s = section.h3s.slice(0, h3Count);

    for (const h3 of selectedH3s) {
      headings.push({ level: 'h3', text: h3 });
    }
  }

  // review 스타일: 마무리 인사로 끝냄
  // tech 스타일: TL;DR + FAQ 섹션 추가
  if (style === 'tech') {
    const tldr: Record<string, string> = { ko: 'TL;DR 요약', en: 'TL;DR', ja: 'TL;DR まとめ' };
    const faq: Record<string, string> = { ko: '자주 묻는 질문 (FAQ)', en: 'Frequently Asked Questions', ja: 'よくある質問 (FAQ)' };
    headings.push({ level: 'h2', text: tldr[lang] ?? 'TL;DR' });
    headings.push({ level: 'h2', text: faq[lang] ?? 'FAQ' });
  }

  return { headings };
}
