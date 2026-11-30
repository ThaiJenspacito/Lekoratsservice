import type { Locale, NewsletterDictionary } from './types';

export const newsletterTranslations: Record<Locale, NewsletterDictionary> = {
  en: {
    kicker: 'Studio Dispatch · Books & Workshops',
    title: 'Stay ahead of new book releases & editing workshops',
    subtitle:
      'A calm, reader-first note sent once or twice a month with advance book announcements, signed edition drops, and early registration for upcoming book editing courses.',
    cadenceNote: '1–2 thoughtful dispatches per month · Unsubscribe in one click',
    highlights: [
      'Early announcements and first-chapter previews for new novels, coloring books, and adult comics',
      'Priority dates and syllabus updates for practical book editing workshops and live cohorts',
      'Occasional craft notes on revision, audiobook recording, and publishing preparation',
    ],
    topicsLabel: 'What would you like to receive?',
    topics: {
      bookReleases: {
        label: 'New Book Releases',
        description: 'Launch alerts, reading samples, and signed print editions',
      },
      editingWorkshops: {
        label: 'Editing Workshops & Courses',
        description: 'New cohort dates, live studio Q&As, and editorial craft guides',
      },
    },
    firstNameLabel: 'First name (optional)',
    firstNamePlaceholder: 'e.g. Clara',
    emailLabel: 'Email address',
    emailPlaceholder: 'you@example.com',
    consentLabel:
      'Yes, I would like to receive email updates from Richard Pastor on the selected topics. I can unsubscribe at any time.',
    submitCta: 'Join the Studio Dispatch',
    submittingLabel: 'Registering…',
    privacyNote: 'Your address is never sold or shared with third parties.',
    errors: {
      emailInvalid: 'Please enter a valid email address.',
      topicsRequired: 'Please select at least one topic.',
      consentRequired: 'Please confirm your permission to receive email updates.',
      serverError: 'Something went wrong while registering. Please try again.',
    },
    successTitle: 'You’re on the list',
    successBody:
      'Thank you for subscribing. We have registered your address for future dispatches from Richard Pastor’s editorial studio.',
    selectedTopicsLabel: 'Subscribed updates',
    resetButton: 'Register another email address',
  },
  de: {
    kicker: 'Studio-Brief · Bücher & Workshops',
    title: 'Keine Neuerscheinung und keinen Lektorats-Workshop verpassen',
    subtitle:
      'Ein ruhiger, werbefreier Rundbrief ein- bis zweimal pro Monat — mit Vorankündigungen zu neuen Büchern, signierten Editionen und frühen Terminen für kommende Lektorats-Lehrgänge.',
    cadenceNote: '1–2 kuratierte Ausgaben pro Monat · Jederzeit mit einem Klick abmeldbar',
    highlights: [
      'Vorab-Infos und exklusive Leseproben zu neuen Romanen, pädagogischen Malbüchern und Comics für Erwachsene',
      'Frühbucher-Termine und Programm-Updates für Lektorats-Workshops und betreute Lehrgänge',
      'Kompakte Werkstatt-Notizen zu Textarbeit, Hörbuch-Produktion und Buchveröffentlichung',
    ],
    topicsLabel: 'Worüber möchten Sie informiert werden?',
    topics: {
      bookReleases: {
        label: 'Neue Buchveröffentlichungen',
        description: 'Neuerscheinungen, Leseproben und signierte Ausgaben',
      },
      editingWorkshops: {
        label: 'Lektorats-Workshops & Lehrgänge',
        description: 'Neue Kursstarts, Live-Werkstätten und Praxis-Impulse',
      },
    },
    firstNameLabel: 'Vorname (optional)',
    firstNamePlaceholder: 'z. B. Hannah',
    emailLabel: 'E-Mail-Adresse',
    emailPlaceholder: 'name@beispiel.de',
    consentLabel:
      'Ja, ich möchte E-Mail-Updates von Richard Pastor zu den gewählten Themen erhalten. Eine Abmeldung ist jederzeit möglich.',
    submitCta: 'Für den Studio-Brief anmelden',
    submittingLabel: 'Wird eingetragen…',
    privacyNote: 'Ihre E-Mail-Adresse wird niemals an Dritte weitergegeben.',
    errors: {
      emailInvalid: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
      topicsRequired: 'Bitte wählen Sie mindestens ein Thema aus.',
      consentRequired: 'Bitte bestätigen Sie Ihr Einverständnis für den E-Mail-Versand.',
      serverError: 'Die Anmeldung konnte gerade nicht gespeichert werden. Bitte versuchen Sie es erneut.',
    },
    successTitle: 'Vielen Dank — Sie sind dabei',
    successBody:
      'Ihre Anmeldung wurde vermerkt. Künftige Neuerscheinungen und Workshop-Termine von Richard Pastor erreichen Sie direkt in Ihrem Postfach.',
    selectedTopicsLabel: 'Gewählte Themen',
    resetButton: 'Weitere Adresse eintragen',
  },
  th: {
    kicker: 'จดหมายข่าวสตูดิโอ · หนังสือและเวิร์กช็อป',
    title: 'รับข่าวสารหนังสือออกใหม่และเวิร์กช็อปงานบรรณาธิการก่อนใคร',
    subtitle:
      'จดหมายข่าวที่เรียบง่ายและมีคุณภาพ ส่งเดือนละ 1–2 ครั้ง พร้อมประกาศหนังสือใหม่ ฉบับพร้อมลายเซ็น และกำหนดการเวิร์กช็อปการตรวจแก้ต้นฉบับ',
    cadenceNote: 'ส่งเพียง 1–2 ครั้งต่อเดือน · ยกเลิกได้ทุกเมื่อในคลิกเดียว',
    highlights: [
      'แจ้งเตือนหนังสือใหม่และตัวอย่างบทแรกสำหรับนิยาย สมุดระบายสีเด็ก และกราฟิกโนเวล',
      'สิทธิ์จองรอบเวิร์กช็อปและหลักสูตรบรรณาธิการรุ่นใหม่ก่อนเปิดรับทั่วไป',
      'บันทึกการทำงานเบื้องหลังเรื่องการตรวจแก้ต้นฉบับและการผลิตหนังสือเสียง',
    ],
    topicsLabel: 'หัวข้อที่คุณต้องการรับข่าวสาร',
    topics: {
      bookReleases: {
        label: 'หนังสือออกใหม่',
        description: 'กำหนดวางจำหน่าย ตัวอย่างบทอ่าน และฉบับพิเศษพร้อมลายเซ็น',
      },
      editingWorkshops: {
        label: 'เวิร์กช็อปและคอร์สบรรณาธิการ',
        description: 'รอบเรียนใหม่ เซสชันถาม-ตอบสด และคู่มือการปรับแก้ต้นฉบับ',
      },
    },
    firstNameLabel: 'ชื่อ (ไม่บังคับ)',
    firstNamePlaceholder: 'เช่น นิดา',
    emailLabel: 'อีเมล',
    emailPlaceholder: 'you@example.com',
    consentLabel:
      'ยินยอมรับข่าวสารทางอีเมลจาก Richard Pastor ในหัวข้อที่เลือก โดยสามารถยกเลิกได้ทุกเมื่อ',
    submitCta: 'สมัครรับจดหมายข่าว',
    submittingLabel: 'กำลังบันทึก…',
    privacyNote: 'เราไม่ขายหรือส่งต่ออีเมลของคุณให้บุคคลภายนอก',
    errors: {
      emailInvalid: 'กรุณากรอกอีเมลให้ถูกต้อง',
      topicsRequired: 'กรุณาเลือกอย่างน้อย 1 หัวข้อ',
      consentRequired: 'กรุณายืนยันความยินยอมในการรับข่าวสาร',
      serverError: 'เกิดข้อผิดพลาดในการลงทะเบียน กรุณาลองใหม่อีกครั้ง',
    },
    successTitle: 'ลงทะเบียนเรียบร้อยแล้ว',
    successBody:
      'ขอบคุณที่ติดตาม เราได้บันทึกอีเมลของคุณสำหรับข่าวสารหนังสือใหม่และเวิร์กช็อปจากสตูดิโอ Richard Pastor แล้ว',
    selectedTopicsLabel: 'หัวข้อที่เลือก',
    resetButton: 'ลงทะเบียนอีเมลอื่นเพิ่มเติม',
  },
  es: {
    kicker: 'Boletín del Estudio · Libros y Talleres',
    title: 'Recibe novedades sobre nuevos libros y talleres de edición',
    subtitle:
      'Una carta breve y cuidada una o dos veces al mes con próximos lanzamientos, ediciones firmadas y acceso anticipado a talleres y cursos de corrección editorial.',
    cadenceNote: '1–2 envíos al mes · Baja en un solo clic',
    highlights: [
      'Avisos anticipados y primeros capítulos de novelas, libros educativos para colorear y cómics para adultos',
      'Fechas prioritarias y temarios de talleres prácticos de edición y corrección de estilo',
      'Notas breves de oficio sobre revisión literaria, audiolibros y publicación',
    ],
    topicsLabel: '¿Sobre qué temas deseas recibir avisos?',
    topics: {
      bookReleases: {
        label: 'Nuevos lanzamientos de libros',
        description: 'Estrenos, muestras de lectura y ediciones firmadas',
      },
      editingWorkshops: {
        label: 'Talleres y cursos de edición',
        description: 'Nuevas convocatorias, sesiones en directo y guías prácticas',
      },
    },
    firstNameLabel: 'Nombre (opcional)',
    firstNamePlaceholder: 'p. ej. Elena',
    emailLabel: 'Correo electrónico',
    emailPlaceholder: 'tu@ejemplo.com',
    consentLabel:
      'Sí, deseo recibir correos de Richard Pastor sobre los temas seleccionados. Puedo darme de baja en cualquier momento.',
    submitCta: 'Suscribirme al boletín',
    submittingLabel: 'Registrando…',
    privacyNote: 'Tu correo nunca se vende ni se comparte con terceros.',
    errors: {
      emailInvalid: 'Por favor, introduce un correo electrónico válido.',
      topicsRequired: 'Por favor, selecciona al menos un tema.',
      consentRequired: 'Por favor, confirma tu consentimiento para recibir actualizaciones.',
      serverError: 'No se pudo completar el registro. Inténtalo de nuevo.',
    },
    successTitle: 'Suscripción confirmada',
    successBody:
      'Gracias por unirte. Hemos registrado tu correo para los próximos avisos de libros y talleres de Richard Pastor.',
    selectedTopicsLabel: 'Temas seleccionados',
    resetButton: 'Registrar otro correo electrónico',
  },
  fr: {
    kicker: 'Lettre du Studio · Livres & Ateliers',
    title: 'Suivez les nouvelles parutions et ateliers d’édition',
    subtitle:
      'Une lettre sobre envoyée une à deux fois par mois : annonces de nouveaux livres, éditions signées et inscriptions prioritaires aux ateliers et formations de correction éditoriale.',
    cadenceNote: '1 à 2 envois par mois · Désinscription en un clic',
    highlights: [
      'Avant-premières et extraits de romans, livres de coloriage pédagogiques et bandes dessinées adultes',
      'Dates prioritaires et programmes des ateliers d’édition et formations pratiques',
      'Notes d’atelier sur la révision stylistique, les livres audio et l’édition',
    ],
    topicsLabel: 'Quels sujets souhaitez-vous recevoir ?',
    topics: {
      bookReleases: {
        label: 'Nouvelles parutions',
        description: 'Sorties de livres, extraits et exemplaires dédicacés',
      },
      editingWorkshops: {
        label: 'Ateliers & formations d’édition',
        description: 'Nouvelles sessions, ateliers en direct et ressources pratiques',
      },
    },
    firstNameLabel: 'Prénom (facultatif)',
    firstNamePlaceholder: 'ex. Camille',
    emailLabel: 'Adresse e-mail',
    emailPlaceholder: 'vous@exemple.fr',
    consentLabel:
      'Oui, je souhaite recevoir les actualités par e-mail de Richard Pastor sur les thèmes choisis. Désinscription possible à tout moment.',
    submitCta: 'Rejoindre la lettre du studio',
    submittingLabel: 'Inscription…',
    privacyNote: 'Votre adresse n’est jamais revendue ni transmise à des tiers.',
    errors: {
      emailInvalid: 'Veuillez saisir une adresse e-mail valide.',
      topicsRequired: 'Veuillez sélectionner au moins un thème.',
      consentRequired: 'Veuillez confirmer votre accord pour recevoir nos e-mails.',
      serverError: 'Une erreur est survenue lors de l’inscription. Veuillez réessayer.',
    },
    successTitle: 'Vous êtes inscrit(e)',
    successBody:
      'Merci pour votre inscription. Votre adresse est bien enregistrée pour les prochaines nouvelles du studio Richard Pastor.',
    selectedTopicsLabel: 'Thèmes choisis',
    resetButton: 'Inscrire une autre adresse',
  },
  ru: {
    kicker: 'Письма студии · Книги и практикумы',
    title: 'Узнавайте первыми о новых книгах и курсах редактуры',
    subtitle:
      'Спокойная рассылка один-два раза в месяц: анонсы новых изданий, подписанные экземпляры и ранний доступ к практикумам и курсам литературного редактирования.',
    cadenceNote: '1–2 письма в месяц · Отписка в один клик',
    highlights: [
      'Ранние анонсы и отрывки новых романов, обучающих раскрасок для детей и комиксов для взрослых',
      'Даты новых потоков курсов редактуры и живых редакторских мастерских',
      'Заметки о работе над текстом, записи аудиокниг и подготовке к изданию',
    ],
    topicsLabel: 'Какие обновления вы хотите получать?',
    topics: {
      bookReleases: {
        label: 'Выход новых книг',
        description: 'Анонсы, ознакомительные фрагменты и подписанные издания',
      },
      editingWorkshops: {
        label: 'Курсы и практикумы редактуры',
        description: 'Новые наборы, прямые разборы и методические материалы',
      },
    },
    firstNameLabel: 'Имя (необязательно)',
    firstNamePlaceholder: 'например, Анна',
    emailLabel: 'Электронная почта',
    emailPlaceholder: 'you@example.com',
    consentLabel:
      'Да, я хочу получать письма от Richard Pastor по выбранным темам. Отписаться можно в любой момент.',
    submitCta: 'Подписаться на рассылку',
    submittingLabel: 'Сохраняем…',
    privacyNote: 'Ваш адрес никогда не передается и не продается третьим лицам.',
    errors: {
      emailInvalid: 'Пожалуйста, введите корректный адрес электронной почты.',
      topicsRequired: 'Пожалуйста, выберите хотя бы одну тему.',
      consentRequired: 'Пожалуйста, подтвердите согласие на получение писем.',
      serverError: 'Не удалось завершить подписку. Попробуйте ещё раз.',
    },
    successTitle: 'Подписка оформлена',
    successBody:
      'Спасибо! Ваш адрес добавлен в рассылку студии Richard Pastor для будущих анонсов книг и практикумов.',
    selectedTopicsLabel: 'Выбранные темы',
    resetButton: 'Указать другой адрес',
  },
  zh: {
    kicker: '工作室通讯 · 新书与编辑工作坊',
    title: '第一时间获取新书发布与编辑课程通知',
    subtitle:
      '每月仅发送 1–2 封精选通讯，分享即将出版的新书动态、签名版发售以及实用书稿编辑工作坊的早鸟名额。',
    cadenceNote: '每月 1–2 封精选邮件 · 随时一键退订',
    highlights: [
      '抢先了解小说、儿童教育涂色书与成人图像小说的新书发布与试读章节',
      '优先获取书稿编辑工作坊与直播课程的开班时间与课程大纲',
      '不定期分享文本润色、真人有声书录制与出版筹备手记',
    ],
    topicsLabel: '您希望订阅哪些内容？',
    topics: {
      bookReleases: {
        label: '新书发布动态',
        description: '新书预告、试读样章与限量签名版',
      },
      editingWorkshops: {
        label: '编辑工作坊与课程',
        description: '新班开课通知、直播答疑与编辑实务指南',
      },
    },
    firstNameLabel: '名字（选填）',
    firstNamePlaceholder: '例如：林然',
    emailLabel: '电子邮箱',
    emailPlaceholder: 'you@example.com',
    consentLabel:
      '我同意接收来自 Richard Pastor 关于所选主题的邮件更新，并可随时取消订阅。',
    submitCta: '订阅工作室通讯',
    submittingLabel: '正在提交…',
    privacyNote: '我们绝不向第三方出售或共享您的电子邮箱。',
    errors: {
      emailInvalid: '请输入有效的电子邮箱地址。',
      topicsRequired: '请至少选择一个订阅主题。',
      consentRequired: '请勾选同意接收邮件更新。',
      serverError: '提交时出现问题，请稍后重试。',
    },
    successTitle: '订阅成功',
    successBody:
      '感谢您的订阅！您的邮箱已加入 Richard Pastor 工作室的新书与编辑工作坊通知列表。',
    selectedTopicsLabel: '已选主题',
    resetButton: '登记其他邮箱',
  },
  it: {
    kicker: 'Lettera dello Studio · Libri e Workshop',
    title: 'Rimani aggiornato su nuove uscite e workshop di editing',
    subtitle:
      'Una newsletter sobria inviata una o due volte al mese con anticipazioni sui nuovi libri, edizioni firmate e iscrizioni prioritarie ai corsi di editing editoriale.',
    cadenceNote: '1–2 invii al mese · Disiscrizione in un clic',
    highlights: [
      'Anteprime e primi capitoli di romanzi, libri educativi da colorare e graphic novel per adulti',
      'Date prioritarie e programmi dei workshop pratici di editing e revisione',
      'Note di mestiere su revisione del testo, audiolibri e preparazione editoriale',
    ],
    topicsLabel: 'Quali aggiornamenti desideri ricevere?',
    topics: {
      bookReleases: {
        label: 'Nuove uscite editoriali',
        description: 'Lanci, estratti di lettura ed edizioni firmate',
      },
      editingWorkshops: {
        label: 'Workshop e corsi di editing',
        description: 'Nuove edizioni, sessioni dal vivo e guide pratiche',
      },
    },
    firstNameLabel: 'Nome (facoltativo)',
    firstNamePlaceholder: 'es. Giulia',
    emailLabel: 'Indirizzo email',
    emailPlaceholder: 'tu@esempio.it',
    consentLabel:
      'Sì, desidero ricevere aggiornamenti email da Richard Pastor sui temi selezionati. Posso disiscrivermi in qualsiasi momento.',
    submitCta: 'Iscriviti alla newsletter',
    submittingLabel: 'Registrazione…',
    privacyNote: 'Il tuo indirizzo non viene mai venduto né condiviso con terzi.',
    errors: {
      emailInvalid: 'Inserisci un indirizzo email valido.',
      topicsRequired: 'Seleziona almeno un argomento.',
      consentRequired: 'Conferma il consenso per ricevere gli aggiornamenti.',
      serverError: 'Si è verificato un errore durante l’iscrizione. Riprova.',
    },
    successTitle: 'Iscrizione completata',
    successBody:
      'Grazie per esserti iscritto. Il tuo indirizzo è stato registrato per i prossimi aggiornamenti dello studio di Richard Pastor.',
    selectedTopicsLabel: 'Argomenti selezionati',
    resetButton: 'Registra un altro indirizzo',
  },
  pt: {
    kicker: 'Carta do Estúdio · Livros e Workshops',
    title: 'Receba novidades sobre lançamentos de livros e workshops de edição',
    subtitle:
      'Uma newsletter tranquila enviada uma ou duas vezes por mês com anúncios de novos livros, edições autografadas e inscrições antecipadas para cursos de edição.',
    cadenceNote: '1–2 envios por mês · Cancele com um clique',
    highlights: [
      'Avisos antecipados e amostras de leitura de novos romances, livros de colorir educativos e HQs adultas',
      'Datas prioritárias e programas dos workshops práticos de preparação e revisão editorial',
      'Notas breves de ofício sobre revisão, produção de audiolivros e publicação',
    ],
    topicsLabel: 'Sobre quais temas deseja receber novidades?',
    topics: {
      bookReleases: {
        label: 'Novos lançamentos de livros',
        description: 'Lançamentos, trechos de leitura e edições autografadas',
      },
      editingWorkshops: {
        label: 'Workshops e cursos de edição',
        description: 'Novas turmas, encontros ao vivo e guias práticos',
      },
    },
    firstNameLabel: 'Nome (opcional)',
    firstNamePlaceholder: 'ex. Sofia',
    emailLabel: 'Endereço de e-mail',
    emailPlaceholder: 'voce@exemplo.com',
    consentLabel:
      'Sim, desejo receber atualizações por e-mail de Richard Pastor sobre os temas escolhidos. Posso cancelar a qualquer momento.',
    submitCta: 'Assinar a newsletter',
    submittingLabel: 'Registrando…',
    privacyNote: 'Seu e-mail nunca é vendido nem compartilhado com terceiros.',
    errors: {
      emailInvalid: 'Por favor, informe um endereço de e-mail válido.',
      topicsRequired: 'Por favor, selecione pelo menos um tema.',
      consentRequired: 'Por favor, confirme seu consentimento para receber atualizações.',
      serverError: 'Não foi possível concluir o cadastro. Tente novamente.',
    },
    successTitle: 'Inscrição confirmada',
    successBody:
      'Obrigado por assinar. Seu e-mail foi registrado para as próximas novidades de livros e workshops do estúdio Richard Pastor.',
    selectedTopicsLabel: 'Temas escolhidos',
    resetButton: 'Cadastrar outro e-mail',
  },
  ja: {
    kicker: 'スタジオ通信 · 新刊・編集ワークショップ',
    title: '新刊情報と編集ワークショップの最新案内を受け取る',
    subtitle:
      '月に1〜2回、落ち着いたペースで新刊のお知らせ、サイン本のご案内、実践的な編集講座・ワークショップの先行募集をお届けします。',
    cadenceNote: '月1〜2回配信 · いつでもワンクリックで解除可能',
    highlights: [
      '小説、子ども向け教育塗り絵、大人向けグラフィックノベルの新刊情報と試し読み',
      '実践的な校正・編集ワークショップおよびオンライン講座の先行日程案内',
      '推敲のヒント、プロの肉声オーディオブック制作、出版準備のスタジオノート',
    ],
    topicsLabel: '受け取りたいトピックを選択してください',
    topics: {
      bookReleases: {
        label: '新刊リリース情報',
        description: '発売案内、試し読み抜粋、サイン入り特別版',
      },
      editingWorkshops: {
        label: '編集ワークショップ・講座',
        description: '新規開講日程、ライブQ&A、編集実務ガイド',
      },
    },
    firstNameLabel: 'お名前（任意）',
    firstNamePlaceholder: '例：美咲',
    emailLabel: 'メールアドレス',
    emailPlaceholder: 'you@example.com',
    consentLabel:
      '選択したトピックについて Richard Pastor からメール案内を受け取ることに同意します（いつでも解除可能です）。',
    submitCta: 'スタジオ通信に登録する',
    submittingLabel: '登録中…',
    privacyNote: 'メールアドレスを第三者へ販売・共有することは一切ありません。',
    errors: {
      emailInvalid: '有効なメールアドレスを入力してください。',
      topicsRequired: '少なくとも1つのトピックを選択してください。',
      consentRequired: 'メール配信への同意にチェックを入れてください。',
      serverError: '登録処理中にエラーが発生しました。もう一度お試しください。',
    },
    successTitle: 'ご登録ありがとうございます',
    successBody:
      'メールアドレスを登録しました。Richard Pastor スタジオからの新刊および編集ワークショップのご案内をお届けします。',
    selectedTopicsLabel: '登録トピック',
    resetButton: '別のメールアドレスを登録する',
  },
};
