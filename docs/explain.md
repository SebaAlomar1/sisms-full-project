# SISMS — شرح المشروع الكامل (من البداية حتى الآن)

**SISMS** (Smart Incident & Service Management System) هو نظام ويب مؤسسي لإدارة **البلاغات والحوادث الخدمية**: من إبلاغ الموظف، مرورًا بالتوجيه التلقائي لفني القسم المناسب، ومعالجة البلاغ وإغلاقه، وصولًا إلى رقابة المدير عبر سجل التدقيق وقاعدة المعرفة والتحليلات.

هذا الملف يشرح **كل جزء من المشروع** كما هو مُنفَّذ في الكود اليوم — وليس نسخة قديمة كان فيها المدير يُسند الفني يدويًا من صفحة البلاغ.

**عناوين التشغيل المحلية المعتادة:**

| المكوّن | العنوان |
|---------|---------|
| الواجهة (React) | http://localhost:5173 |
| الخادم (API + Socket.IO) | http://localhost:4000 |
| فحص صحة API | http://localhost:4000/health |

---

## فهرس المحتويات

1. [فكرة المشروع والهدف](#1-فكرة-المشروع-والهدف)
2. [المؤسسة والأقسام الخدمية](#2-المؤسسة-والأقسام-الخدمية)
3. [جميع الأدوار في النظام](#3-جميع-الأدوار-في-النظام)
4. [سير العمل خطوة بخطوة](#4-سير-العمل-خطوة-بخطوة)
5. [حالات البلاغ ودورة الحياة](#5-حالات-البلاغ-ودورة-الحياة)
6. [قاعدة المعرفة (Knowledge Base)](#6-قاعدة-المعرفة-knowledge-base)
7. [وحدات النظام الأخرى](#7-وحدات-النظام-الأخرى)
8. [خريطة الواجهات والمسارات](#8-خريطة-الواجهات-والمسارات)
9. [قاعدة البيانات](#9-قاعدة-البيانات)
10. [التقنيات المستخدمة](#10-التقنيات-المستخدمة)
11. [الملحق العملي](#11-الملحق-العملي)

---

## 1. فكرة المشروع والهدف

### 1.1 ما هو SISMS؟

نظام **بلاغات** يربط ثلاثة أطراف رئيسية داخل المؤسسة:

| الطرف | الدور في النظام |
|-------|-----------------|
| **الموظف** | يبلّغ عن مشكلة ويتابع بلاغه |
| **فني القسم** | يستقبل البلاغ الموجَّه لقسمه، يعالجه، يغيّر الحالة، ويشرح ما أنجزه |
| **المدير** | يراقب كل البلاغات، الإحصائيات، المستخدمين، و**سجل التدقيق** — دون تعديل حالة البلاغ |

بالإضافة إلى ذلك يعمل في الخلفية **نظام مساعد**: تصنيف ذكي (AI)، اتفاقيات مستوى الخدمة (SLA)، إشعارات فورية (Socket.IO)، وقاعدة معرفة للمساعدة الذاتية.

### 1.2 لماذا وُجد المشروع؟

- **قناة واحدة** للإبلاغ بدل الرسائل العشوائية.
- **توجيه تلقائي** حسب نوع المشكلة (قسم المعلوماتية، المالية، الكهرباء، …) دون انتظار قرار المدير.
- **شفافية**: الموظف والمدير يريان الحالة والفني المسؤول.
- **مساءلة**: كل إجراء مهم يُسجَّل في `audit_logs`.
- **معرفة متراكمة**: مقالات حلول متكررة في قاعدة المعرفة.

### 1.3 كيف يعمل بشكل عام؟

```mermaid
flowchart TB
  subgraph public [منطقة عامة]
    Visitor[زائر]
    KB_Public[قاعدة المعرفة المنشورة]
  end
  subgraph employee_flow [موظف]
    Emp[موظف EMPLOYEE]
    Report[نموذج بلاغ + اختيار قسم]
  end
  subgraph routing [توجيه مؤسسي]
    Dept[ServiceDepartment]
    AutoAssign[تعيين فني القسم تلقائياً]
  end
  subgraph tech_flow [فني]
    Tech[فني TECHNICIAN]
    Status[تحديث الحالة + شرح الحل]
  end
  subgraph admin_flow [مدير]
    Admin[مدير ADMIN]
    Audit[سجل التدقيق]
    Dash[تحليلات]
  end
  subgraph system [خلفية]
    AI[تصنيف AI]
    SLA[SLA وتصعيد]
    Notify[إشعارات + Socket.IO]
  end
  Visitor --> KB_Public
  Emp --> Report
  Report --> Dept
  Dept --> AutoAssign
  AutoAssign --> Tech
  Report --> AI
  AI --> SLA
  Tech --> Status
  Status --> Notify
  Notify --> Emp
  Notify --> Admin
  Admin --> Audit
  Admin --> Dash
```

---

## 2. المؤسسة والأقسام الخدمية

المؤسسة ليست «فريق IT واحد» فقط: النظام يعرّف **خمسة أقسام خدمية** (`service_departments`). لكل قسم **فني افتراضي واحد** (`defaultTechnicianId`). عند إنشاء البلاغ يختار الموظف القسم، فيُوجَّه البلاغ **مباشرة** إلى ذلك الفني فقط.

| الرمز | الاسم العربي | البريد (فني القسم) |
|-------|--------------|-------------------|
| `IT` | قسم المعلوماتية والبرمجة والأمن السيبراني | `tech-it@sisms.local` |
| `ADMIN_FINANCE` | قسم الإدارة والتعاملات المالية | `tech-finance@sisms.local` |
| `ENERGY` | قسم الكهرباء والإشراف على الطاقة البديلة | `tech-energy@sisms.local` |
| `MAINTENANCE` | قسم الصيانة والتعامل مع الآلات | `tech-maintenance@sisms.local` |
| `RECEPTION` | قسم الضيافة واستقبال الزوار | `tech-reception@sisms.local` |

**كلمة المرور لجميع حسابات الفنيين أعلاه (بعد البذر):** `Password123!`

**أمر تهيئة الأقسام والفنيين:**

```bash
npm run seed:org -w backend
```

المصدر في الكود: `backend/src/domain/org-departments.ts` و`backend/src/test/ensureOrgDepartments.ts`.

---

## 3. جميع الأدوار في النظام

### 3.1 الزائر (Visitor) — بدون حساب

**من هو؟** أي شخص يفتح الموقع دون تسجيل دخول.

**ماذا يفعل؟**

- يقرأ الصفحة الرئيسية `/`.
- يبحث في **قاعدة المعرفة** `/kb` (مقالات **منشورة** فقط).
- يمكنه الذهاب إلى `/login` أو `/register`.

**ماذا لا يفعل؟**

- لا ينشئ بلاغات.
- لا يرى لوحات الموظف/الفني/المدير.

---

### 3.2 الموظف (EMPLOYEE)

**من هو؟** موظف المؤسسة يواجه مشكلة ويريد الإبلاغ عنها ومتابعة طلبه.

**ماذا يفعل؟**

1. يسجّل الدخول أو ينشئ حسابًا من `/register` (دور **EMPLOYEE** فقط).
2. يذهب إلى **الإبلاغ عن مشكلة** `/employee/report`.
3. يختار **القسم** المناسب (إلزامي)، ثم يملأ العنوان والموقع والوصف ويمكنه إرفاق صورة.
4. يتابع بلاغاته في `/employee/incidents` وتفاصيل كل بلاغ في `/employee/incidents/:id`.
5. يبحث في قاعدة المعرفة من `/employee/knowledge`.
6. يضيف **تعليقات** و**مرفقات** على بلاغه (حسب الصلاحيات).

**ماذا لا يفعل؟**

- لا يغيّر **حالة** البلاغ (مثل `IN_PROGRESS` → `RESOLVED`) — هذا للفني فقط.
- لا يرى بلاغات زملائه.
- لا يدير المستخدمين أو إعدادات SLA.

**أهم المسارات:** `/employee`, `/employee/report`, `/employee/incidents`, `/employee/incidents/:id`, `/employee/knowledge`.

---

### 3.3 الفني (TECHNICIAN)

**من هو؟** مسؤول معالجة البلاغات **الموجَّهة لقسمه** — فني واحد لكل قسم في التهيئة الافتراضية.

**ماذا يفعل؟**

1. يرى في `/tech/incidents` **فقط** البلاغات المعيّنة له (`technicianId = معرّفه`).
2. يفتح البلاغ ويغيّر الحالة ضمن انتقالات مسموحة (انظر القسم 5).
3. عند الحل أو الإغلاق يكتب **شرح ما تم إنجازه** (`resolutionSummary` — إلزامي عند `CLOSED`).
4. يضيف تعليقات ومرفقات.
5. يمكنه إنشاء **مسودة** مقال لقاعدة المعرفة من `/tech/kb/draft`.

**ماذا لا يفعل؟**

- لا يرى بلاغات فنيّي أقسام أخرى.
- لا ينشر مقالات KB مباشرة — **النشر للمدير**.
- لا يدير المستخدمين على مستوى المؤسسة.

**أهم المسارات:** `/tech`, `/tech/incidents`, `/tech/incidents/:id`, `/tech/kb/draft`.

---

### 3.4 المدير (ADMIN)

**من هو؟** مسؤول النظام: إشراف، تحليلات، مستخدمين، إعدادات، ومراجعة ما فعل الفنيون.

**ماذا يفعل؟**

- يرى **كل البلاغات** غير المغلقة في `/admin/incidents`.
- يفتح تفاصيل أي بلاغ: يرى القسم، الفني، الحالة، شرح الحل — **للعرض فقط** (لا يعدّل الحالة من الواجهة).
- يتابع إجراءات الفريق في **سجل التدقيق** `/admin/audit`.
- لوحة تحليلات `/admin`: مؤشرات، رسوم، أداء فنيين، إشعارات.
- إدارة المستخدمين `/admin/users` وتغيير الأدوار وإنشاء فنيين.
- اعتماد مقالات KB `/admin/kb/approval`.
- ضبط سياسة SLA `/admin/sla`.

**ماذا لا يفعل؟ (في سير العمل الحالي)**

- **لا يُسند الفني يدويًا** من صفحة تفاصيل البلاغ — التوجيه يتم عند الإنشاء حسب القسم.
- **لا يغيّر حالة البلاغ** عبر API (`PATCH .../status` مقصور على `TECHNICIAN`).

**أهم المسارات:** `/admin`, `/admin/incidents`, `/admin/incidents/:id`, `/admin/audit`, `/admin/users`, `/admin/sla`, `/admin/kb/approval`.

---

### 3.5 النظام (System) — عمليات تلقائية

| الوحدة | الوظيفة |
|--------|---------|
| **AI** | عند إنشاء بلاغ: اقتراح فئة (`Category`) وأولوية (`LOW` / `MEDIUM` / `HIGH`) |
| **SLA** | حساب موعد استحقاق حسب الأولوية؛ تحذير قبل الموعد؛ تصعيد عند التأخير |
| **الإشعارات** | حفظ في DB + دفع فوري عبر Socket.IO (`notification:new`) |
| **الوقت الفعلي للبلاغات** | `incident:created`, `incident:updated` لتحديث القوائم |
| **التدقيق** | تسجيل كل إجراء مهم في `audit_logs` |

---

## 4. سير العمل خطوة بخطوة

### 4.1 كيف ينشئ الموظف البلاغ؟

| الخطوة | ماذا يحدث؟ |
|--------|------------|
| 1 | الموظف يفتح `/employee/report` |
| 2 | يختار **القسم** من قائمة `GET /api/departments` |
| 3 | يملأ: عنوان، موقع، وصف؛ ويمكن رفع صورة (اختياري) |
| 4 | يضغط إرسال → `POST /api/incidents` مع `serviceDepartmentId` |
| 5 | الخادم يتحقق من القسم ويجلب `defaultTechnicianId` |
| 6 | **AI** يصنّف النص → فئة + أولوية |
| 7 | يُنشأ البلاغ: `status = IN_PROGRESS`, `technicianId` = فني القسم |
| 8 | يُنشأ سجل SLA، تحليل AI، وسجلات تدقيق |
| 9 | إشعار للفني + المديرين؛ بث `incident:created` / `incident:updated` |

```mermaid
sequenceDiagram
  participant Emp as Employee
  participant UI as ReportIncidentPage
  participant API as Backend
  participant Dept as ServiceDepartment
  participant AI as AiAnalysis
  participant Tech as Technician
  participant Admin as Admin

  Emp->>UI: اختيار قسم + نموذج
  UI->>API: POST /api/incidents
  API->>Dept: defaultTechnicianId
  API->>AI: classify title/description
  API->>API: create IN_PROGRESS + assign tech
  API->>Tech: notification ASSIGNED
  API->>Admin: notification INCIDENT_CREATED
  API->>Emp: تفاصيل البلاغ
```

---

### 4.2 كيف يصل البلاغ للمدير؟

- فور الإنشاء يظهر في قائمة `/admin/incidents` (كل البلاغات ما عدا `CLOSED`).
- يصل **إشعار** في جرس الإشعارات (`NotificationBell`) مع صوت (حسب الإعداد).
- القائمة تُحدَّث فورًا عبر Socket (`incident:created` / `incident:updated`) دون إعادة تحميل كاملة.
- في صفحة التفاصيل يرى: **القسم**، **الفني المسؤول**، **الحالة** (عرض فقط)، **شرح الحل** إن وُجد.

**ملاحظة:** المدير **لا يستقبل** البلاغ ليعيّن فنيًا — الاستقبال هنا = **متابعة وإشراف**.

---

### 4.3 هل يعيّن المدير فنيًا؟ (توضيح مهم)

**في الواجهة الحالية: لا.** لا يوجد في صفحة المدير قائمة «اختر فنيًا وعيّن».

التعيين يتم **تلقائيًا** عند إنشاء البلاغ:

1. الموظف يختار القسم.
2. النظام يربط البلاغ بـ `defaultTechnicianId` لذلك القسم.
3. يُسجَّل في التدقيق: `DEPARTMENT_ROUTE`, `ASSIGNMENT`, `STATUS_CHANGE` (من `NEW` المنطقي إلى `IN_PROGRESS`).

يوجد في API مسار `PATCH /api/incidents/:id/assign` للمدير (لحالات استثنائية أو تكامل مستقبلي)، لكن **سير العمل المعتمد للمستخدم** هو التوجيه بالقسم وليس الإسناد اليدوي.

---

### 4.4 كيف يظهر البلاغ عند الفني؟

- **فقط** الفني المعيّن لقسم ذلك البلاغ يراه في `/tech/incidents`.
- فنيو الأقسام الأخرى **لا يرون** البلاغ (فلتر `technicianId = userId`).
- لا يوجد «صندوق مشترك» لجميع الفنيين لاستلام بلاغات غير معيّنة.
- إشعار `ASSIGNED` + تحديث فوري للقائمة.

---

### 4.5 كيف يغيّر الفني حالة البلاغ؟

| الخطوة | التفاصيل |
|--------|----------|
| 1 | يفتح `/tech/incidents/:id` |
| 2 | في قسم «تحديث الحالة» يختار الحالة التالية (حسب الانتقالات المسموحة) |
| 3 | عند `RESOLVED` أو `CLOSED` يكتب **شرح الإجراء والحل** |
| 4 | `PATCH /api/incidents/:id/status` — دور `TECHNICIAN` فقط |
| 5 | عند `CLOSED`: `resolutionSummary` إلزامي (10 أحرف على الأقل) |
| 6 | يُسجَّل `STATUS_CHANGE` في التدقيق؛ إشعار للموظف والمدير؛ بث `incident:updated` |

**مسار نموذجي للفني:**

`IN_PROGRESS` → `NEEDS_INFO` (إن احتاج معلومات) → `IN_PROGRESS` → `RESOLVED` → `CLOSED` (مع شرح نهائي).

---

### 4.6 كيف تظهر الحالة عند المدير والموظف؟

| الطرف | ماذا يرى؟ | هل يعدّل الحالة؟ |
|-------|-----------|------------------|
| **الموظف** | الحالة في القائمة وصفحة التفاصيل + خط زمني (تعليقات + تدقيق) | لا |
| **المدير** | نفس المعلومات + سجل تدقيق مركزي | لا (عرض فقط) |
| **الفني** | يعدّل الحالة ويكتب شرح الحل | نعم |

التحديث **فوري** عبر:

- `broadcastIncidentUpdate` → غرف المستخدمين وغرفة البلاغ.
- إشعارات `STATUS_CHANGED`.
- إبطال cache في React Query (`incidents`, `incident`, `dashboard`).

بعد `CLOSED` يختفي البلاغ من قوائم الفني والمدير النشطة (يبقى في التدقيق ويمكن للموظف رؤية سجله حسب صلاحياته).

---

## 5. حالات البلاغ ودورة الحياة

### 5.1 جدول الحالات

| الحالة | المعنى بالعربية |
|--------|-----------------|
| `NEW` | جديد (نادر بعد التوجيه التلقائي؛ الإنشاء يبدأ غالبًا `IN_PROGRESS`) |
| `IN_PROGRESS` | قيد المعالجة |
| `NEEDS_INFO` | بحاجة لمعلومات من الموظف |
| `RESOLVED` | تم الحل |
| `CLOSED` | مغلق نهائيًا |

### 5.2 الانتقالات المسموحة (للفني)

المصدر: `backend/src/domain/incident-status-machine.ts`

| من | إلى (مسموح) |
|----|-------------|
| `NEW` | `IN_PROGRESS`, `NEEDS_INFO` |
| `IN_PROGRESS` | `NEEDS_INFO`, `RESOLVED`, `NEW` |
| `NEEDS_INFO` | `IN_PROGRESS`, `RESOLVED` |
| `RESOLVED` | `CLOSED`, `IN_PROGRESS` |
| `CLOSED` | — (لا انتقال) |

```mermaid
stateDiagram-v2
  [*] --> IN_PROGRESS: إنشاء بلاغ موجّه
  IN_PROGRESS --> NEEDS_INFO: طلب معلومات
  NEEDS_INFO --> IN_PROGRESS: استئناف
  IN_PROGRESS --> RESOLVED: تم الحل
  RESOLVED --> CLOSED: إغلاق + شرح
  RESOLVED --> IN_PROGRESS: إعادة فتح
  CLOSED --> [*]
```

### 5.3 الرؤية في القوائم

- **المدير:** يرى `NEW`, `IN_PROGRESS`, `NEEDS_INFO`, `RESOLVED` — يختفي عند `CLOSED`.
- **الفني:** نفس الحالات لكن **فقط** لبلاغاته المعيّنة.
- **الموظف:** يرى كل بلاغاته بجميع الحالات (بما فيها المغلقة في قائمته).

---

## 6. قاعدة المعرفة (Knowledge Base)

### 6.1 الهدف

تقليل البلاغات المتكررة عبر مقالات **حلول جاهزة** يبحث عنها الموظف أو الزائر قبل فتح بلاغ جديد.

### 6.2 ماذا تحتوي المقالة؟

كل مقال في قاعدة البيانات (`knowledge_base`) يتضمن:

| الحقل | الوصف |
|-------|--------|
| **title** | عنوان المقال |
| **categoryId** | فئة مرتبطة بجدول `categories` |
| **content** | نص منسّق يشمل: **وصف المشكلة** + **3 خطوات حل** |

**صيغة المحتوى في البذر العربي** (`backend/prisma/kb-articles-data.ts`):

```
المشكلة: ...
خطوات الحل:
1. ...
2. ...
3. ...
```

### 6.3 كيف تُضاف المقالات؟

| الطريقة | من؟ | النتيجة |
|---------|-----|---------|
| **مسودة فني** | `/tech/kb/draft` → `POST /api/knowledge-base` | `isPublished = false` |
| **اعتماد مدير** | `/admin/kb/approval` → `PATCH .../publish` | تصبح منشورة للجميع |
| **بذر جاهز** | `npm run seed:kb -w backend` | 10 مقالات عربية IT منشورة |

- **الفني** يكتب المسودة فقط.
- **المدير** ينشر، يعدّل، أو يحذف المسودات.

### 6.4 كيف يتم البحث؟

| الواجهة | المسار | API |
|---------|--------|-----|
| زائر / عام | `/kb` | `GET /api/knowledge-base/search?q=...` |
| موظف مسجّل | `/employee/knowledge` | نفس البحث |

- النتائج: مقالات **`isPublished: true`** فقط.
- البحث في **العنوان والمحتوى** (حتى 50 نتيجة).
- قائمة الفئات: `GET /api/knowledge-base/categories`.

---

## 7. وحدات النظام الأخرى

### 7.1 الذكاء الاصطناعي (AI)

- متغير البيئة `AI_PROVIDER`: `stub` | `enhanced` (قواعد محلية) | `gemini` (Google AI Studio).
- عند **إنشاء بلاغ**: تحليل العنوان والوصف → `predictedCategoryId`, `confidenceScore`, `suggestedPriority`.
- يُحفظ في `ai_analysis` ويظهر في خط زمني التفاصيل.
- عند تجاوز حصة Gemini (429) يعود النظام تلقائيًا للقواعد المحلية.

### 7.2 اتفاقية مستوى الخدمة (SLA)

- **سياسة عامة** في `sla_policy` (ساعات الحل حسب الأولوية، مستويات تصعيد، فترة تبريد).
- لكل بلاغ: سجل `sla_management` مع `dueDate`.
- **تحذير** قبل الموعد (`SLA_WARNING`) → إشعار للموظف والفني والمدير.
- **تصعيد** عند التأخير (`ESCALATION`) → تسجيل في التدقيق + إشعارات.
- التشغيل: `SLA_CRON_IN_API=true` داخل API، أو عامل منفصل `npm run worker:sla -w backend`.

### 7.3 الإشعارات والوقت الفعلي

- جدول `notifications` + جرس في الشريط العلوي (`NotificationBell`).
- Socket.IO: المصادقة بـ JWT؛ أحداث مثل `notification:new`, `incident:updated`, `incident:created`.
- أنواع الإشعارات: `INCIDENT_CREATED`, `ASSIGNED`, `STATUS_CHANGED`, `NEW_COMMENT`, `SLA_WARNING`, `ESCALATION`.

### 7.4 التعليقات والمرفقات

- **تعليقات:** `POST /api/incidents/:id/comments` — تظهر في الخط الزمني.
- **مرفقات:** رفع ملفات (حد 25 MB)؛ تخزين محلي في `uploads/`؛ عرض عبر `/uploads/...`.

### 7.5 لوحة تحليلات المدير

- `GET /api/dashboard/summary` — إجماليات، اتجاهات، أداء فنيين.
- رسوم **Recharts** في الواجهة.

### 7.6 إدارة المستخدمين

- قائمة كل المستخدمين، تغيير الدور، حذف حساب.
- إنشاء فني جديد `/admin/technicians/new` (لتوسيع الفريق أو ربط أقسام لاحقًا).

### 7.7 سجل التدقيق (Audit)

- كل إجراء مهم: `INCIDENT_CREATED`, `DEPARTMENT_ROUTE`, `ASSIGNMENT`, `STATUS_CHANGE`, `ESCALATION`, `ATTACHMENT_ADDED`, …
- المدير يراجعها في `/admin/audit` → `GET /api/audit-logs`.
- في تفاصيل البلاغ: خط زمني يدمج التعليقات + سجلات التدقيق.

---

## 8. خريطة الواجهات والمسارات

### 8.1 منطقة عامة (`PublicLayout`)

| المسار | الصفحة |
|--------|--------|
| `/` | الرئيسية |
| `/login` | تسجيل الدخول |
| `/register` | تسجيل موظف |
| `/kb` | قاعدة المعرفة (زائر) |

### 8.2 موظف (`EmployeeLayout` + `DashboardLayout`)

| المسار | الصفحة |
|--------|--------|
| `/employee` | لوحة الموظف |
| `/employee/report` | الإبلاغ عن مشكلة |
| `/employee/incidents` | حوادثي |
| `/employee/incidents/:id` | تفاصيل بلاغ |
| `/employee/knowledge` | بحث KB |

### 8.3 فني (`TechnicianLayout`)

| المسار | الصفحة |
|--------|--------|
| `/tech` | لوحة الفني |
| `/tech/incidents` | بلاغاتي |
| `/tech/incidents/:id` | تفاصيل + تحديث حالة |
| `/tech/kb/draft` | مسودة مقال KB |

### 8.4 مدير (`AdminLayout`)

| المسار | الصفحة |
|--------|--------|
| `/admin` | تحليلات |
| `/admin/incidents` | كل البلاغات |
| `/admin/incidents/:id` | تفاصيل (عرض) |
| `/admin/audit` | سجل التدقيق |
| `/admin/users` | المستخدمون |
| `/admin/technicians/new` | إنشاء فني |
| `/admin/sla` | إعدادات SLA |
| `/admin/kb/approval` | اعتماد KB |

### 8.5 واجهة API الرئيسية

| البادئة | الوظيفة |
|---------|---------|
| `/api/auth` | تسجيل، دخول |
| `/api/users` | مستخدمون، فنيون |
| `/api/incidents` | بلاغات، تعليقات، مرفقات، حالة |
| `/api/departments` | أقسام الخدمة |
| `/api/knowledge-base` | بحث، مسودات، نشر |
| `/api/dashboard` | تحليلات |
| `/api/audit-logs` | تدقيق (مدير) |
| `/api/system` | إشعارات، SLA policy |

---

## 9. قاعدة البيانات

**المحرك:** PostgreSQL  
**ORM:** Prisma (`backend/prisma/schema.prisma`)

```mermaid
erDiagram
  User ||--o{ Incident : creates
  User ||--o{ Incident : assigned
  User ||--o| ServiceDepartment : defaultTechnician
  ServiceDepartment ||--o{ Incident : routes
  Category ||--o{ Incident : classifies
  Category ||--o{ KnowledgeBase : groups
  Incident ||--o{ Comment : has
  Incident ||--o{ Attachment : has
  Incident ||--o| SlaManagement : has
  Incident ||--o| AiAnalysis : has
  Incident ||--o{ AuditLog : has
  Incident ||--o{ Notification : links
  User ||--o{ KnowledgeBase : authors
  SlaPolicy ||--|| SlaPolicy : singleton
```

### جداول رئيسية

| الجدول | الغرض |
|--------|--------|
| `users` | حسابات (EMPLOYEE, TECHNICIAN, ADMIN) |
| `service_departments` | أقسام المؤسسة + فني افتراضي |
| `incidents` | البلاغات (قسم، فني، حالة، شرح حل) |
| `categories` | فئات AI وKB |
| `comments` | تعليقات على البلاغ |
| `attachments` | مرفقات |
| `knowledge_base` | مقالات KB |
| `sla_management` | موعد استحقاق لكل بلاغ |
| `sla_policy` | سياسة SLA عامة (صف واحد id=1) |
| `ai_analysis` | نتيجة تصنيف AI |
| `audit_logs` | سجل التدقيق |
| `notifications` | إشعارات المستخدمين |

---

## 10. التقنيات المستخدمة

### 10.1 الواجهة الأمامية (Frontend)

| التقنية | الاستخدام |
|---------|-----------|
| **React 19** | واجهة المستخدم |
| **TypeScript** | أمان الأنواع |
| **Vite 6** | بناء وتطوير سريع |
| **React Router 7** | مسارات الصفحات |
| **Redux Toolkit** | حالة المصادقة (JWT، مستخدم) |
| **TanStack Query** | جلب/cache بيانات API |
| **React Hook Form** | نماذج (بلاغ، تعليق، KB) |
| **Tailwind CSS 4** | تنسيق |
| **Framer Motion** | حركات واجهة |
| **Lucide React** | أيقونات |
| **Recharts** | رسوم لوحة المدير |
| **i18next** | عربي / إنجليزي + RTL |
| **Axios** | طلبات HTTP |
| **Socket.IO Client** | إشعارات وتحديث فوري |

**المجلد:** `frontend/src/` — صفحات، مكوّنات، hooks، API، theme.

### 10.2 الواجهة الخلفية (Backend)

| التقنية | الاستخدام |
|---------|-----------|
| **Node.js** | بيئة التشغيل |
| **Express 5** | HTTP API |
| **TypeScript** | لغة التطوير |
| **Prisma 6** | ORM + migrations |
| **JWT** | مصادقة |
| **bcrypt** | تشفير كلمات المرور |
| **Zod** | التحقق من المدخلات |
| **Multer** | رفع ملفات |
| **Socket.IO** | WebSocket |
| **node-cron** | مهام SLA دورية |
| **Vitest + Supertest** | اختبارات |

**البنية:** `routes` → `services` → `repositories` → Prisma — مع `domain` لقواعد الحالة والوصول.

### 10.3 قاعدة البيانات

| التقنية | الاستخدام |
|---------|-----------|
| **PostgreSQL** | تخزين دائم |
| **Prisma Migrate** | نسخ مخطط DB |
| **Docker Compose** | Postgres محلي (اختياري) |

### 10.4 الأدوات والبنية التحتية

| الأداة | الاستخدام |
|--------|-----------|
| **npm workspaces** | monorepo (`backend` + `frontend`) |
| **ESLint** | جودة الكود |
| **Playwright** | اختبارات E2E (اختياري) |
| **tsx** | تشغيل TypeScript مباشرة |
| **Git** | إصدارات |

**أوامر جذر المشروع:**

| الأمر | الوظيفة |
|-------|---------|
| `npm run dev:backend` | API + Socket |
| `npm run dev:frontend` | Vite |
| `npm run build` | بناء الطرفين |
| `npm run lint` | ESLint |
| `npm run test` | Vitest |
| `npm run seed:org -w backend` | أقسام + فنيون |
| `npm run seed:kb -w backend` | مقالات KB |
| `npm run seed:demo-users -w backend` | حسابات تجريبية |

---

## 11. الملحق العملي

### 11.1 تشغيل سريع

```bash
npm install
docker compose up -d
cp .env.example backend/.env
npm run prisma:migrate -w backend
npm run prisma:seed -w backend
npm run seed:org -w backend
npm run dev:backend    # طرفية 1
npm run dev:frontend   # طرفية 2
```

### 11.2 حسابات تجريبية

| الدور | البريد | كلمة المرور |
|-------|--------|-------------|
| مدير | `admin@sisms.local` | `Password123!` |
| موظف | `employee@sisms.local` | `Password123!` |
| فني (قديم / عام) | `tech@sisms.local` | `Password123!` |

**فنيو الأقسام (بعد `seed:org`):** انظر الجدول في [القسم 2](#2-المؤسسة-والأقسام-الخدمية).

### 11.3 متغيرات بيئة مهمة (`backend/.env`)

| المتغير | الوصف |
|---------|--------|
| `DATABASE_URL` | اتصال PostgreSQL |
| `JWT_SECRET` | سر التوقيع |
| `PORT` | منفذ API (افتراضي 4000) |
| `AI_PROVIDER` | stub / enhanced / gemini |
| `GOOGLE_AI_API_KEY` | عند استخدام gemini |
| `SLA_CRON_IN_API` | تشغيل SLA داخل API |

### 11.4 وثائق تقنية إضافية

| الملف | المحتوى |
|-------|---------|
| [README.md](../README.md) | تشغيل ومختصر |
| [docs/3-architecture.md](3-architecture.md) | معمارية |
| [docs/2-database-schema.md](2-database-schema.md) | مخطط DB تفصيلي |
| [docs/4-api-and-ui-guidelines.md](4-api-and-ui-guidelines.md) | إرشادات API وواجهة |
| [docs/DEPLOYMENT.md](DEPLOYMENT.md) | نشر |

---

*آخر تحديث للتوثيق: يعكس نموذج الأقسام المؤسسية، التوجيه التلقائي للفنيين، وصلاحيات المدير (مراقبة دون تعديل حالة البلاغ).*
