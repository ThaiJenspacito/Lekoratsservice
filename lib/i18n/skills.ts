import type { Locale, PlatformSkillsDictionary } from './types';

const deSkills: PlatformSkillsDictionary = {
  index: '07',
  eyebrow: 'Plattform-Skills, Super-Prompts & KI-Services',
  title: 'Spezialisierte Skills für Lektorat, Psychoanalyse & Medienproduktion',
  subtitle:
    'Alle modularen Plattform-Skills aus unserer Architektur-Übersicht — angetrieben durch 300.000-Token-Super-Prompts, mehrstufige Theorie-Durchläufe und dedizierte Cloud-Infrastruktur.',
  allCategoriesFilter: 'Alle Skills (19)',
  tokenCapacityLabel: '300.000 Tokens Kontext',
  passesUnit: 'Analysedurchläufe',
  selectSkillCta: 'Skill anfragen',
  bookSkillStripeCta: 'Direkt buchen',
  mindMapToggleShow: 'Architektur-Mindmap anzeigen',
  mindMapToggleHide: 'Architektur-Mindmap ausblenden',
  mindMapCaption:
    'Übersicht der KI-Plattform für Lektorat, Psychoanalyse, Audio-Produkte, Kontingente und Super-Prompt-Architektur.',
  pricingHeading: 'Preismodelle & Kontingente für Plattform-Skills',
  pricingSubtitle:
    'Flexible Freischaltung einzelner Upload-Läufe, direkter Kontingentaufladungen oder des monatlichen Komplett-Abos inklusive automatisiertem Aufladeservice per Login.',
  autoTopupNote:
    'Automatisierter Aufladeservice per Login · Sichere Abrechnung über Stripe Checkout oder Direktanfrage.',
  architectureHeading: 'Technische Architektur & Vorsprung',
  architectureBullets: [
    'Umfangreiche Super-Prompts mit ca. 300.000 Tokens Kontexttiefe',
    'Spezielle Code-Theorien und Use-Case-Ausrichtung (deutlich über standardisiertem Claude)',
    'Dediziertes Cloud-Server-Hosting (Hetzner) mit dynamischer Skalierbarkeit von CPU-Kernen',
    'Private GitHub-Repositories zur lückenlosen Versionskontrolle aller Prompt- & Textstände',
  ],
  categories: {
    automated_editing: {
      label: 'Automatisiertes Lektorat',
      tagline:
        'Code-gestützte Textüberarbeitung, mehrstufige Theorie-Durchläufe, Dialogizität und schonungslose Dramaturgie-Analyse.',
    },
    psychoanalysis_mentoring: {
      label: 'Psychoanalyse & Mentoring',
      tagline:
        'Fachliche Erstaufnahme, Schnellanalyse, Voice-Message-Schnittstelle, Wachstums-Zwischenziele und Therapeuten-Effizienz.',
    },
    audio_media: {
      label: 'Audio- & Medienprodukte',
      tagline:
        'Automatische Audiobücher & Podcasts, Text-to-Speech / Speech-to-Text, Stimmen-Avatare und Comic-Buch-Generierung.',
    },
    architecture_edge: {
      label: 'Super-Prompts & Infrastruktur',
      tagline:
        '300.000-Token-Prompts, spezielle Code-Theorien, Hetzner-Cloud-Skalierung und private GitHub-Versionskontrolle.',
    },
  },
  pricingTiers: {
    subscription: {
      label: 'Plattform-Abo (Monatlich)',
      priceLabel: '€25 · Abo-Mindestpreis',
      summary:
        'Laufender Zugriff auf alle Lektorats-, Psychoanalyse- und Audio-Skills inkl. automatisiertem Aufladeservice per Login.',
      cta: 'Abo buchen (€25)',
    },
    topup: {
      label: 'Kontingentaufladung',
      priceLabel: '€20 · Direkt-Kontingent',
      summary:
        'Sofortige Kontingentaufladung für mehrstufige 300k-Token-Analysedurchläufe, Voice-Messages und Medien-Generierung.',
      cta: 'Kontingent aufladen (€20)',
    },
    singleUpload: {
      label: 'Einmallaufzeit pro Upload',
      priceLabel: '€5 – €10 · Einzel-Upload',
      summary:
        'Einmaliger 300.000-Token-Skill-Durchlauf für ein einzelnes Manuskript, Audioprotokoll oder Analyse-Dossier ohne Abo.',
      cta: 'Einmallauf buchen (€10)',
    },
  },
  items: {
    comma_code_revision: {
      title: 'Computer-Code für Textüberarbeitung nach Kommas',
      summary:
        'Algorithmische Zerlegung und Rhythmisierung komplexer Satzgefüge entlang von Kommagrenzen und Klauseln.',
      deliverable: 'Präzise Kadenz- & Komma-Strukturanalyse',
    },
    multi_pass_theory: {
      title: 'Mehrere Analysedurchläufe mit Theorie-Hintergrund',
      summary:
        'Mehrstufiges Lektorat auf Basis narratologischer, stilistischer und struktureller Literaturtheorien.',
      deliverable: '4-stufiges Theorie- & Struktur-Dossier',
    },
    perspective_shift: {
      title: 'Perspektivenwechsel (z. B. omniszient oder erste Person)',
      summary:
        'Systematische Transformation und Prüfung der Erzählperspektive zwischen personaler, auktorialer und Ich-Form.',
      deliverable: 'Perspektiv-Simulation & Konsistenzprüfung',
    },
    dialogicity_anti_monocausal: {
      title: 'Dialogizität und Vermeidung monokausaler Perspektiven',
      summary:
        'Aufbrechen eindimensionaler Erklärungsmuster zugunsten mehrstimmiger, polyphoner Figuren- und Argumentationslogik.',
      deliverable: 'Polyphonie- & Dialogizitäts-Audit',
    },
    turning_points_asymmetry: {
      title: 'Turning Points für Spannung und Asymmetrie',
      summary:
        'Gezielte Setzung dramaturgischer Wendepunkte und produktiver Asymmetrien gegen vorhersehbare Handlungsbögen.',
      deliverable: 'Dramaturgische Turning-Point-Matrix',
    },
    unsparing_text_analysis: {
      title: 'Ehrliche und schonungslose Textanalyse',
      summary:
        'Unbestechliche Diagnose struktureller Schwächen, Redundanzen, logischer Brüche und stilistischer blinder Flecken.',
      deliverable: 'Klartext-Gutachten mit Prioritätenplan',
    },
    intake_assessment: {
      title: 'Vorgespräch und fachliche Erstaufnahme',
      summary:
        'Strukturierte anamnestische und thematische Erstaufnahme zur präzisen Einordnung von Anliegen und Kontext.',
      deliverable: 'Strukturiertes Erstaufnahme-Protokoll',
    },
    rapid_life_analysis: {
      title: 'Schnellanalyse von Lebensproblemen',
      summary:
        'Fokussierte psychoanalytische Mustererkennung bei akuten Entscheidungs-, Beziehungs- oder Schaffenskrisen.',
      deliverable: 'Fokus-Analyse & Konfliktkern-Landkarte',
    },
    voice_message_audio: {
      title: 'Voice-Message-Schnittstelle für Audios',
      summary:
        'Asynchrone Sprachnachrichten-Schnittstelle für freie Assoziation, gesprochene Reflexionen und unmittelbare Audio-Antworten.',
      deliverable: 'Transkribierter & analysierter Voice-Kanal',
    },
    personal_growth_milestones: {
      title: 'Zwischenziele für persönliches Wachstum',
      summary:
        'Überführung analytischer Erkenntnisse in überprüfbare, nachhaltige Entwicklungs- und Reflexionsetappen.',
      deliverable: 'Meilenstein- & Reflexionsfahrplan',
    },
    therapist_efficiency: {
      title: 'Effizienzsteigerung für Therapeuten',
      summary:
        'Assistenz-Skill für Sitzungsstrukturierung, Fallkonzeptualisierung, Verlaufsdokumentation und Hypothesenabgleich.',
      deliverable: 'Therapeuten-Dossier & Sitzungssynthese',
    },
    auto_audiobooks_podcasts: {
      title: 'Automatische Audiobücher und Podcasts',
      summary:
        'Automatisierte Aufbereitung von Manuskripten und Essays in kapitelfertige Hörbuch- und Podcast-Episoden.',
      deliverable: 'Kapitel-Audio & Podcast-Master',
    },
    tts_stt_pipeline: {
      title: 'Text-to-Speech und Speech-to-Text',
      summary:
        'Bidirektionale Sprachpipeline für verlustfreie Diktat-Erfassung (STT) und natürliche Sprachsynthese (TTS).',
      deliverable: 'Synchrones Audio- & Text-Transkript',
    },
    voice_avatars: {
      title: 'Verschiedene Stimmen-Avatare',
      summary:
        'Kuratiertes Ensemble differenzierter Stimmcharaktere für Dialogrollen, Erzählstimmen und mehrstimmige Formate.',
      deliverable: 'Multi-Avatar-Stimmenbesetzung',
    },
    comic_book_generation: {
      title: 'Comic-Buch-Generierung aus Texten',
      summary:
        'Szenische Übersetzung literarischer Vorlagen in Panel-Layouts, Dialogblasen und visuelle Storyboards.',
      deliverable: 'Panel-Skript & illustrierte Comic-Sequenz',
    },
    super_prompts_300k: {
      title: 'Umfangreiche Prompts mit ca. 300.000 Tokens',
      summary:
        'Hochkapazitive Langkontext-Architektur, die ganze Buchmanuskripte und Regelwerke in einem Durchgang hält.',
      deliverable: '300k-Token-Vollkontext-Verarbeitung',
    },
    code_theory_use_cases: {
      title: 'Spezielle Code-Theorien und Use-Case-Ausrichtung',
      summary:
        'Verbindung formaler Code-Logik mit geisteswissenschaftlicher Theorie für domänenspezifische Präzision.',
      deliverable: 'Use-Case-kalibrierte Regel-Engine',
    },
    beyond_standard_llm: {
      title: 'Überlegenheit gegenüber standardisiertem Claude',
      summary:
        'Spezialisierte Prompt-Kaskaden ohne generische Glättung — tiefere Textschärfe als Standard-Chat-Modelle.',
      deliverable: 'Kompromisslose Fach- & Stiltiefe',
    },
    cloud_hetzner_git: {
      title: 'Cloud-Hosting (Hetzner), CPU-Skalierung & Private GitHub-Repos',
      summary:
        'Europäisches Dediziert-Hosting mit elastischen CPU-Kernen und revisionssicherer GitHub-Versionskontrolle.',
      deliverable: 'Versionierte & skalierbare Ausführung',
    },
  },
};

const enSkills: PlatformSkillsDictionary = {
  index: '07',
  eyebrow: 'Platform Skills, Super-Prompts & AI Services',
  title: 'Specialized Skills for Editing, Psychoanalysis & Media Production',
  subtitle:
    'All modular platform skills from our system architecture — powered by 300,000-token super-prompts, multi-pass theoretical analysis, and dedicated European cloud infrastructure.',
  allCategoriesFilter: 'All Skills (19)',
  tokenCapacityLabel: '300,000-Token Context',
  passesUnit: 'analysis passes',
  selectSkillCta: 'Inquire Skill',
  bookSkillStripeCta: 'Book Direct',
  mindMapToggleShow: 'View Architecture Mind Map',
  mindMapToggleHide: 'Hide Architecture Mind Map',
  mindMapCaption:
    'System overview of the AI platform for editing, psychoanalysis, audio/media generation, quota pricing, and super-prompt architecture.',
  pricingHeading: 'Quota Models & Platform Skill Pricing',
  pricingSubtitle:
    'Unlock single manuscript upload runs, instant quota top-ups, or the monthly platform subscription with automated login reload.',
  autoTopupNote:
    'Automated quota reload on login · Secure checkout via Stripe or direct studio inquiry.',
  architectureHeading: 'Technical Architecture & Competitive Edge',
  architectureBullets: [
    'Comprehensive super-prompts operating at ~300,000 tokens context depth',
    'Specialized code-theory rules and use-case alignment outperforming standard off-the-shelf Claude prompts',
    'Dedicated European cloud hosting (Hetzner) with dynamic multi-core CPU scaling',
    'Private GitHub repositories ensuring complete revision control across prompts and manuscript passes',
  ],
  categories: {
    automated_editing: {
      label: 'Automated Editing',
      tagline:
        'Code-driven comma & clause revision, multi-pass theory runs, dialogicity, and candid structural diagnostics.',
    },
    psychoanalysis_mentoring: {
      label: 'Psychoanalysis & Mentoring',
      tagline:
        'Professional intake assessment, rapid life-issue analysis, voice-message audio interface, growth milestones, and therapist efficiency.',
    },
    audio_media: {
      label: 'Audio & Media Products',
      tagline:
        'Automated audiobooks & podcasts, Text-to-Speech / Speech-to-Text pipelines, voice avatars, and text-to-comic generation.',
    },
    architecture_edge: {
      label: 'Super-Prompts & Infrastructure',
      tagline:
        '300,000-token super-prompts, specialized code theories, Hetzner CPU scaling, and private GitHub version control.',
    },
  },
  pricingTiers: {
    subscription: {
      label: 'Platform Subscription (Monthly)',
      priceLabel: '€25 · Minimum Subscription',
      summary:
        'Continuous access to automated editing, psychoanalytic mentoring, and audio/media skills with automated login quota reload.',
      cta: 'Subscribe (€25)',
    },
    topup: {
      label: 'Quota Top-Up Pack',
      priceLabel: '€20 · Quota Reload',
      summary:
        'Instant credit top-up for multi-pass 300k-token manuscript analyses, voice-message processing, and media generation.',
      cta: 'Top Up Quota (€20)',
    },
    singleUpload: {
      label: 'Single Upload Runtime',
      priceLabel: '€5 – €10 · Per Upload Run',
      summary:
        'One-time 300,000-token skill execution for a single manuscript, audio session, or diagnostic dossier without a subscription.',
      cta: 'Book Single Run (€10)',
    },
  },
  items: {
    comma_code_revision: {
      title: 'Code-Driven Text Revision by Comma Boundaries',
      summary:
        'Algorithmic parsing and cadence refinement of complex sentences along comma boundaries and clause structures.',
      deliverable: 'Clause & cadence structural pass',
    },
    multi_pass_theory: {
      title: 'Multi-Pass Analysis with Literary Theory Backing',
      summary:
        'Sequential editorial passes grounded in narratological, stylistic, and structural theory frameworks.',
      deliverable: '4-pass theoretical editorial dossier',
    },
    perspective_shift: {
      title: 'Perspective Shift (e.g. Omniscient or First Person)',
      summary:
        'Systematic transformation and consistency auditing across first-person, close third, and omniscient viewpoints.',
      deliverable: 'POV transformation & audit report',
    },
    dialogicity_anti_monocausal: {
      title: 'Dialogicity & Avoidance of Monocausal Perspectives',
      summary:
        'Dismantles flat, single-cause explanations in favor of polyphonic dialogue and multi-layered character motivation.',
      deliverable: 'Polyphony & dialogicity audit',
    },
    turning_points_asymmetry: {
      title: 'Turning Points for Tension and Asymmetry',
      summary:
        'Precision placement of narrative turning points and productive structural asymmetry to prevent predictable arcs.',
      deliverable: 'Dramaturgical turning-point map',
    },
    unsparing_text_analysis: {
      title: 'Candid & Unsparing Text Analysis',
      summary:
        'Unflinching diagnostic report exposing structural weak spots, pacing drag, logic gaps, and stylistic blind spots.',
      deliverable: 'Candid diagnostic & action plan',
    },
    intake_assessment: {
      title: 'Initial Consultation & Professional Intake Assessment',
      summary:
        'Structured preliminary intake capturing biographical, thematic, and psychodynamic context with clinical clarity.',
      deliverable: 'Structured intake assessment brief',
    },
    rapid_life_analysis: {
      title: 'Rapid Analysis of Core Life Challenges',
      summary:
        'Focused psychoanalytic pattern recognition for acute decision bottlenecks, relational conflicts, or creative blocks.',
      deliverable: 'Core conflict & pattern map',
    },
    voice_message_audio: {
      title: 'Voice-Message Interface for Audio Reflections',
      summary:
        'Asynchronous voice-note interface designed for spoken free association, reflective memos, and calm audio responses.',
      deliverable: 'Transcribed & analyzed voice channel',
    },
    personal_growth_milestones: {
      title: 'Intermediate Milestones for Personal Growth',
      summary:
        'Translates deep analytical insight into calm, verifiable personal development and reflection milestones.',
      deliverable: 'Personal growth milestone roadmap',
    },
    therapist_efficiency: {
      title: 'Workflow & Efficiency Boost for Therapists',
      summary:
        'Specialized practitioner skill for session structuring, case formulation, progress synthesis, and hypothesis testing.',
      deliverable: 'Practitioner synthesis & case brief',
    },
    auto_audiobooks_podcasts: {
      title: 'Automated Audiobooks and Podcasts',
      summary:
        'End-to-end conversion of manuscripts and long-form essays into chapter-ready audiobook and podcast episodes.',
      deliverable: 'Chapterized audio & podcast master',
    },
    tts_stt_pipeline: {
      title: 'Text-to-Speech & Speech-to-Text Pipeline',
      summary:
        'Bidirectional voice pipeline combining high-accuracy dictation capture (STT) with natural spoken rendering (TTS).',
      deliverable: 'Synced audio & text transcript',
    },
    voice_avatars: {
      title: 'Distinct Voice Avatars & Vocal Personas',
      summary:
        'Curated ensemble of differentiated vocal personas for multi-character dialogue, narration, and podcast formats.',
      deliverable: 'Multi-avatar vocal casting',
    },
    comic_book_generation: {
      title: 'Comic Book Generation from Text Manuscripts',
      summary:
        'Adapts prose scenes into structured comic panel layouts, dialogue balloons, and visual storyboard sequences.',
      deliverable: 'Panel script & visual comic sequence',
    },
    super_prompts_300k: {
      title: 'Large-Scale Super-Prompts (~300,000 Tokens)',
      summary:
        'High-capacity long-context prompt architecture holding complete book manuscripts and rulebooks in a single window.',
      deliverable: '300k-token full-context execution',
    },
    code_theory_use_cases: {
      title: 'Specialized Code Theories & Use-Case Alignment',
      summary:
        'Combines formal algorithmic rule structures with humanities theory for domain-specific editorial precision.',
      deliverable: 'Use-case calibrated rule engine',
    },
    beyond_standard_llm: {
      title: 'Superiority Over Standardized Claude Outputs',
      summary:
        'Custom multi-stage prompt cascades that avoid generic AI smoothing and deliver deeper analytical rigor.',
      deliverable: 'Uncompromised domain & style depth',
    },
    cloud_hetzner_git: {
      title: 'Cloud Hosting (Hetzner), CPU Scaling & Private GitHub Repos',
      summary:
        'Dedicated European server infrastructure with elastic CPU core scaling and private GitHub revision control.',
      deliverable: 'Versioned & scalable execution',
    },
  },
};

export const platformSkillsTranslations: Record<
  Locale,
  PlatformSkillsDictionary
> = {
  en: enSkills,
  de: deSkills,
  th: {
    ...enSkills,
    eyebrow: 'ทักษะแพลตฟอร์ม ซูเปอร์พรอมต์ และบริการ AI',
    title: 'ทักษะเฉพาะทางสำหรับการบรรณาธิการ จิตวิเคราะห์ และการผลิตสื่อ',
    subtitle:
      'ชุดทักษะแบบโมดูลาร์ทั้งหมดจากแผนผังสถาปัตยกรรม ขับเคลื่อนด้วยซูเปอร์พรอมต์ 300,000 โทเค็น การวิเคราะห์หลายรอบ และโครงสร้างพื้นฐานคลาวด์เฉพาะทาง',
    allCategoriesFilter: 'ทักษะทั้งหมด (19)',
    selectSkillCta: 'สอบถามทักษะนี้',
    bookSkillStripeCta: 'จองทันที',
    mindMapToggleShow: 'แสดงแผนผังสถาปัตยกรรม (Mind Map)',
    mindMapToggleHide: 'ซ่อนแผนผังสถาปัตยกรรม',
    pricingHeading: 'รูปแบบราคาและโควตาการใช้งาน',
  },
  es: {
    ...enSkills,
    eyebrow: 'Skills de Plataforma, Super-Prompts y Servicios IA',
    title: 'Skills Especializados para Edición, Psicoanálisis y Producción Multimedia',
    subtitle:
      'Todos los módulos de nuestra arquitectura: impulsados por super-prompts de 300.000 tokens, múltiples pasadas teóricas e infraestructura cloud dedicada.',
    allCategoriesFilter: 'Todos los Skills (19)',
    selectSkillCta: 'Consultar Skill',
    bookSkillStripeCta: 'Reservar ahora',
    mindMapToggleShow: 'Ver mapa mental de arquitectura',
    mindMapToggleHide: 'Ocultar mapa mental de arquitectura',
    pricingHeading: 'Modelos de Precios y Contingentes',
  },
  fr: {
    ...enSkills,
    eyebrow: 'Skills Plateforme, Super-Prompts & Services IA',
    title: 'Skills Spécialisés pour l’Édition, la Psychanalyse et la Production Média',
    subtitle:
      'L’ensemble des compétences modulaires de notre architecture — propulsé par des super-prompts de 300 000 tokens, des passes théoriques multiples et un hébergement cloud dédié.',
    allCategoriesFilter: 'Tous les Skills (19)',
    selectSkillCta: 'Demander ce Skill',
    bookSkillStripeCta: 'Réserver en direct',
    mindMapToggleShow: 'Afficher la carte mentale d’architecture',
    mindMapToggleHide: 'Masquer la carte mentale d’architecture',
    pricingHeading: 'Modèles Tarifaires & Quotas',
  },
  ru: {
    ...enSkills,
    eyebrow: 'Навыки платформы, супер-промпты и ИИ-сервисы',
    title: 'Специализированные навыки для редактуры, психоанализа и медиа',
    subtitle:
      'Все модульные навыки из нашей архитектурной карты — на базе супер-промптов на 300 000 токенов, многоэтапного теоретического анализа и выделенной облачной инфраструктуры.',
    allCategoriesFilter: 'Все навыки (19)',
    selectSkillCta: 'Запросить навык',
    bookSkillStripeCta: 'Забронировать',
    mindMapToggleShow: 'Показать архитектурную Mind Map',
    mindMapToggleHide: 'Скрыть архитектурную Mind Map',
    pricingHeading: 'Тарифные модели и квоты',
  },
  zh: {
    ...enSkills,
    eyebrow: '平台技能 (Skills)、超级提示词与 AI 服务',
    title: '面向智能审校、精神分析与媒体制作的专项技能库',
    subtitle:
      '完整呈现架构思维导图中的所有模块化技能——由 300,000 Token 超级提示词、多轮理论分析与专属云架构驱动。',
    allCategoriesFilter: '全部技能 (19)',
    selectSkillCta: '咨询该技能',
    bookSkillStripeCta: '直接预订',
    mindMapToggleShow: '查看架构思维导图',
    mindMapToggleHide: '隐藏架构思维导图',
    pricingHeading: '价格模型与额度充值方案',
  },
  it: {
    ...enSkills,
    eyebrow: 'Skill di Piattaforma, Super-Prompt e Servizi IA',
    title: 'Skill Specializzati per Editing, Psicoanalisi e Produzione Media',
    subtitle:
      'Tutti i moduli della nostra architettura — alimentati da super-prompt da 300.000 token, passaggi teorici multipli e infrastruttura cloud dedicata.',
    allCategoriesFilter: 'Tutti gli Skill (19)',
    selectSkillCta: 'Richiedi Skill',
    bookSkillStripeCta: 'Prenota ora',
    mindMapToggleShow: 'Mostra mappa mentale dell’architettura',
    mindMapToggleHide: 'Nascondi mappa mentale dell’architettura',
    pricingHeading: 'Modelli di Prezzo e Contingenti',
  },
  pt: {
    ...enSkills,
    eyebrow: 'Skills da Plataforma, Super-Prompts e Serviços IA',
    title: 'Skills Especializados para Revisão, Psicanálise e Produção de Mídia',
    subtitle:
      'Todos os módulos da nossa arquitetura — equipados com super-prompts de 300.000 tokens, múltiplas rodadas teóricas e infraestrutura cloud dedicada.',
    allCategoriesFilter: 'Todos os Skills (19)',
    selectSkillCta: 'Consultar Skill',
    bookSkillStripeCta: 'Reservar agora',
    mindMapToggleShow: 'Mostrar mapa mental da arquitetura',
    mindMapToggleHide: 'Ocultar mapa mental da arquitetura',
    pricingHeading: 'Modelos de Preços e Franquias',
  },
  ja: {
    ...enSkills,
    eyebrow: 'プラットフォームスキル・スーパープロンプト・AIサービス',
    title: '自動編集・精神分析・メディア制作のための専門スキル群',
    subtitle:
      '約30万トークンのスーパープロンプト、理論に基づく複数回の分析パス、専用クラウド基盤を備えたモジュラースキル一覧です。',
    allCategoriesFilter: 'すべてのスキル (19)',
    selectSkillCta: 'スキルを相談する',
    bookSkillStripeCta: '直接予約する',
    mindMapToggleShow: 'アーキテクチャ・マインドマップを表示',
    mindMapToggleHide: 'アーキテクチャ・マインドマップを隠す',
    pricingHeading: '料金モデルとクォータチャージ',
  },
};
