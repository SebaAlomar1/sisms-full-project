# بلاغ (Balagh) — الشرح الشامل للمشروع

> **آخر تحديث:** يعكس هذه الوثيقة الحالة الفعلية للكود في المستودع (Frontend + Backend + قاعدة البيانات).  
> **لغة الوثيقة:** عربية مع مصطلحات تقنية إنجليزية بين قوسين حيث يلزم.

---

## فهرس المحتويات

1. [مقدمة وهوية المنصة](#1-مقدمة-وهوية-المنصة)
2. [الأدوار وصلاحيات الوصول (RBAC)](#2-الأدوار-وصلاحيات-الوصول-rbac)
3. [الواجهة العامة — قبل تسجيل الدخول](#3-الواجهة-العامة--قبل-تسجيل-الدخول)
4. [واجهة المستخدم / المواطن (EMPLOYEE)](#4-واجهة-المستخدم--المواطن-employee)
5. [واجهة الجهة المعنية (TECHNICIAN)](#5-واجهة-الجهة-المعنية-technician)
6. [واجهة الموظف / الإدارة (ADMIN)](#6-واجهة-الموظف--الإدارة-admin)
7. [الصفحات والمكوّنات المشتركة](#7-الصفحات-والمكوّنات-المشتركة)
8. [الأقسام والفئات](#8-الأقسام-والفئات)
9. [آلية عمل النظام — سير العمل الكامل](#9-آلية-عمل-النظام--سير-العمل-الكامل)
10. [الواجهة الخلفية (Backend)](#10-الواجهة-الخلفية-backend)
11. [قاعدة البيانات (Prisma / PostgreSQL)](#11-قاعدة-البيانات-prisma--postgresql)
12. [التقنيات المستخدمة](#12-التقنيات-المستخدمة)
13. [الاختبارات وضمان الجودة](#13-الاختبارات-وضمان-الجودة)
14. [التشغيل المحلي والحسابات التجريبية](#14-التشغيل-المحلي-والحسابات-التجريبية)
15. [ملحق: خريطة هيكل المشروع](#15-ملحق-خريطة-هيكل-المشروع)

---

## 1. مقدمة وهوية المنصة

### 1.1 ما هي بلاغ؟

**بلاغ (Balagh)** منصة رقمية لاستقبال **البلاغات العامة والطوارئ**، وتوجيهها عبر موظف اعتماد إلى **جهة معنية** منفذة، مع تتبع الحالة، واتفاقيات مستوى الخدمة (SLA)، وتدقيق (Audit)، وتحليلات إدارية.

### 1.2 الجمهور المستهدف

| الفئة | الدور في النظام |
|--------|------------------|
| مواطن / مستخدم | إرسال بلاغ ومتابعته |
| موظف اعتماد | مراجعة البلاغ واختيار الجهة المعنية |
| جهة معنية | تنفيذ الإجراءات الميدانية وتحديث الحالة والإغلاق |
| مسؤول نظام | إدارة المستخدمين، SLA، KB، التدقيق، التحليلات |

### 1.3 هيكل المستودع (Monorepo)

المشروع workspace واحد يضم حزمتين رئيسيتين:

| المسار | الوصف |
|--------|--------|
| `frontend/` | تطبيق React (SPA) — المنفذ على المنفذ `5173` في التطوير |
| `backend/` | API Express + Prisma — المنفذ `4000` |
| `e2e/` | اختبارات Playwright |
| `docs/` | توثيق (هذا الملف) |

**سكربتات الجذر** (`package.json`):

| الأمر | الغرض |
|--------|--------|
| `npm run dev:frontend` | تشغيل Vite |
| `npm run dev:backend` | تشغيل API مع `tsx watch` |
| `npm run build` | بناء الحزمتين |
| `npm run lint` | ESLint + typecheck للواجهة |
| `npm run test` | Vitest (backend + frontend) |
| `npm run worker:sla` | عامل SLA منفصل (عند تعطيل cron داخل API) |
| `npm run test:e2e` | Playwright E2E |

---

## 2. الأدوار وصلاحيات الوصول (RBAC)

### 2.1 تعيين الأدوار في قاعدة البيانات

يُخزَّن الدور في حقل `User.role` من نوع enum `Role`:

| قيمة Prisma | الاسم في الواجهة العربية | المسار الافتراضي بعد الدخول |
|-------------|---------------------------|------------------------------|
| `EMPLOYEE` | مستخدم / مواطن | `/employee` |
| `ADMIN` | موظف اعتماد وتوجيه (+ صلاحيات إدارية) | `/admin` |
| `TECHNICIAN` | جهة معنية / فني ميداني | `/tech` |

> **ملاحظة مهمة:** اسم `EMPLOYEE` في الكود يعني **المواطن المُبلِّغ**، وليس موظف الحكومة. موظف الاعتماد مخزّن كـ `ADMIN`.

### 2.2 حماية المسارات في الواجهة

- الملف: `frontend/src/routes/ProtectedRoute.tsx`
- يتحقق من وجود JWT في Redux (`authSlice`) ومن تطابق `roles` المطلوبة.
- عند فشل المصادقة: إعادة توجيه إلى `/login` مع حفظ `location.state.from`.
- عند دور غير مصرح: إعادة توجيه إلى `homePathForRole` (`frontend/src/utils/authPaths.ts`).

### 2.3 المصادقة (Authentication)

- **تسجيل الدخول:** `POST /api/auth/login` → JWT.
- **التسجيل:** `POST /api/auth/register` → يُنشئ مستخدمًا بدور `EMPLOYEE` افتراضيًا.
- التخزين: `localStorage` عبر Redux (`setCredentials`).
- كل طلب API محمي يمر عبر middleware يفك تشفير JWT في Backend.

---

## 3. الواجهة العامة — قبل تسجيل الدخول

جميع الصفحات التالية تستخدم **`PublicLayout`** (`frontend/src/components/layout/PublicLayout.tsx`).

### 3.1 العناصر المشتركة للواجهة العامة

| المكوّن | الملف | الوظيفة |
|---------|------|---------|
| التخطيط العام | `PublicLayout.tsx` | Header ثابت + محتوى + Footer (ما عدا login/register) |
| الخلفية | `PublicBackdrop.tsx` | صورة مدينة + طبقة داكنة ~45% (`login-page-scrim-auth`) + bokeh |
| الشريط العلوي | `MainNav.tsx` | شعار بلاغ، روابط (الرئيسية، KB، دخول، تسجيل)، تبديل لغة/ثيم |
| التذييل | `PublicFooter.tsx` | حقوق النشر + روابط (خصوصية، دعم، تواصل) |
| تخطي المحتوى | `skipLink` | رابط وصول سريع لـ `#main-content` |

**الخلفية موحّدة** على `/` و `/kb` و `/login` و `/register` — نفس أسلوب صفحة تسجيل الدخول.

---

### 3.2 الصفحة الرئيسية `/`

**الملف:** `frontend/src/pages/HomePage.tsx`

**الهدف:** تعريف الزائر بالمنصة ودعوته للتسجيل أو الدخول أو تصفح قاعدة المعرفة.

**العناصر:**

- **قسم Hero (البطل):**
  - شارة: «حوادث وطوارئ عامة»
  - عنوان عربي كبير بتدرج لوني (أزرق → بنفسجي) وخط Tajawal Bold
  - وصف موسّع عن المنصة
  - عبارة تحفيزية فوق الأزرار (CTA lead)
  - أزرار: إنشاء حساب (بارز)، تسجيل دخول، تصفح KB — أو الانتقال للوحة التحكم إن كان المستخدم مسجّلًا
  - أيقونات شفافة عائمة (Settings, Radio, Building, Shield, BookOpen)
  - حركات دخول: `HeroReveal`, `FadeIn` (Framer Motion)

- **قسم الميزات:** ثلاث بطاقات زجاجية (`publicGlassCard`):
  1. المستخدم — الإبلاغ والمتابعة
  2. الجهة المعنية — الاستلام والتنفيذ
  3. الموظف — المراجعة والتوجيه

**لا يستدعي API** — يقرأ حالة المصادقة من Redux فقط.

**مفاتيح i18n:** `home.*` في `frontend/src/locales/ar.json` و `en.json`.

---

### 3.3 صفحة تسجيل الدخول `/login`

**الملف:** `frontend/src/pages/LoginPage.tsx`

**الهدف:** مصادقة المستخدم دون مغادرة التطبيق (SPA).

**العناصر:**

- غلاف `AuthScreenShell` — بطاقة زجاجية (`login-glass-card`) مع:
  - لوحة جانبية على الشاشات الكبيرة (`AuthLoginAside`) — جملة تعريفية + أيقونات
  - حقول بريد وكلمة مرور (`authFieldClass`)
  - زر دخول بتدرج أزرق (`authSubmitBtnClass`)
  - **حسابات تجريبية:** أزرار لتعبئة الحقول تلقائيًا (Citizen, Approver, Agency)
  - رسالة جلسة نشطة + تسجيل خروج للتبديل بين الحسابات
  - طبقة تحميل (`authOverlayBusy`) أثناء الطلب

**آلية العمل:**

1. `POST /api/auth/login` عبر `api` (Axios) — **ليس** `<form>` HTML لتجنب إعادة تحميل الصفحة.
2. عند النجاح: `dispatch(setCredentials)` ثم `navigate` إلى `homePathForRole` أو `location.state.from`.
3. في التطوير: `VITE_API_URL` فارغ → Vite **proxy** يوجّه `/api` إلى `localhost:4000`.

**لا يُعرض Footer** على login/register.

---

### 3.4 صفحة التسجيل `/register`

**الملف:** `frontend/src/pages/RegisterPage.tsx`

**الحقول:** الاسم الكامل، البريد، كلمة المرور (8+ أحرف)، قسم (نص).

**الآلية:** `POST /api/auth/register` → تسجيل دخول تلقائي → توجيه إلى `/employee`.

**نفس الخلفية والغلاف** مثل Login (`AuthScreenShell` + `showAside`).

---

### 3.5 قاعدة المعرفة العامة `/kb`

**الملف:** `frontend/src/pages/knowledge/KnowledgeSearchPage.tsx`  
**الوضع:** `showVisitorChrome={true}`

**الهدف:** البحث في مقالات KB المنشورة للزائر دون تسجيل.

**التخطيط (شاشة كبيرة):**

| العمود | المحتوى |
|--------|---------|
| يسار (Aside) | `KnowledgeKbAside` — عنوان «قاعدة المعرفة» + وصف دور KB + أيقونات شفافة |
| يمين | عبارة فوق البحث + لوحة بحث + روابط (دخول / رئيسية) + نتائج |

**البحث:**

- `useKbSearch(query)` — يُنفَّذ فقط بعد الضغط على «بحث» (ليس live search).
- `GET /api/knowledge-base/search?q=...` — يطابق العنوان والمحتوى (حتى 50 نتيجة).
- عرض النتائج كبطاقات؛ النقر يفتح المقالة في نفس الصفحة.
- زر إغلاق يمسح البحث والنتائج.

**مفاتيح i18n:** `kb.*` — `mainLead`, `lead`, `asideTitle`, `asideLead`, إلخ.

---

## 4. واجهة المستخدم / المواطن (EMPLOYEE)

**التخطيط:** `EmployeeLayout` → `DashboardLayout` مع شريط جانبي.

**عناصر القائمة:**

| المسار | التسمية | الأيقونة |
|--------|---------|----------|
| `/employee` | لوحة التحكم | LayoutDashboard |
| `/employee/report` | إبلاغ جديد | ClipboardPlus |
| `/employee/incidents` | بلاغاتي | ListTodo |
| `/employee/knowledge` | قاعدة المعرفة | BookOpen |

---

### 4.1 لوحة التحكم `/employee`

**الملف:** `EmployeeHomePage.tsx`

| العنصر | الوصف |
|--------|--------|
| `PageHeader` | عنوان + أزرار (إبلاغ، كل البلاغات، KB) |
| `DashboardKpiGrid` | شبكة KPI من `useDashboardSummary` |
| بطاقات إحصائية | إجمالي / مفتوحة / مغلقة (من `useDashboardSummary`) |
| Timeline | آخر 6 بلاغات (`GET /api/incidents/recent`) |
| `DashboardCharts` | مخططات حسب نطاق المواطن |

**API:** `GET /api/dashboard/summary`, `GET /api/incidents/recent?limit=6`.

---

### 4.2 إبلاغ عن حادث `/employee/report`

**الملف:** `ReportIncidentPage.tsx`

**الحقول الإلزامية:**

- عنوان البلاغ
- الموقع (نص — مع تلميح بإمكانية إضافة خريطة لاحقًا)
- وصف تفصيلي

**اختياري:**

- مرفق صورة واحدة (تحقق `isImageFile` — jpeg/png/webp/gif)

**آلية العمل:**

1. `useCreateIncident` → `POST /api/incidents`
2. Backend يشغّل **AI** لتصنيف الفئة والأولوية (`AiAnalysis`)
3. الحالة الابتدائية: `NEW`
4. يُنشأ سجل **SLA** حسب الأولوية
5. إن وُجدت صورة: `uploadIncidentAttachment` بعد إنشاء البلاغ
6. التوجيه إلى `/employee/incidents/:id`

**ملاحظة:** المواطن **لا يختار** الجهة المعنية — يختارها الموظف عند الاعتماد.

---

### 4.3 قائمة بلاغاتي `/employee/incidents`

**الملف:** `IncidentsListPage.tsx` (`basePath="/employee"`)

- جدول premium `DataTable` مع بحث، فلترة (حالة/أولوية/فئة)، ترتيب، ترقيم صفحات
- الفلاتر تُحفظ في رابط الصفحة (`?page=&status=…`)
- `useIncidentsPaged` → `GET /api/incidents?page=1&pageSize=20`
- البلاغات المغلقة: فلتر `status=CLOSED` (بدلاً من صفحة سجل منفصلة)

---

### 4.4 تفاصيل البلاغ `/employee/incidents/:id`

**الملف:** `IncidentDetailPage.tsx` (`listPath="/employee/incidents"`)

**ما يراه المواطن:**

- العنوان، الحالة (`StatusBadge`)، الأولوية، الموقع
- قسم التوجيه: الجهة المعنية، الفني المعيّن، ملخص الحل
- الوصف + `MapBlock` (عرض موقع نصي)
- `IncidentAttachments` — عرض ورفع (إن كان المنشئ)
- `IncidentSlaPanel` — موعد الاستحقاق والتصعيد
- `TimelineView` — تدقيق + تعليقات + إدخال AI
- إضافة تعليق (`usePostComment`)
- **لا يغيّر الحالة** — ذلك للجهة/الإدارة

**تحديث لحظي:** `useIncidentRealtime` (Socket.IO).

---

### 4.6 قاعدة المعرفة الداخلية `/employee/knowledge`

نفس `KnowledgeSearchPage` **بدون** `showVisitorChrome` — واجهة لوحة تحكم مبسطة (Input + Button).

---

## 5. واجهة الجهة المعنية (TECHNICIAN)

**التخطيط:** `TechnicianLayout`

| المسار | التسمية |
|--------|---------|
| `/tech` | لوحة التحكم |
| `/tech/incidents` | البلاغات المحوّلة إليّ |
| `/tech/kb/draft` | مسودة مقال KB |

---

### 5.1 لوحة التحكم `/tech`

**الملف:** `TechnicianHomePage.tsx`

- KPIs + إحصائيات (إجمالي، متأخرة، حرجة)
- `DashboardCharts` لنطاق الفني
- **طابور تشغيلي:** فلتر حالة، ترتيب، قسم — أعلى 8 بلاغات
- `useIncidentsRecent(50)` مع فلتر `technicianIncidentWhere` في Backend

**منطق الوصول:** الجهة ترى فقط البلاغات حيث `technicianId = userId` وحالة غير نهائية (`incident-access.ts`).

---

### 5.2 قائمة البلاغات `/tech/incidents`

مثل القائمة العامة + عمود **التعيين** (اسم الفني).

---

### 5.3 تفاصيل البلاغ `/tech/incidents/:id`

**صلاحيات الجهة:**

- تغيير الحالة عبر `useUpdateIncidentStatus` → `PATCH /api/incidents/:id/status`
- الخيارات من `allowedTransitions` في `incident-status-machine.ts`
- عند الإغلاق (`CLOSED`, `RESOLVED`, `COMPLETED`): **ملخص الحل** إلزامي (10+ أحرف) — `resolutionSummary`
- تعليقات ومرفقات (حسب قواعد الرفع)

**واجهة:** قائمة منسدلة للحالة + حقل ملخص الحل عند الحاجة.

---

### 5.4 مسودة مقال KB `/tech/kb/draft`

**الملف:** `TechnicianKbDraftPage.tsx`

| الحقل | الوصف |
|--------|--------|
| العنوان | نص |
| الفئة | من `useKbCategories` |
| المحتوى | textarea |
| رابط مرفقات | URL اختياري |

**الإرسال:** `useCreateKbDraft` → `POST /api/knowledge-base/articles` (`isPublished: false`)  
**الاعتماد:** يقوم ADMIN من `/admin/kb/approval`.

---

## 6. واجهة الموظف / الإدارة (ADMIN)

**التخطيط:** `AdminLayout`

| المسار | التسمية |
|--------|---------|
| `/admin` | التحليلات |
| `/admin/incidents` | كل البلاغات |
| `/admin/audit` | سجل التدقيق |
| `/admin/users` | المستخدمون |
| `/admin/sla` | إعدادات SLA |
| `/admin/kb/approval` | اعتماد KB |
| `/admin/technicians/new` | إنشاء فني/جهة |

> `/admin/technicians` يُعاد توجيهه إلى `/admin/users`.

---

### 6.1 لوحة التحليلات `/admin`

**الملف:** `AdminHomePage.tsx`

| القسم | المحتوى |
|--------|---------|
| KPIs | إجمالي، خروقات SLA، متوسط زمن الحل |
| مخططات | توزيع الحالات، حسب القسم، أداء الفنيين (Bar) |
| SLA | نسبة الالتزام، اتجاه، حسب قسم، حسب أولوية |
| إشعارات | `useNotifications` + `useMarkNotificationRead` |
| ملاحظة | **لا** يعرض heatmap ولا خط اتجاه 14 يومًا (حسب التعديلات الحالية) |

**API:** `GET /api/system/dashboard`

---

### 6.2 كل البلاغات `/admin/incidents`

قائمة شاملة لكل البلاغات غير المغلقة (`adminIncidentWhere`).

---

### 6.3 تفاصيل البلاغ — أدوات الموظف `/admin/incidents/:id`

**الملف:** `IncidentDetailPage.tsx` مع `adminIncidentTools`

**عند الحالة `NEW`:**

- قسم **اعتماد وتوجيه:**
  - اختيار `serviceDepartmentId` من `useServiceDepartments`
  - زر اعتماد → `useApproveIncident` → `POST /api/incidents/:id/approve`
  - يُعيَّن الفني الافتراضي للقسم (`defaultTechnicianId`)
  - الحالة تنتقل إلى `IN_PROGRESS` (أو مسار التوجيه)

**باقي الحالات:** عرض الحالة للقراءة فقط (بدون PATCH حالة من واجهة الأدمن في التصميم الحالي).

**تعيين يدوي:** `PATCH /api/incidents/:id/assign` موجود في API لكن **غير مستخدم** في الواجهة حاليًا.

---

### 6.4 إدارة المستخدمين `/admin/users`

**الملف:** `AdminUsersPage.tsx`

- جدول/بطاقات كل المستخدمين
- تعديل الدور (`useUpdateUserRole`)
- حذف مستخدم (`useDeleteUser`)
- رابط لإنشاء فني جديد

---

### 6.5 إنشاء فني `/admin/technicians/new`

**الملف:** `AdminTechnicianCreatePage.tsx`

- `useCreateTechnician` → `POST /api/users/technicians`
- يُنشئ حساب `TECHNICIAN`

---

### 6.6 سجل التدقيق `/admin/audit`

**الملف:** `AdminAuditLogsPage.tsx`

- `useAuditLogs({ limit: 100 })`
- أعمدة: وقت، بلاغ، قسم، إجراء، فاعل، قيمة قديمة → جديدة
- رابط للبلاغ من كل صف

---

### 6.7 إعدادات SLA `/admin/sla`

**الملف:** `AdminSlaSettingsPage.tsx`

- ساعات الحل: HIGH / MEDIUM / LOW
- أقصى مستويات تصعيد
- فترة تهدئة التصعيد (cooldown)
- `useSlaPolicy` / `useUpdateSlaPolicy` → `/api/system/sla-policy`

---

### 6.8 اعتماد مقالات KB `/admin/kb/approval`

**الملف:** `AdminKbApprovalPage.tsx`

- قائمة المسودات (`useAdminKbDrafts`)
- نشر (`usePublishKbArticle`)
- تعديل (`useUpdateKbDraft`) — modal
- حذف (`useDeleteKbDraft`)

---

## 7. الصفحات والمكوّنات المشتركة

### 7.1 IncidentDetailPage — ملخص تقني

| المكوّن الفرعي | الملف | الوظيفة |
|----------------|------|---------|
| Timeline | `TimelineView.tsx` | دمج Audit + Comments + AI |
| SLA | `IncidentSlaPanel.tsx` | dueDate، تصعيد، تحذير |
| مرفقات | `IncidentAttachments.tsx` | قائمة + رفع Multer |
| خريطة | `MapBlock.tsx` | عرض نص الموقع (قابل للتوسع GIS) |
| شارة حالة | `StatusBadge.tsx` | ألوان حسب `IncidentStatus` |
| أولوية | `PriorityIcon.tsx` | LOW/MEDIUM/HIGH |

### 7.2 التحليلات

| المكوّن | الملف |
|---------|------|
| KPI Grid | `DashboardKpiGrid.tsx` |
| مخططات Recharts | `DashboardCharts.tsx` |
| ألوان الحالات | `statusColors.ts` |

### 7.3 نظام التصميم (Design System)

| الطبقة | المسار |
|--------|--------|
| رموز CSS | `frontend/src/theme/tokens.css` |
| فئات Tailwind مركّبة | `frontend/src/theme/classes.ts` |
| مكوّنات UI | `frontend/src/components/ui/` — Button, Input, Card, Modal, Table, Tabs, Toast, Skeleton, StatCard, EmptyState, LoadingOverlay |
| توثيق | `frontend/docs/DESIGN_SYSTEM.md` |

### 7.4 اللغة والاتجاه

- **i18next** — `frontend/src/locales/ar.json`, `en.json`
- `LocaleSync` — يضبط `lang` و `dir` على `<html>`
- `LanguageSwitcher` — تبديل AR/EN
- خطوط: Tajawal, Cairo, Inter (`index.html`)

### 7.5 الثيم (فاتح / داكن)

- `ThemeToggle` + `ThemeSync`
- تخزين `localStorage` (`sisms_theme`)
- متغيرات CSS في `tokens.css` — `:root` و `.dark`

### 7.6 الإشعارات اللحظية

| الطبقة | التفاصيل |
|--------|-----------|
| Backend | Socket.IO على نفس خادم HTTP |
| Frontend | `socket.io-client`, `RealtimeLayouts`, `NotificationBell`, `NotificationToastStack` |
| DB | جدول `Notification` + أنواع `NotificationType` |

### 7.7 الحركة (Motion)

- Framer Motion: `FadeIn`, `StaggerGrid`, `TextReveal`, `HeroReveal`, `PageTransition`

### 7.8 الجداول والتنقل

- `DataTable.tsx` — جدول متجاوب مع `RowActionsMenu`
- `PageHeader.tsx` — عنوان صفحة + إجراءات
- `DashboardLayout.tsx` — sidebar قابل للطي + header علوي

---

## 8. الأقسام والفئات

### 8.1 الفئات العشر المعتمدة (Category)

المصدر: `backend/src/domain/categories.ts` — `PUBLIC_EMERGENCY_CATEGORIES`

| الكود | الاسم العربي |
|-------|----------------|
| WATER | قسم المياه |
| ELECTRICITY | قسم الكهرباء |
| HEALTH | قسم الصحة والإسعاف |
| FIRE | قسم الحرائق |
| ROADS | قسم الطرق والمواصلات |
| TELECOM | قسم الاتصالات |
| ENVIRONMENT | قسم البيئة والتلوث |
| SAFETY | قسم الأمن والسلامة |
| DISASTER | قسم الطقس والكوارث الطبيعية |
| PUBLIC_SERVICES | قسم الخدمات العامة |

- **AI** يُقيّد التصنيف بهذه الفئات فقط.
- الفئة الاحتياطية (fallback): `PUBLIC_SERVICES`.
- عند الإقلاع/الseed: تنظيف الفئات القديمة وإعادة الاعتماد للعشرة.

### 8.2 أقسام الخدمة (ServiceDepartment)

المصدر: `backend/src/domain/org-departments.ts`

- كل قسم خدمة له: `code`, `nameAr`, `nameEn`, `defaultTechnicianId`
- عند اعتماد البلاغ: يُربط `incident.serviceDepartmentId` ويُعيَّن `technicianId` للفني الافتراضي
- `GET /api/departments` — قائمة الأقسام النشطة

---

## 9. آلية عمل النظام — سير العمل الكامل

### 9.1 مخطط عام

```mermaid
flowchart TD
  subgraph public [واجهة_عامة]
    Home[الرئيسية]
    Login[تسجيل_الدخول]
    KB[قاعدة_المعرفة]
  end
  subgraph citizen [مواطن_EMPLOYEE]
    Report[إنشاء_بلاغ]
    Track[متابعة_وتعليقات]
  end
  subgraph approver [موظف_ADMIN]
    Review[مراجعة_NEW]
    Approve[اعتماد_وتوجيه_قسم]
  end
  subgraph agency [جهة_TECHNICIAN]
    Work[تنفيذ_وتحديث_حالة]
    Close[إغلاق_مع_ملخص]
  end
  Home --> Login
  Login --> Report
  Report -->|status_NEW| Review
  Review --> Approve
  Approve -->|IN_PROGRESS_وما_بعدها| Work
  Work --> Close
  Close --> Track
  Approve --> Notify[إشعارات_وتدقيق_SLA]
```

### 9.2 مراحل البلاغ (تفصيل)

| # | المرحلة | من ينفّذ | ماذا يحدث |
|---|---------|----------|-----------|
| 1 | إنشاء | مواطن | POST incident، AI، SLA، إشعار |
| 2 | انتظار | — | `NEW` أو `PENDING_ROUTING` |
| 3 | اعتماد | ADMIN | اختيار قسم، تعيين فني، Audit |
| 4 | تنفيذ | TECHNICIAN | انتقالات حالة تشغيلية |
| 5 | إغلاق | TECHNICIAN | `CLOSED` / `COMPLETED` / `CLOSED_WITHOUT_SOLUTION` + `resolutionSummary` |
| 6 | أرشفة | الجميع | فلتر `status=CLOSED` في `/incidents` |

### 9.3 حالات البلاغ (IncidentStatus) — 17 قيمة

| الحالة | المعنى المختصر | نهائية؟ |
|--------|----------------|---------|
| `NEW` | بلاغ جديد بانتظار اعتماد الموظف | لا |
| `PENDING_ROUTING` | بانتظار التوجيه | لا |
| `IN_PROGRESS` | قيد المعالجة بعد التوجيه | لا |
| `IN_EXECUTION` | تنفيذ ميداني جارٍ | لا |
| `WAITING_PARTS` | انتظار قطع غيار | لا |
| `WAITING_OTHER_ENTITY` | انتظار جهة أخرى | لا |
| `TRANSFERRED_TO_OTHER_DEPT` | محوّل لقسم آخر | لا |
| `PARTIALLY_PROCESSED` | معالجة جزئية | لا |
| `DELAYED` | متأخر | لا |
| `NEEDS_INFO` | يحتاج معلومات (legacy) | لا |
| `RESOLVED` | تم الحل (legacy) | لا |
| `COMPLETED` | مكتمل | لا |
| `UNPROCESSABLE` | غير قابل للمعالجة | لا |
| `CANCELLED_BY_CITIZEN` | ألغاه المواطن | **نعم** |
| `CLOSED` | مغلق | **نعم** |
| `CLOSED_WITHOUT_SOLUTION` | مغلق بدون حل | **نعم** |

**آلة الانتقال:** `backend/src/domain/incident-status-machine.ts` — الدالة `canTransition(from, to)`.

**من يغيّر الحالة:** TECHNICIAN عبر API (مع التحقق من الانتقال المسموح). ADMIN يعتمد من `NEW` عبر endpoint منفصل.

### 9.4 الذكاء الاصطناعي (AI)

| المزود (`AI_PROVIDER`) | السلوك |
|------------------------|--------|
| `stub` | تصنيف ثابت للتطوير |
| `enhanced` | قواعد + كلمات مفتاحية عربية/إنجليزية (`EnhancedRuleBasedAiProvider`) |
| `gemini` | Google Gemini — مع fallback إلى enhanced عند الخطأ |

**المخرجات عند الإنشاء:** `predictedCategoryId`, `confidenceScore`, اقتراح مقال KB إن وُجد.

**متغيرات:** `GOOGLE_AI_API_KEY`, `GEMINI_MODEL` في `backend/.env`.

### 9.5 SLA والتصعيد

1. عند إنشاء البلاغ: سجل `SlaManagement` + `dueDate` حسب الأولوية وسياسة `SlaPolicy`.
2. عامل cron: كل دقيقة (`SLA_CRON_IN_API=true` في API) أو `npm run worker:sla`.
3. تحذير قبل الموعد (`SLA_WARNING` notification).
4. تصعيد عند التأخر (`ESCALATION`) حتى `maxEscalationLevels`.

### 9.6 التدقيق (Audit)

كل إجراء مهم (تغيير حالة، اعتماد، تعليق، إلخ) يُسجَّل في `AuditLog` مع `actorId`, `action`, `oldValue`, `newValue`.

---

## 10. الواجهة الخلفية (Backend)

### 10.1 نقطة الدخول

- `backend/src/index.ts` — HTTP server + Socket.IO + cron SLA
- `backend/src/app.ts` — تجميع middleware والمسارات

### 10.2 طبقات المعمارية

```
Routes → Services → Repositories → Prisma → PostgreSQL
         ↘ Domain (rules, status machine, categories)
```

| مجلد | الغرض |
|------|--------|
| `routes/` | HTTP handlers + Zod validation |
| `services/` | منطق الأعمال |
| `repositories/` | استعلامات DB |
| `domain/` | قواعد نقية (status, access, categories) |
| `middleware/` | auth, error, rate limit |
| `socket/` | أحداث real-time |
| `worker/` | `sla-worker.ts` |
| `bootstrap/` | DI container, demo data |

### 10.3 قائمة API كاملة

#### Auth — `/api/auth`

| Method | Path | الوصف |
|--------|------|--------|
| POST | `/register` | تسجيل مواطن |
| POST | `/login` | دخول + JWT |

#### Users — `/api/users`

| Method | Path | الدور |
|--------|------|-------|
| GET | `/me` | الكل |
| GET | `/technicians` | ADMIN |
| GET | `/` | ADMIN |
| POST | `/technicians` | ADMIN |
| PATCH | `/:id/role` | ADMIN |
| DELETE | `/:id` | ADMIN |

#### Incidents — `/api/incidents`

| Method | Path | الدور |
|--------|------|-------|
| POST | `/` | EMPLOYEE — إنشاء |
| GET | `/` | حسب الدور — قائمة |
| GET | `/recent` | آخر N بلاغات للوحة التحكم |
| GET | `/:id` | حسب صلاحية الوصول |
| POST | `/:id/approve` | ADMIN — اعتماد وتوجيه |
| PATCH | `/:id/assign` | ADMIN — تعيين فني |
| PATCH | `/:id/status` | TECHNICIAN — تغيير حالة |
| GET/POST | `/:id/comments` | تعليقات |
| GET/POST | `/:id/attachments` | مرفقات (Multer, 25MB) |

#### Dashboard — `/api/dashboard`

| Method | Path |
|--------|------|
| GET | `/summary` | EMPLOYEE, TECHNICIAN |

#### System — `/api/system`

| Method | Path | الدور |
|--------|------|-------|
| GET | `/dashboard` | ADMIN |
| GET/PATCH | `/sla-policy` | ADMIN |
| GET | `/notifications` | الكل |
| PATCH | `/notifications/:id/read` | الكل |

#### Departments — `/api/departments`

| Method | Path |
|--------|------|
| GET | `/` | قائمة أقسام الخدمة |

#### Knowledge Base — `/api/knowledge-base`

| Method | Path |
|--------|------|
| GET | `/categories` |
| GET | `/drafts` | ADMIN |
| GET | `/search?q=` | عام/مصادق |
| POST | `/articles` | TECHNICIAN |
| PATCH | `/articles/:id` | ADMIN |
| DELETE | `/articles/:id` | ADMIN |
| PATCH | `/articles/:id/publish` | ADMIN |

#### Audit — `/api/audit-logs`

| Method | Path |
|--------|------|
| GET | `/` | ADMIN — paginated |

#### أخرى

| Path | الوصف |
|------|--------|
| `GET /health` | فحص صحة API |
| `/uploads/*` | ملفات مرفوعة static |

---

## 11. قاعدة البيانات (Prisma / PostgreSQL)

### 11.1 الجداول (Models)

| Model | الجدول | الغرض |
|-------|--------|--------|
| `User` | `users` | حسابات المستخدمين |
| `ServiceDepartment` | `service_departments` | أقسام الخدمة + فني افتراضي |
| `Category` | `categories` | فئات البلاغات / KB |
| `Incident` | `incidents` | البلاغ المركزي |
| `Comment` | `comments` | تعليقات على بلاغ |
| `Attachment` | `attachments` | مرفقات ملفات |
| `KnowledgeBase` | `knowledge_base` | مقالات KB |
| `SlaManagement` | `sla_management` | SLA لكل بلاغ |
| `SlaPolicy` | `sla_policy` | سياسة SLA عامة (singleton id=1) |
| `AiAnalysis` | `ai_analysis` | نتيجة AI لكل بلاغ |
| `AuditLog` | `audit_logs` | سجل تدقيق |
| `Notification` | `notifications` | إشعارات المستخدم |

### 11.2 علاقات رئيسية

- `Incident` → `User` (creator, technician)
- `Incident` → `ServiceDepartment`, `Category`
- `Incident` 1:1 `SlaManagement`, 1:1 `AiAnalysis`
- `Incident` 1:N `Comment`, `Attachment`, `AuditLog`
- `KnowledgeBase` → `Category`, `User` (author)

### 11.3 Migrations و Seed

- `backend/prisma/migrations/` — ترحيلات SQL
- `backend/prisma/seed.ts` — بيانات تجريبية
- سكربتات: `seed:demo-users`, `seed:kb`, `seed:org`

---

## 12. التقنيات المستخدمة

### 12.1 Frontend

| التقنية | الإصدار/الاستخدام |
|---------|-------------------|
| React | 19 |
| TypeScript | 5.8 |
| Vite | 6 — bundler + dev server |
| Tailwind CSS | 4 — `@tailwindcss/vite` |
| React Router | 7 |
| Redux Toolkit | auth state |
| TanStack React Query | server state / caching |
| React Hook Form | نماذج |
| Framer Motion | حركات |
| Recharts | 3 — مخططات |
| Axios | HTTP |
| Socket.IO Client | 4 — real-time |
| i18next + react-i18next | AR/EN |
| Lucide React | أيقونات |
| Vitest | اختبارات وحدة |

### 12.2 Backend

| التقنية | الاستخدام |
|---------|-----------|
| Node.js | 20+ runtime |
| Express | 5 — HTTP API |
| TypeScript | 5.8 |
| Prisma | 6.8 — ORM |
| PostgreSQL | قاعدة البيانات |
| JWT + bcryptjs | مصادقة |
| Zod | تحقق مدخلات |
| Multer | رفع ملفات |
| Socket.IO | 4 — WebSocket |
| node-cron | جدولة SLA |
| Vitest | اختبارات |

### 12.3 DevOps محلي

| الأداة | الاستخدام |
|--------|-----------|
| Docker Compose | PostgreSQL محلي |
| npm workspaces | monorepo |
| Vite proxy | `/api`, `/uploads`, `/socket.io` → :4000 |
| Playwright | E2E في `e2e/` |
| ESLint | جودة كود |

---

## 13. الاختبارات وضمان الجودة

### 13.1 Backend

| النوع | أمثلة ملفات |
|------|-------------|
| Integration | `auth.integration.test.ts`, `system.integration.test.ts`, `incident-assignment.integration.test.ts` |
| Unit / Domain | `incident-status-machine.test.ts`, `EnhancedRuleBasedAiProvider.test.ts` |

### 13.2 Frontend

- Vitest — اختبارات مكوّنات/أدوات حيث وُجدت

### 13.3 E2E

- `e2e/` — Playwright (يتطلب API + DB شغّالين)

### 13.4 Lint

- `npm run lint` — ESLint صفر تحذيرات (max-warnings 0) على Frontend

---

## 14. التشغيل المحلي والحسابات التجريبية

### 14.1 خطوات سريعة

```bash
npm install
docker compose up -d
cp .env.example backend/.env
npm run prisma:migrate -w backend
npm run prisma:seed -w backend
npm run dev:backend    # terminal 1
npm run dev:frontend   # terminal 2
```

- الواجهة: http://localhost:5173  
- API: http://localhost:4000 — `GET /health`

### 14.2 كلمة المرور التجريبية

**`Password123!`** لجميع الحسابات المزروعة.

### 14.3 حسابات رئيسية (بعد seed)

| الدور | البريد | ملاحظة |
|-------|--------|--------|
| مواطن | `user@sisms.local` | EMPLOYEE |
| مواطن ثانٍ | `user2@sisms.local` | EMPLOYEE |
| موظف اعتماد | `employee@sisms.local` | ADMIN — «الموظف» |
| أدمن نظام | `admin@sisms.local` | ADMIN |
| جهة (مثال مياه) | `agency-water@sisms.local` | TECHNICIAN |
| … | `agency-{code}@sisms.local` | جهة لكل قسم خدمة |

### 14.3 متغيرات بيئة مهمة

| المتغير | الغرض |
|---------|--------|
| `DATABASE_URL` | PostgreSQL |
| `JWT_SECRET` | توقيع JWT |
| `AI_PROVIDER` | stub / enhanced / gemini |
| `GOOGLE_AI_API_KEY` | عند gemini |
| `SLA_CRON_IN_API` | true = cron داخل API |
| `CORS_ORIGINS` | مناشئ مسموحة |
| `VITE_API_URL` | فارغ في التطوير = proxy |

---

## 15. ملحق: خريطة هيكل المشروع

```
SSMIS/
├── backend/
│   ├── prisma/          schema, migrations, seed
│   ├── src/
│   │   ├── routes/      8 routers
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── domain/      status, access, categories, org-departments
│   │   ├── middleware/
│   │   ├── socket/
│   │   ├── worker/      sla-worker
│   │   └── bootstrap/
│   └── uploads/         ملفات مرفوعة
├── frontend/
│   └── src/
│       ├── pages/       18 صفحة
│       ├── components/  ui, layout, incidents, analytics, auth, …
│       ├── layouts/     Employee, Tech, Admin
│       ├── routes/      AppRouter, ProtectedRoute
│       ├── api/         axios, hooks
│       ├── store/       Redux auth
│       ├── locales/     ar.json, en.json
│       └── theme/       tokens, classes
├── docs/
│   └── explain.md       ← هذا الملف
├── e2e/
└── package.json         workspaces root
```

---

## ملحق: صفحات غير موصولة بالراوتر

| الملف | الحالة |
|------|--------|
| `AdminTechniciansListPage.tsx` | موجود في الكود **غير** مُسجَّل في `AppRouter` — يُستخدم `/admin/users` بدلًا منه |

---

## ملحق: اقتراحات مستقبلية (مختصر)

للتوسعات المقترحة (GIS متقدم، MFA، تطبيق ميداني، تكاملات حكومية، إلخ) راجع نقاشات التطوير أو `README.md` — **ليست منفّذة بالكامل** في النسخة الحالية.

---

*نهاية الوثيقة — بلاغ (Balagh)*
