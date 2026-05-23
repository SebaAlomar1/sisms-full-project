/** Seed data for published knowledge base articles (Arabic IT support). */

export type KbArticleSeed = {
  title: string;
  categoryName: string;
  categoryDescription: string;
  problem: string;
  steps: [string, string, string];
};

export function formatKbArticleContent(problem: string, steps: readonly string[]): string {
  return [
    `المشكلة: ${problem}`,
    "",
    "خطوات الحل:",
    `1. ${steps[0]}`,
    `2. ${steps[1]}`,
    `3. ${steps[2]}`,
  ].join("\n");
}

export const KB_ARTICLES_SEED: KbArticleSeed[] = [
  {
    title: "حل مشكلة جهاز الكمبيوتر لا يقلع",
    categoryName: "Hardware – أعطال الأجهزة",
    categoryDescription: "أعطال الأجهزة والمكونات",
    problem: "الجهاز لا يعمل عند الضغط على زر التشغيل وتظهر شاشة سوداء بدون أي استجابة.",
    steps: [
      "التأكد من توصيل كابل الكهرباء وتجربة مقبس آخر.",
      "فصل الرام وإعادة تركيبها بإحكام.",
      "تجربة مزود طاقة آخر أو تحويل الجهاز للصيانة إذا لم يعمل.",
    ],
  },
  {
    title: "حل مشكلة الشاشة الزرقاء المفاجئة",
    categoryName: "System – أخطاء النظام",
    categoryDescription: "أخطاء نظام التشغيل والتعريفات",
    problem: "تظهر شاشة زرقاء ويُعاد تشغيل الجهاز تلقائيًا.",
    steps: [
      "تحديث تعريفات الجهاز من الموقع الرسمي.",
      "فحص القرص الصلب باستخدام أداة فحص الأخطاء.",
      "تشغيل الجهاز في الوضع الآمن وإزالة البرامج المثبتة حديثًا.",
    ],
  },
  {
    title: "المروحة تصدر صوتًا عاليًا",
    categoryName: "Hardware – التبريد",
    categoryDescription: "التبريد والمراوح",
    problem: "صوت مزعج يصدر من المروحة أثناء التشغيل.",
    steps: [
      "تنظيف المروحة من الغبار.",
      "التأكد من تثبيت المروحة بإحكام.",
      "استبدال المروحة إذا استمر الصوت.",
    ],
  },
  {
    title: "الماوس لا يعمل",
    categoryName: "Peripheral – أجهزة الإدخال",
    categoryDescription: "أجهزة الإدخال مثل الماوس",
    problem: "الماوس لا يستجيب أو لا يتحرك.",
    steps: [
      "تجربة منفذ USB آخر.",
      "تحديث تعريف الماوس.",
      "تجربة ماوس آخر للتأكد من المشكلة.",
    ],
  },
  {
    title: "الإنترنت لا يعمل رغم الاتصال",
    categoryName: "Network – الشبكات",
    categoryDescription: "مشاكل الشبكة والإنترنت",
    problem: "الجهاز متصل بالشبكة لكن لا يوجد إنترنت.",
    steps: [
      "إعادة تشغيل الراوتر والجهاز.",
      "التحقق من إعدادات DNS.",
      "تجربة شبكة أخرى.",
    ],
  },
  {
    title: "الطابعة لا تستجيب",
    categoryName: "Peripheral – الطابعات",
    categoryDescription: "الطابعات ومشاكل الطباعة",
    problem: "عند إرسال أمر طباعة لا يحدث شيء.",
    steps: [
      "التأكد من توصيل الطابعة.",
      "إعادة تثبيت تعريف الطابعة.",
      "حذف قائمة الانتظار وإعادة المحاولة.",
    ],
  },
  {
    title: "بطء شديد في تشغيل الجهاز",
    categoryName: "Performance – الأداء",
    categoryDescription: "أداء الجهاز والإقلاع",
    problem: "الجهاز يستغرق وقتًا طويلًا في الإقلاع.",
    steps: [
      "تعطيل برامج بدء التشغيل.",
      "فحص الجهاز من الفيروسات.",
      "ترقية القرص إلى SSD.",
    ],
  },
  {
    title: "الكيبورد لا يكتب بعض الأحرف",
    categoryName: "Peripheral – لوحة المفاتيح",
    categoryDescription: "لوحة المفاتيح",
    problem: "بعض الأزرار لا تعمل.",
    steps: [
      "تنظيف لوحة المفاتيح.",
      "تجربة كيبورد آخر.",
      "تحديث تعريف الكيبورد أو استبداله.",
    ],
  },
  {
    title: "عدم تعرف النظام على الفلاش USB",
    categoryName: "Storage – وسائط التخزين",
    categoryDescription: "وسائط التخزين والأقراص",
    problem: "الفلاش لا يظهر عند إدخاله.",
    steps: [
      "تجربة منفذ USB آخر.",
      "فحص الفلاش على جهاز آخر.",
      "تهيئة الفلاش من إدارة الأقراص.",
    ],
  },
  {
    title: "الصوت لا يعمل",
    categoryName: "Audio – الصوت",
    categoryDescription: "الصوت والسماعات",
    problem: "لا يوجد صوت رغم توصيل السماعات.",
    steps: [
      "التأكد من عدم كتم الصوت.",
      "تحديث تعريف الصوت.",
      "تجربة سماعات أو منفذ آخر.",
    ],
  },
];
