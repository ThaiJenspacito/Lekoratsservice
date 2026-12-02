import type { DashboardDictionary, Locale } from './types';

const enDashboard: DashboardDictionary = {
  navLabel: 'Author Dashboard',
  kicker: 'Private Author Workspace · Synced in Real Time',
  title: 'Author Dashboard',
  subtitle:
    'Track active editorial milestones, manage your manuscripts and draft revisions, and review your editing service order history in one calm workspace.',
  signInTitle: 'Sign in to access your Author Dashboard',
  signInSubtitle:
    'Sign in with your Google account to view real-time project progress, upload manuscript details for editing, and inspect past or active studio orders.',
  signInButton: 'Sign in with Google',
  signingInLabel: 'Connecting…',
  signOutButton: 'Sign out',
  signedInAs: 'Signed in as',
  privacyNote:
    'Strict confidentiality: your manuscripts, editorial notes, and order history are private to your verified account.',
  unverifiedWarning:
    'Please sign in with a verified Google email address to create or modify manuscripts.',
  tabs: {
    overview: 'Project Status',
    manuscripts: 'Manuscripts',
    orders: 'Order History',
  },
  kpis: {
    activeProjects: 'Active Projects',
    completedProjects: 'Completed',
    wordsInPipeline: 'Words in Pipeline',
    totalOrders: 'Service Orders',
    totalInvested: 'Order Volume',
    averageProgress: 'Avg. Progress',
  },
  statusLabels: {
    submitted: 'Submitted',
    in_review: 'Editorial Intake',
    editing: 'In Editing',
    revision_ready: 'Revision Ready',
    completed: 'Completed',
  },
  orderStatusLabels: {
    pending: 'Pending',
    in_progress: 'In Progress',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
  },
  paymentChannels: {
    direct_invoice: 'Direct Studio Invoice',
    fiverr: 'Fiverr Escrow',
    stripe: 'Stripe Checkout (Card / SEPA)',
  },
  actions: {
    addManuscript: 'Add Manuscript',
    loadSampleWorkspace: 'Load Sample Project & Order',
    loadingSample: 'Setting up…',
    editDetails: 'Edit Details',
    advanceStage: 'Advance Stage',
    deleteDraft: 'Remove Draft',
    bookService: 'Order Service',
    payWithStripe: 'Pay via Stripe',
    cancelOrder: 'Cancel Order',
    confirmDelivery: 'Mark Delivered',
    saveChanges: 'Save Manuscript',
    cancel: 'Cancel',
    createOrderCta: 'Create Order',
  },
  empty: {
    manuscriptsTitle: 'No manuscripts in your workspace yet',
    manuscriptsBody:
      'Submit your first manuscript to track editing milestones, or populate a sample project and order to explore the full workflow.',
    ordersTitle: 'No editing service orders yet',
    ordersBody:
      'Orders appear here automatically when you submit a manuscript with a service booking or add a follow-up service from your Manuscripts tab.',
  },
  form: {
    modalTitleAdd: 'Submit Manuscript for Editing',
    modalTitleEdit: 'Update Manuscript Details',
    titleLabel: 'Manuscript title',
    titlePlaceholder: 'e.g. Harbor of Quiet Hours',
    genreLabel: 'Genre / Category',
    languageLabel: 'Manuscript language',
    serviceTierLabel: 'Editorial / Studio Service',
    wordCountLabel: 'Word count',
    draftVersionLabel: 'Draft version',
    fileNameLabel: 'Manuscript file reference',
    fileNamePlaceholder: 'e.g. harbor_quiet_hours_v1.docx',
    targetDateLabel: 'Target delivery date',
    notesLabel: 'Editorial notes & focus areas',
    notesPlaceholder:
      'Share tone preferences, pacing concerns, or chapters requiring extra attention…',
    ndaLabel: 'Require written NDA before manuscript review',
    createInitialOrderLabel:
      'Also log an editing service order in my Order History',
    paymentChannelLabel: 'Booking channel',
    estimatedFeeLabel: 'Estimated service fee',
    errors: {
      titleRequired: 'Please enter a title (2–140 characters).',
      wordCountInvalid: 'Please enter a word count between 250 and 300,000.',
      fileNameRequired: 'Please enter a file reference (e.g., draft.docx).',
      dateInvalid: 'Please select a valid target date (YYYY-MM-DD).',
    },
  },
  labels: {
    words: 'words',
    targetDate: 'Target',
    draft: 'Draft',
    file: 'File',
    ndaActive: 'NDA Protected',
    orderNumber: 'Order #',
    manuscript: 'Manuscript',
    service: 'Service',
    amount: 'Amount',
    channel: 'Channel',
    status: 'Status',
    delivery: 'Est. Delivery',
    activeTimelineHeading: 'Active Project Tracker',
    recentOrdersHeading: 'Recent Service Orders',
    completedLockedNote: 'Completed project · Archived in read-only state',
  },
};

const deDashboard: DashboardDictionary = {
  navLabel: 'Autoren-Portal',
  kicker: 'Persönlicher Autorenbereich · Echtzeit-Sync',
  title: 'Autoren-Dashboard',
  subtitle:
    'Verfolgen Sie den aktuellen Projektstatus Ihrer Lektorate, verwalten Sie Manuskripte und Fassungen und behalten Sie alle gebuchten Lektorats-Aufträge im Blick.',
  signInTitle: 'Anmelden für Ihr Autoren-Dashboard',
  signInSubtitle:
    'Melden Sie sich mit Ihrem Google-Konto an, um Projektfortschritte in Echtzeit zu verfolgen, Manuskripte für das Lektorat zu verwalten und Ihre Bestellhistorie einzusehen.',
  signInButton: 'Mit Google anmelden',
  signingInLabel: 'Verbinde…',
  signOutButton: 'Abmelden',
  signedInAs: 'Angemeldet als',
  privacyNote:
    'Strenge Vertraulichkeit: Ihre Manuskripte, Notizen und Auftragsdaten sind ausschließlich für Ihr verifiziertes Konto sichtbar.',
  unverifiedWarning:
    'Bitte melden Sie sich mit einer verifizierten Google-E-Mail-Adresse an, um Manuskripte anzulegen oder zu bearbeiten.',
  tabs: {
    overview: 'Projektstatus',
    manuscripts: 'Manuskripte',
    orders: 'Bestellhistorie',
  },
  kpis: {
    activeProjects: 'Aktive Projekte',
    completedProjects: 'Abgeschlossen',
    wordsInPipeline: 'Wörter in Arbeit',
    totalOrders: 'Aufträge gesamt',
    totalInvested: 'Auftragsvolumen',
    averageProgress: 'Ø Fortschritt',
  },
  statusLabels: {
    submitted: 'Eingereicht',
    in_review: 'Erstsichtung',
    editing: 'Im Lektorat',
    revision_ready: 'Fassung bereit',
    completed: 'Abgeschlossen',
  },
  orderStatusLabels: {
    pending: 'Ausstehend',
    in_progress: 'In Bearbeitung',
    delivered: 'Geliefert',
    cancelled: 'Storniert',
  },
  paymentChannels: {
    direct_invoice: 'Direktrechnung Studio',
    fiverr: 'Fiverr Treuhand',
    stripe: 'Stripe Checkout (Karte / SEPA)',
  },
  actions: {
    addManuscript: 'Manuskript hinzufügen',
    loadSampleWorkspace: 'Beispielprojekt & Auftrag laden',
    loadingSample: 'Wird angelegt…',
    editDetails: 'Bearbeiten',
    advanceStage: 'Nächste Phase',
    deleteDraft: 'Entwurf entfernen',
    bookService: 'Service beauftragen',
    payWithStripe: 'Mit Stripe zahlen',
    cancelOrder: 'Stornieren',
    confirmDelivery: 'Als geliefert markieren',
    saveChanges: 'Manuskript speichern',
    cancel: 'Abbrechen',
    createOrderCta: 'Auftrag anlegen',
  },
  empty: {
    manuscriptsTitle: 'Noch keine Manuskripte hinterlegt',
    manuscriptsBody:
      'Reichen Sie Ihr erstes Manuskript für das Lektorat ein oder laden Sie ein Beispielprojekt samt Auftrag, um alle Funktionen kennenzulernen.',
    ordersTitle: 'Noch keine Lektorats-Aufträge vorhanden',
    ordersBody:
      'Aufträge erscheinen automatisch, sobald Sie ein Manuskript mit Servicebuchung anlegen oder einen Folgeservice direkt im Tab „Manuskripte“ beauftragen.',
  },
  form: {
    modalTitleAdd: 'Manuskript zum Lektorat einreichen',
    modalTitleEdit: 'Manuskript-Details aktualisieren',
    titleLabel: 'Arbeitstitel des Manuskripts',
    titlePlaceholder: 'z. B. Hafen der stillen Stunden',
    genreLabel: 'Genre / Kategorie',
    languageLabel: 'Manuskriptsprache',
    serviceTierLabel: 'Gewünschtes Lektorats-Paket',
    wordCountLabel: 'Wortzahl',
    draftVersionLabel: 'Fassung / Version',
    fileNameLabel: 'Dateireferenz',
    fileNamePlaceholder: 'z. B. hafen_stille_stunden_v1.docx',
    targetDateLabel: 'Wunschtermin Lieferung',
    notesLabel: 'Hinweise & Schwerpunkte fürs Lektorat',
    notesPlaceholder:
      'Tonlage, dramaturgische Fragen oder Kapitel mit besonderem Fokus…',
    ndaLabel: 'Schriftliche Vertraulichkeitsvereinbarung (NDA) anfordern',
    createInitialOrderLabel:
      'Gleichzeitig einen passenden Auftrag in der Bestellhistorie anlegen',
    paymentChannelLabel: 'Buchungskanal',
    estimatedFeeLabel: 'Geschätztes Honorar',
    errors: {
      titleRequired: 'Bitte geben Sie einen Titel an (2–140 Zeichen).',
      wordCountInvalid: 'Bitte geben Sie eine Wortzahl zwischen 250 und 300.000 an.',
      fileNameRequired: 'Bitte geben Sie eine Dateireferenz an (z. B. entwurf.docx).',
      dateInvalid: 'Bitte wählen Sie ein gültiges Zieldatum (JJJJ-MM-TT).',
    },
  },
  labels: {
    words: 'Wörter',
    targetDate: 'Zieldatum',
    draft: 'Version',
    file: 'Datei',
    ndaActive: 'NDA-geschützt',
    orderNumber: 'Auftrag Nr.',
    manuscript: 'Manuskript',
    service: 'Leistung',
    amount: 'Betrag',
    channel: 'Kanal',
    status: 'Status',
    delivery: 'Vorauss. Lieferung',
    activeTimelineHeading: 'Aktiver Projekt-Tracker',
    recentOrdersHeading: 'Aktuelle Lektorats-Aufträge',
    completedLockedNote: 'Abgeschlossenes Projekt · Schreibgeschützt archiviert',
  },
};

export const dashboardTranslations: Record<Locale, DashboardDictionary> = {
  en: enDashboard,
  de: deDashboard,
  th: {
    ...enDashboard,
    navLabel: 'แดชบอร์ดนักเขียน',
    kicker: 'พื้นที่ทำงานส่วนตัวของนักเขียน · ซิงค์แบบเรียลไทม์',
    title: 'แดชบอร์ดนักเขียน',
    subtitle:
      'ติดตามสถานะโครงการบรรณาธิการ จัดการต้นฉบับและเวอร์ชันร่าง พร้อมตรวจสอบประวัติคำสั่งซื้อบริการตรวจแก้ทั้งหมดในที่เดียว',
    signInTitle: 'เข้าสู่ระบบเพื่อใช้งานแดชบอร์ดนักเขียน',
    signInSubtitle:
      'เข้าสู่ระบบด้วยบัญชี Google เพื่อดูความคืบหน้าโครงการ ส่งรายละเอียดต้นฉบับ และตรวจสอบประวัติการสั่งซื้อบริการ',
    signInButton: 'เข้าสู่ระบบด้วย Google',
    signOutButton: 'ออกจากระบบ',
    tabs: {
      overview: 'สถานะโครงการ',
      manuscripts: 'ต้นฉบับ',
      orders: 'ประวัติคำสั่งซื้อ',
    },
    actions: {
      ...enDashboard.actions,
      addManuscript: 'เพิ่มต้นฉบับ',
      loadSampleWorkspace: 'โหลดโครงการตัวอย่างและคำสั่งซื้อ',
    },
  },
  es: {
    ...enDashboard,
    navLabel: 'Panel de Autor',
    kicker: 'Espacio Privado del Autor · Sincronizado en Tiempo Real',
    title: 'Panel de Autor',
    subtitle:
      'Sigue el estado de tus proyectos editoriales, gestiona manuscritos y versiones y consulta el historial de pedidos de corrección.',
    signInTitle: 'Inicia sesión para acceder a tu Panel de Autor',
    signInSubtitle:
      'Accede con tu cuenta de Google para consultar el avance de tus libros, registrar manuscritos y revisar pedidos activos o pasados.',
    signInButton: 'Iniciar sesión con Google',
    signOutButton: 'Cerrar sesión',
    tabs: {
      overview: 'Estado del proyecto',
      manuscripts: 'Manuscritos',
      orders: 'Historial de pedidos',
    },
    actions: {
      ...enDashboard.actions,
      addManuscript: 'Añadir manuscrito',
      loadSampleWorkspace: 'Cargar proyecto y pedido de ejemplo',
    },
  },
  fr: {
    ...enDashboard,
    navLabel: 'Espace Auteur',
    kicker: 'Espace Privé Auteur · Synchronisé en Temps Réel',
    title: 'Tableau de bord Auteur',
    subtitle:
      'Suivez l’avancement éditorial de vos projets, gérez vos manuscrits et consultez l’historique de vos commandes de correction.',
    signInTitle: 'Connectez-vous à votre Espace Auteur',
    signInSubtitle:
      'Connectez-vous avec Google pour suivre vos projets en cours, gérer vos manuscrits et consulter vos commandes.',
    signInButton: 'Se connecter avec Google',
    signOutButton: 'Se déconnecter',
    tabs: {
      overview: 'Suivi de projet',
      manuscripts: 'Manuscrits',
      orders: 'Historique des commandes',
    },
    actions: {
      ...enDashboard.actions,
      addManuscript: 'Ajouter un manuscrit',
      loadSampleWorkspace: 'Charger un projet et une commande exemple',
    },
  },
  ru: {
    ...enDashboard,
    navLabel: 'Кабинет автора',
    kicker: 'Личный кабинет автора · Синхронизация в реальном времени',
    title: 'Кабинет автора',
    subtitle:
      'Отслеживайте статус редакторских проектов, управляйте рукописями и версиями черновиков и просматривайте историю заказов.',
    signInTitle: 'Войдите, чтобы открыть кабинет автора',
    signInSubtitle:
      'Войдите через Google, чтобы отслеживать этапы редактуры, добавлять рукописи и просматривать историю услуг.',
    signInButton: 'Войти через Google',
    signOutButton: 'Выйти',
    tabs: {
      overview: 'Статус проектов',
      manuscripts: 'Рукописи',
      orders: 'История заказов',
    },
    actions: {
      ...enDashboard.actions,
      addManuscript: 'Добавить рукопись',
      loadSampleWorkspace: 'Загрузить пример проекта и заказа',
    },
  },
  zh: {
    ...enDashboard,
    navLabel: '作者控制台',
    kicker: '专属作者工作台 · 实时同步',
    title: '作者控制台',
    subtitle:
      '在一个清晰安静的工作台中追踪编辑项目进度、管理待编辑书稿版本，并查看所有编辑服务订单历史。',
    signInTitle: '登录以访问作者控制台',
    signInSubtitle:
      '使用 Google 账号登录，即可查看实时编辑进度、管理书稿并浏览编辑服务订单记录。',
    signInButton: '使用 Google 登录',
    signOutButton: '退出登录',
    tabs: {
      overview: '项目进度',
      manuscripts: '书稿管理',
      orders: '订单历史',
    },
    actions: {
      ...enDashboard.actions,
      addManuscript: '添加书稿',
      loadSampleWorkspace: '载入示例项目与订单',
    },
  },
  it: {
    ...enDashboard,
    navLabel: 'Area Autore',
    kicker: 'Spazio Privato Autore · Sincronizzato in Tempo Reale',
    title: 'Dashboard Autore',
    subtitle:
      'Monitora lo stato dei progetti editoriali, gestisci i manoscritti in revisione e consulta lo storico ordini dei servizi di editing.',
    signInTitle: 'Accedi per aprire la tua Dashboard Autore',
    signInSubtitle:
      'Accedi con il tuo account Google per monitorare l’avanzamento dei manoscritti e consultare lo storico degli ordini.',
    signInButton: 'Accedi con Google',
    signOutButton: 'Esci',
    tabs: {
      overview: 'Stato progetti',
      manuscripts: 'Manoscritti',
      orders: 'Storico ordini',
    },
    actions: {
      ...enDashboard.actions,
      addManuscript: 'Aggiungi manoscritto',
      loadSampleWorkspace: 'Carica progetto e ordine di esempio',
    },
  },
  pt: {
    ...enDashboard,
    navLabel: 'Painel do Autor',
    kicker: 'Espaço Privado do Autor · Sincronizado em Tempo Real',
    title: 'Painel do Autor',
    subtitle:
      'Acompanhe o status dos seus projetos editoriais, gerencie manuscritos para revisão e consulte o histórico de pedidos de edição.',
    signInTitle: 'Entre para acessar o Painel do Autor',
    signInSubtitle:
      'Faça login com sua conta Google para acompanhar projetos, gerenciar manuscritos e visualizar pedidos anteriores.',
    signInButton: 'Entrar com o Google',
    signOutButton: 'Sair',
    tabs: {
      overview: 'Status do projeto',
      manuscripts: 'Manuscritos',
      orders: 'Histórico de pedidos',
    },
    actions: {
      ...enDashboard.actions,
      addManuscript: 'Adicionar manuscrito',
      loadSampleWorkspace: 'Carregar projeto e pedido de exemplo',
    },
  },
  ja: {
    ...enDashboard,
    navLabel: '著者ダッシュボード',
    kicker: '専用著者ワークスペース · リアルタイム同期',
    title: '著者ダッシュボード',
    subtitle:
      '編集プロジェクトの進行状況の確認、原稿とドラフトの管理、編集サービスの注文履歴を一元管理できます。',
    signInTitle: 'ログインして著者ダッシュボードを開く',
    signInSubtitle:
      'Google アカウントでログインすると、編集の進捗管理、原稿登録、過去の注文履歴を確認できます。',
    signInButton: 'Google でログイン',
    signOutButton: 'ログアウト',
    tabs: {
      overview: 'プロジェクト状況',
      manuscripts: '原稿管理',
      orders: '注文履歴',
    },
    actions: {
      ...enDashboard.actions,
      addManuscript: '原稿を追加',
      loadSampleWorkspace: 'サンプル案件と注文を読み込む',
    },
  },
};
