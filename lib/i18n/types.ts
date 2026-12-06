import type { ShopCategoryId, ShopSort } from '../shop';

export type Locale =
  | 'en'
  | 'de'
  | 'th'
  | 'es'
  | 'fr'
  | 'ru'
  | 'zh'
  | 'it'
  | 'pt'
  | 'ja';

export type ManuscriptLanguage = 'de' | 'en';

export type BookCategoryId =
  | 'belletristik'
  | 'sachbuch'
  | 'ratgeber'
  | 'kurzgeschichten'
  | 'malbuecher'
  | 'comics';

export type ServiceTierId = 'basic' | 'standard' | 'premium';

export type InquiryServiceId =
  | ServiceTierId
  | 'cover'
  | 'course'
  | 'audiobook'
  | 'ai_skill';

export type CoverPackageId = 'ebook' | 'printBundle' | 'fullEdition';

export type CourseFormatId = 'selfEdit' | 'proCourse' | 'mentoredCohort';

export type AudiobookPackageId = 'sample' | 'novella' | 'fullBook';

export type PlatformSkillCategoryId =
  | 'automated_editing'
  | 'psychoanalysis_mentoring'
  | 'audio_media'
  | 'architecture_edge';

export type PlatformSkillId =
  | 'comma_code_revision'
  | 'multi_pass_theory'
  | 'perspective_shift'
  | 'dialogicity_anti_monocausal'
  | 'turning_points_asymmetry'
  | 'unsparing_text_analysis'
  | 'intake_assessment'
  | 'rapid_life_analysis'
  | 'voice_message_audio'
  | 'personal_growth_milestones'
  | 'therapist_efficiency'
  | 'auto_audiobooks_podcasts'
  | 'tts_stt_pipeline'
  | 'voice_avatars'
  | 'comic_book_generation'
  | 'super_prompts_300k'
  | 'code_theory_use_cases'
  | 'beyond_standard_llm'
  | 'cloud_hetzner_git';

export type PlatformPricingTierId = 'subscription' | 'topup' | 'singleUpload';

export type NewsletterTopicId = 'bookReleases' | 'editingWorkshops';

export type LocalizedText = {
  de: string;
  en: string;
} & Partial<Record<Locale, string>>;

export interface AudiobookDictionary {
  index: string;
  eyebrow: string;
  name: string;
  realVoiceBadge: string;
  tagline: string;
  delivery: string;
  fixedPriceNote: string;
  selectScopeLabel: string;
  requestCta: string;
  fiverrCta: string;
  studioGuarantee: string;
  studioSpecsHeading: string;
  studioSpecs: Array<{ label: string; value: string }>;
  samplePreviewHeading: string;
  samplePreviewCaption: string;
  samplePlayLabel: string;
  samplePauseLabel: string;
  sampleVoices: {
    fiction: { label: string; tone: string; excerpt: string; duration: string };
    nonfiction: { label: string; tone: string; excerpt: string; duration: string };
    children: { label: string; tone: string; excerpt: string; duration: string };
  };
  scopes: Record<
    AudiobookPackageId,
    {
      label: string;
      summary: string;
      runtime: string;
    }
  >;
  features: string[];
}

export interface MediaDictionary {
  googleKicker: string;
  googleTitle: string;
  googleSubtitle: string;
  googleProfileName: string;
  googleProfileCategory: string;
  googleProfileAddress: string;
  googleProfileHours: string;
  googleVerifiedLabel: string;
  googleRatingSummary: string;
  googleViewProfileCta: string;
  googleWriteReviewCta: string;
  googleReviewSource: string;
  youtubeKicker: string;
  youtubeTitle: string;
  youtubeHandle: string;
  youtubeSubtitle: string;
  youtubeStats: string;
  youtubeVisitCta: string;
  youtubeWatchLabel: string;
}

export interface NewsletterDictionary {
  kicker: string;
  title: string;
  subtitle: string;
  cadenceNote: string;
  highlights: string[];
  topicsLabel: string;
  topics: Record<
    NewsletterTopicId,
    {
      label: string;
      description: string;
    }
  >;
  firstNameLabel: string;
  firstNamePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  consentLabel: string;
  submitCta: string;
  submittingLabel: string;
  privacyNote: string;
  errors: {
    emailInvalid: string;
    topicsRequired: string;
    consentRequired: string;
    serverError: string;
  };
  successTitle: string;
  successBody: string;
  selectedTopicsLabel: string;
  resetButton: string;
}

export interface DashboardDictionary {
  navLabel: string;
  kicker: string;
  title: string;
  subtitle: string;
  signInTitle: string;
  signInSubtitle: string;
  signInButton: string;
  signingInLabel: string;
  signOutButton: string;
  signedInAs: string;
  privacyNote: string;
  unverifiedWarning: string;
  tabs: {
    overview: string;
    manuscripts: string;
    orders: string;
  };
  kpis: {
    activeProjects: string;
    completedProjects: string;
    wordsInPipeline: string;
    totalOrders: string;
    totalInvested: string;
    averageProgress: string;
  };
  statusLabels: {
    submitted: string;
    in_review: string;
    editing: string;
    revision_ready: string;
    completed: string;
  };
  orderStatusLabels: {
    pending: string;
    in_progress: string;
    delivered: string;
    cancelled: string;
  };
  paymentChannels: {
    direct_invoice: string;
    fiverr: string;
    stripe: string;
  };
  actions: {
    addManuscript: string;
    loadSampleWorkspace: string;
    loadingSample: string;
    editDetails: string;
    advanceStage: string;
    deleteDraft: string;
    bookService: string;
    payWithStripe: string;
    cancelOrder: string;
    confirmDelivery: string;
    saveChanges: string;
    cancel: string;
    createOrderCta: string;
  };
  empty: {
    manuscriptsTitle: string;
    manuscriptsBody: string;
    ordersTitle: string;
    ordersBody: string;
  };
  form: {
    modalTitleAdd: string;
    modalTitleEdit: string;
    titleLabel: string;
    titlePlaceholder: string;
    genreLabel: string;
    languageLabel: string;
    serviceTierLabel: string;
    wordCountLabel: string;
    draftVersionLabel: string;
    fileNameLabel: string;
    fileNamePlaceholder: string;
    targetDateLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    ndaLabel: string;
    createInitialOrderLabel: string;
    paymentChannelLabel: string;
    estimatedFeeLabel: string;
    errors: {
      titleRequired: string;
      wordCountInvalid: string;
      fileNameRequired: string;
      dateInvalid: string;
    };
  };
  labels: {
    words: string;
    targetDate: string;
    draft: string;
    file: string;
    ndaActive: string;
    orderNumber: string;
    manuscript: string;
    service: string;
    amount: string;
    channel: string;
    status: string;
    delivery: string;
    activeTimelineHeading: string;
    recentOrdersHeading: string;
    completedLockedNote: string;
  };
}

export interface BaseDictionary {
  meta: {
    siteName: string;
    title: string;
    description: string;
  };
  nav: {
    books: string;
    shop: string;
    allBooks: string;
    editing: string;
    about: string;
    references: string;
    requestEditing: string;
    menuOpen: string;
    menuClose: string;
    switchThemeToDark: string;
    switchThemeToLight: string;
    languageLabel: string;
  };
  categories: Record<BookCategoryId, { label: string; description: string }>;
  hero: {
    kicker: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    featuredBookCaption: string;
    inspectBook: string;
    viewAngles: {
      front: string;
      spine: string;
      back: string;
    };
    metrics: Array<{ value: string; label: string }>;
  };
  catalog: {
    kicker: string;
    title: string;
    subtitle: string;
    allCategories: string;
    searchPlaceholder: string;
    searchLabel: string;
    sortLabel: string;
    sortOptions: {
      newest: string;
      popular: string;
      title: string;
    };
    resultCountSingular: string;
    resultCountPlural: string;
    quickSample: string;
    viewDetails: string;
    fromPrice: string;
    pagesUnit: string;
    emptyTitle: string;
    emptyBody: string;
    resetFilters: string;
    viewAllLink: string;
  };
  bookDetail: {
    home: string;
    books: string;
    blurbHeading: string;
    formatsHeading: string;
    openSample: string;
    buyDirect: string;
    buyAmazon: string;
    buyThalia: string;
    checkoutNote: string;
    metadataHeading: string;
    metaFields: {
      pages: string;
      language: string;
      isbn: string;
      year: string;
      publisher: string;
      format: string;
    };
    reviewsHeading: string;
    relatedHeading: string;
    backToCatalog: string;
    formatLabels: {
      hardcover: string;
      paperback: string;
      ebook: string;
    };
  };
  sampleModal: {
    eyebrow: string;
    close: string;
    fontSizeSmaller: string;
    fontSizeLarger: string;
    continueReading: string;
    orderNow: string;
  };
  services: {
    kicker: string;
    title: string;
    subtitle: string;
    recommendedLabel: string;
    deliveryLabel: string;
    perThousandWords: string;
    selectPackageCta: string;
    fiverrCta: string;
    fiverrNote: string;
    tiers: Record<
      ServiceTierId,
      {
        index: string;
        name: string;
        tagline: string;
        delivery: string;
        idealFor: string;
        features: string[];
      }
    >;
    coverDesign: {
      index: string;
      eyebrow: string;
      name: string;
      tagline: string;
      delivery: string;
      fixedPriceNote: string;
      selectScopeLabel: string;
      requestCta: string;
      fiverrCta: string;
      bundleHint: string;
      showcaseCaption: string;
      scopes: Record<
        CoverPackageId,
        {
          label: string;
          summary: string;
        }
      >;
      features: string[];
    };
    personalMentoring: {
      eyebrow: string;
      name: string;
      priceLabel: string;
      description: string;
      highlights: string[];
      cta: string;
    };
    courses: {
      index: string;
      eyebrow: string;
      name: string;
      tagline: string;
      durationUnit: string;
      selectFormatLabel: string;
      fixedPriceNote: string;
      requestCta: string;
      certificateNote: string;
      formats: Record<
        CourseFormatId,
        {
          label: string;
          summary: string;
          formatDetail: string;
        }
      >;
      curriculumHeading: string;
      features: string[];
    };
  };
  calculator: {
    kicker: string;
    title: string;
    subtitle: string;
    wordCountLabel: string;
    wordsUnit: string;
    normPagesLabel: string;
    tierLabel: string;
    languageLabel: string;
    languages: {
      de: string;
      en: string;
    };
    expressLabel: string;
    expressHint: string;
    coverAddonLabel: string;
    coverAddonHint: string;
    coverAddonApplied: string;
    mentoringAddonLabel: string;
    mentoringAddonHint: string;
    mentoringAddonApplied: string;
    estimateHeading: string;
    priceRangeLabel: string;
    deliveryTimeLabel: string;
    daysUnit: string;
    volumeDiscountApplied: string;
    disclaimer: string;
    transferCta: string;
    transferredFeedback: string;
  };
  comparison: {
    kicker: string;
    title: string;
    subtitle: string;
    modes: {
      split: string;
      redline: string;
      polished: string;
    };
    beforeLabel: string;
    afterLabel: string;
    notesHeading: string;
  };
  about: {
    kicker: string;
    title: string;
    bioLead: string;
    bioBody: string;
    credentials: Array<{ label: string; value: string }>;
    ndaHeading: string;
    ndaBody: string;
    testimonialsKicker: string;
    testimonialsTitle: string;
  };
  faq: {
    kicker: string;
    title: string;
  };
  contact: {
    kicker: string;
    title: string;
    subtitle: string;
    fiverrCardTitle: string;
    fiverrCardBody: string;
    fiverrButton: string;
    directCardNote: string;
    form: {
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      tierLabel: string;
      wordCountLabel: string;
      wordCountOptionalHint: string;
      languageLabel: string;
      messageLabel: string;
      messagePlaceholder: string;
      ndaCheckbox: string;
      submitButton: string;
      resetButton: string;
      errors: {
        nameRequired: string;
        emailInvalid: string;
        wordCountInvalid: string;
        messageTooShort: string;
      };
      successTitle: string;
      successBody: string;
      summaryReference: string;
    };
  };
  footer: {
    tagline: string;
    navigationHeading: string;
    categoriesHeading: string;
    contactHeading: string;
    imprint: string;
    privacy: string;
    copyright: string;
  };
}

export interface StripeDictionary {
  payWithStripeCta: string;
  buyDirectStripeCta: string;
  bookAndPayCta: string;
  modalEyebrow: string;
  modalTitle: string;
  modalSubtitle: string;
  orderSummaryHeading: string;
  totalLabel: string;
  emailLabel: string;
  emailPlaceholder: string;
  emailHint: string;
  proceedCta: string;
  creatingSessionLabel: string;
  redirectingTitle: string;
  redirectingBody: string;
  openStripeDirectCta: string;
  cancelCta: string;
  fallbackInquiryCta: string;
  securityBadges: string[];
  notConfiguredTitle: string;
  notConfiguredBody: string;
  genericError: string;
  successKicker: string;
  successTitle: string;
  successSubtitle: string;
  verifyingPaymentLabel: string;
  verificationFailedTitle: string;
  verificationFailedBody: string;
  receiptHeading: string;
  receiptSessionLabel: string;
  receiptStatusLabel: string;
  receiptPaidBadge: string;
  receiptPendingBadge: string;
  receiptAmountLabel: string;
  receiptEmailLabel: string;
  receiptItemsLabel: string;
  dashboardSyncedNote: string;
  backToDashboardCta: string;
  backToHomeCta: string;
  backToBooksCta: string;
  cancelKicker: string;
  cancelTitle: string;
  cancelSubtitle: string;
  returnPreviousCta: string;
}

export interface PlatformSkillsDictionary {
  index: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  allCategoriesFilter: string;
  tokenCapacityLabel: string;
  passesUnit: string;
  selectSkillCta: string;
  bookSkillStripeCta: string;
  mindMapToggleShow: string;
  mindMapToggleHide: string;
  mindMapCaption: string;
  pricingHeading: string;
  pricingSubtitle: string;
  autoTopupNote: string;
  architectureHeading: string;
  architectureBullets: string[];
  categories: Record<
    PlatformSkillCategoryId,
    {
      label: string;
      tagline: string;
    }
  >;
  pricingTiers: Record<
    PlatformPricingTierId,
    {
      label: string;
      priceLabel: string;
      summary: string;
      cta: string;
    }
  >;
  items: Record<
    PlatformSkillId,
    {
      title: string;
      summary: string;
      deliverable: string;
    }
  >;
}

export interface ShopDictionary {
  kicker: string;
  title: string;
  subtitle: string;
  viewFullShopLink: string;
  showAllInlineCta: string;
  allCategoriesFilter: string;
  categories: Record<ShopCategoryId, string>;
  searchPlaceholder: string;
  searchLabel: string;
  sortLabel: string;
  sortOptions: Record<ShopSort, string>;
  resultCountSingular: string;
  resultCountPlural: string;
  fromPrice: string;
  variantSelectLabel: string;
  addToCartCta: string;
  addedToCartFeedback: string;
  buyDirectCta: string;
  viewProductDetails: string;
  openBagCta: string;
  emptyTitle: string;
  emptyBody: string;
  resetFilters: string;
  cart: {
    title: string;
    subtitle: string;
    closeCta: string;
    emptyTitle: string;
    emptyBody: string;
    browseShopCta: string;
    quantityLabel: string;
    decreaseQty: string;
    increaseQty: string;
    removeItem: string;
    clearCartCta: string;
    subtotalLabel: string;
    shippingPhysicalNote: string;
    shippingDigitalNote: string;
    checkoutStripeCta: string;
    itemsCountSingular: string;
    itemsCountPlural: string;
  };
}

export interface Dictionary extends BaseDictionary {
  services: BaseDictionary['services'] & {
    audiobooks: AudiobookDictionary;
    platformSkills: PlatformSkillsDictionary;
  };
  media: MediaDictionary;
  newsletter: NewsletterDictionary;
  dashboard: DashboardDictionary;
  stripe: StripeDictionary;
  shop: ShopDictionary;
}
