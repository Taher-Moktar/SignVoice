import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  fr: {
    translation: {
      nav: {
        home: 'Accueil',
        demo: 'Démonstration',
        impact: 'Impact',
        mission: 'Notre Mission',
        about: 'À propos',
        try: 'Essayer maintenant'
      },
      hero: {
        badge: 'Intelligence Artificielle · Temps Réel',
        title1: 'Brisez la barrière',
        title2: 'du silence',
        desc: 'SignVoice traduit instantanément la langue des signes en texte et en parole. Pointez votre caméra vers une personne sourde et comprenez-la en temps réel.',
        cta: 'Lancer la démonstration',
        learn: 'En savoir plus',
        accuracy: 'Précision',
        realtime: 'Temps réel',
        languages: 'Langues'
      },
      stats: {
        deaf: 'personnes sourdes dans le monde',
        accuracy: 'précision du modèle IA',
        realtime: 'détection en temps réel',
        signs: 'signes reconnus'
      },
      demo: {
        title: 'Démonstration en direct',
        subtitle: 'Pointez la caméra vers une personne effectuant des signes ASL',
        start: 'Démarrer la détection',
        stop: 'Arrêter',
        detected: 'Lettre détectée',
        confidence: 'Confiance',
        word: 'Texte traduit',
        add: 'Ajouter',
        speak: 'Lire à voix haute',
        copy: 'Copier',
        whatsapp: 'Envoyer',
        clear: 'Effacer',
        tips: 'Conseils',
        tip1: 'Bon éclairage',
        tip2: 'Main au centre',
        tip3: 'Fond uni',
        tip4: 'Tenez le geste 2-3 secondes',
        hand: 'Main détectée',
        searching: 'Recherche de main...',
        inactive: 'Inactif',
        top3: 'Meilleures prédictions',
        history: 'Historique',
        placeholder: 'Le texte traduit apparaîtra ici...'
      },
      impact: {
        title: 'Un problème mondial',
        subtitle: 'La surdité touche des millions de personnes à travers le monde',
        card1title: 'Isolement social',
        card1desc: 'Les personnes sourdes font face à des barrières de communication quotidiennes qui limitent leur accès à l\'éducation, l\'emploi et la vie sociale.',
        card2title: 'Manque d\'interprètes',
        card2desc: 'Il existe une pénurie mondiale d\'interprètes en langue des signes, rendant la communication difficile dans les situations d\'urgence.',
        card3title: 'Notre solution',
        card3desc: 'SignVoice utilise l\'IA pour combler ce fossé, offrant une traduction instantanée accessible à tous, partout et à tout moment.',
        quote: '"La technologie peut briser les barrières que la société a érigées"'
      },
      mission: {
        title: 'Notre Mission',
        subtitle: 'Rendre la communication accessible à tous',
        how: 'Comment ça marche',
        step1: 'Pointez la caméra',
        step1desc: 'Dirigez votre téléphone ou webcam vers la personne sourde',
        step2: 'L\'IA analyse',
        step2desc: 'Notre modèle EfficientNet reconnaît les signes avec 98.44% de précision',
        step3: 'Traduction instantanée',
        step3desc: 'Le texte apparaît et est lu à voix haute automatiquement',
        step4: 'Partagez',
        step4desc: 'Copiez ou envoyez le texte traduit via WhatsApp'
      },
      about: {
        title: 'À propos de SignVoice',
        subtitle: 'Un projet académique au service de l\'inclusion',
        school: 'École Nationale d\'Electronique et des Télécommunications de Sfax',
        year: 'Année universitaire 2024/2025',
        student: 'Étudiant Ingénieur',
        supervisor: 'Encadrante',
        tech: 'Technologies utilisées',
        accuracy: 'Précision de validation',
        dataset: 'Images d\'entraînement',
        signs: 'Signes reconnus',
        model: 'Architecture'
      }
    }
  },
  en: {
    translation: {
      nav: {
        home: 'Home',
        demo: 'Demo',
        impact: 'Impact',
        mission: 'Our Mission',
        about: 'About',
        try: 'Try now'
      },
      hero: {
        badge: 'Artificial Intelligence · Real Time',
        title1: 'Break the barrier',
        title2: 'of silence',
        desc: 'SignVoice instantly translates sign language into text and speech. Point your camera at a deaf person and understand them in real time.',
        cta: 'Launch demo',
        learn: 'Learn more',
        accuracy: 'Accuracy',
        realtime: 'Real time',
        languages: 'Languages'
      },
      stats: {
        deaf: 'deaf people worldwide',
        accuracy: 'AI model accuracy',
        realtime: 'real-time detection',
        signs: 'recognized signs'
      },
      demo: {
        title: 'Live Demo',
        subtitle: 'Point the camera at a person making ASL signs',
        start: 'Start detection',
        stop: 'Stop',
        detected: 'Detected letter',
        confidence: 'Confidence',
        word: 'Translated text',
        add: 'Add',
        speak: 'Read aloud',
        copy: 'Copy',
        whatsapp: 'Send',
        clear: 'Clear',
        tips: 'Tips',
        tip1: 'Good lighting',
        tip2: 'Hand centered',
        tip3: 'Plain background',
        tip4: 'Hold gesture 2-3 seconds',
        hand: 'Hand detected',
        searching: 'Searching for hand...',
        inactive: 'Inactive',
        top3: 'Top predictions',
        history: 'History',
        placeholder: 'Translated text will appear here...'
      },
      impact: {
        title: 'A Global Issue',
        subtitle: 'Deafness affects millions of people worldwide',
        card1title: 'Social Isolation',
        card1desc: 'Deaf people face daily communication barriers that limit their access to education, employment and social life.',
        card2title: 'Lack of Interpreters',
        card2desc: 'There is a global shortage of sign language interpreters, making communication difficult in emergency situations.',
        card3title: 'Our Solution',
        card3desc: 'SignVoice uses AI to bridge this gap, offering instant translation accessible to everyone, everywhere.',
        quote: '"Technology can break the barriers that society has erected"'
      },
      mission: {
        title: 'Our Mission',
        subtitle: 'Making communication accessible to everyone',
        how: 'How it works',
        step1: 'Point the camera',
        step1desc: 'Direct your phone or webcam at the deaf person',
        step2: 'AI analyzes',
        step2desc: 'Our EfficientNet model recognizes signs with 98.44% accuracy',
        step3: 'Instant translation',
        step3desc: 'Text appears and is read aloud automatically',
        step4: 'Share',
        step4desc: 'Copy or send translated text via WhatsApp'
      },
      about: {
        title: 'About SignVoice',
        subtitle: 'An academic project for inclusion',
        school: 'National School of Electronics and Telecommunications of Sfax',
        year: 'Academic year 2024/2025',
        student: 'Engineering Student',
        supervisor: 'Supervisor',
        tech: 'Technologies used',
        accuracy: 'Validation accuracy',
        dataset: 'Training images',
        signs: 'Recognized signs',
        model: 'Architecture'
      }
    }
  },
  ar: {
    translation: {
      nav: {
        home: 'الرئيسية',
        demo: 'العرض التجريبي',
        impact: 'التأثير',
        mission: 'مهمتنا',
        about: 'حول',
        try: 'جرب الآن'
      },
      hero: {
        badge: 'ذكاء اصطناعي · وقت فعلي',
        title1: 'اكسر حاجز',
        title2: 'الصمت',
        desc: 'يترجم SignVoice لغة الإشارة فوراً إلى نص وكلام. وجّه الكاميرا نحو شخص أصم وافهمه في الوقت الفعلي.',
        cta: 'ابدأ العرض التجريبي',
        learn: 'اعرف المزيد',
        accuracy: 'الدقة',
        realtime: 'وقت فعلي',
        languages: 'لغات'
      },
      stats: {
        deaf: 'شخص أصم حول العالم',
        accuracy: 'دقة نموذج الذكاء الاصطناعي',
        realtime: 'كشف في الوقت الفعلي',
        signs: 'إشارة معترف بها'
      },
      demo: {
        title: 'عرض مباشر',
        subtitle: 'وجّه الكاميرا نحو شخص يؤدي إشارات ASL',
        start: 'بدء الكشف',
        stop: 'إيقاف',
        detected: 'الحرف المكتشف',
        confidence: 'الثقة',
        word: 'النص المترجم',
        add: 'إضافة',
        speak: 'قراءة بصوت عالٍ',
        copy: 'نسخ',
        whatsapp: 'إرسال',
        clear: 'مسح',
        tips: 'نصائح',
        tip1: 'إضاءة جيدة',
        tip2: 'اليد في المركز',
        tip3: 'خلفية بسيطة',
        tip4: 'أمسك الإشارة 2-3 ثواني',
        hand: 'تم اكتشاف اليد',
        searching: 'جارٍ البحث عن اليد...',
        inactive: 'غير نشط',
        top3: 'أفضل التنبؤات',
        history: 'السجل',
        placeholder: 'سيظهر النص المترجم هنا...'
      },
      impact: {
        title: 'مشكلة عالمية',
        subtitle: 'يؤثر الصمم على ملايين الأشخاص حول العالم',
        card1title: 'العزلة الاجتماعية',
        card1desc: 'يواجه الصم حواجز تواصل يومية تحد من وصولهم إلى التعليم والعمل والحياة الاجتماعية.',
        card2title: 'نقص المترجمين',
        card2desc: 'هناك نقص عالمي في مترجمي لغة الإشارة مما يجعل التواصل صعباً في حالات الطوارئ.',
        card3title: 'حلنا',
        card3desc: 'يستخدم SignVoice الذكاء الاصطناعي لسد هذه الفجوة وتقديم ترجمة فورية متاحة للجميع.',
        quote: '"التكنولوجيا يمكنها كسر الحواجز التي أقامها المجتمع"'
      },
      mission: {
        title: 'مهمتنا',
        subtitle: 'جعل التواصل متاحاً للجميع',
        how: 'كيف يعمل',
        step1: 'وجّه الكاميرا',
        step1desc: 'وجّه هاتفك أو كاميرا الويب نحو الشخص الأصم',
        step2: 'يحلل الذكاء الاصطناعي',
        step2desc: 'يتعرف نموذجنا EfficientNet على الإشارات بدقة 98.44%',
        step3: 'ترجمة فورية',
        step3desc: 'يظهر النص ويُقرأ بصوت عالٍ تلقائياً',
        step4: 'شارك',
        step4desc: 'انسخ أو أرسل النص المترجم عبر واتساب'
      },
      about: {
        title: 'حول SignVoice',
        subtitle: 'مشروع أكاديمي لخدمة الإدماج',
        school: 'المدرسة الوطنية للإلكترونيك والاتصالات بصفاقس',
        year: 'السنة الجامعية 2024/2025',
        student: 'طالب هندسة',
        supervisor: 'المشرفة',
        tech: 'التقنيات المستخدمة',
        accuracy: 'دقة التحقق',
        dataset: 'صور التدريب',
        signs: 'إشارات معترف بها',
        model: 'البنية المعمارية'
      }
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'fr',
    fallbackLng: 'fr',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;