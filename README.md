# On-Call Command Center (demo)

A single-file, mobile-friendly dashboard for a monthly doctors' on-call schedule.
Arabic (RTL) by default with an English toggle, light/dark themes, works on desktop and iPhone.

**All names, phone numbers and e-mails are fictional.**

## Views
Today · Month (grid/list) · Quarter · Timeline · Doctors · Workload · Alerts

## Editing
Tap the lock icon and enter the demo PIN (`1234`, changeable in Settings), then:
add / replace / remove / swap doctors on any shift (tap, or drag on desktop), mark leave,
edit contacts, add or remove doctors, change shift times and rule limits.
Rule checks (double-booking, no rest after nights, leave clashes, empty shifts, limits) warn but never block.
Undo/redo and a change log are included. Edits are saved in the browser on the device;
use Settings → Export / Import (JSON) or the calendar export (ICS) to share.

## Run
Open `index.html` — no build, no server, no dependencies.

---

## الوصف بالعربية

**لوحة قيادة المناوبات** تطبيق ويب تفاعلي تجريبي يعرض جدول مناوبات الأطباء الشهري موزّعاً على ثلاث فترات يومية: صباحية (07:30–15:30)، ومسائية (15:30–23:30)، وليلية (23:30–07:30). يعمل على الجوال والحاسب بملف واحد دون تثبيت أو إنترنت، ويدعم العربية والإنجليزية والوضعين الفاتح والداكن. جميع الأسماء وأرقام الجوال والبريد الإلكتروني وهمية.

**العروض:** اليوم · الشهر · الربع · الجدول الزمني · الإجازات · الأطباء · توزيع العمل · التنبيهات.

**الإجازات:** مخطط شهري ملوّن حسب نوع الإجازة (اعتيادية، مرضية، طارئة، دورة تدريبية، أخرى)، وقائمة بالطلبات وحالتها (معتمدة / قيد الاعتماد)، ورصيد الإجازة السنوي لكل طبيب، مع كشف تلقائي لأي تعارض بين الإجازة والمناوبات.

**التعديل:** أيقونة القفل ثم الرمز التجريبي `1234`؛ يمكن إضافة المناوب أو استبداله أو تبديله أو حذفه، وتسجيل الإجازات، وتعديل بيانات الأطباء، مع تراجع/إعادة وسجل بالتغييرات. تُحفظ التعديلات على نفس الجهاز، وللمشاركة يوجد تصدير JSON وتقويم ICS.

**شرح الأرقام:** من داخل اللوحة اضغط «كيف تُحسب الأرقام» (التغطية، مؤشر التوازن، الساعات، رصيد الإجازات، التنبيهات).

---

## Development
See [`CLAUDE.md`](CLAUDE.md) for architecture, rules and hand-off notes.
`node tools/smoke.mjs` runs a dependency-free browser smoke test (needs Chrome and Node 22+).
