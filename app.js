let fb = null;
let isFirestoreConnected = false;
let unsubscribers = [];

// User preferences and bilingual interface translation. Arabic remains the default.
const UI_TRANSLATIONS = {
    'متابعة الطلبات الجارية': 'Active orders',
    'اليوم المفتوح:': 'Open day:', 'فتح القائمة الرئيسية': 'Open main menu',
    'مدير النظام': 'System administrator', 'أدمن': 'Admin',
    'بحث برقم الطلب، العميل، المندوب...': 'Search order, customer, or rider...',
    '+ أوردر جديد': '+ New order', 'المناديب والموتوسيكلات': 'Riders and motorcycles',
    'المتاجر': 'Stores', 'الأرشيف': 'Archive', 'الحسابات': 'Accounting',
    'سجل التدقيق': 'Audit log', 'تسجيل الدخول للنظام': 'Sign in',
    'أدخل البريد الإلكتروني وكلمة المرور المعتمدة': 'Enter your approved email and password',
    'البريد الإلكتروني': 'Email address', 'كلمة المرور': 'Password',
    'دخول النظام': 'Sign in', 'وصّل - WASSAL | نظام إدارة عمليات التوصيل': 'WASSAL | Delivery Operations',
    'حالة الاتصال': 'Connection status', 'جاري الاتصال...': 'Connecting...',
    'متصل': 'Connected', 'جاري الحفظ...': 'Saving...', 'اتصال محلي': 'Offline',
    'أرشيف الطلبات المنتهية وإقفال اليوميات': 'Completed orders and day closing',
    'أسطول المناديب والموتوسيكلات': 'Riders and motorcycles fleet',
    'المحاسبة والمصروفات والتقارير': 'Accounting, expenses, and reports',
    'سجل التدقيق والرقابة (Audit Log)': 'Audit log and monitoring',
    'تم الاستلام ➔ تحرك للعميل ➔ تم التسليم (أو مرتجع) ➔ تم التوريد والعودة': 'Received ➔ En route ➔ Delivered or returned ➔ Settled',
    'استعراض الطلبات المؤرشفة حسب التاريخ وإقفال اليومية الحالية مع نسخة احتياطية': 'Browse archived orders by date and close the current shift with a backup',
    'إدارة كاملة للأسطول وكشوف أداء لكل مندوب': 'Manage the fleet and view rider performance',
    'قائمة الدخل اليومية والشهرية، إدارة المصروفات، وتصدير التقارير المحمية': 'Daily and monthly income, expenses, and protected report exports',
    'تثبيت التطبيق': 'Install app',
    'طريقة التثبيت': 'How to install',
    'لتثبيت WASSAL على iPhone: اضغط زر المشاركة في Safari، ثم اختر «إضافة إلى الشاشة الرئيسية».': 'To install WASSAL on iPhone: tap Share in Safari, then choose “Add to Home Screen”.',
    'لتثبيت WASSAL على Mac: من قائمة File في Safari اختر Add to Dock.': 'To install WASSAL on Mac: in Safari, choose Add to Dock from the File menu.'
};
Object.assign(UI_TRANSLATIONS, {
    'تقارير الأوردرات والتحصيلات وكشف حساب الطيار': 'Order, collection, and rider statement reports',
    'حدد فترة التقرير، ثم اختَر نوعه أو ابحث باسم العميل أو الطيار': 'Choose a date range and report type, or search by customer or rider',
    'من تاريخ': 'From date', 'إلى تاريخ': 'To date', 'نوع التقرير': 'Report type',
    'كل الأوردرات': 'All orders', 'التحصيلات النقدية': 'Cash collections', 'كشف حساب طيار': 'Rider statement', 'أوردرات عميل': 'Customer orders',
    'كل الطيارين': 'All riders', 'ابحث باسم العميل': 'Search customer name', 'طباعة': 'Print', 'تصدير CSV': 'Export CSV',
    'عدد الأوردرات في الفترة': 'Orders in period', 'أوردرات تم توريدها': 'Settled orders',
    'قيمة الأوردرات المحصلة': 'Collected order value', 'قيمة التوصيل المحصلة': 'Collected delivery fees',
    'إجمالي النقدية المحصلة': 'Total cash collected', 'عدد العملاء': 'Customers',
    'اختَر اسم الطيار لعرض كشف حسابه.': 'Select a rider to view their statement.',
    'لا توجد أوردرات مطابقة للفترة والفلاتر المحددة.': 'No orders match this date range and filter.',
    'أصناف الأوردر وأسعارها': 'Order items and prices', 'اسم الصنف وسعره حقلاّن مستقلان، ويمكن تعديل كل واحد بمفرده.': 'Item name and price are separate fields and can be edited independently.',
    '+ إضافة صنف': '+ Add item', 'مراجعة بيانات الطلب بعد التسليم': 'Review order after delivery', '🧾 مراجعة بيانات الطلب بعد التسليم': '🧾 Review order after delivery',
    '🧾 مراجعة التسليم': '🧾 Review delivery', 'الحذف وتصفير النظام غير متاحين للحفاظ على السجلات': 'Deleting records and resetting the system are disabled to preserve records',
    'الحذف غير متاح في النظام': 'Record deletion is disabled', 'غير متاح': 'Unavailable',
    'مراجعة التوريد': 'Settlement review', 'مراجعة الطلبات بعد التوريد': 'Review settled orders',
    'مركز التقارير': 'Reports center', 'التقارير': 'Reports', 'تم الإلغاء': 'Cancelled',
    'تقرير متجر': 'Store report', 'تقرير كل المتاجر': 'All stores report', 'تقرير كل الطيارين': 'All riders report',
    'الطلبات الملغاة': 'Cancelled orders', 'كل المتاجر': 'All stores',
    'تقرير كل الأوردرات': 'All orders report', 'تقرير التحصيلات النقدية': 'Cash collections report',
    'كشف حساب الطيار': 'Rider statement', 'تقرير أوردرات العميل': 'Customer orders report',
    'حدد فترة التقرير لعرض النتائج.': 'Choose a date range to view results.',
    'إلغاء الطلب': 'Cancel order', 'سبب الإلغاء (اختياري)': 'Cancellation reason (optional)',
    'تأكيد الإلغاء': 'Confirm cancellation', 'رجوع': 'Back', 'التفاصيل': 'Details',
    'تاريخ التوريد': 'Settlement date', 'عدد الطلبات الموردة': 'Settled orders',
    'طلبات سلّمها الطيار': 'Orders delivered by rider', 'قيمة الطلبات': 'Order value',
    'رسوم التوصيل': 'Delivery fees', 'إجمالي القيم': 'Total value',
    'وقت التسليم': 'Delivery time', 'وقت التسليم والتوريد': 'Delivery and settlement time',
    'اضغط لعرض التفاصيل': 'Click to view details', 'حذف مصروف': 'Delete expense',
    'حذف المصروف': 'Delete expense', 'تثبيت WASSAL': 'Install WASSAL',
    'اختر تاريخ التوريد، ثم افتح أي طلب لمراجعة بياناته وتوقيتاته كاملة.': 'Choose a settlement date, then open an order to review its full details and timestamps.',
    'اعرض تقريرًا مستقلًا حسب الفترة، أو اختر الطيار أو اسم العميل. تقارير التحصيل تعرض قيمة الطلب والتوصيل كلًا على حدة.': 'View a date-based report, or choose a rider or customer. Collection reports separate order value and delivery fees.',
    '(-) إجمالي مصروفات التشغيل اليوم': '(-) Total operating expenses today',
    '(-) إجمالي مصروفات الشهر (': '(-) Total monthly expenses (',
    '(+) إيرادات التوصيل الشهرية (': '(+) Monthly delivery revenue (',
    '(+) إيرادات التوصيل المحققة اليوم': '(+) Delivery revenue collected today',
    '(=) صافي الربح الشهري': '(=) Net monthly profit', '(=) صافي ربح اليومية': '(=) Net shift profit',
    '• الكل:': '• All:', '• مساهمة': '• Contribution', '• مصروف:': '• Expense:',
    '+ إضافة متجر جديد': '+ Add store', '+ إضافة مندوب جديد': '+ Add rider',
    '+ إنشاء حساب موظف / أدمن جديد': '+ Create staff/admin account', '+ تسجيل أوردر جديد': '+ New order',
    '+ تسجيل مصروف': '+ Add expense', '+ لقطة فورية': '+ Snapshot now',
    '● 0 بالمكتب': '● 0 available', '● 0 في مهمة': '● 0 on delivery',
    '⚠️ بيانات الدخول غير صحيحة': '⚠️ Invalid login details', '0 أوردر': '0 orders',
    '0 استلام': '0 received', '0 توريد': '0 settled', '0 طريق': '0 en route',
    '1. تم الاستلام': '1. Received', '1. تم الاستلام من المتجر': '1. Picked up from store',
    '2. في الطريق': '2. En route', '2. في الطريق (للعميل)': '2. On the way to customer',
    '3. تسليم / مرتجع': '3. Delivered / returned', '3. تسليم / مرتجع (بانتظار التوريد)': '3. Delivered / returned (awaiting settlement)',
    'آخر 7 أيام': 'Last 7 days', 'أدخل البريد الإلكتروني وكلمة المرور المعتمدة': 'Enter your authorized email and password',
    'أدمن': 'Admin', 'أوردر ناجح)': 'successful orders)', 'أوردرات الشهر': 'Monthly orders',
    'أوردرات اليوم': 'Today’s orders', 'أوردرات اليوم / الشهر': 'Orders today / this month',
    'أوردرات جارية الآن': 'Active orders', 'إجراءات': 'Actions', 'إجمالي الأصناف (ج.م) *': 'Items total (EGP) *',
    'إجمالي طلبات اليوم': 'Total orders today', 'إحصائيات المندوب': 'Rider statistics',
    'إدارة المستخدمين والصلاحيات والنسخ': 'Users, permissions, and backups',
    'إدارة وتسجيل المصروفات التشغيلية': 'Manage and record operating expenses',
    'إرسال الكشف للمتجر (واتساب)': 'Send statement to store (WhatsApp)',
    'إضافة متجر / مطعم جديد': 'Add a store / restaurant', 'إغلاق': 'Close', 'إقفال اليوم': 'Close shift',
    'إقفال اليوم الحالي وبدء يوم جديد': 'Close current shift and start a new day', 'إلغاء': 'Cancel',
    'إنترنت واتصالات': 'Internet and communications', 'إنشاء الحساب وتفعيل الصلاحية فوراً': 'Create account and activate permissions',
    'إنشاء حسابات جديدة للموظفين وتحديد صلاحياتهم والنسخ الاحتياطي': 'Create staff accounts, set permissions, and manage backups',
    'إيجار ومرافق مكتب': 'Office rent and utilities', 'إيراد التوصيل': 'Delivery revenue', 'إيراد توصيل وصّل': 'WASSAL delivery revenue',
    'إيراد:': 'Revenue:', 'إيرادات توصيل اليوم': 'Delivery revenue today',
    'احتساب رسوم التوصيل كاملة على المتجر': 'Charge the full delivery fee to the store',
    'احتساب نصف رسوم التوصيل (50%)': 'Charge half of the delivery fee (50%)', 'استعادة من ملف': 'Restore from file',
    'استعراض': 'Browse', 'اسم العميل *': 'Customer name *', 'اسم المتجر': 'Store name', 'اسم المتجر *': 'Store name *',
    'اسم المندوب (الطيار) *': 'Rider name *', 'اسم الموظف *': 'Employee name *', 'اضغط (+) لإضافة صنف': 'Click (+) to add an item',
    'اضغط على أي مندوب لعرض كشف أدائه، أو قم بإضافة/تعديل بيانات الطيارين': 'Select a rider to view performance, or add/edit rider details',
    'الأرشيف وإقفال اليوم': 'Archive and shift closing', 'الأصناف': 'Items', 'الأكثر طلباً': 'Most orders',
    'الأكثر نشاطاً:': 'Most active:', 'الإجمالي': 'Total', 'البريد الإلكتروني': 'Email address',
    'البريد الإلكتروني للدخول *': 'Login email *', 'التاريخ': 'Date', 'التحصيل والتوصيل': 'Collections and delivery',
    'الترتيب': 'Ranking', 'التشغيل': 'Operations', 'التصنيف': 'Category', 'التصنيف *': 'Category *',
    'التوقيتات': 'Timestamps', 'التوقيتات الكاملة للطلب، التعديل، ورسالة الواتساب': 'Full order, edit, and WhatsApp timestamps',
    'الجدول السريع': 'Quick table', 'الحالة': 'Status', 'الشهر': 'Month', 'الشهر الحالي': 'Current month',
    'الشهر المحدد': 'Selected month', 'الصلاحية *': 'Role *', 'العميل ألغى الطلب عند الوصول': 'Customer cancelled on arrival',
    'العميل لا يرد على الهاتف': 'Customer is not answering', 'العميل والأصناف': 'Customer and items',
    'العنوان بالتفصيل *': 'Full address *', 'العنوان غير واضح أو خارج النطاق': 'Address unclear or outside delivery area',
    'الفترة الزمنية:': 'Date range:', 'الكل': 'All', 'المبلغ': 'Amount', 'المتأخرة (+60د)': 'Overdue (+60 min)',
    'المتاجر الأكثر عملاً': 'Top stores', 'المتاجر المتعاقدة وترتيب الأكثر عملاً': 'Partner stores and rankings',
    'المتجر': 'Store', 'المتجر / المطعم *': 'Store / restaurant *', 'المحاسبة والمصروفات': 'Accounting and expenses',
    'المرحلة': 'Stage', 'المستخدمون المسجلون وتعديل صلاحياتهم': 'Registered users and role management',
    'المستخدمين والنسخ': 'Users and backups', 'المصروفات': 'Expenses', 'المناديب المتاحة': 'Available riders',
    'المناديب والموتوسيكلات': 'Riders and motorcycles', 'المندوب': 'Rider', 'المندوب / الجهة': 'Rider / payee',
    'المندوب المكلف (المتاح بالمكتب فقط) *': 'Assigned rider (available riders only) *', 'الموتوسيكل': 'Motorcycle',
    'الموتوسيكل واللوحة': 'Motorcycle and plate', 'الموردة / المرتجعة': 'Settled / returned',
    'الموظف / المستخدم': 'Employee / user', 'النسخ الاحتياطي المحلي (JSON)': 'Local backup (JSON)', 'الهدف': 'Target',
    'الوقت والتاريخ': 'Time and date', 'اليوم': 'Day', 'اليوم المفتوح': 'Open day', 'اليوم المفتوح حالياً:': 'Current open day:',
    'اليوم المفتوح:': 'Open day:', 'بند)': 'item)', 'بنزين ووقود موتوسيكلات': 'Motorcycle fuel',
    'بنزين، صيانة موتوسيكلات، باقات إنترنت، رواتب، مطبوعات (للمدير فقط)': 'Fuel, maintenance, internet, payroll, and printing (admin only)',
    'بيان المصروف': 'Expense description', 'تأخر تجهيز الطلب من المتجر': 'Store prepared the order late',
    'تأكيد إقفال اليوم وبدء الجديد': 'Confirm shift closing and start the next day',
    'تأكيد المرتجع وإعادته للمتجر': 'Confirm return and send it back to the store',
    'تاريخ اليوم الجديد الذي سيبدأ العمل به *': 'Start date for the new day *', 'تاريخ اليومية': 'Shift date',
    'تاريخ اليومية:': 'Shift date:', 'تحميل نسخة احتياطية': 'Download backup', 'تحويل / تعيين المندوب *': 'Assign / reassign rider *',
    'ترتيب تلقائي للمطاعم والصيدليات والسوبرماركت حسب حجم الأوردرات وكشف حساب لكل متجر': 'Rank stores by order volume and view each store statement',
    'تسجيل أوردر جديد (تم الاستلام)': 'Create order (received)', 'تسجيل الاستلام الآن': 'Record pickup now',
    'تسجيل الدخول للنظام': 'Sign in', 'تسجيل الطلب كمرتجع': 'Mark order as returned', 'تسويق ومطبوعات': 'Marketing and printing',
    'تصدير Excel / CSV': 'Export Excel / CSV', 'تصفية محاسبية معتمدة مع نسخة احتياطية تلقائية': 'Finalize accounts with an automatic backup',
    'تصفير النظام': 'Reset system', 'تعديل الطلب أو تحويله لمندوب آخر': 'Edit order or reassign rider',
    'تفاصيل إضافية للسبب (اختياري)': 'Additional details (optional)', 'تفاصيل التغيير': 'Change details',
    'تقرير إنتاجية المناديب ومعدل السرعة': 'Rider productivity and delivery speed report',
    'تقرير المتاجر وترتيب الأكثر عملاً': 'Store activity and ranking report', 'تقفيل شهري': 'Monthly closing', 'تقفيل يومي': 'Daily closing',
    'جاهزية الأسطول': 'Fleet availability', 'حالة المناديب اللحظية:': 'Live rider status:',
    'حذف': 'Delete', 'حفظ التعديلات': 'Save changes', 'حفظ المتجر': 'Save store', 'حفظ بيانات المندوب': 'Save rider',
    'حلويات ومخبوزات': 'Desserts and bakery', 'خروج': 'Sign out', 'دخول النظام': 'Sign in',
    'رسوم التوصيل (للأدمن)': 'Delivery fee (admin)', 'رسوم التوصيل *': 'Delivery fee *', 'رسوم التوصيل الافتراضية *': 'Default delivery fee *',
    'رقم الطلب': 'Order number', 'رقم الطلب:': 'Order number:', 'رقم اللوحة المعدنية *': 'License plate *',
    'رقم هاتف المندوب (اختياري)': 'Rider phone (optional)', 'رواتب وحوافز': 'Payroll and incentives',
    'سبب آخر (اكتبه بالأسفل)': 'Other reason (enter below)', 'سبب عدم الاستلام / الإرجاع *': 'Reason for failed pickup / return *',
    'سجل الأوقات': 'Timeline', 'سجل التدقيق والرقابة': 'Audit and monitoring',
    'سجل غير قابل للتعديل أو الحذف يوثّق كل عملية تعديل أو حذف أو إقفال يومية ومن قام بها وتوقيتها.': 'An immutable log of edits, deletions, and shift closings, including who performed them and when.',
    'سوبرماركت': 'Supermarket', 'شهر التقرير المحاسبي:': 'Accounting report month:', 'صافي الربح': 'Net profit',
    'المُحصّل': 'Collected', 'صيانة وقطع غيار': 'Maintenance and spare parts',
    'صيدلية': 'Pharmacy', 'طباعة التقرير الشهري': 'Print monthly report', 'طباعة الكشف': 'Print statement', 'عرض الكل': 'Show all',
    'عرض جميع المناديب': 'Show all riders', 'عنوان التوصيل بالتفصيل *': 'Full delivery address *', 'عنوان المتجر *': 'Store address *',
    'عُهدة التجار الموردة': 'Merchant settlements', 'عُهدة بضائع موردة للتجار اليوم (خارج الإيراد):': 'Goods settled to merchants today (not revenue):',
    'عُهدة بضائع موردة للتجار خلال الشهر:': 'Goods settled to merchants this month:',
    'غرفة العمليات (الجاري)': 'Operations (active)', 'قيمة الأوردر للمتجر (للأدمن)': 'Order value for store (admin)',
    'كشف حساب وتصفية المتجر': 'Store statement and settlement', 'كل الجارية': 'All active', 'كل بنود المصروفات': 'All expense categories',
    'كلمة المرور': 'Password', 'كلمة المرور (6 أحرف على الأقل) *': 'Password (at least 6 characters) *',
    'لقطات النسخ الاحتياطي السحابية': 'Cloud backups', 'لوحة المتابعة (3 مراحل)': 'Operations board (3 stages)',
    'مبالغ موردة للتجار': 'Merchant settlements', 'مبالغ موردة للمتاجر': 'Settled to stores', 'مبيعات موردة (الشهر)': 'Monthly settled sales',
    'متوسط زمن التوصيل': 'Average delivery time', 'محتويات الأوردر وسعر كل صنف *': 'Order items and price per item *',
    'محمي على مستوى السيرفر': 'Server protected', 'مدير نظام (صلاحيات كاملة)': 'Administrator (full access)',
    'مرتب تنازلياً حسب عدد الأوردرات': 'Sorted by order count, descending', 'مرتجع مجاني (0 ج.م رسوم توصيل)': 'Free return (EGP 0 delivery fee)',
    'مسح جميع البيانات من قاعدة البيانات نهائياً': 'Permanently delete all database data', 'مصروفات نثرية أخرى': 'Other expenses',
    'مطعم': 'Restaurant', 'ملخص قائمة الدخل — الشهرية': 'Monthly income summary', 'ملخص قائمة الدخل — اليومية': 'Daily income summary',
    'منطقة الخطر (للأدمن فقط)': 'Danger zone (admin only)', 'موظف عمليات (تسجيل ومتابعة فقط)': 'Operations staff (record and track only)',
    'موقف رسوم التوصيل للمرتجع:': 'Delivery fee for returned order:', 'ناجح / مرتجع': 'Delivered / returned',
    'نجم الشهر: —': 'Rider of the month: —', 'نجم اليوم: —': 'Rider of the day: —', 'نسبة المساهمة': 'Contribution rate',
    'نوع العملية': 'Action type', 'نوع الموتوسيكل *': 'Motorcycle type *', 'هاتف العميل *': 'Customer phone *',
    'هاتف العميل مغلق أو غير متاح': 'Customer phone is off or unavailable', 'هاتف المتجر *': 'Store phone *',
    'هامش الربح: 0%': 'Profit margin: 0%', 'وردية اليوم': 'Today’s shift', 'وقت الإقفال': 'Closing time', 'وقت الاستلام': 'Pickup time',
    'يتم احتساب الإيراد وصافي الربح عند الإقفال من الطلبات المغلقة فعلياً فقط، مع حفظ لقطة احتياطية تلقائية قبل الإقفال.': 'Revenue and net profit use only orders actually closed. An automatic backup is saved before closing.',
    'يُسجل على يوم:': 'Recorded for day:',
    'إضافة صنف آخر': 'Add another item', 'اسم الصنف': 'Item name', 'الحي - الشارع - علامة مميزة': 'District - street - landmark',
    'السعر': 'Price', 'الشارع والمنطقة': 'Street and area', 'المبلغ (ج.م)': 'Amount (EGP)',
    'بيان المصروف (مثال: تفويل بنزين 92)': 'Expense description (e.g. motorcycle fuel)',
    'مثال: أ. محمود سالم': 'Example: Mahmoud Salem', 'مثال: أحمد علي': 'Example: Ahmed Ali',
    'مثال: بجاج بوكسر 150': 'Example: Bajaj Boxer 150', 'مثال: تم الاتصال 4 مرات دون رد...': 'Example: Called 4 times with no answer...',
    'مثال: س أ 734': 'Example: AB 734', 'مثال: عبد الرحمن سامي': 'Example: Abdelrahman Sami',
    'مثال: مطعم البركة': 'Example: Al Baraka Restaurant', 'ملاحظات إضافية اختيارية...': 'Optional additional notes...',
    'لا توجد طلبات مسجلة في هذا التاريخ': 'No orders recorded on this date',
    'لم يتم إقفال أي يومية سابقة بعد.': 'No previous shifts have been closed yet.',
    'لا توجد طلبات جارية مطابقة': 'No matching active orders', 'لا توجد نتائج مطابقة لبحث': 'No results match your search',
    'لا توجد سجلات تدقيق مسجلة بعد.': 'No audit records yet.', 'لا يوجد مناديب مضافين بعد': 'No riders added yet',
    'لا يوجد مناديب مسجلون حالياً.': 'No riders registered yet.', 'لا توجد متاجر مسجلة حالياً.': 'No stores registered yet.',
    'لا توجد مصروفات مطابقة': 'No matching expenses', 'لا توجد متاجر مسجلة بعد': 'No stores registered yet',
    'لا يوجد مناديب مسجلون بعد': 'No riders registered yet', 'هذا السجل متاح لمدير النظام فقط': 'This log is available to administrators only',
    '⛔ هذا السجل متاح لمدير النظام فقط': '⛔ This log is available to administrators only',
    '⛔ سجل التدقيق متاح لمدير النظام فقط': '⛔ Audit log is available to administrators only',
    '⛔ إقفال اليومية متاح لمدير النظام فقط': '⛔ Only administrators can close shifts',
    '⛔ الحذف متاح لمدير النظام فقط': '⛔ Only administrators can delete records',
    '⚠️ تعذر الحفظ على السيرفر — تحقق من الصلاحيات أو الاتصال': '⚠️ Could not save to server. Check your permissions or connection.',
    '⚠️ تعذر الحذف من السيرفر': '⚠️ Could not delete from server',
    '⚠️ فشل تسجيل الطلب على السيرفر — تأكد من الاتصال والصلاحيات': '⚠️ Could not create order. Check your connection and permissions.',
    '⚠️ لا يوجد مناديب متاحين حالياً بالمكتب': '⚠️ No riders are currently available',
    '⚠️ يرجى اختيار أو إضافة متجر أولاً': '⚠️ Select or add a store first',
    '⚠️ هذا المندوب لم يعد متاحاً، يرجى اختيار مندوب متاح بالمكتب': '⚠️ This rider is no longer available. Select another rider.',
    '⚠️ حدث خطأ أثناء تصفير البيانات': '⚠️ An error occurred while resetting the data',
    '✅ تم حفظ نسخة احتياطية وتصفير قاعدة البيانات بالكامل': '✅ Backup saved and database reset',
    '👑 مدير النظام': '👑 System administrator', '🎧 موظف عمليات': '🎧 Operations staff',
    '— شهر ': '— month ', 'مرتجع:': 'Returned:', 'في مهمة': 'on delivery', 'بالمكتب': 'available',
    'طريق': 'en route', 'استلام': 'pickup', 'توريد': 'settled', 'ج.م': 'EGP', 'أوردر': 'order',
    'أوردرات': 'orders', 'مندوب': 'rider', 'مناديب': 'riders', 'المتجر': 'store', 'المتاجر': 'stores',
    'الموظف': 'employee', 'المصروفات': 'expenses', 'مصروفات': 'expenses', 'مصروف': 'expense',
    'التوصيل': 'delivery', 'إيراد': 'revenue', 'الربح': 'profit', 'اليوم': 'today', 'الشهر': 'month',
    'الحالة': 'status', 'العميل': 'customer', 'الطلب': 'order', 'الطلبات': 'orders', 'مرتجع': 'returned',
    'مرتجعات': 'returns', 'الكل': 'all', 'متاح': 'available', 'مشغول': 'busy', 'دقيقة': 'min', 'ساعة': 'hr'
});
Object.assign(UI_TRANSLATIONS, {
    '0 ج.م': 'EGP 0', 'سجل اليوميات المقفلة السابقة': 'Previously closed shifts', 'مورد اليوم:': 'Settled today:',
    'وصّل .. هتشوف الفرق': 'WASSAL — See the difference',
    '⚠️ هذا المندوب تم تكليفه بطلب آخر للتو! اختر مندوباً متاحاً.': '⚠️ This rider was just assigned another order. Choose an available rider.',
    '⛔ تصفير النظام متاح لمدير النظام فقط': '⛔ Only administrators can reset the system',
    '✅ تم حفظ نسخة احتياطية وتصفير قاعدة البيانات بالكامل': '✅ Backup saved and database reset',
    '⛔ إقفال اليومية متاح لمدير النظام فقط': '⛔ Only administrators can close shifts',
    '💾 تم تحميل النسخة الاحتياطية الكاملة بنجاح': '💾 Full backup downloaded',
    '⛔ استعادة النسخة الاحتياطية متاحة لمدير النظام فقط': '⛔ Only administrators can restore backups',
    '✅ تم التحقق من البيانات واستعادتها للسحابة بنجاح': '✅ Data validated and restored to the cloud',
    '⚠️ تعذر قراءة أو رفع ملف النسخة الاحتياطية': '⚠️ Could not read or upload the backup file',
    '🔓 مرحباً بك في نظام وصّل المؤمّن': '🔓 Welcome to the secure WASSAL system',
    '⛔ إنشاء الحسابات متاح لمدير النظام فقط': '⛔ Only administrators can create accounts',
    '🔒 تم تسجيل الخروج بنجاح': '🔒 Signed out successfully',
    '☁️ تم حفظ لقطة احتياطية على السحابة بنجاح': '☁️ Cloud backup snapshot saved',
    '⬇️ تم تحميل اللقطة السحابية': '⬇️ Cloud snapshot downloaded',
    '⛔ حذف الطلبات متاح لمدير النظام فقط': '⛔ Only administrators can delete orders',
    '⛔ حذف المتاجر متاح لمدير النظام فقط': '⛔ Only administrators can delete stores',
    '⛔ إضافة وتعديل المناديب متاح لمدير النظام فقط': '⛔ Only administrators can add or edit riders',
    '⚠️ لا يمكن إيقاف مندوب لديه طلب جاري الآن': '⚠️ A rider with an active order cannot be taken offline',
    '⚠️ لا يمكن حذف مندوب لديه أوردرات جارية حالياً': '⚠️ A rider with active orders cannot be deleted',
    '⛔ إضافة المتاجر متاح لمدير النظام فقط': '⛔ Only administrators can add stores',
    '🗑️ تم حذف بند المصروف وتسجيل العملية': '🗑️ Expense deleted and action recorded',
    '⚠️ يرجى اختيار أو إضافة متجر أولاً': '⚠️ Please select or add a store first',
    '✅ تم تحديث بيانات المندوب ': '✅ Rider details updated: ',
    '🏍️ تمت إضافة المندوب ': '🏍️ Rider added: ', '🏪 تمت إضافة متجر ': '🏪 Store added: ',
    '💸 تم تسجيل مصروف ': '💸 Expense recorded: ', 'تم تحديث حالة ': 'Status updated for ',
    ' إلى: ': ' to: ', 'تم تحديث صلاحية الموظف إلى ': 'Employee role changed to ',
    'تم إنشاء حساب (': 'Account created for ', 'وتفعيل صلاحيته فوراً': ' and permissions activated',
    'تم تصدير تقرير شهر ': 'Exported report for ', 'تم استدعاء بيانات العميل (': 'Loaded customer details for ',
    'تم حذف الطلب #': 'Deleted order #', 'وتسجيل العملية في سجل التدقيق': ' and recorded the action in the audit log',
    'تم حذف المتجر "': 'Deleted store "', 'تم تسجيل تحرك #': 'Marked order # as en route at ',
    'تم تسليم #': 'Delivered order #', 'بانتظار توريد المبلغ للمتجر': ' — awaiting store settlement',
    'تم توريد #': 'Settled order #', 'وأصبح المندوب متاحاً بالمكتب': ' — rider is now available',
    'تم تسليم مرتجع #': 'Returned order #', 'تم نسخ رسالة الواتساب للطلب #': 'WhatsApp message copied for order #',
    ' للمتجر وعاد المندوب متاحاً بالمكتب': ' — returned to store; rider is available',
    'تم حذف المندوب ': 'Deleted rider ', 'تم حفظ نسخة احتياطية وإقفال يوم ': 'Backup saved and shift closed for ',
    'بدأ الآن يوم ': ' — new day started: ', 'تم تسجيل الطلب #': 'Order #', 'كمرتجع': ' marked as returned',
    'تم حفظ تعديلات الطلب #': 'Changes saved for order #', 'تم تسجيل #': 'Recorded order #',
    'على يوم ': ' for day ', 'وتأكيده من السيرفر': ' and confirmed by the server',
    'تم حفظ التعديلات': 'Changes saved', 'لا يوجد مستخدمون آخرون مسجلون بعد.': 'No other users registered yet.',
    'لا توجد لقطات سحابية محفوظة بعد (تُنشأ تلقائياً عند إقفال اليوم).': 'No cloud snapshots yet (created automatically when a shift closes).',
    'لا يوجد مناديب مضافين بعد — انتقل إلى تبويب ': 'No riders added yet — go to the ',
    ' لإضافة طياريك.': ' tab to add riders.',
    'تم فحص الملف بنجاح (': 'Backup validated (', ' طلب، ': ' orders, ',
    ' مندوب). هل تريد استبدال قاعدة البيانات السحابية بهذه النسخة؟': ' riders). Replace the current cloud database with this backup?',
    'هل أنت متأكد من حذف الطلب #': 'Are you sure you want to permanently delete order #',
    'هل أنت متأكد من حذف المتجر "': 'Are you sure you want to delete store "',
    'هل أنت متأكد من حذف المندوب "': 'Are you sure you want to remove rider "',
    'نهائياً؟': 'permanently?',
    ' — تحليل حجم الطلبات لكل متجر وكشوف الحساب والتصفية': ' — Analyze order volume and store statements',
    'تحليل حجم الطلبات لكل متجر وكشوف الحساب والتصفية': 'Analyze order volume and store statements',
    'تسجيل الطلب كمرتجع': 'Mark order as returned', 'جارٍ الاتصال...': 'Connecting...', 'جاري الاتصال...': 'Connecting...'
});
Object.assign(UI_TRANSLATIONS, {
    'العربية': 'Arabic', 'م': 'PM', 'ص': 'AM', 'مستخدم': 'User',
    'صلاحية كاملة (مدير)': 'Full access (admin)', 'تسجيل ومتابعة طلبات فقط': 'Create and track orders only',
    'بنية الملف غير صالحة.': 'Invalid file structure.',
    'الملف يفتقد إلى قوائم الطلبات أو المناديب أو المتاجر.': 'The file is missing its orders, riders, or stores lists.',
    'يوجد طلب بدون رقم تعريفي صالح.': 'An order is missing a valid ID.',
    'يوجد مندوب بدون اسم أو معرف.': 'A rider is missing a name or ID.', 'يوجد متجر بدون اسم أو معرف.': 'A store is missing a name or ID.',
    'يوجد مصروف بمبلغ غير صالح.': 'An expense has an invalid amount.', 'متجر': 'Store',
    '🟡 تم الاستلام من المتجر': '🟡 Picked up from store', '🔵 في الطريق للعميل': '🔵 On the way to the customer',
    '🟢 تم التسليم للعميل (جاري التوريد)': '🟢 Delivered (awaiting settlement)',
    '✅ تم التوريد للمتجر والعودة للمكتب': '✅ Settled to store; rider returned to office', 'لم يستلم': 'Not received',
    'اسم الصنف التالي': 'Next item name', 'حذف الصنف': 'Remove item', 'اسم الصنف (مثال: 2 وجبة شيش طاووق)': 'Item name (e.g. 2 chicken meals)',
    'لا توجد طلبات بانتظار التوريد أو إرجاعها للمتجر': 'No orders awaiting settlement or return to store',
    'لا توجد طلبات جارية في هذه المرحلة': 'No active orders at this stage', ' ج.م (توصيل)': ' EGP (delivery)',
    'العميل لم يستلم': 'Customer did not receive the order', '3. تسليم': '3. Delivery', '🔵 (المندوب الحالي)': '🔵 (current rider)',
    '🟢 متاح': '🟢 Available', '⚪ خارج العمل': '⚪ Off duty', '✓ تم التوريد': '✓ Settled', 'جاري': 'In progress',
    '2. في الطريق للعميل': '2. On the way to the customer', '3. تم التسليم (بانتظار التوريد)': '3. Delivered (awaiting settlement)',
    '↩️ مرتجع (جاري إعادته للمتجر)': '↩️ Return in progress', '↩️ مرتجع أُعيد للمتجر': '↩️ Returned to store',
    '4. تم التوريد والعودة': '4. Settled and returned', 'غير محدد': 'Unspecified',
    '3. تعذر التسليم (مرتجع)': '3. Delivery failed (returned)', '3. التسليم للعميل': '3. Delivered to customer',
    '4. إعادة المرتجع للمتجر والعودة': '4. Return to store and rider back', '4. التوريد للمتجر والعودة للمكتب': '4. Settled to store and rider back',
    'في انتظار عودة المندوب للمكتب': 'Waiting for rider to return to the office', 'منذ بداية التشغيل': 'Since operations began',
    '🟢 متاح في المكتب': '🟢 Available at office', '⚪ خارج العمل / غير متاح': '⚪ Off duty / unavailable',
    '🟢 تفعيل': '🟢 Activate', '⚪ إيقاف': '⚪ Disable', ' د': ' days', 'مصروف إداري عام': 'General administrative expense',
    'استعادة نسخة احتياطية': 'Restore backup', 'ملخص الأرباح والخسائر': 'Profit and loss summary', 'القيمة (ج.م)': 'Amount (EGP)',
    'إيرادات التوصيل المحققة': 'Collected delivery revenue', 'إجمالي المصروفات': 'Total expenses',
    'صافي الربح الشهري': 'Net monthly profit', 'مبالغ بضائع موردة للتجار': 'Goods settled to merchants',
    'الهاتف': 'Phone', 'العنوان': 'Address', 'قيمة الأوردر': 'Order value', 'رسوم التوصيل': 'Delivery fee', 'سبب المرتجع': 'Return reason',
    'جاري التحقق والدخول...': 'Verifying and signing in...', '⚠️ البريد الإلكتروني أو كلمة المرور غير صحيحة': '⚠️ Incorrect email or password',
    'تسجيل الدخول لغرفة العمليات': 'Sign in to operations', 'جاري إنشاء الحساب...': 'Creating account...',
    'إنشاء حساب موظف': 'Create staff account', '⚠️ هذا البريد الإلكتروني مسجل بالفعل': '⚠️ This email is already registered',
    '⚠️ تعذر إنشاء الحساب (تأكد أن كلمة المرور 6 أحرف على الأقل)': '⚠️ Could not create account (password must be at least 6 characters)',
    'تعديل صلاحية موظف': 'Change staff role', 'موظف عمليات': 'Operations staff', 'لقطة احتياطية سحابية': 'Cloud backup snapshot',
    'تم حفظ نسخة احتياطية فورية على السيرفر': 'Immediate server backup saved',
    'توثيق غير قابل للتعديل لكل عملية تعديل أو حذف أو إقفال يومية': 'Immutable record of edits, deletions, and shift closings',
    '⚠️ تحذير نهائي: سيتم أخذ نسخة احتياطية سحابية أولاً ثم مسح جميع الطلبات والمناديب والمتاجر والحسابات!\n\nهل أنت متأكد من المتابعة؟': '⚠️ Final warning: a cloud backup will be saved, then all orders, riders, stores, and accounts will be deleted.\n\nAre you sure you want to continue?',
    'حذف طلب': 'Delete order', 'حذف متجر': 'Delete store', 'متاح بالمكتب': 'Available at office', 'خارج العمل': 'Off duty',
    'حذف مندوب': 'Delete rider', 'حذف مصروف': 'Delete expense', 'إقفال يومية': 'Close shift', 'تسجيل مرتجع': 'Record return',
    'تعديل طلب': 'Edit order', 'جاري الحفظ والتأكيد...': 'Saving and confirming...', 'تعديل مندوب': 'Edit rider',
    'إضافة مندوب': 'Add rider', 'إضافة متجر': 'Add store', 'تسجيل مصروف': 'Record expense',
    'تم تصدير تقرير شهر ': 'Exported report for month ', 'هامش الربح: ': 'Profit margin: ',
    ' إلى: ': ' to: '
});
// Extra translations added in the hand-over review.
Object.assign(UI_TRANSLATIONS, {
    "أخذ لقطة احتياطية سحابية تلقائية قبل الإقفال": "Takes an automatic cloud backup before closing",
    "أضف متجراً أولاً": "Add a store first",
    "أكثر تاجر": "Top merchant",
    "إجمالي الأوردرات": "Total orders",
    "إجمالي الدورة الكاملة": "Full cycle total",
    "إجمالي قيمة البضائع": "Total goods value",
    "إجمالي مبيعات البضائع للمتجر": "Total goods sales for the store",
    "إيراد التوصيل المُحصّل": "Collected delivery revenue",
    "استلم": "Picked up",
    "اضغط هنا لعرضها": "Tap here to view",
    "الإيراد المحقق فعلياً من الطلبات المغلقة فقط": "Revenue actually earned from closed orders only",
    "الاسم": "Name",
    "التحرك للعميل": "Heading to customer",
    "السبب": "Reason",
    "الطلبات المغلقة باليومية": "Orders closed in the day",
    "الفترة المحاسبية": "Accounting period",
    "الفترة المعروضة": "Period shown",
    "المبلغ والمدة": "Amount and duration",
    "المدة": "Duration",
    "المصروفات المسجلة في هذا التاريخ": "Expenses recorded on this date",
    "المطلوب": "Required",
    "المطلوب تحصيله": "To collect",
    "اليوم الجاري إقفاله": "Day being closed",
    "بالأرشيف": "in the archive",
    "بالطريق للمتجر": "On the way to the store",
    "بدون مندوب": "No rider",
    "بقيمة": "worth",
    "بيانات العميل والأصناف": "Customer and item details",
    "تأكيد التسليم": "Confirm delivery",
    "تحديث أوردر وصّل": "Wassal order update",
    "تحرك للعميل الآن": "Heading to customer now",
    "تحويل المندوب من": "Reassign rider from",
    "تسليم المرتجع للمتجر": "Hand return to store",
    "تعديل اسم العميل": "Edit customer name",
    "تعديل العنوان": "Edit address",
    "تعديل بيانات المندوب": "Edit rider details",
    "تعذر حفظ النسخة الاحتياطية السحابية": "Could not save the cloud backup",
    "تغيير الصلاحية إلى": "Role changed to",
    "تقرير وصّل المحاسبي": "Wassal accounting report",
    "تم التوريد والعودة للمكتب": "Remitted and returned to the office",
    "تم العثور على": "Found",
    "تم تسليم المرتجع للمتجر والعودة": "Return handed to the store and rider is back",
    "تمت إعادته للمتجر": "Returned to the store",
    "تمت استعادة": "Restored",
    "تواصل مع مدير النظام": "Contact the system admin",
    "توريد لـ": "Remit to",
    "تُحصّل من العميل وتُسلّم للتاجر": "Collected from the customer and handed to the merchant",
    "حمّل نسخة": "Download a copy",
    "خارج العمل حالياً": "Currently off duty",
    "دورة حياة الطلب الكاملة": "Full order lifecycle",
    "رسالة جروب الواتساب": "WhatsApp group message",
    "رسوم المرتجعات المقفلة": "Closed return fees",
    "رسوم توصيل المرتجعات": "Return delivery fees",
    "سبب الإرجاع": "Return reason",
    "سجل رحلات المندوب في هذه الفترة": "Rider trips in this period",
    "سلّم بنجاح": "Delivered successfully",
    "سُلّم": "Delivered",
    "سُلّم في": "Delivered at",
    "شعار وصّل": "Wassal logo",
    "شكراً لتعاملكم مع خدمة وصّل للتوصيل": "Thank you for using Wassal delivery",
    "صافي المستحق تحصيله": "Net amount to collect",
    "صافي المستحق للمتجر": "Net amount due to the store",
    "طلب في الأرشيف مطابق لبحثك": "matching orders in the archive",
    "طلب لا يزال مفتوحاً في الشارع؛ لن يُحتسب في إيراد اليوم المقفل وسيبقى مفتوحاً لإنهائه في اليوم الجديد": "order is still open on the street; it will not count in the closed day's revenue and stays open to finish in the new day",
    "طلب مرتجع": "Returned order",
    "طلع": "Went out",
    "عرض الطلبات": "View orders",
    "على جهازك أولاً": "to your device first",
    "عُهدة بضائع المتاجر": "Store goods custody",
    "فتح واتساب ويب": "Open WhatsApp Web",
    "فحص صارم لهيكل البيانات ونوع الحقول قبل الاستعادة": "Strict check of the data structure and field types before restoring",
    "في الأرشيف": "In the archive",
    "في الجارية": "In active orders",
    "كشف أداء المندوب": "Rider performance report",
    "كشف الأداء": "Performance report",
    "كشف حساب متجر": "Store statement",
    "لا توجد أوردرات مسجلة لهذا المتجر في شهر": "No orders registered for this store in month",
    "لا توجد أوردرات مسجلة لهذا المندوب في هذه الفترة": "No orders registered for this rider in this period",
    "لا توجد أوردرات مسجلة هذا الشهر لعرض ترتيب المتاجر": "No orders registered this month to rank the stores",
    "لا توجد مصروفات مسجلة في شهر": "No expenses recorded in month",
    "لا توجد نتائج مطابقة لـ": "No results matching",
    "لقطة يدوية": "Manual snapshot",
    "للمتجر وأصبح المندوب متاحاً بالمكتب": "to the store and the rider is now available at the office",
    "لم يتم الاستلام": "Not picked up",
    "لم يتم تغيير أي شيء": "Nothing was changed",
    "ليست إيراداً للشركة": "not company revenue",
    "مبالغ البضائع": "Goods amounts",
    "مبيعات الشهر": "Sales this month",
    "متجر عملاً مع وصّل هذا الشهر": "stores worked with Wassal this month",
    "متواجد بالمكتب وجاهز لاستلام أوردرات": "At the office and ready to take orders",
    "محمياً من": "protected from",
    "مخفي من قائمة اختيار الطلبات الجديدة": "Hidden from the new-order rider list",
    "مدة التوصيل": "Delivery time",
    "مدة الطريق": "Travel time",
    "مرتجع لـ": "Return to",
    "مرفوض": "Rejected",
    "مستلم": "Received",
    "مصروف عام": "General expense",
    "مكتمل": "Completed",
    "من إجمالي أوردرات الشهر بمبيعات موردة قدرها": "of this month's orders, with remitted sales of",
    "منع تنفيذ صيغ": "Blocks formulas",
    "مهمة حالية": "Current job",
    "ناجح،": "Successful,",
    "نسبة مساهمته في أوردرات الشهر": "His share of this month's orders",
    "نسخة تلقائية قبل إقفال يومية": "Automatic backup before day closing",
    "نسخة تلقائية قبل الاستعادة": "Automatic backup before restore",
    "هذا الحساب غير مفعّل في النظام": "This account is not activated in the system",
    "وقت الإغلاق والعودة": "Closing and return time",
    "وقت التجهيز بالمتجر": "Store preparation time",
    "وقت التحرك": "Dispatch time",
    "ونسخ رسالة واتساب": "and copy a WhatsApp message",
    "يحتوي على حالة غير معتمدة": "contains an unsupported status",
    "يحتوي على رسوم توصيل غير صالحة": "contains an invalid delivery fee",
    "يحتوي على صيغة تاريخ غير صحيحة": "contains an invalid date format",
    "يحتوي على مبلغ مالي غير صالح": "contains an invalid amount",
    "يستحوذ على": "accounts for",
    "يُخصم رسوم توصيل المرتجعات": "Return delivery fees are deducted",
    "إجمالي التحصيل": "Total collected",
    "إجمالي قبل الإلغاء": "Total before cancellation",
    "إزالة الصنف من الطلب": "Remove item from order",
    "إلغاء طلب": "Cancel order",
    "اكتب سبب الإلغاء لتسهيل المراجعة": "Write the cancellation reason to help review",
    "الطلب تم توريده وإغلاقه؛ لا يمكن تعديل بياناته": "The order was remitted and closed; its data cannot be edited",
    "الطلب تم توريده وإغلاقه؛ متاح للمراجعة فقط": "The order was remitted and closed; view only",
    "الطلب مغلق بعد التوريد؛ هذه البيانات للعرض والمراجعة فقط": "The order is closed after remittance; this data is for viewing only",
    "العميل والمتجر": "Customer and store",
    "القيمة قبل الإلغاء": "Value before cancellation",
    "المتاجر الظاهرة": "Stores shown",
    "بانتظار الإرجاع": "Awaiting return",
    "بدون أصناف مسجلة": "No items recorded",
    "بواسطة": "by",
    "تصفير النظام والحذف غير متاحين للحفاظ على السجلات": "System reset and deletion are disabled to protect the records",
    "تعديل أصناف الأوردر وأسعارها": "Edit order items and prices",
    "تعذر حذف المصروف": "Could not delete the expense",
    "تقارير الطلبات والتحصيلات والعملاء وكشوف حساب الطيارين": "Reports on orders, collections, customers and rider statements",
    "تم إرجاعه للمتجر": "Returned to the store",
    "تم إلغاء الطلب": "Order cancelled",
    "تم استعادة البيانات؛ تم الحفاظ على": "Data restored; kept",
    "تم حذف المصروف": "Expense deleted",
    "توصيل قبل الإلغاء": "Delivery before cancellation",
    "حذف المصروفات متاح لمدير النظام فقط": "Deleting expenses is for the system admin only",
    "رسوم التوصيل الموردة": "Remitted delivery fees",
    "رسوم التوصيل قبل الإلغاء": "Delivery fee before cancellation",
    "رقم الأوردر": "Order number",
    "سيتم حذف المصروف": "The expense will be deleted",
    "سيتم دمج السجلات، مع إبقاء الطلبات التي تم توريدها وإغلاقها دون أي تعديل": "Records will be merged; orders that were remitted and closed stay unchanged",
    "طلب مغلق بعد التوريد": "Order closed after remittance",
    "طلب مغلق دون تعديل": "closed order left unchanged",
    "طلبات تم توريدها": "Remitted orders",
    "قيمة الأوردر قبل الإلغاء": "Order value before cancellation",
    "قيمة الطلبات الموردة": "Remitted orders value",
    "قيمة قبل الإلغاء": "Value before cancellation",
    "لا توجد طلبات ملغاة مطابقة": "No matching cancelled orders",
    "لا توجد طلبات موردة في التاريخ المحدد": "No remitted orders on the selected date",
    "لم يتم تسجيل سبب": "No reason recorded",
    "مراجعة طلبات اليوم أو أي تاريخ سابق بعد توريدها وفتح تفاصيل كل طلب": "Review today's or any earlier date's orders after remittance and open each order's details",
    "مندوب؛ تم تجاوز": "rider; skipped",
    "موافق": "OK",
    "هل تريد المتابعة؟": "Do you want to continue?",
    "وقت الإلغاء": "Cancellation time",
    "ونقله إلى سجل الطلبات الملغاة": "and moved it to the cancelled orders log",
    "بجاج بوكسر": "Bajaj Boxer"
});
const UI_TRANSLATION_KEYS = Object.keys(UI_TRANSLATIONS).sort((a, b) => b.length - a.length);
const UI_ARABIC_TITLE = 'وصّل - WASSAL | نظام إدارة عمليات التوصيل';
function applyUiPreferences() {
    const lang = localStorage.getItem('wassal_language') === 'en' ? 'en' : 'ar';
    const theme = localStorage.getItem('wassal_theme') === 'light' ? 'light' : 'dark';
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
    document.documentElement.dataset.theme = theme;
    document.title = lang === 'en' ? UI_TRANSLATIONS[UI_ARABIC_TITLE] : UI_ARABIC_TITLE;
    const langButton = document.getElementById('language-toggle');
    const themeButton = document.getElementById('theme-toggle');
    if (langButton) langButton.textContent = lang === 'ar' ? 'English' : 'العربية';
    if (themeButton) {
        themeButton.innerHTML = theme === 'dark'
            ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"/></svg>'
            : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
        applyLanguageToTextNode(walker.currentNode, lang);
    }
    applyUiAttributes(document, lang);
}
function applyLanguageToTextNode(node, lang = document.documentElement.lang) {
    // The language button always shows the other language's own name ("English" / "العربية"); never translate it.
    if (node.parentElement && node.parentElement.id === 'language-toggle') return;
    if (node.__wassalOriginal === undefined) node.__wassalOriginal = node.nodeValue;
    const original = node.__wassalOriginal;
    const translated = lang === 'en' ? translateUiText(original) : original;
    const nextValue = translated;
    if (node.nodeValue !== nextValue) node.nodeValue = nextValue;
}
function translateUiText(value) {
    const trimmed = value.trim();
    if (UI_TRANSLATIONS[trimmed]) return value.replace(trimmed, UI_TRANSLATIONS[trimmed]);
    let translated = value;
    for (const source of UI_TRANSLATION_KEYS) {
        // Phrase-only substitutions avoid translating customer, store, and rider names.
        if (source.trim().split(/\s+/).length < 2 && !/[:!?؟.]$/.test(source.trim())) continue;
        if (translated.includes(source)) translated = translated.split(source).join(UI_TRANSLATIONS[source]);
    }
    translated = translated
        .replace(/(\d[\d,]*)\s*أوردر(?:ات)?/g, '$1 orders')
        .replace(/(\d[\d,]*)\s*استلام/g, '$1 pickups')
        .replace(/(\d[\d,]*)\s*طريق/g, '$1 en route')
        .replace(/(\d[\d,]*)\s*توريد/g, '$1 settled')
        .replace(/(\d[\d,]*)\s*مناديب/g, '$1 riders')
        .replace(/(\d[\d,]*)\s*بالمكتب/g, '$1 available')
        .replace(/(\d[\d,]*)\s*في مهمة/g, '$1 on delivery')
        .replace(/(\d[\d,]*)\s*د(?=\s|$)/g, '$1 days')
        .replace(/(\d{1,2}:\d{2})\s*م(?=\s|$)/g, '$1 PM')
        .replace(/(\d{1,2}:\d{2})\s*ص(?=\s|$)/g, '$1 AM')
        .replace(/\s*ج\.م/g, ' EGP');
    return translated;
}
function uiText(value) {
    return document.documentElement.lang === 'en' ? translateUiText(value) : value;
}
function applyUiAttributes(root = document, lang = document.documentElement.lang) {
    const elements = [];
    if (root.nodeType === Node.ELEMENT_NODE && root.matches('[placeholder],[title],[aria-label]')) elements.push(root);
    if (root.querySelectorAll) elements.push(...root.querySelectorAll('[placeholder],[title],[aria-label]'));
    elements.forEach(element => {
        element.__wassalAttributes ||= {};
        ['placeholder', 'title', 'aria-label'].forEach(attribute => {
            if (!element.hasAttribute(attribute)) return;
            if (element.__wassalAttributes[attribute] === undefined) element.__wassalAttributes[attribute] = element.getAttribute(attribute);
            const original = element.__wassalAttributes[attribute];
            const nextValue = lang === 'en' ? translateUiText(original) : original;
            if (element.getAttribute(attribute) !== nextValue) element.setAttribute(attribute, nextValue);
        });
    });
}
document.addEventListener('click', event => {
    if (event.target.closest('#language-toggle')) {
        const nextLanguage = document.documentElement.lang === 'ar' ? 'en' : 'ar';
        localStorage.setItem('wassal_language', nextLanguage);
        applyUiPreferences();
    }
    if (event.target.closest('#theme-toggle')) {
        const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        localStorage.setItem('wassal_theme', next);
        document.documentElement.dataset.theme = next;
        applyUiPreferences();
    }
});
document.addEventListener('DOMContentLoaded', applyUiPreferences);
document.addEventListener('DOMContentLoaded', () => {
    new MutationObserver(records => {
        records.forEach(record => {
            if (record.type === 'attributes') {
                applyUiAttributes(record.target);
                return;
            }
            const nodes = record.type === 'characterData' ? [record.target] : [...record.addedNodes];
            nodes.forEach(node => {
                if (node.nodeType === Node.TEXT_NODE) {
                    applyLanguageToTextNode(node);
                } else if (node.nodeType === Node.ELEMENT_NODE) {
                    applyUiAttributes(node);
                    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
                    while (walker.nextNode()) applyLanguageToTextNode(walker.currentNode);
                }
            });
        });
        }).observe(document.body, { childList: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label'], subtree: true });
});

function setupPwa() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./service-worker.js', { scope: './' })
            .catch(error => console.error('Service worker registration failed:', error));
    }

    const installButton = document.getElementById('install-app');
    if (!installButton) return;

    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    if (isStandalone) return;

    const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isMacSafari = /Safari/i.test(navigator.userAgent) &&
        !/Chrome|Chromium|CriOS|Edg/i.test(navigator.userAgent) &&
        /Macintosh|Mac OS X/i.test(navigator.userAgent) && !isIOS;
    let installPrompt = null;

    if (isIOS || isMacSafari) {
        installButton.classList.remove('hidden');
        installButton.textContent = 'طريقة التثبيت';
        installButton.addEventListener('click', () => {
            const instructions = isIOS
                ? 'لتثبيت WASSAL على iPhone: اضغط زر المشاركة في Safari، ثم اختر «إضافة إلى الشاشة الرئيسية».'
                : 'لتثبيت WASSAL على Mac: من قائمة File في Safari اختر Add to Dock.';
            openAppMessage({ title: 'تثبيت WASSAL', message: uiText(instructions), confirmOnly: true });
        });
    }

    window.addEventListener('beforeinstallprompt', event => {
        event.preventDefault();
        installPrompt = event;
        installButton.classList.remove('hidden');
    });

    installButton.addEventListener('click', async () => {
        if (!installPrompt) return;
        try {
            await installPrompt.prompt();
            await installPrompt.userChoice;
        } catch (error) {
            console.error('PWA installation prompt failed:', error);
        } finally {
            installPrompt = null;
            installButton.classList.add('hidden');
        }
    });

    window.addEventListener('appinstalled', () => {
        installPrompt = null;
        installButton.classList.add('hidden');
    });
}
document.addEventListener('DOMContentLoaded', setupPwa);

// ==================== CLEANUP LEGACY INSECURE STORAGE ====================
(function purgeLegacyLocalStorage() {
    try {
        ['wassal_pin', 'wassal_state', 'wassal_modern_ops', 'wassal_modern_ops_v2'].forEach(k => localStorage.removeItem(k));
        sessionStorage.removeItem('wassal_unlocked');
    } catch (e) {}
})();

// ==================== AUTH, ROLES & ACTION LOCKS ====================
let currentUser = null;
let currentUserRole = 'operator';
let registeredUsers = [];
let auditLogs = [];
let cloudBackups = [];
const activeActionLocks = new Set();

function isAdminUser() {
    return currentUserRole === 'admin';
}

async function withActionLock(lockKey, asyncFn) {
    if (activeActionLocks.has(lockKey)) {
        return null;
    }
    activeActionLocks.add(lockKey);
    try {
        return await asyncFn();
    } finally {
        activeActionLocks.delete(lockKey);
    }
}

// ==================== XSS & CSV FORMULA INJECTION SANITIZATION ====================
function escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function sanitizeCSVCell(val) {
    if (val === null || val === undefined) return '""';
    let str = String(val).replace(/\r?\n|\r/g, ' ');
    // منع تنفيذ صيغ Excel الضارة (Formula Injection)
    if (/^[=+\-@\t\r]/.test(str.trim())) {
        str = "'" + str;
    }
    return `"${str.replace(/"/g, '""')}"`;
}

// ==================== DATE & TIME HELPERS ====================
function getSystemTodayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getActiveShiftDate() {
    return appState.activeDate || getSystemTodayStr();
}

function getNextDateStr(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d + 1);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

function getCurrentMonthStr() {
    return getActiveShiftDate().slice(0, 7);
}

function formatTime12(ts) {
    if (!ts) return '--:--';
    const d = new Date(ts);
    let h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, '0');
    const ampm = h >= 12 ? 'م' : 'ص';
    h = h % 12 || 12;
    return `${h}:${m} ${ampm}`;
}

function formatDateTime12(ts) {
    if (!ts) return '—';
    const d = new Date(ts);
    const datePart = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return `${datePart} (${formatTime12(ts)})`;
}

// ==================== APPLICATION STATE ====================
let appState = {
    activeDate: getSystemTodayStr(),
    closedDays: [],
    riders: [],
    stores: [],
    orders: [],
    expenses: [],
    nextOrderNum: 101
};

let uiState = {
    activeTab: 'operations',
    viewMode: 'kanban',
    statusFilter: 'all',
    riderFilter: 'all',
    selectedOrderId: null,
    selectedRiderStatsId: null,
    riderStatsPeriod: 'today',
    archiveDateFilter: getSystemTodayStr(),
    reportMonth: getSystemTodayStr().slice(0, 7),
    ordersReportFrom: `${getSystemTodayStr().slice(0, 7)}-01`,
    ordersReportTo: getSystemTodayStr(),
    ordersReportType: 'all',
    ordersReportRider: 'all',
    ordersReportStore: 'all',
    ordersReportCustomer: '',
    expenseCatFilter: 'all'
};

let appMessageResolver = null;

function openAppMessage({ title = 'تأكيد', message = '', confirmLabel = 'موافق', cancelLabel = 'إلغاء', confirmOnly = false } = {}) {
    const modal = document.getElementById('modal-app-message');
    if (!modal) return Promise.resolve(false);
    if (appMessageResolver) closeAppMessage(false);
    document.getElementById('app-message-title').textContent = title;
    document.getElementById('app-message-body').textContent = message;
    const accept = document.getElementById('app-message-accept');
    const cancel = document.getElementById('app-message-cancel');
    accept.textContent = confirmLabel;
    cancel.textContent = cancelLabel;
    cancel.classList.toggle('hidden', confirmOnly);
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    return new Promise(resolve => { appMessageResolver = resolve; });
}

function closeAppMessage(result = false) {
    const modal = document.getElementById('modal-app-message');
    modal?.classList.add('hidden');
    modal?.classList.remove('flex');
    if (appMessageResolver) {
        const resolve = appMessageResolver;
        appMessageResolver = null;
        resolve(result);
    }
}

function setSyncStatus(status) {
    const configs = {
        connecting: { text: 'جاري الاتصال...', dot: 'bg-wassalAmber animate-pulse', txt: 'text-wassalAmber' },
        online: { text: 'متصل', dot: 'bg-emerald-500 shadow-[0_0_8px_#10b981]', txt: 'text-emerald-400' },
        pending: { text: 'جاري الحفظ...', dot: 'bg-wassalAmber animate-ping', txt: 'text-wassalAmber' },
        offline: { text: 'اتصال محلي', dot: 'bg-wassalOrange', txt: 'text-wassalOrange' }
    };
    const cfg = configs[status] || configs.online;
    ['desktop', 'mobile'].forEach(prefix => {
        const dotEl = document.getElementById(`${prefix}-sync-dot`);
        const txtEl = document.getElementById(`${prefix}-sync-text`);
        if (dotEl && txtEl) {
            dotEl.className = `w-2 h-2 rounded-full ${cfg.dot}`;
            txtEl.className = `text-[11px] font-black tracking-wide ${cfg.txt}`;
            txtEl.textContent = cfg.text;
        }
    });
}

function applyRolePermissionsUI() {
    const emailEl = document.getElementById('current-user-email');
    const roleBadge = document.getElementById('current-user-role-badge');
    if (emailEl && currentUser) emailEl.textContent = currentUser.email || 'مستخدم';
    if (roleBadge) {
        if (isAdminUser()) {
            roleBadge.textContent = '👑 مدير النظام';
            roleBadge.className = 'px-2 py-0.5 rounded-md bg-wassalOrange/20 text-wassalOrange text-[10px] font-black shrink-0';
        } else {
            roleBadge.textContent = '🎧 موظف عمليات';
            roleBadge.className = 'px-2 py-0.5 rounded-md bg-statusOnway/20 text-statusOnway text-[10px] font-black shrink-0';
        }
    }

    document.querySelectorAll('.admin-only-btn').forEach(el => {
        if (isAdminUser()) {
            el.classList.remove('hidden');
        } else {
            el.classList.add('hidden');
        }
    });

    const editAmt = document.getElementById('edit-order-amount');
    const editFee = document.getElementById('edit-order-fee');
    if (editAmt) editAmt.disabled = !isAdminUser();
    if (editFee) editFee.disabled = !isAdminUser();
}

function renderUsersRolesList() {
    const container = document.getElementById('users-roles-list');
    if (!container) return;
    if (!isAdminUser() || registeredUsers.length === 0) {
        container.innerHTML = `<div class="text-[11px] text-slate-500">لا يوجد مستخدمون آخرون مسجلون بعد.</div>`;
        return;
    }

    container.innerHTML = registeredUsers.map(u => {
        const isSelf = currentUser && u.uid === currentUser.uid;
        return `
            <div class="flex items-center justify-between bg-slateDark border border-slateBorder rounded-lg px-3 py-2">
                <div class="truncate ml-2">
                    <div class="font-bold text-white truncate" dir="ltr">${escapeHTML(u.email)}</div>
                    <div class="text-[10px] text-slate-400">${u.role === 'admin' ? 'صلاحية كاملة (مدير)' : 'تسجيل ومتابعة طلبات فقط'}</div>
                </div>
                <select data-action="change-user-role" data-uid="${escapeHTML(u.uid)}" ${isSelf ? 'disabled' : ''} class="bg-obsidian border border-slateBorder rounded-lg px-2 py-1 text-[11px] font-black text-white">
                    <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>👑 مدير</option>
                    <option value="operator" ${u.role === 'operator' ? 'selected' : ''}>🎧 عمليات</option>
                </select>
            </div>
        `;
    }).join('');
}

function renderCloudBackupsList() {
    const container = document.getElementById('cloud-backups-list');
    if (!container) return;
    if (!isAdminUser() || cloudBackups.length === 0) {
        container.innerHTML = `<div class="text-[11px] text-slate-500 py-1">لا توجد لقطات سحابية محفوظة بعد (تُنشأ تلقائياً عند إقفال اليوم).</div>`;
        return;
    }

    container.innerHTML = cloudBackups.map(b => `
        <div class="flex items-center justify-between bg-slateDark border border-slateBorder rounded-lg px-2.5 py-1.5 text-[11px]">
            <div>
                <div class="font-bold text-white">${escapeHTML(b.label || b.shiftDate)}</div>
                <div class="text-[10px] text-slate-400">${formatDateTime12(b.createdAt)} • ${b.ordersCount || 0} طلب</div>
            </div>
            <button type="button" data-action="download-cloud-snapshot" data-id="${escapeHTML(b.id)}" class="px-2 py-1 rounded bg-statusDone/20 text-statusDone font-black text-[10px] hover:bg-statusDone hover:text-obsidian">تحميل JSON</button>
        </div>
    `).join('');
}

function isOrderActiveInRoom(o) {
    return o.status === 'received' || o.status === 'onway' || o.status === 'delivered' || o.status === 'returning';
}

function isOrderArchived(o) {
    return o.status === 'settled' || o.status === 'returned';
}

const ORDER_OVERDUE_MINUTES = 60;

function isOrderSuccessfullySettled(o) {
    return o.status === 'settled';
}

function syncRidersAvailability() {
    const busyRiderIds = new Set(
        appState.orders
            .filter(o => isOrderActiveInRoom(o))
            .map(o => o.riderId)
    );
    appState.riders.forEach(r => {
        if (busyRiderIds.has(r.id)) {
            r.status = 'busy';
        } else if (r.status === 'busy') {
            r.status = 'available';
        }
    });
}

// ==================== AUDIT LOG & CLOUD SNAPSHOTS ====================
async function writeAuditLog(actionType, targetId, details) {
    if (!fb || !fb.db || !currentUser) return;
    try {
        const logId = `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        await fb.setDoc(fb.doc(fb.db, 'wassal_audit_logs', logId), {
            id: logId,
            ts: Date.now(),
            actorEmail: currentUser.email || currentUser.uid,
            actorRole: currentUserRole,
            actionType: String(actionType),
            targetId: String(targetId),
            details: String(details)
        });
    } catch (err) {
        console.warn('Audit log write warning:', err);
    }
}

async function saveCloudBackupSnapshot(label) {
    if (!fb || !fb.db || !currentUser || !isAdminUser()) return false;
    try {
        const snapshotJson = JSON.stringify(appState);
        // A Firestore document is limited to about 1 MB; report failure instead of pretending it was saved.
        if (snapshotJson.length > 700000) {
            console.warn('Cloud snapshot too large for one document:', snapshotJson.length);
            return false;
        }
        const snapId = `BKP-${Date.now()}`;
        await fb.setDoc(fb.doc(fb.db, 'wassal_backups', snapId), {
            id: snapId,
            createdAt: Date.now(),
            createdBy: currentUser.email || currentUser.uid,
            shiftDate: getActiveShiftDate(),
            label: label || `لقطة ${getActiveShiftDate()}`,
            ordersCount: appState.orders.length,
            snapshotJson
        });
        return true;
    } catch (err) {
        console.error('Cloud snapshot error:', err);
        return false;
    }
}

// ==================== FIRESTORE VERIFIED PERSISTENCE & CHUNKED BATCHES ====================
async function fsSaveDoc(colName, docId, dataObj) {
    if (!fb || !fb.db || !currentUser) return false;
    if (colName === 'wassal_orders') {
        const existingOrder = appState.orders.find(order => String(order.id) === String(docId));
        if (existingOrder && ['settled', 'returned'].includes(existingOrder.status)) {
            showToast('⛔ الطلب تم توريده وإغلاقه؛ لا يمكن تعديل بياناته.');
            return false;
        }
    }
    setSyncStatus('pending');
    try {
        await fb.setDoc(fb.doc(fb.db, colName, String(docId)), { ...dataObj }, { merge: true });
        setSyncStatus(navigator.onLine ? 'online' : 'offline');
        return true;
    } catch (err) {
        console.error(`Firestore setDoc error (${colName}/${docId}):`, err);
        setSyncStatus('offline');
        showToast('⚠️ تعذر الحفظ على السيرفر — تحقق من الصلاحيات أو الاتصال');
        return false;
    }
}

async function fsDeleteDoc(colName, docId) {
    if (!isAdminUser() || !fb?.db || !currentUser || colName !== 'wassal_expenses') {
        showToast('⛔ حذف المصروفات متاح لمدير النظام فقط');
        return false;
    }
    setSyncStatus('pending');
    try {
        await fb.deleteDoc(fb.doc(fb.db, colName, String(docId)));
        setSyncStatus(navigator.onLine ? 'online' : 'offline');
        return true;
    } catch (err) {
        console.error(`Firestore deleteDoc error (${colName}/${docId}):`, err);
        setSyncStatus('offline');
        showToast('⚠️ تعذر حذف المصروف — تحقق من الصلاحيات أو الاتصال');
        return false;
    }
}

async function fsSaveMeta() {
    if (!fb || !fb.db || !currentUser) return false;
    setSyncStatus('pending');
    try {
        await fb.setDoc(fb.doc(fb.db, 'wassal_meta', 'config'), {
            activeDate: appState.activeDate,
            closedDays: appState.closedDays
        }, { merge: true });
        setSyncStatus(navigator.onLine ? 'online' : 'offline');
        return true;
    } catch (err) {
        console.error('Firestore meta save error:', err);
        setSyncStatus('offline');
        return false;
    }
}

async function commitOperationsInChunks(operations) {
    const CHUNK_SIZE = 400;
    for (let i = 0; i < operations.length; i += CHUNK_SIZE) {
        const chunk = operations.slice(i, i + CHUNK_SIZE);
        const batch = fb.writeBatch(fb.db);
        chunk.forEach(op => {
            if (op.type === 'set') {
                batch.set(op.ref, op.data);
            } else if (op.type === 'delete') {
                batch.delete(op.ref);
            }
        });
        await batch.commit();
    }
}

async function createOrderAtomically(orderPayload) {
    if (!fb || !fb.db || !currentUser) return null;
    setSyncStatus('pending');
    const metaRef = fb.doc(fb.db, 'wassal_meta', 'config');
    const riderRef = fb.doc(fb.db, 'wassal_riders', String(orderPayload.riderId));

    try {
        const createdOrder = await fb.runTransaction(fb.db, async (transaction) => {
            const metaSnap = await transaction.get(metaRef);
            const riderSnap = await transaction.get(riderRef);

            if (!riderSnap.exists() || riderSnap.data().status !== 'available') {
                throw new Error('RIDER_NOT_AVAILABLE');
            }

            let currentSeq = 101;
            if (metaSnap.exists() && typeof metaSnap.data().nextOrderNum === 'number') {
                currentSeq = metaSnap.data().nextOrderNum;
            }
            const generatedId = `W-${currentSeq}`;
            const finalOrder = {
                ...orderPayload,
                id: generatedId,
                createdBy: currentUser.email || currentUser.uid
            };

            const orderRef = fb.doc(fb.db, 'wassal_orders', generatedId);
            transaction.set(orderRef, finalOrder);
            transaction.update(riderRef, { status: 'busy' });
            transaction.set(metaRef, {
                nextOrderNum: currentSeq + 1,
                activeDate: appState.activeDate
            }, { merge: true });

            return finalOrder;
        });

        setSyncStatus(navigator.onLine ? 'online' : 'offline');
        return createdOrder;
    } catch (err) {
        console.error('Atomic order creation failed:', err);
        setSyncStatus(navigator.onLine ? 'online' : 'offline');
        if (err.message === 'RIDER_NOT_AVAILABLE') {
            showToast('⚠️ هذا المندوب تم تكليفه بطلب آخر للتو! اختر مندوباً متاحاً.');
            populateSelects();
        } else {
            showToast('⚠️ فشل تسجيل الطلب على السيرفر — تأكد من الاتصال والصلاحيات');
        }
        return null;
    }
}


// ==================== STRICT BACKUP SCHEMA VALIDATOR ====================
function validateBackupSchema(restored) {
    if (!restored || typeof restored !== 'object') return 'بنية الملف غير صالحة.';
    if (!Array.isArray(restored.orders) || !Array.isArray(restored.riders) || !Array.isArray(restored.stores)) {
        return 'الملف يفتقد إلى قوائم الطلبات أو المناديب أو المتاجر.';
    }
    const allowedStatuses = new Set(['received', 'onway', 'delivered', 'settled', 'returning', 'returned']);
    for (const o of restored.orders) {
        if (!o || typeof o.id !== 'string' || !o.id.trim()) return 'يوجد طلب بدون رقم تعريفي صالح.';
        if (!allowedStatuses.has(o.status)) return `الطلب #${o.id} يحتوي على حالة غير معتمدة (${o.status}).`;
        if (typeof Number(o.amount) !== 'number' || Number(o.amount) < 0 || Number.isNaN(Number(o.amount))) {
            return `الطلب #${o.id} يحتوي على مبلغ مالي غير صالح.`;
        }
        if (typeof Number(o.fee) !== 'number' || Number(o.fee) < 0 || Number.isNaN(Number(o.fee))) {
            return `الطلب #${o.id} يحتوي على رسوم توصيل غير صالحة.`;
        }
        if (!o.dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(String(o.dateStr))) {
            return `الطلب #${o.id} يحتوي على صيغة تاريخ غير صحيحة.`;
        }
    }
    for (const r of restored.riders) {
        if (!r || !r.id || !r.name) return 'يوجد مندوب بدون اسم أو معرف.';
    }
    for (const s of restored.stores) {
        if (!s || !s.id || !s.name) return 'يوجد متجر بدون اسم أو معرف.';
    }
    if (Array.isArray(restored.expenses)) {
        for (const e of restored.expenses) {
            if (!e || !e.id || Number(e.amount) <= 0 || Number.isNaN(Number(e.amount))) {
                return 'يوجد مصروف بمبلغ غير صالح.';
            }
        }
    }
    return null;
}

async function resetAllDataSafely() {
    showToast('تصفير النظام والحذف غير متاحين للحفاظ على السجلات');
}

function cleanupListeners() {
    unsubscribers.forEach(unsub => {
        try { unsub(); } catch (e) {}
    });
    unsubscribers = [];
}

async function ensureUserProfileAndRole(user) {
    // Accounts are created only by the system admin. A signed-in user without a profile is not activated.
    const userRef = fb.doc(fb.db, 'wassal_users', user.uid);
    let snap = null;
    try {
        snap = await fb.getDoc(userRef);
    } catch (err) {
        console.error('Profile read failed:', err);
    }
    if (!snap || !snap.exists()) {
        showToast('⛔ هذا الحساب غير مفعّل في النظام. تواصل مع مدير النظام.');
        await fb.signOut(fb.auth);
        return false;
    }
    currentUserRole = snap.data().role === 'admin' ? 'admin' : 'operator';
    applyRolePermissionsUI();
    return true;
}

async function initAuthAndFirestore() {
    setSyncStatus('connecting');
    try {
        fb = await import('./firebase-config.js');

        fb.onAuthStateChanged(fb.auth, async (user) => {
            cleanupListeners();
            const lockScreen = document.getElementById('auth-lock-screen');

            if (!user) {
                currentUser = null;
                currentUserRole = 'operator';
                auditLogs = [];
                cloudBackups = [];
                if (lockScreen) lockScreen.classList.remove('hidden');
                return;
            }

            currentUser = user;
            if (lockScreen) lockScreen.classList.add('hidden');

            if (!(await ensureUserProfileAndRole(user))) return;

            // 1. Users list listener
            unsubscribers.push(
                fb.onSnapshot(fb.collection(fb.db, 'wassal_users'), (snap) => {
                    const list = [];
                    snap.forEach(d => list.push(d.data()));
                    registeredUsers = list;
                    const me = list.find(u => u.uid === user.uid);
                    if (me && me.role !== currentUserRole) {
                        currentUserRole = me.role;
                        applyRolePermissionsUI();
                    }
                    renderUsersRolesList();
                })
            );

            // 2. Meta Config listener
            unsubscribers.push(
                fb.onSnapshot(fb.doc(fb.db, 'wassal_meta', 'config'), (docSnap) => {
                    isFirestoreConnected = true;
                    setSyncStatus(docSnap.metadata.hasPendingWrites ? 'pending' : 'online');
                    if (docSnap.exists()) {
                        const data = docSnap.data();
                        if (data.activeDate) appState.activeDate = data.activeDate;
                        if (typeof data.nextOrderNum === 'number') appState.nextOrderNum = data.nextOrderNum;
                        if (Array.isArray(data.closedDays)) appState.closedDays = data.closedDays;
                        if (!uiState.archiveDateFilter) uiState.archiveDateFilter = appState.activeDate;
                        renderAll();
                    } else {
                        fsSaveMeta();
                    }
                }, () => setSyncStatus('offline'))
            );

            // 3. Orders Collection listener
            unsubscribers.push(
                fb.onSnapshot(fb.collection(fb.db, 'wassal_orders'), (snap) => {
                    isFirestoreConnected = true;
                    setSyncStatus(snap.metadata.hasPendingWrites ? 'pending' : 'online');
                    const list = [];
                    snap.forEach(d => list.push(d.data()));
                    list.sort((a, b) => (Number(b.receivedTs) || 0) - (Number(a.receivedTs) || 0));
                    appState.orders = list;
                    syncRidersAvailability();
                    renderAll();
                }, () => setSyncStatus('offline'))
            );

            // 4. Riders Collection listener
            unsubscribers.push(
                fb.onSnapshot(fb.collection(fb.db, 'wassal_riders'), (snap) => {
                    const list = [];
                    snap.forEach(d => list.push(d.data()));
                    appState.riders = list;
                    syncRidersAvailability();
                    renderAll();
                })
            );

            // 5. Stores Collection listener
            unsubscribers.push(
                fb.onSnapshot(fb.collection(fb.db, 'wassal_stores'), (snap) => {
                    const list = [];
                    snap.forEach(d => list.push(d.data()));
                    appState.stores = list;
                    renderAll();
                })
            );

            // 6. Expenses Collection listener
            unsubscribers.push(
                fb.onSnapshot(fb.collection(fb.db, 'wassal_expenses'), (snap) => {
                    const list = [];
                    snap.forEach(d => list.push(d.data()));
                    list.sort((a, b) => (b.dateStr || '').localeCompare(a.dateStr || ''));
                    appState.expenses = list;
                    renderAll();
                })
            );

            // 7. Audit Logs & Cloud Backups (Admin Only)
            if (isAdminUser()) {
                unsubscribers.push(
                    fb.onSnapshot(fb.collection(fb.db, 'wassal_audit_logs'), (snap) => {
                        const list = [];
                        snap.forEach(d => list.push(d.data()));
                        list.sort((a, b) => (Number(b.ts) || 0) - (Number(a.ts) || 0));
                        auditLogs = list;
                        renderAuditLogs();
                    })
                );

                unsubscribers.push(
                    fb.onSnapshot(fb.collection(fb.db, 'wassal_backups'), (snap) => {
                        const list = [];
                        snap.forEach(d => list.push(d.data()));
                        list.sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
                        cloudBackups = list;
                        renderCloudBackupsList();
                    })
                );
            }
        });
    } catch (err) {
        console.error('Firebase Auth/Firestore init error:', err);
        setSyncStatus('offline');
    }
}

window.addEventListener('online', () => {
    if (isFirestoreConnected) setSyncStatus('online');
});
window.addEventListener('offline', () => setSyncStatus('offline'));

function getStore(id) {
    return appState.stores.find(s => s.id === id) || { name: 'متجر', category: 'مطعم', phone: '', address: '' };
}

function getRider(id) {
    return appState.riders.find(r => r.id === id) || { name: 'مندوب', bike: '', plate: '', phone: '', status: 'available' };
}

function getOrderDurations(order) {
    const now = Date.now();
    const rTs = Number(order.receivedTs) || now;
    const dTs = order.departedTs ? Number(order.departedTs) : null;
    const delTs = order.deliveredTs ? Number(order.deliveredTs) : null;
    const setTs = order.settledTs ? Number(order.settledTs) : null;

    const endTs = setTs || delTs || now;
    const totalMins = Math.max(0, Math.round((endTs - rTs) / 60000));
    const deliveryMins = delTs ? Math.max(0, Math.round((delTs - rTs) / 60000)) : Math.max(0, Math.round((now - rTs) / 60000));
    const waitMins = dTs ? Math.max(0, Math.round((dTs - rTs) / 60000)) : null;
    const roadMins = (dTs && delTs) ? Math.max(0, Math.round((delTs - dTs) / 60000)) : null;

    return { totalMins, deliveryMins, waitMins, roadMins };
}

// ==================== ACCURATE FINANCIAL & SHIFT ACCOUNTING ====================
function computeShiftFinancials(dateStr) {
    const dayOrders = appState.orders.filter(o => o.dateStr === dateStr);
    const settledOrders = dayOrders.filter(o => o.status === 'settled');
    const returnedOrders = dayOrders.filter(o => o.status === 'returned');
    const openOrders = dayOrders.filter(o => isOrderActiveInRoom(o));

    // الإيراد المحقق فعلياً من الطلبات المغلقة فقط (الموردة + رسوم المرتجعات المقفلة)
    const closedOrders = [...settledOrders, ...returnedOrders];
    const realizedDeliveryRevenue = closedOrders.reduce((s, o) => s + Number(o.fee || 0), 0);

    // عُهدة بضائع المتاجر (تُحصّل من العميل وتُسلّم للتاجر — ليست إيراداً للشركة)
    const merchantGoodsSettled = settledOrders.reduce((s, o) => s + Number(o.amount || 0), 0);

    // المصروفات المسجلة في هذا التاريخ
    const expensesTotal = appState.expenses
        .filter(e => e.dateStr === dateStr)
        .reduce((s, e) => s + Number(e.amount || 0), 0);

    const netOperatingProfit = realizedDeliveryRevenue - expensesTotal;

    return {
        dateStr,
        totalOrdersCount: dayOrders.length,
        settledCount: settledOrders.length,
        returnedCount: returnedOrders.length,
        openCount: openOrders.length,
        realizedDeliveryRevenue,
        merchantGoodsSettled,
        expensesTotal,
        netOperatingProfit
    };
}

function getAnalyticsSummary(targetMonth) {
    const today = getActiveShiftDate();
    const month = targetMonth || today.slice(0, 7);

    const todayFin = computeShiftFinancials(today);
    const todayOrders = appState.orders.filter(o => o.dateStr === today);
    const monthOrders = appState.orders.filter(o => (o.dateStr || '').startsWith(month));

    const monthSettledOrders = monthOrders.filter(o => isOrderSuccessfullySettled(o));
    const monthReturnedOrders = monthOrders.filter(o => o.status === 'returned');
    const monthClosedOrders = [...monthSettledOrders, ...monthReturnedOrders];

    const monthRev = monthClosedOrders.reduce((s, o) => s + Number(o.fee || 0), 0);
    const monthSettled = monthSettledOrders.reduce((s, o) => s + Number(o.amount || 0), 0);
    const monthExpensesList = appState.expenses.filter(e => (e.dateStr || '').startsWith(month));
    const monthExp = monthExpensesList.reduce((s, e) => s + Number(e.amount || 0), 0);
    const monthProfit = monthRev - monthExp;

    const storeStats = appState.stores.map(s => {
        const sToday = todayOrders.filter(o => o.storeId === s.id);
        const sMonth = monthOrders.filter(o => o.storeId === s.id);
        const sMonthSuccess = sMonth.filter(o => isOrderSuccessfullySettled(o));
        const settledMonth = sMonthSuccess.reduce((sum, o) => sum + Number(o.amount), 0);
        const settledCount = sMonthSuccess.length;
        const sharePct = monthOrders.length > 0 ? Math.round((sMonth.length / monthOrders.length) * 100) : 0;
        return { store: s, todayCount: sToday.length, monthCount: sMonth.length, settledCount, settledMonth, sharePct };
    }).sort((a, b) => b.monthCount - a.monthCount || b.todayCount - a.todayCount);

    const riderStats = appState.riders.map(r => {
        const rToday = todayOrders.filter(o => o.riderId === r.id);
        const rMonth = monthOrders.filter(o => o.riderId === r.id);
        const rAll = appState.orders.filter(o => o.riderId === r.id);
        const rMonthSuccess = rMonth.filter(o => isOrderSuccessfullySettled(o));
        const rMonthClosed = rMonth.filter(o => isOrderArchived(o));
        const rAllDone = rAll.filter(o => o.status === 'delivered' || isOrderSuccessfullySettled(o));

        const settledMonth = rMonthSuccess.reduce((sum, o) => sum + Number(o.amount), 0);
        const feeMonth = rMonthClosed.reduce((sum, o) => sum + Number(o.fee), 0);
        const avgMins = rAllDone.length > 0
            ? Math.round(rAllDone.reduce((sum, o) => sum + getOrderDurations(o).deliveryMins, 0) / rAllDone.length)
            : null;

        return { rider: r, todayCount: rToday.length, monthCount: rMonth.length, settledMonth, feeMonth, avgMins };
    }).sort((a, b) => b.monthCount - a.monthCount || b.todayCount - a.todayCount);

    return {
        today,
        month,
        todayFin,
        todayOrders,
        monthOrders,
        monthSettledOrders,
        monthReturnedOrders,
        todayRev: todayFin.realizedDeliveryRevenue,
        todaySettled: todayFin.merchantGoodsSettled,
        todayExp: todayFin.expensesTotal,
        todayProfit: todayFin.netOperatingProfit,
        monthRev,
        monthSettled,
        monthExpensesList,
        monthExp,
        monthProfit,
        storeStats,
        riderStats
    };
}

function buildWhatsAppMessage(o) {
    const st = getStore(o.storeId);
    const rd = getRider(o.riderId);
    const { deliveryMins } = getOrderDurations(o);

    const statusArabic = {
        received: '🟡 تم الاستلام من المتجر',
        onway: '🔵 في الطريق للعميل',
        delivered: '🟢 تم التسليم للعميل (جاري التوريد)',
        settled: '✅ تم التوريد للمتجر والعودة للمكتب',
        returning: `🔴 مرتجع (جاري إعادته للمتجر) — السبب: ${o.returnReason || 'لم يستلم'}`,
        returned: `↩️ مرتجع (تمت إعادته للمتجر) — السبب: ${o.returnReason || 'لم يستلم'}`
    };

    return [
        `🟠 *تحديث أوردر وصّل - WASSAL*`,
        `• رقم الطلب: *#${o.id}* (${o.dateStr || getActiveShiftDate()})`,
        `• الحالة: *${statusArabic[o.status] || o.status}*`,
        `• المتجر: ${st.name} (${st.category})`,
        `• المندوب: ${rd.name} (${rd.plate})`,
        `• العميل: ${o.customerName} (${o.phone})`,
        `• العنوان: ${o.address}`,
        o.items ? `• الأصناف: ${o.items}` : null,
        `• وقت الاستلام: ${formatTime12(o.receivedTs)}`,
        o.departedTs ? `• وقت التحرك: ${formatTime12(o.departedTs)}` : null,
        o.deliveredTs ? `• وقت التسليم: ${formatTime12(o.deliveredTs)} (مدة التوصيل: ${deliveryMins} دقيقة)` : null,
        o.settledTs ? `• وقت الإغلاق والعودة: ${formatTime12(o.settledTs)}` : null,
        (o.status === 'returning' || o.status === 'returned')
            ? `• رسوم التوصيل للمرتجع: *${o.fee} ج.م*`
            : `• المطلوب تحصيله: *${Number(o.amount) + Number(o.fee)} ج.م*`,
        `_وصّل .. هتشوف الفرق_`
    ].filter(Boolean).join('\n');
}

function copyToClipboardSafe(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
        return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
}

function showToast(msg) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'pointer-events-auto glass-panel border border-wassalOrange/60 text-white px-4 py-3 rounded-2xl shadow-2xl text-xs font-extrabold flex items-center gap-2.5 transition-all duration-300';
    el.innerHTML = `<span class="w-2.5 h-2.5 rounded-full wassal-grad shrink-0"></span><span>${escapeHTML(msg)}</span>`;
    container.appendChild(el);
    setTimeout(() => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(8px)';
        setTimeout(() => el.remove(), 300);
    }, 3400);
}

// ==================== DYNAMIC ORDER ITEMS HELPERS ====================
function addOrderItemRow(nameVal = '', priceVal = '') {
    const list = document.getElementById('order-items-list');
    if (!list) return;

    const row = document.createElement('div');
    row.className = 'order-item-row flex items-center gap-2';
    row.innerHTML = `
        <input type="text" value="${escapeHTML(nameVal)}" class="item-name flex-1 bg-slateDark border border-slateBorder rounded-xl px-3 py-2 text-white focus:outline-none focus:border-wassalOrange" required placeholder="اسم الصنف التالي">
        <input type="number" value="${escapeHTML(priceVal)}" class="item-price w-24 bg-slateDark border border-slateBorder rounded-xl px-2.5 py-2 text-white focus:outline-none focus:border-wassalOrange" min="0" required placeholder="السعر">
        <button type="button" data-action="remove-order-item-row" title="حذف الصنف" class="w-9 h-9 rounded-xl bg-red-500/15 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/40 font-black text-sm flex items-center justify-center shrink-0">✕</button>
    `;
    list.appendChild(row);
    recalcOrderItemsTotal();
}

function resetOrderItemsRows() {
    const list = document.getElementById('order-items-list');
    if (!list) return;
    list.innerHTML = `
        <div class="order-item-row flex items-center gap-2">
            <input type="text" class="item-name flex-1 bg-slateDark border border-slateBorder rounded-xl px-3 py-2 text-white focus:outline-none focus:border-wassalOrange" required placeholder="اسم الصنف (مثال: 2 وجبة شيش طاووق)">
            <input type="number" class="item-price w-24 bg-slateDark border border-slateBorder rounded-xl px-2.5 py-2 text-white focus:outline-none focus:border-wassalOrange" min="0" required placeholder="السعر">
            <button type="button" data-action="add-order-item-row" title="إضافة صنف آخر" class="w-9 h-9 rounded-xl wassal-grad text-obsidian font-black text-base flex items-center justify-center shrink-0">+</button>
        </div>
    `;
    const amtInput = document.getElementById('input-order-amount');
    if (amtInput) amtInput.value = '';
}

function recalcOrderItemsTotal() {
    const prices = document.querySelectorAll('#order-items-list .item-price');
    let sum = 0;
    let hasAnyPrice = false;
    prices.forEach(inp => {
        if (inp.value !== '') hasAnyPrice = true;
        sum += Number(inp.value) || 0;
    });
    const amtInput = document.getElementById('input-order-amount');
    if (amtInput && hasAnyPrice) {
        amtInput.value = sum;
    }
}

function collectOrderItemsText() {
    const rows = document.querySelectorAll('#order-items-list .order-item-row');
    const parts = [];
    const itemsData = [];
    let computedTotal = 0;

    rows.forEach(row => {
        const name = (row.querySelector('.item-name')?.value || '').trim();
        const price = Number(row.querySelector('.item-price')?.value) || 0;
        if (name) {
            parts.push(`${name} (${price} ج.م)`);
            computedTotal += price;
            itemsData.push({ name, price });
        }
    });

    return {
        itemsText: parts.join(' + '),
        itemsData,
        computedTotal
    };
}

function getOrderItemsData(order) {
    if (Array.isArray(order.itemsData)) {
        return order.itemsData.map(item => ({ name: String(item.name || ''), price: Math.max(0, Number(item.price) || 0) }));
    }
    return String(order.items || '').split(/\s*\+\s*/).filter(Boolean).map(part => {
        const match = part.match(/^(.*?)\s*\((\d+(?:\.\d+)?)\s*(?:ج\.م)?\)$/);
        return match ? { name: match[1].trim(), price: Number(match[2]) || 0 } : { name: part.trim(), price: 0 };
    }).filter(item => item.name);
}

function addEditOrderItemRow(name = '', price = '') {
    const list = document.getElementById('edit-order-items-list');
    if (!list) return;
    const row = document.createElement('div');
    row.className = 'edit-order-item-row grid grid-cols-[1fr_6rem_2.5rem] gap-2';
    row.innerHTML = `
        <input type="text" value="${escapeHTML(name)}" class="edit-item-name min-w-0 bg-slateDark border border-slateBorder rounded-xl px-3 py-2 text-white" placeholder="اسم الصنف">
        <input type="number" value="${escapeHTML(price)}" min="0" class="edit-item-price w-full bg-slateDark border border-slateBorder rounded-xl px-2 py-2 text-white" placeholder="السعر" ${isAdminUser() ? '' : 'disabled'}>
        <button type="button" data-action="remove-edit-order-item-row" title="إزالة الصنف من الطلب" class="rounded-xl bg-red-500/15 text-red-300 font-black">✕</button>`;
    list.appendChild(row);
}

function collectEditOrderItems() {
    return [...document.querySelectorAll('#edit-order-items-list .edit-order-item-row')]
        .map(row => ({
            name: row.querySelector('.edit-item-name')?.value.trim() || '',
            price: Math.max(0, Number(row.querySelector('.edit-item-price')?.value) || 0)
        }))
        .filter(item => item.name);
}

function renderEditOrderItems(order) {
    const list = document.getElementById('edit-order-items-list');
    if (!list) return;
    list.innerHTML = '';
    const items = getOrderItemsData(order);
    (items.length ? items : [{ name: '', price: '' }]).forEach(item => addEditOrderItemRow(item.name, item.price));
}

// ==================== RENDERING ====================
function renderKPIs() {
    const activeD = getActiveShiftDate();
    const currentStats = getAnalyticsSummary(activeD.slice(0, 7));

    const sideDay = document.getElementById('sidebar-active-day');
    const mobDay = document.getElementById('mobile-active-day');
    const topDay = document.getElementById('top-header-active-day');
    if (sideDay) sideDay.textContent = activeD;
    if (mobDay) mobDay.textContent = activeD;
    if (topDay) topDay.textContent = activeD;

    const activeOrdersList = appState.orders.filter(o => isOrderActiveInRoom(o));
    const pickedCount = activeOrdersList.filter(o => o.status === 'received').length;
    const onwayCount = activeOrdersList.filter(o => o.status === 'onway').length;
    const delivWaitCount = activeOrdersList.filter(o => o.status === 'delivered' || o.status === 'returning').length;
    const activeTotal = activeOrdersList.length;
    const archivedTotalCount = appState.orders.filter(o => isOrderArchived(o)).length;

    const totalRidersCount = appState.riders.length;
    const availRiders = appState.riders.filter(r => r.status === 'available').length;
    document.getElementById('kpi-today-orders').textContent = currentStats.todayOrders.length;
    document.getElementById('kpi-month-orders').textContent = currentStats.monthOrders.length;
    document.getElementById('kpi-delivered-sub').textContent = `${currentStats.todayFin.settledCount} (مرتجع: ${currentStats.todayFin.returnedCount})`;
    document.getElementById('kpi-total').textContent = appState.orders.length;

    document.getElementById('kpi-active').textContent = activeTotal;
    document.getElementById('kpi-picked-count').textContent = `${pickedCount} استلام`;
    document.getElementById('kpi-onway-count').textContent = `${onwayCount} طريق`;
    const delivWaitEl = document.getElementById('kpi-deliv-wait-count');
    if (delivWaitEl) delivWaitEl.textContent = `${delivWaitCount} توريد/مرتجع`;

    const topM = currentStats.storeStats[0];
    if (topM && topM.monthCount > 0) {
        document.getElementById('kpi-top-merchant-name').textContent = topM.store.name;
        document.getElementById('kpi-top-merchant-count').textContent = `${topM.monthCount} أوردر (${topM.todayCount} اليوم)`;
        document.getElementById('kpi-top-merchant-share').textContent = `${topM.sharePct}%`;
    } else {
        document.getElementById('kpi-top-merchant-name').textContent = '—';
        document.getElementById('kpi-top-merchant-count').textContent = '0 أوردر';
        document.getElementById('kpi-top-merchant-share').textContent = '0%';
    }

    document.getElementById('kpi-riders-avail').textContent = availRiders;
    const kpiRidersTotalEl = document.getElementById('kpi-riders-total');
    if (kpiRidersTotalEl) kpiRidersTotalEl.textContent = ` / ${totalRidersCount}`;

    const topR = currentStats.riderStats[0];
    document.getElementById('kpi-top-rider-mini').textContent = (topR && topR.monthCount > 0) ? `${topR.rider.name} (${topR.monthCount})` : '—';

    document.getElementById('kpi-today-profit').textContent = currentStats.todayProfit.toLocaleString('ar-EG');
    document.getElementById('kpi-revenue').textContent = currentStats.todayRev.toLocaleString('ar-EG');
    document.getElementById('kpi-today-expense').textContent = currentStats.todayExp.toLocaleString('ar-EG');

    document.getElementById('nav-badge-active').textContent = activeTotal;
    const settledBadge = document.getElementById('nav-badge-settled');
    if (settledBadge) settledBadge.textContent = archivedTotalCount;
    const navLabelRiders = document.getElementById('nav-label-riders');
    if (navLabelRiders) navLabelRiders.textContent = `المناديب والموتوسيكلات (${totalRidersCount})`;
    document.getElementById('nav-badge-riders').textContent = `${availRiders}/${totalRidersCount}`;
    document.getElementById('nav-badge-stores').textContent = appState.stores.length;
    const profitSign = currentStats.todayProfit >= 0 ? '+' : '';
    document.getElementById('nav-badge-profit').textContent = `${profitSign}${currentStats.todayProfit} ج.م`;

    const auditBadge = document.getElementById('nav-badge-audit');
    if (auditBadge) auditBadge.textContent = auditLogs.length;

}

function renderAuditLogs() {
    const tbody = document.getElementById('audit-table-body');
    if (!tbody) return;
    if (!isAdminUser()) {
        tbody.innerHTML = `<tr><td colspan="5" class="py-10 text-center text-red-400 font-bold">⛔ هذا السجل متاح لمدير النظام فقط</td></tr>`;
        return;
    }
    if (auditLogs.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="py-10 text-center text-slate-500">لا توجد سجلات تدقيق مسجلة بعد.</td></tr>`;
        return;
    }

    tbody.innerHTML = auditLogs.map(log => `
        <tr class="hover:bg-slateCard/80">
            <td class="px-4 py-3 font-mono text-slate-400">${escapeHTML(formatDateTime12(log.ts))}</td>
            <td class="px-4 py-3 font-bold text-white" dir="ltr">${escapeHTML(log.actorEmail)}</td>
            <td class="px-4 py-3"><span class="px-2 py-0.5 rounded bg-wassalOrange/15 text-wassalOrange font-black text-[11px]">${escapeHTML(log.actionType)}</span></td>
            <td class="px-4 py-3 font-mono font-bold text-statusOnway">${escapeHTML(log.targetId)}</td>
            <td class="px-4 py-3 text-slate-200">${escapeHTML(log.details)}</td>
        </tr>
    `).join('');
}

function renderFleetRibbon() {
    const container = document.getElementById('fleet-ribbon-list');
    const clearBtn = document.getElementById('clear-rider-pill-btn');
    if (uiState.riderFilter !== 'all') clearBtn.classList.remove('hidden');
    else clearBtn.classList.add('hidden');

    if (appState.riders.length === 0) {
        container.innerHTML = `<div class="text-xs text-slate-400 py-1 px-2">لا يوجد مناديب مضافين بعد — انتقل إلى تبويب <strong class="text-wassalOrange">المناديب والموتوسيكلات</strong> لإضافة طياريك.</div>`;
        return;
    }

    const today = getActiveShiftDate();
    const month = getCurrentMonthStr();

    container.innerHTML = appState.riders.map(r => {
        const activeOrder = appState.orders.find(o => o.riderId === r.id && isOrderActiveInRoom(o));
        const todayCnt = appState.orders.filter(o => o.riderId === r.id && o.dateStr === today).length;
        const monthCnt = appState.orders.filter(o => o.riderId === r.id && (o.dateStr || '').startsWith(month)).length;
        const isSelected = uiState.riderFilter === r.id;

        let dotClass = 'bg-statusDone';
        let subText = `متاح • ${todayCnt} يوم / ${monthCnt} شهر`;
        let borderClass = isSelected ? 'border-wassalOrange bg-wassalOrange/15 ring-1 ring-wassalOrange' : 'border-slateBorder bg-slateCard hover:border-slate-500';

        if (activeOrder) {
            const { totalMins } = getOrderDurations(activeOrder);
            const st = getStore(activeOrder.storeId);
            if (activeOrder.status === 'returning') {
                dotClass = 'bg-red-500 animate-pulse';
                subText = `مرتجع لـ ${escapeHTML(st.name)} (${totalMins}د)`;
            } else if (activeOrder.status === 'delivered') {
                dotClass = 'bg-statusDone animate-pulse';
                subText = `توريد لـ ${escapeHTML(st.name)} (${totalMins}د)`;
            } else if (activeOrder.status === 'onway') {
                dotClass = 'bg-statusOnway animate-pulse';
                subText = `في الطريق (${totalMins}د) • ${todayCnt}ي/${monthCnt}ش`;
            } else {
                dotClass = 'bg-statusPicked';
                subText = `استلام ${escapeHTML(st.name)} (${totalMins}د)`;
            }
        } else if (r.status === 'off') {
            dotClass = 'bg-slate-500';
            subText = `خارج العمل / غير متاح`;
            borderClass = isSelected ? 'border-wassalOrange bg-wassalOrange/15 opacity-75' : 'border-slateBorder bg-obsidian/60 opacity-60 hover:opacity-100';
        }

        return `
            <button type="button" data-action="filter-by-rider-pill" data-id="${escapeHTML(r.id)}" class="shrink-0 flex items-center gap-2.5 px-3 py-2 rounded-xl border ${borderClass} transition-all text-right">
                <span class="w-2.5 h-2.5 rounded-full ${dotClass} shrink-0"></span>
                <div>
                    <div class="text-xs font-black text-white leading-tight">${escapeHTML(r.name)}</div>
                    <div class="text-[10px] text-slate-400 font-bold mt-0.5">${subText}</div>
                </div>
            </button>
        `;
    }).join('');
}

function matchesSearchQuery(o, q) {
    if (!q) return true;
    const st = getStore(o.storeId);
    const rd = getRider(o.riderId);
    const haystack = [
        o.id,
        o.customerName,
        o.address,
        o.items,
        o.phone,
        o.dateStr,
        st.name,
        st.category,
        rd.name,
        rd.plate
    ].filter(Boolean).join(' ').toLowerCase();

    return haystack.includes(q);
}

function getFilteredActiveOrders() {
    const searchEl = document.getElementById('search-input');
    const q = (searchEl ? searchEl.value : '').trim().toLowerCase();

    return appState.orders.filter(o => {
        if (uiState.statusFilter === 'cancelled' ? o.status !== 'cancelled' : (!isOrderActiveInRoom(o) || o.status === 'cancelled')) return false;
        const matchText = matchesSearchQuery(o, q);
        const matchRider = uiState.riderFilter === 'all' || o.riderId === uiState.riderFilter;

        let matchStatus = true;
        if (uiState.statusFilter === 'delivered') {
            matchStatus = (o.status === 'delivered' || o.status === 'returning');
        } else if (uiState.statusFilter === 'cancelled') {
            matchStatus = o.status === 'cancelled';
        } else if (uiState.statusFilter === 'overdue') {
            const { totalMins } = getOrderDurations(o);
            matchStatus = (o.status === 'received' || o.status === 'onway') && totalMins >= ORDER_OVERDUE_MINUTES;
        } else if (uiState.statusFilter !== 'all') {
            matchStatus = o.status === uiState.statusFilter;
        }

        return matchText && matchRider && matchStatus;
    });
}

function renderOrdersBoardAndTable() {
    const searchEl = document.getElementById('search-input');
    const q = (searchEl ? searchEl.value : '').trim().toLowerCase();
    const filtered = getFilteredActiveOrders();

    const archiveMatches = q
        ? appState.orders.filter(o => (isOrderArchived(o) || o.status === 'cancelled') && matchesSearchQuery(o, q))
        : [];

    const colLists = {
        received: filtered.filter(o => o.status === 'received'),
        onway: filtered.filter(o => o.status === 'onway'),
        delivered: filtered.filter(o => o.status === 'delivered' || o.status === 'returning')
    };
    const cancelledOrders = appState.orders.filter(order => order.status === 'cancelled' &&
        (!q || matchesSearchQuery(order, q)) &&
        (uiState.riderFilter === 'all' || order.riderId === uiState.riderFilter));
    const isCancelledView = uiState.statusFilter === 'cancelled';
    const showCancelledBoard = isCancelledView && uiState.viewMode === 'kanban';
    document.getElementById('operations-kanban-container')?.querySelectorAll('.kanban-stage-card').forEach(card => card.classList.toggle('hidden', showCancelledBoard));
    document.getElementById('cancelled-orders-container')?.classList.toggle('hidden', !showCancelledBoard);
    const cancelledCount = document.getElementById('cancelled-filter-count');
    if (cancelledCount) cancelledCount.textContent = cancelledOrders.length;
    const cancelledTotal = document.getElementById('cancelled-orders-total');
    if (cancelledTotal) cancelledTotal.textContent = cancelledOrders.length;
    const cancelledList = document.getElementById('col-list-cancelled');
    if (cancelledList) cancelledList.innerHTML = cancelledOrders.length
        ? cancelledOrders.map(order => buildOrderCard(order)).join('')
        : `<div class="lg:col-span-2 2xl:col-span-3 rounded-xl border border-dashed border-red-500/30 p-8 text-center text-neutral-400">لا توجد طلبات ملغاة مطابقة.</div>`;

    ['received', 'onway', 'delivered'].forEach(stage => {
        const list = colLists[stage];
        document.getElementById(`col-count-${stage}`).textContent = list.length;
        const container = document.getElementById(`col-list-${stage}`);

        if (list.length === 0) {
            const emptyMsg = q
                ? (archiveMatches.length > 0
                    ? `لا توجد نتائج مطابقة لـ "${escapeHTML(searchEl.value)}" في الجارية (توجد ${archiveMatches.length} في الأرشيف — اضغط هنا لعرضها)`
                    : `لا توجد نتائج مطابقة لـ "${escapeHTML(searchEl.value)}"`)
                : (stage === 'delivered'
                    ? 'لا توجد طلبات بانتظار التوريد أو إرجاعها للمتجر'
                    : 'لا توجد طلبات جارية في هذه المرحلة');

            if (q && archiveMatches.length > 0) {
                container.innerHTML = `<button type="button" data-action="set-view-mode" data-mode="table" class="w-full h-44 border border-dashed border-wassalOrange/60 bg-wassalOrange/5 hover:bg-wassalOrange/10 rounded-2xl flex items-center justify-center text-wassalOrange font-bold text-xs text-center px-3 transition-colors">${emptyMsg}</button>`;
            } else {
                const emptyIcon = stage === 'received'
                    ? '<svg width="58" height="58" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg>'
                    : stage === 'onway'
                        ? '<svg width="58" height="58" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 6h11v9H3zM14 10h4l3 3v2h-7z"/><circle cx="7" cy="17" r="2"/><circle cx="18" cy="17" r="2"/></svg>'
                        : '<svg width="58" height="58" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 7l8-4 8 4-8 4zM4 7v10l8 4 8-4V7M12 11v10"/></svg>';
                container.innerHTML = `<div class="h-44 border border-dashed border-slateBorder rounded-2xl flex flex-col items-center justify-center gap-3 text-slate-400 text-xs text-center px-3"><span class="empty-stage-icon">${emptyIcon}</span><span>${emptyMsg}</span></div>`;
            }
            return;
        }
        container.innerHTML = list.map(o => buildOrderCard(o)).join('');
    });

    const tbody = document.getElementById('quick-table-body');
    const rowsToRender = filtered.length > 0 ? filtered : archiveMatches;

    if (rowsToRender.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="py-10 text-center text-slate-500">${q ? `لا توجد نتائج مطابقة لبحث "${escapeHTML(searchEl.value)}"` : 'لا توجد طلبات جارية مطابقة'}</td></tr>`;
        return;
    }

    const archiveNoticeRow = (filtered.length === 0 && archiveMatches.length > 0)
        ? `<tr><td colspan="8" class="py-2.5 px-4 bg-wassalOrange/10 text-wassalOrange font-black text-xs text-center">🔎 تم العثور على ${archiveMatches.length} طلب في الأرشيف مطابق لبحثك:</td></tr>`
        : '';

    tbody.innerHTML = archiveNoticeRow + rowsToRender.map(o => {
        const st = getStore(o.storeId);
        const rd = getRider(o.riderId);
        const { totalMins } = getOrderDurations(o);
        const isOverdue = (o.status === 'received' || o.status === 'onway') && totalMins >= ORDER_OVERDUE_MINUTES;

        const statusPill = o.status === 'received'
            ? `<span class="px-2.5 py-1 rounded-lg bg-statusPicked/15 border border-statusPicked/40 text-statusPicked font-black text-[11px]">1. تم الاستلام • ${totalMins} د</span>`
            : o.status === 'onway'
            ? `<span class="px-2.5 py-1 rounded-lg ${isOverdue ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse' : 'bg-statusOnway/15 border-statusOnway/40 text-statusOnway'} border font-black text-[11px]">2. في الطريق • ${totalMins} د</span>`
            : o.status === 'returning'
            ? `<span class="px-2.5 py-1 rounded-lg bg-red-500/20 border border-red-500/50 text-red-400 font-black text-[11px]">↩️ مرتجع (${escapeHTML(o.returnReason || '')})</span>`
            : o.status === 'delivered'
            ? `<span class="px-2.5 py-1 rounded-lg bg-statusDone/15 border border-statusDone/40 text-statusDone font-black text-[11px]">3. تم التسليم (توريد)</span>`
            : o.status === 'cancelled'
            ? `<span class="px-2.5 py-1 rounded-lg bg-red-500/15 border border-red-500/40 text-red-300 font-black text-[11px]">تم الإلغاء${o.cancelledTs ? ` • ${formatTime12(o.cancelledTs)}` : ''}</span>`
            : `<span class="px-2.5 py-1 rounded-lg bg-slateCard border border-slateBorder text-slate-300 font-black text-[11px]">✓ بالأرشيف</span>`;

        const quickAction = o.status === 'received'
            ? `<button type="button" data-action="move-onway" data-id="${escapeHTML(o.id)}" class="px-2.5 py-1.5 rounded-lg bg-statusOnway/20 hover:bg-statusOnway text-statusOnway hover:text-obsidian font-black text-[11px] transition-colors">تحرك للعميل ➔</button>`
            : o.status === 'onway'
            ? `<div class="flex items-center gap-1">
                <button type="button" data-action="move-delivered" data-id="${escapeHTML(o.id)}" class="px-2.5 py-1.5 rounded-lg bg-statusDone/20 hover:bg-statusDone text-statusDone hover:text-obsidian font-black text-[11px]">✓ تسليم</button>
                <button type="button" data-action="open-return-modal" data-id="${escapeHTML(o.id)}" class="px-2.5 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500 text-red-400 hover:text-white font-black text-[11px]">↩️ مرتجع</button>
               </div>`
            : o.status === 'returning'
            ? `<button type="button" data-action="move-returned-done" data-id="${escapeHTML(o.id)}" class="px-2.5 py-1.5 rounded-lg bg-red-500 text-white font-black text-[11px]">📦 تسليم المرتجع للمتجر</button>`
            : o.status === 'delivered'
            ? `<button type="button" data-action="move-settled" data-id="${escapeHTML(o.id)}" class="px-2.5 py-1.5 rounded-lg wassal-grad text-obsidian font-black text-[11px]">💰 تم التوريد والعودة</button>`
            : o.status === 'cancelled'
            ? `<span class="text-[11px] text-red-300 font-bold">${escapeHTML(o.cancelReason || 'تم الإلغاء')}</span>`
            : `<span class="text-[11px] text-slate-400 font-bold">مكتمل</span>`;

        return `
            <tr data-action="open-drawer" data-id="${escapeHTML(o.id)}" class="hover:bg-slateCard/90 cursor-pointer transition-colors">
                <td class="px-4 py-3.5">
                    <div class="font-black text-wassalOrange">#${escapeHTML(o.id)}</div>
                    <div class="text-[10px] text-slate-500">${escapeHTML(o.dateStr || getActiveShiftDate())}</div>
                </td>
                <td class="px-4 py-3.5">${statusPill}</td>
                <td class="px-4 py-3.5 font-bold text-white">${escapeHTML(st.name)}</td>
                <td class="px-4 py-3.5">
                    <div class="font-bold text-slate-200">${escapeHTML(o.customerName)}</div>
                    <div class="text-[11px] text-slate-400">${escapeHTML(o.address)}</div>
                    ${o.items ? `<div class="text-[10px] text-wassalAmber font-bold mt-0.5">🛒 ${escapeHTML(o.items)}</div>` : ''}
                </td>
                <td class="px-4 py-3.5 font-bold text-slate-200">${escapeHTML(rd.name)}</td>
                <td class="px-4 py-3.5 text-[11px] text-slate-300">
                    <div>استلام: <strong class="text-statusPicked">${formatTime12(o.receivedTs)}</strong></div>
                    ${o.departedTs ? `<div>تحرك: <strong class="text-statusOnway">${formatTime12(o.departedTs)}</strong></div>` : ''}
                    ${o.deliveredTs ? `<div>تسليم: <strong class="text-statusDone">${formatTime12(o.deliveredTs)}</strong></div>` : ''}
                </td>
                <td class="px-4 py-3.5 font-black text-white">${o.status === 'returning' ? escapeHTML(o.fee) + ' ج.م (توصيل)' : (Number(o.amount) + Number(o.fee)) + ' ج.م'}</td>
                <td class="px-4 py-3.5 text-center">
                    <div class="flex items-center justify-center gap-1.5">
                        ${quickAction}
                        ${['received', 'onway'].includes(o.status) ? `<button type="button" data-action="open-cancel-order" data-id="${escapeHTML(o.id)}" class="px-2 py-1.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-[10px] font-bold">إلغاء</button>` : ''}
                        <button type="button" data-action="copy-whatsapp" data-id="${escapeHTML(o.id)}" class="px-2 py-1.5 rounded-lg bg-slateCard hover:bg-slateHover border border-slateBorder text-slate-300 text-[11px] font-bold">واتساب</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function buildOrderCard(o) {
    const store = getStore(o.storeId);
    const rider = getRider(o.riderId);
    const { totalMins, deliveryMins } = getOrderDurations(o);
    const isReturning = o.status === 'returning';
        const isCancelled = o.status === 'cancelled';
        const isOverdue = (o.status === 'received' || o.status === 'onway') && totalMins >= ORDER_OVERDUE_MINUTES;

    const timeBadge = isCancelled
        ? `<span class="px-2 py-0.5 rounded-lg bg-red-500/20 border border-red-500/50 text-red-300 font-black text-[10px]">✖ تم الإلغاء</span>`
        : isReturning
        ? `<span class="px-2 py-0.5 rounded-lg bg-red-500/20 border border-red-500/50 text-red-400 font-black text-[10px]">↩️ مرتجع</span>`
        : o.status === 'delivered'
        ? `<span class="px-2 py-0.5 rounded-lg bg-statusDone/15 border border-statusDone/30 text-statusDone font-black text-[10px]">✓ سُلّم في ${deliveryMins} د</span>`
        : `<span class="px-2 py-0.5 rounded-lg ${isOverdue ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse' : 'bg-slateDark border-slateBorder text-slate-200'} border font-black text-[10px]">⏳ منذ ${totalMins} د</span>`;

    let actionButton = '';
    if (isCancelled) {
        actionButton = `<div class="rounded-xl bg-red-500/10 border border-red-500/30 p-2.5 text-red-300 text-xs font-bold">${escapeHTML(o.cancelReason || 'تم إلغاء الطلب')} ${o.cancelledBy ? `• ${escapeHTML(o.cancelledBy)}` : ''}</div>`;
    } else if (o.status === 'received') {
        actionButton = `<button type="button" data-action="move-onway" data-id="${escapeHTML(o.id)}" class="w-full py-2.5 px-3 rounded-xl bg-statusOnway/20 hover:bg-statusOnway text-statusOnway hover:text-obsidian border border-statusOnway/40 font-black text-xs transition-all">تحرك للعميل ➔</button>`;
    } else if (o.status === 'onway') {
        actionButton = `
            <div class="grid grid-cols-3 gap-1.5">
                <button type="button" data-action="move-delivered" data-id="${escapeHTML(o.id)}" class="col-span-2 py-2.5 px-2 rounded-xl bg-statusDone/20 hover:bg-statusDone text-statusDone hover:text-obsidian border border-statusDone/40 font-black text-xs transition-all">✓ تم التسليم</button>
                <button type="button" data-action="open-return-modal" data-id="${escapeHTML(o.id)}" class="py-2.5 px-2 rounded-xl bg-red-500/15 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/40 font-black text-xs transition-all">↩️ مرتجع</button>
            </div>
        `;
    } else if (o.status === 'delivered') {
        actionButton = `<button type="button" data-action="move-settled" data-id="${escapeHTML(o.id)}" class="w-full py-2.5 px-3 rounded-xl wassal-grad wassal-grad-hover text-obsidian font-black text-xs shadow-md shadow-orange-500/20 transition-all">💰 تم التوريد والعودة للمكتب</button>`;
    } else if (isReturning) {
        actionButton = `<button type="button" data-action="move-returned-done" data-id="${escapeHTML(o.id)}" class="w-full py-2.5 px-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-black text-xs shadow-md shadow-red-500/20 transition-all">📦 تم تسليم المرتجع للمتجر والعودة</button>`;
    }

    const returnReasonBox = isReturning ? `
        <div class="bg-red-500/15 border border-red-500/40 rounded-xl p-2 text-[11px] text-red-300 font-bold">
            ⚠️ سبب الإرجاع: ${escapeHTML(o.returnReason || 'العميل لم يستلم')}
        </div>
    ` : '';

    return `
        <div data-action="open-drawer" data-id="${escapeHTML(o.id)}" class="bg-slateCard hover:bg-slateHover border ${isReturning || isOverdue ? 'border-red-500/70' : 'border-slateBorder hover:border-wassalOrange/50'} rounded-2xl p-4 space-y-3 cursor-pointer transition-all shadow-md">
            <div class="flex items-center justify-between gap-1.5">
                <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="px-2.5 py-0.5 rounded-lg bg-obsidian border border-wassalOrange/40 text-wassalOrange font-black text-xs">#${escapeHTML(o.id)}</span>
                    ${timeBadge}
                </div>
                <div class="flex items-center gap-1">
                    <button type="button" data-action="copy-whatsapp" data-id="${escapeHTML(o.id)}" class="px-2.5 py-1 rounded-lg bg-obsidian hover:bg-statusDone/20 text-slate-300 hover:text-statusDone border border-slateBorder text-[11px] font-bold transition-colors">واتساب</button>
                    ${['received', 'onway'].includes(o.status) ? `<button type="button" data-action="open-cancel-order" data-id="${escapeHTML(o.id)}" class="px-2 py-1 rounded-lg bg-red-500/10 text-red-300 border border-red-500/30 text-[10px] font-bold">إلغاء</button>` : ''}
                </div>
            </div>

            ${returnReasonBox}

            <div class="bg-obsidian/90 rounded-xl p-2 border border-slateBorder grid grid-cols-3 gap-1 text-center text-[11px]">
                <div>
                    <div class="text-[10px] text-statusPicked font-bold">1. استلام</div>
                    <div class="font-black text-white">${formatTime12(o.receivedTs)}</div>
                </div>
                <div class="border-x border-slateBorder">
                    <div class="text-[10px] text-statusOnway font-bold">2. تحرك</div>
                    <div class="font-black ${o.departedTs ? 'text-white' : 'text-slate-600'}">${formatTime12(o.departedTs)}</div>
                </div>
                <div>
                    <div class="text-[10px] ${isReturning ? 'text-red-400' : 'text-statusDone'} font-bold">${isReturning ? 'مرتجع' : '3. تسليم'}</div>
                    <div class="font-black ${isReturning ? 'text-red-400' : (o.deliveredTs ? 'text-statusDone' : 'text-slate-600')}">${isReturning ? formatTime12(o.returnedTs) : formatTime12(o.deliveredTs)}</div>
                </div>
            </div>

            <div class="bg-slateDark/80 rounded-xl p-2.5 border border-slateBorder space-y-1 text-xs">
                <div class="flex items-center justify-between">
                    <span class="font-black text-white">${escapeHTML(store.name)}</span>
                    <span class="text-[10px] px-2 py-0.5 rounded bg-wassalOrange/15 text-wassalOrange font-bold">${escapeHTML(store.category)}</span>
                </div>
                <div class="flex items-center justify-between text-slate-300 text-[11px]">
                    <span>المندوب: <strong class="text-white">${escapeHTML(rider.name)}</strong></span>
                    <span class="text-slate-400">${escapeHTML(rider.plate)}</span>
                </div>
            </div>

            <div class="text-xs space-y-1 bg-obsidian/60 p-2.5 rounded-xl border border-slateBorder/60">
                <div class="flex items-center justify-between">
                    <span class="font-bold text-slate-100">${escapeHTML(o.customerName)}</span>
                    <span class="text-wassalOrange font-mono font-bold text-[11px]">${escapeHTML(o.phone)}</span>
                </div>
                <p class="text-slate-400 text-[11px] truncate">📍 ${escapeHTML(o.address)}</p>
                ${o.items ? `<p class="text-wassalAmber text-[11px] font-bold pt-0.5">🛒 ${escapeHTML(o.items)}</p>` : ''}
            </div>

            <div class="grid grid-cols-3 gap-1 bg-obsidian rounded-xl p-2 border border-slateBorder text-center text-xs">
                <div>
                    <div class="text-[10px] text-slate-400">${isCancelled ? 'قيمة قبل الإلغاء' : 'توريد للمتجر'}</div>
                    <div class="font-extrabold ${isReturning || isCancelled ? 'line-through text-slate-500' : 'text-white'}">${escapeHTML(o.amount)} ج.م</div>
                </div>
                <div class="border-x border-slateBorder">
                    <div class="text-[10px] text-slate-400">${isCancelled ? 'توصيل قبل الإلغاء' : 'التوصيل'}</div>
                    <div class="font-extrabold ${isCancelled ? 'line-through text-slate-500' : 'text-wassalOrange'}">${escapeHTML(o.fee)} ج.م</div>
                </div>
                <div>
                    <div class="text-[10px] text-slate-400">${isCancelled ? 'إجمالي قبل الإلغاء' : 'المطلوب'}</div>
                    <div class="font-black ${isCancelled ? 'line-through text-slate-500' : (isReturning ? 'text-red-400' : 'text-statusDone')}">${isReturning ? escapeHTML(o.fee) : (Number(o.amount) + Number(o.fee))} ج.م</div>
                </div>
            </div>

            <div>
                ${actionButton}
            </div>
        </div>
    `;
}

// ==================== VIEW 2: ARCHIVE & DAY CLOSE RENDERING ====================
function renderArchive() {
    const activeD = getActiveShiftDate();
    const curLabel = document.getElementById('archive-current-day-label');
    if (curLabel) curLabel.textContent = activeD;

    const datePicker = document.getElementById('archive-date-picker');
    if (datePicker && uiState.archiveDateFilter && datePicker.value !== uiState.archiveDateFilter) {
        datePicker.value = uiState.archiveDateFilter;
    }

    const dateSet = new Set([activeD, ...appState.orders.map(o => o.dateStr).filter(Boolean)]);
    const sortedDates = Array.from(dateSet).sort((a, b) => b.localeCompare(a));

    const quickDatesEl = document.getElementById('archive-quick-dates');
    if (quickDatesEl) {
        quickDatesEl.innerHTML = sortedDates.map(d => {
            const isSelected = uiState.archiveDateFilter === d;
            const isOpenDay = d === activeD;
            const cnt = appState.orders.filter(o => o.dateStr === d).length;
            return `
                <button type="button" data-action="archive-select-date" data-date="${escapeHTML(d)}" class="shrink-0 px-3 py-1.5 rounded-xl border text-xs font-black transition-all ${isSelected ? 'wassal-grad text-obsidian border-wassalOrange' : 'bg-obsidian border-slateBorder text-slate-300 hover:border-wassalOrange'}">
                    ${escapeHTML(d)} ${isOpenDay ? '(اليوم المفتوح)' : ''} • [${cnt}]
                </button>
            `;
        }).join('');
    }

    const filteredOrders = uiState.archiveDateFilter
        ? appState.orders.filter(o => o.dateStr === uiState.archiveDateFilter)
        : appState.orders;

    const settledOnly = filteredOrders.filter(o => isOrderSuccessfullySettled(o));
    const closedAll = filteredOrders.filter(o => isOrderArchived(o));
    const merchantCash = settledOnly.reduce((s, o) => s + Number(o.amount), 0);
    const feesCash = closedAll.reduce((s, o) => s + Number(o.fee), 0);

    document.getElementById('arch-stat-count').textContent = filteredOrders.length;
    document.getElementById('arch-stat-settled-count').textContent = `${settledOnly.length} (مرتجع: ${filteredOrders.filter(o => o.status === 'returned').length})`;
    document.getElementById('arch-stat-merchant-cash').textContent = `${merchantCash.toLocaleString('ar-EG')} ج.م`;
    document.getElementById('arch-stat-fees').textContent = `${feesCash.toLocaleString('ar-EG')} ج.م`;

    const tbody = document.getElementById('archive-table-body');
    if (filteredOrders.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="py-10 text-center text-slate-500">لا توجد طلبات مسجلة في هذا التاريخ</td></tr>`;
    } else {
        tbody.innerHTML = filteredOrders.map(o => {
            const st = getStore(o.storeId);
            const rd = getRider(o.riderId);
            const statusMap = {
                received: `<span class="px-2 py-0.5 rounded bg-statusPicked/20 text-statusPicked font-black text-[11px]">تم الاستلام</span>`,
                onway: `<span class="px-2 py-0.5 rounded bg-statusOnway/20 text-statusOnway font-black text-[11px]">في الطريق</span>`,
                delivered: `<span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-black text-[11px]">تم التسليم (توريد)</span>`,
                settled: `<span class="px-2 py-0.5 rounded bg-statusDone/20 text-statusDone font-black text-[11px]">✓ تم التوريد والعودة</span>`,
                returning: `<span class="px-2 py-0.5 rounded bg-red-500/20 text-red-400 font-black text-[11px]">↩️ مرتجع (بالطريق للمتجر)</span>`,
                returned: `<span class="px-2 py-0.5 rounded bg-red-500/20 text-red-300 font-black text-[11px]">↩️ مرتجع أُعيد للمتجر</span>`,
                cancelled: `<span class="px-2 py-0.5 rounded bg-red-500/20 text-red-300 font-black text-[11px]">✖ تم الإلغاء</span>`
            };

            const isRet = o.status === 'returning' || o.status === 'returned';

            return `
                <tr data-action="open-drawer" data-id="${escapeHTML(o.id)}" class="hover:bg-slateCard/80 cursor-pointer">
                    <td class="px-3.5 py-3 font-black text-wassalOrange">#${escapeHTML(o.id)}</td>
                    <td class="px-3.5 py-3 font-mono text-slate-400">${escapeHTML(o.dateStr)}</td>
                    <td class="px-3.5 py-3">
                        <div>${statusMap[o.status] || escapeHTML(o.status)}</div>
                        ${isRet && o.returnReason ? `<div class="text-[10px] text-red-400 mt-0.5">السبب: ${escapeHTML(o.returnReason)}</div>` : ''}
                    </td>
                    <td class="px-3.5 py-3 font-bold text-white">${escapeHTML(st.name)}</td>
                    <td class="px-3.5 py-3">
                        <div class="text-slate-200 font-bold">${escapeHTML(o.customerName)}</div>
                        <div class="text-[11px] text-slate-400">${escapeHTML(o.address)}</div>
                    ${o.items ? `<div class="text-[10px] text-wassalAmber font-bold mt-0.5">🛒 ${escapeHTML(o.items)}</div>` : ''}
                    </td>
                    <td class="px-3.5 py-3 font-bold text-slate-200">${escapeHTML(rd.name)}</td>
                    <td class="px-3.5 py-3 text-[11px]">
                        <span class="text-statusPicked font-bold">${formatTime12(o.receivedTs)}</span> ➔
                        <span class="text-statusOnway font-bold">${formatTime12(o.departedTs)}</span> ➔
                        <span class="${isRet ? 'text-red-400' : 'text-emerald-300'} font-bold">${isRet ? formatTime12(o.returnedTs) : formatTime12(o.deliveredTs)}</span> ➔
                        <span class="text-statusDone font-black">${formatTime12(o.settledTs)}</span>
                    </td>
                    <td class="px-3.5 py-3 font-black">
                        ${isRet
                            ? `<span class="text-red-400">مرتجع</span> + <span class="text-wassalOrange">${escapeHTML(o.fee)} ج.م</span>`
                            : `<span class="text-white">${escapeHTML(o.amount)}</span> + <span class="text-wassalOrange">${escapeHTML(o.fee)} ج.م</span>`}
                    </td>
                </tr>
            `;
        }).join('');
    }

    const closedBody = document.getElementById('closed-days-body');
    if (appState.closedDays.length === 0) {
        closedBody.innerHTML = `<tr><td colspan="8" class="py-8 text-center text-slate-500">لم يتم إقفال أي يومية سابقة بعد.</td></tr>`;
    } else {
        closedBody.innerHTML = appState.closedDays.map(cd => `
            <tr class="hover:bg-slateCard/80">
                <td class="px-4 py-3 font-black text-white font-mono">${escapeHTML(cd.dateStr)}</td>
                <td class="px-4 py-3 text-slate-400">${formatTime12(cd.closedAt)}</td>
                <td class="px-4 py-3 font-black text-white">${escapeHTML(cd.ordersCount)} ناجح / ${escapeHTML(cd.returnedCount || 0)} مرتجع</td>
                <td class="px-4 py-3 font-bold text-slate-200">${Number(cd.settledCash).toLocaleString('ar-EG')} ج.م</td>
                <td class="px-4 py-3 font-black text-statusDone">${Number(cd.revenue).toLocaleString('ar-EG')} ج.م</td>
                <td class="px-4 py-3 font-bold text-red-400">${Number(cd.expenses).toLocaleString('ar-EG')} ج.م</td>
                <td class="px-4 py-3 font-black text-wassalOrange text-sm">${Number(cd.netProfit).toLocaleString('ar-EG')} ج.م</td>
                <td class="px-4 py-3 text-center">
                    <button type="button" data-action="archive-select-date" data-date="${escapeHTML(cd.dateStr)}" class="px-3 py-1 rounded-lg bg-slateCard hover:bg-wassalOrange text-slate-200 hover:text-obsidian font-black text-[11px] transition-colors">عرض الطلبات</button>
                </td>
            </tr>
        `).join('');
    }
}

function openCloseDayModal() {
    if (!isAdminUser()) {
        showToast('⛔ إقفال اليومية متاح لمدير النظام فقط');
        return;
    }
    const activeD = getActiveShiftDate();
    const fin = computeShiftFinancials(activeD);

    const box = document.getElementById('close-day-summary-box');
    box.innerHTML = `
        <div class="flex justify-between"><span class="text-slate-400">اليوم الجاري إقفاله:</span><strong class="text-wassalOrange font-mono">${escapeHTML(activeD)}</strong></div>
        <div class="flex justify-between"><span class="text-slate-400">الطلبات المغلقة باليومية:</span><strong class="text-statusDone">${fin.settledCount} ناجح • ${fin.returnedCount} مرتجع</strong></div>
        <div class="flex justify-between"><span class="text-slate-400">عُهدة بضائع موردة للتجار:</span><strong class="text-white">${fin.merchantGoodsSettled.toLocaleString('ar-EG')} ج.م</strong></div>
        <div class="flex justify-between"><span class="text-slate-400">(+) إيراد التوصيل المُحصّل:</span><strong class="text-statusDone">${fin.realizedDeliveryRevenue.toLocaleString('ar-EG')} ج.م</strong></div>
        <div class="flex justify-between"><span class="text-slate-400">(-) المصروفات التشغيلية:</span><strong class="text-red-400">${fin.expensesTotal.toLocaleString('ar-EG')} ج.م</strong></div>
        <div class="pt-2 border-t border-slateBorder flex justify-between text-sm"><span class="font-black text-white">(=) صافي ربح اليومية:</span><strong class="text-wassalOrange font-black">${fin.netOperatingProfit.toLocaleString('ar-EG')} ج.م</strong></div>
        ${fin.openCount > 0 ? `<div class="mt-2 p-2 rounded-lg bg-wassalOrange/15 border border-wassalOrange/40 text-wassalOrange text-[11px] font-bold">ℹ️ يوجد ${fin.openCount} طلب لا يزال مفتوحاً في الشارع؛ لن يُحتسب في إيراد اليوم المقفل وسيبقى مفتوحاً لإنهائه في اليوم الجديد.</div>` : ''}
    `;

    document.getElementById('input-next-shift-date').value = getNextDateStr(activeD);
    const modal = document.getElementById('modal-close-day');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function openReturnModal(orderId) {
    const o = appState.orders.find(item => item.id === orderId);
    if (!o) return;
    document.getElementById('input-return-order-id').value = o.id;
    document.getElementById('return-modal-order-id').textContent = `#${o.id} (${o.customerName})`;
    document.getElementById('input-return-reason-note').value = '';
    const modal = document.getElementById('modal-return-order');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function openEditOrderModal(orderId) {
    const o = appState.orders.find(item => String(item.id) === String(orderId));
    if (!o) return;
    if (['settled', 'returned'].includes(o.status)) {
        showToast('⛔ الطلب تم توريده وإغلاقه؛ متاح للمراجعة فقط.');
        return;
    }

    document.getElementById('edit-order-id').value = o.id;
    document.getElementById('edit-order-title-id').textContent = `#${o.id}`;
    document.getElementById('edit-order-customer').value = o.customerName || '';
    document.getElementById('edit-order-phone').value = o.phone || '';
    document.getElementById('edit-order-address').value = o.address || '';
    renderEditOrderItems(o);
    document.getElementById('edit-order-amount').value = o.amount || 0;
    document.getElementById('edit-order-fee').value = o.fee || 0;
    applyRolePermissionsUI();

    const riderSel = document.getElementById('edit-order-rider');
    riderSel.innerHTML = appState.riders.map(r => {
        const statusIcon = r.id === o.riderId ? '🔵 (المندوب الحالي)' : (r.status === 'available' ? '🟢 متاح' : (r.status === 'busy' ? '🟠 في مهمة' : '⚪ خارج العمل'));
        return `<option value="${escapeHTML(r.id)}" ${r.id === o.riderId ? 'selected' : ''}>${escapeHTML(r.name)} (${escapeHTML(r.plate)}) - ${statusIcon}</option>`;
    }).join('');

    const modal = document.getElementById('modal-edit-order');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function openStoreStatementModal(storeId) {
    const store = getStore(storeId);
    const targetMonth = uiState.reportMonth || getCurrentMonthStr();
    const storeOrders = appState.orders.filter(o => o.storeId === storeId && (o.dateStr || '').startsWith(targetMonth));

    const settledOrders = storeOrders.filter(o => isOrderSuccessfullySettled(o));
    const returnedOrders = storeOrders.filter(o => o.status === 'returned' || o.status === 'returning');
    const totalMerchantAmount = settledOrders.reduce((s, o) => s + Number(o.amount), 0);
    const returnedDeliveryFees = returnedOrders.reduce((s, o) => s + Number(o.fee || 0), 0);
    const netStoreDue = totalMerchantAmount - returnedDeliveryFees;

    document.getElementById('statement-store-subtitle').textContent = `${store.name} (${store.category}) — شهر ${targetMonth}`;

    const rowsHTML = storeOrders.length === 0
        ? `<tr><td colspan="6" class="py-8 text-center text-slate-500">لا توجد أوردرات مسجلة لهذا المتجر في شهر ${escapeHTML(targetMonth)}</td></tr>`
        : storeOrders.map(o => {
            const isRet = o.status === 'returned' || o.status === 'returning';
            const statusTxt = o.status === 'settled' ? '✓ تم التوريد' : (isRet ? `↩️ مرتجع (${escapeHTML(o.returnReason || '')})` : 'جاري');
            return `
                <tr class="border-b border-slateBorder hover:bg-slateCard/60">
                    <td class="py-2.5 px-2 font-black text-wassalOrange">#${escapeHTML(o.id)}</td>
                    <td class="py-2.5 px-2 text-slate-400 font-mono">${escapeHTML(o.dateStr)}</td>
                    <td class="py-2.5 px-2 text-white">
                        <div>${escapeHTML(o.customerName)}</div>
                        ${o.items ? `<div class="text-[10px] text-slate-400">${escapeHTML(o.items)}</div>` : ''}
                    </td>
                    <td class="py-2.5 px-2">${statusTxt}</td>
                    <td class="py-2.5 px-2 font-bold ${isRet ? 'line-through text-slate-500' : 'text-white'}">${escapeHTML(o.amount)} ج.م</td>
                    <td class="py-2.5 px-2 font-bold text-wassalOrange">${escapeHTML(o.fee)} ج.م</td>
                </tr>
            `;
        }).join('');

    document.getElementById('statement-modal-body').innerHTML = `
        <div class="grid grid-cols-3 gap-3 text-center">
            <div class="bg-obsidian border border-slateBorder rounded-xl p-3">
                <div class="text-[10px] text-slate-400">إجمالي الأوردرات</div>
                <div class="text-lg font-black text-white mt-1">${storeOrders.length}</div>
            </div>
            <div class="bg-obsidian border border-statusDone/40 rounded-xl p-3">
                <div class="text-[10px] text-statusDone">مبالغ البضائع (للمتجر)</div>
                <div class="text-base font-black text-statusDone mt-1">${totalMerchantAmount.toLocaleString('ar-EG')} ج.م</div>
            </div>
            <div class="bg-obsidian border border-red-500/40 rounded-xl p-3">
                <div class="text-[10px] text-red-400">رسوم توصيل المرتجعات</div>
                <div class="text-base font-black text-red-400 mt-1">${returnedDeliveryFees.toLocaleString('ar-EG')} ج.م (${returnedOrders.length})</div>
            </div>
        </div>

        <div class="border border-slateBorder rounded-xl overflow-hidden">
            <table class="w-full text-right text-xs">
                <thead class="bg-obsidian text-slate-400 border-b border-slateBorder">
                    <tr>
                        <th class="py-2 px-2">#</th>
                        <th class="py-2 px-2">التاريخ</th>
                        <th class="py-2 px-2">العميل والأصناف</th>
                        <th class="py-2 px-2">الحالة</th>
                        <th class="py-2 px-2">قيمة الأوردر</th>
                        <th class="py-2 px-2">التوصيل</th>
                    </tr>
                </thead>
                <tbody>${rowsHTML}</tbody>
            </table>
        </div>

        <div class="bg-obsidian border border-wassalOrange/50 rounded-xl p-3.5 space-y-1.5 text-xs">
            <div class="flex justify-between"><span class="text-slate-300">إجمالي مبيعات البضائع للمتجر:</span><strong class="text-white">${totalMerchantAmount.toLocaleString('ar-EG')} ج.م</strong></div>
            <div class="flex justify-between"><span class="text-slate-300">(-) يُخصم رسوم توصيل المرتجعات (${returnedOrders.length} مرتجع):</span><strong class="text-red-400">${returnedDeliveryFees.toLocaleString('ar-EG')} ج.م</strong></div>
            <div class="pt-2 border-t border-slateBorder flex justify-between text-sm">
                <span class="font-black text-wassalOrange">صافي المستحق للمتجر:</span>
                <strong class="text-statusDone font-black text-base">${netStoreDue.toLocaleString('ar-EG')} ج.م</strong>
            </div>
        </div>
    `;

    const waText = [
        `📄 *كشف حساب متجر ${store.name}*`,
        `• الفترة: شهر ${targetMonth}`,
        `• إجمالي الأوردرات: ${storeOrders.length} (${settledOrders.length} ناجح، ${returnedOrders.length} مرتجع)`,
        `• إجمالي قيمة البضائع: ${totalMerchantAmount.toLocaleString('ar-EG')} ج.م`,
        returnedDeliveryFees > 0 ? `• يُخصم رسوم توصيل المرتجعات: -${returnedDeliveryFees.toLocaleString('ar-EG')} ج.م` : null,
        `• *صافي المستحق للمتجر: ${netStoreDue.toLocaleString('ar-EG')} ج.م*`,
        `_شكراً لتعاملكم مع خدمة وصّل للتوصيل 🧡_`
    ].filter(Boolean).join('\n');

    document.getElementById('whatsapp-store-statement-btn').href = `https://wa.me/${encodeURIComponent(store.phone)}?text=${encodeURIComponent(waText)}`;

    const modal = document.getElementById('modal-store-statement');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

// ==================== DRAWER & RIDER PERFORMANCE MODAL ====================
function openOrderDrawer(orderId) {
    const o = appState.orders.find(item => String(item.id) === String(orderId));
    if (!o) return;
    uiState.selectedOrderId = orderId;

    const st = getStore(o.storeId);
    const rd = getRider(o.riderId);
    const { totalMins, deliveryMins, waitMins, roadMins } = getOrderDurations(o);
    const isRet = o.status === 'returning' || o.status === 'returned';
    const isCancelled = o.status === 'cancelled';

    document.getElementById('drawer-order-id').textContent = `#${o.id}`;
    const badge = document.getElementById('drawer-status-badge');
    if (o.status === 'received') {
        badge.className = 'px-2.5 py-1 rounded-lg bg-statusPicked/20 border border-statusPicked/40 text-statusPicked text-xs font-black';
        badge.textContent = '1. تم الاستلام من المتجر';
    } else if (o.status === 'onway') {
        badge.className = 'px-2.5 py-1 rounded-lg bg-statusOnway/20 border border-statusOnway/40 text-statusOnway text-xs font-black';
        badge.textContent = '2. في الطريق للعميل';
    } else if (o.status === 'delivered') {
        badge.className = 'px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-black';
        badge.textContent = '3. تم التسليم (بانتظار التوريد)';
    } else if (o.status === 'returning') {
        badge.className = 'px-2.5 py-1 rounded-lg bg-red-500/20 border border-red-500/40 text-red-400 text-xs font-black';
        badge.textContent = '↩️ مرتجع (جاري إعادته للمتجر)';
    } else if (o.status === 'returned') {
        badge.className = 'px-2.5 py-1 rounded-lg bg-red-500/20 border border-red-500/40 text-red-300 text-xs font-black';
        badge.textContent = '↩️ مرتجع أُعيد للمتجر';
    } else if (o.status === 'cancelled') {
        badge.className = 'px-2.5 py-1 rounded-lg bg-red-500/20 border border-red-500/40 text-red-300 text-xs font-black';
        badge.textContent = '✖ تم إلغاء الطلب';
    } else {
        badge.className = 'px-2.5 py-1 rounded-lg bg-statusDone/20 border border-statusDone/40 text-statusDone text-xs font-black';
        badge.textContent = '4. تم التوريد والعودة';
    }

    const waMessage = buildWhatsAppMessage(o);

    document.getElementById('drawer-content').innerHTML = `
        ${isRet ? `
        <div class="bg-red-500/15 border border-red-500/40 rounded-2xl p-3.5 text-xs space-y-1">
            <div class="font-black text-red-400">⚠️ طلب مرتجع (لم يتم الاستلام)</div>
            <div class="text-slate-200 font-bold">السبب: ${escapeHTML(o.returnReason || 'غير محدد')}</div>
        </div>` : ''}
        ${o.status === 'cancelled' ? `<div class="bg-red-500/10 border border-red-500/30 rounded-2xl p-3.5 text-xs space-y-1"><div class="font-black text-red-300">تم إلغاء الطلب</div><div class="text-neutral-200">السبب: ${escapeHTML(o.cancelReason || 'لم يتم تسجيل سبب')}</div><div class="text-neutral-400">وقت الإلغاء: ${formatDateTime12(o.cancelledTs)} • بواسطة: ${escapeHTML(o.cancelledBy || '—')}</div></div>` : ''}

        <div class="bg-slateCard border border-slateBorder rounded-2xl p-4 space-y-4">
            <div class="flex items-center justify-between">
                <h4 class="text-xs font-black text-white">⏱️ دورة حياة الطلب الكاملة (${escapeHTML(o.dateStr)})</h4>
                <span class="text-xs font-black text-wassalOrange">المدة: ${deliveryMins} د</span>
            </div>

            <div class="relative pr-6 space-y-4 before:content-[''] before:absolute before:right-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slateBorder">
                <div class="relative">
                    <span class="absolute -right-6 top-1 w-3.5 h-3.5 rounded-full bg-statusPicked ring-4 ring-statusPicked/20"></span>
                    <div class="flex items-center justify-between text-xs">
                        <span class="font-black text-statusPicked">1. الاستلام من ${escapeHTML(st.name)}</span>
                        <span class="font-black text-white">${formatTime12(o.receivedTs)}</span>
                    </div>
                </div>

                <div class="relative">
                    <span class="absolute -right-6 top-1 w-3.5 h-3.5 rounded-full ${o.departedTs ? 'bg-statusOnway ring-4 ring-statusOnway/20' : 'bg-slate-600'}"></span>
                    <div class="flex items-center justify-between text-xs">
                        <span class="font-black ${o.departedTs ? 'text-statusOnway' : 'text-slate-500'}">2. التحرك للعميل</span>
                        <span class="font-black ${o.departedTs ? 'text-white' : 'text-slate-500'}">${formatTime12(o.departedTs)}</span>
                    </div>
                    ${waitMins !== null ? `<p class="text-[11px] text-slate-400">وقت التجهيز بالمتجر: ${waitMins} دقيقة</p>` : ''}
                </div>

                <div class="relative">
                    <span class="absolute -right-6 top-1 w-3.5 h-3.5 rounded-full ${isRet ? 'bg-red-500 ring-4 ring-red-500/20' : (o.deliveredTs ? 'bg-emerald-400 ring-4 ring-emerald-400/20' : 'bg-slate-600')}"></span>
                    <div class="flex items-center justify-between text-xs">
                        <span class="font-black ${isRet ? 'text-red-400' : (o.deliveredTs ? 'text-emerald-300' : 'text-slate-500')}">${isRet ? '3. تعذر التسليم (مرتجع)' : '3. التسليم للعميل'}</span>
                        <span class="font-black ${isRet ? 'text-red-400' : (o.deliveredTs ? 'text-emerald-300' : 'text-slate-500')}">${isRet ? formatTime12(o.returnedTs) : formatTime12(o.deliveredTs)}</span>
                    </div>
                    ${roadMins !== null ? `<p class="text-[11px] text-slate-400">مدة الطريق: ${roadMins} دقيقة</p>` : ''}
                </div>

                <div class="relative">
                    <span class="absolute -right-6 top-1 w-3.5 h-3.5 rounded-full ${o.settledTs ? 'bg-statusDone ring-4 ring-statusDone/20' : 'bg-slate-600'}"></span>
                    <div class="flex items-center justify-between text-xs">
                        <span class="font-black ${o.settledTs ? 'text-statusDone' : 'text-slate-500'}">${isRet ? '4. إعادة المرتجع للمتجر والعودة' : '4. التوريد للمتجر والعودة للمكتب'}</span>
                        <span class="font-black ${o.settledTs ? 'text-statusDone' : 'text-slate-500'}">${formatTime12(o.settledTs)}</span>
                    </div>
                    <p class="text-[11px] text-slate-400">${o.settledTs ? `إجمالي الدورة الكاملة: ${totalMins} دقيقة` : 'في انتظار عودة المندوب للمكتب'}</p>
                </div>
            </div>
        </div>

        <div class="bg-slateCard border border-slateBorder rounded-2xl p-4 space-y-3 text-xs">
            <div>
                <div class="text-[11px] text-slate-400">بيانات العميل والأصناف</div>
                <div class="font-black text-white text-sm mt-0.5">${escapeHTML(o.customerName)}</div>
                <div class="text-wassalOrange font-bold mt-0.5">📞 ${escapeHTML(o.phone)}</div>
                <div class="text-slate-300 mt-1">📍 ${escapeHTML(o.address)}</div>
                ${o.items ? `<div class="mt-2 p-2 rounded-lg bg-obsidian border border-wassalAmber/30 text-wassalAmber font-bold">🛒 الأصناف: ${escapeHTML(o.items)}</div>` : ''}
            </div>
            <div class="pt-3 border-t border-slateBorder flex items-center justify-between">
                <div>
                    <div class="text-[11px] text-slate-400">المندوب المكلف</div>
                    <div class="font-black text-white mt-0.5">${escapeHTML(rd.name)}</div>
                </div>
                <div class="text-left">
                    <div class="text-[11px] text-slate-400">الموتوسيكل</div>
                    <div class="font-bold text-wassalOrange mt-0.5">${escapeHTML(rd.bike)} (${escapeHTML(rd.plate)})</div>
                </div>
            </div>
        </div>

        <div class="bg-slateCard border border-slateBorder rounded-2xl p-4 space-y-2 text-xs">
            <div class="flex justify-between text-slate-300">
                <span>${isCancelled ? 'قيمة الأوردر قبل الإلغاء:' : 'قيمة الأوردر للمتجر:'}</span>
                <span class="font-black ${isRet || isCancelled ? 'line-through text-slate-500' : 'text-white'}">${escapeHTML(o.amount)} ج.م</span>
            </div>
            <div class="flex justify-between text-slate-300">
                <span>${isCancelled ? 'رسوم التوصيل قبل الإلغاء:' : 'رسوم التوصيل (وصّل):'}</span>
                <span class="font-black ${isCancelled ? 'line-through text-slate-500' : 'text-wassalOrange'}">${escapeHTML(o.fee)} ج.م</span>
            </div>
            <div class="pt-2 border-t border-slateBorder flex justify-between text-sm">
                <span class="font-black text-white">${isCancelled ? 'القيمة قبل الإلغاء:' : 'صافي المستحق تحصيله:'}</span>
                <span class="font-black ${isCancelled ? 'line-through text-slate-500' : (isRet ? 'text-red-400' : 'text-statusDone')}">${isRet ? escapeHTML(o.fee) : (Number(o.amount) + Number(o.fee))} ج.م</span>
            </div>
        </div>

        <div class="bg-slateCard border border-statusDone/30 rounded-2xl p-3.5 space-y-2">
            <div class="flex items-center justify-between text-xs">
                <span class="font-black text-statusDone">💬 رسالة جروب الواتساب</span>
                <a href="https://wa.me/?text=${encodeURIComponent(waMessage)}" target="_blank" rel="noopener" class="text-[11px] text-statusOnway underline font-bold">فتح واتساب ويب ↗</a>
            </div>
            <textarea readonly rows="4" class="w-full bg-obsidian border border-slateBorder rounded-xl p-2.5 text-[11px] text-slate-200 leading-relaxed focus:outline-none">${escapeHTML(waMessage)}</textarea>
        </div>
    `;

    let primaryAction = '';
    if (o.status === 'received') {
        primaryAction = `<button type="button" data-action="move-onway" data-id="${escapeHTML(o.id)}" class="w-full py-3 rounded-xl bg-statusOnway text-obsidian font-black text-xs shadow-lg">تحرك للعميل الآن ➔</button>`;
    } else if (o.status === 'onway') {
        primaryAction = `
            <div class="grid grid-cols-3 gap-2">
                <button type="button" data-action="move-delivered" data-id="${escapeHTML(o.id)}" class="col-span-2 py-3 rounded-xl bg-statusDone text-obsidian font-black text-xs shadow-lg">✓ تأكيد التسليم</button>
                <button type="button" data-action="open-return-modal" data-id="${escapeHTML(o.id)}" class="py-3 rounded-xl bg-red-500 text-white font-black text-xs shadow-lg">↩️ مرتجع</button>
            </div>
        `;
    } else if (o.status === 'delivered') {
        primaryAction = `<button type="button" data-action="move-settled" data-id="${escapeHTML(o.id)}" class="w-full py-3 rounded-xl wassal-grad text-obsidian font-black text-xs shadow-lg">💰 تم التوريد للمتجر والعودة للمكتب</button>`;
    } else if (o.status === 'returning') {
        primaryAction = `<button type="button" data-action="move-returned-done" data-id="${escapeHTML(o.id)}" class="w-full py-3 rounded-xl bg-red-500 text-white font-black text-xs shadow-lg">📦 تم تسليم المرتجع للمتجر والعودة</button>`;
    }

    const isFinalized = ['settled', 'returned'].includes(o.status);
    document.getElementById('drawer-footer').innerHTML = `
        ${primaryAction}
        ${isFinalized ? '<p class="rounded-lg bg-statusDone/10 px-3 py-2 text-center text-xs font-bold text-statusDone">الطلب مغلق بعد التوريد؛ هذه البيانات للعرض والمراجعة فقط.</p>' : ''}
        <div class="grid ${['received', 'onway'].includes(o.status) ? 'grid-cols-3' : 'grid-cols-2'} gap-1.5">
            ${isFinalized ? '' : `<button type="button" data-action="open-edit-order" data-id="${escapeHTML(o.id)}" class="py-2.5 px-2 rounded-xl bg-statusOnway/15 hover:bg-statusOnway text-statusOnway hover:text-obsidian border border-statusOnway/30 font-black text-[11px] transition-colors">✏️ تعديل/تحويل</button>`}
            ${['received', 'onway'].includes(o.status) ? `<button type="button" data-action="open-cancel-order" data-id="${escapeHTML(o.id)}" class="py-2.5 px-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 font-black text-[11px]">إلغاء الطلب</button>` : ''}
            <button type="button" data-action="copy-whatsapp" data-id="${escapeHTML(o.id)}" class="py-2.5 px-2 rounded-xl bg-slateCard hover:bg-slateHover border border-slateBorder text-white font-black text-[11px]">📋 واتساب</button>
        </div>
    `;

    const backdrop = document.getElementById('order-drawer-backdrop');
    const detailsDialog = document.getElementById('order-drawer');
    backdrop.classList.remove('hidden');
    detailsDialog.classList.remove('hidden');
    detailsDialog.classList.add('flex');
}

function closeOrderDrawer() {
    uiState.selectedOrderId = null;
    document.getElementById('order-drawer-backdrop').classList.add('hidden');
    document.getElementById('order-drawer').classList.add('hidden');
    document.getElementById('order-drawer').classList.remove('flex');
}

function openRiderStatsModal(riderId, period = 'today') {
    const r = appState.riders.find(item => item.id === riderId);
    if (!r) return;
    uiState.selectedRiderStatsId = riderId;
    uiState.riderStatsPeriod = period;

    document.getElementById('rstats-name').textContent = `كشف أداء المندوب: ${r.name}`;
    document.getElementById('rstats-sub').textContent = `${r.bike} • لوحة: ${r.plate} ${r.phone ? '• 📞 ' + r.phone : ''}`;

    document.querySelectorAll('.rstats-period-btn').forEach(btn => {
        if (btn.getAttribute('data-period') === period) {
            btn.className = 'rstats-period-btn px-3 py-1.5 rounded-lg text-xs font-black wassal-grad text-obsidian';
        } else {
            btn.className = 'rstats-period-btn px-3 py-1.5 rounded-lg text-xs font-bold text-slate-400 hover:text-white';
        }
    });

    const activeD = getActiveShiftDate();
    const monthPrefix = activeD.slice(0, 7);
    const [ay, am, ad] = activeD.split('-').map(Number);
    const sevenDaysAgo = new Date(ay, am - 1, ad - 6);
    const sevenDaysStr = `${sevenDaysAgo.getFullYear()}-${String(sevenDaysAgo.getMonth() + 1).padStart(2, '0')}-${String(sevenDaysAgo.getDate()).padStart(2, '0')}`;

    const riderAll = appState.orders.filter(o => o.riderId === riderId);
    const filtered = riderAll.filter(o => {
        const d = o.dateStr || activeD;
        if (period === 'today') return d === activeD;
        if (period === 'week') return d >= sevenDaysStr && d <= activeD;
        if (period === 'month') return d.startsWith(monthPrefix);
        return true;
    });

    const pickedCount = filtered.length;
    const deliveredCount = filtered.filter(o => o.status === 'delivered' || o.status === 'settled').length;
    const returnedCount = filtered.filter(o => o.status === 'returning' || o.status === 'returned').length;
    const settledList = filtered.filter(o => o.status === 'settled');
    const archivedList = filtered.filter(o => isOrderArchived(o));
    const totalFees = archivedList.reduce((s, o) => s + Number(o.fee), 0);
    const totalMerchantCash = settledList.reduce((s, o) => s + Number(o.amount), 0);

    const periodNames = {
        today: `اليوم (${activeD})`,
        week: `آخر 7 أيام (${sevenDaysStr} إلى ${activeD})`,
        month: `الشهر الحالي (${monthPrefix})`,
        all: 'منذ بداية التشغيل'
    };

    const rowsHTML = filtered.length === 0
        ? `<tr><td colspan="6" class="py-8 text-center text-slate-500">لا توجد أوردرات مسجلة لهذا المندوب في هذه الفترة</td></tr>`
        : filtered.map(o => {
            const st = getStore(o.storeId);
            const { deliveryMins } = getOrderDurations(o);
            const isRet = o.status === 'returning' || o.status === 'returned';
            const stBadge = o.status === 'settled'
                ? `<span class="text-statusDone font-black">✓ تم التوريد</span>`
                : isRet
                ? `<span class="text-red-400 font-black">↩️ مرتجع (${escapeHTML(o.returnReason || '')})</span>`
                : o.status === 'delivered'
                ? `<span class="text-emerald-300 font-bold">سُلّم (توريد)</span>`
                : o.status === 'onway'
                ? `<span class="text-statusOnway font-bold">في الطريق</span>`
                : `<span class="text-statusPicked font-bold">مستلم</span>`;
            return `
                <tr class="hover:bg-slateCard/70">
                    <td class="px-3 py-2.5 font-black text-wassalOrange">#${escapeHTML(o.id)}</td>
                    <td class="px-3 py-2.5 font-mono text-slate-400">${escapeHTML(o.dateStr)}</td>
                    <td class="px-3 py-2.5 font-bold text-white">${escapeHTML(st.name)}</td>
                    <td class="px-3 py-2.5 text-slate-300">${escapeHTML(o.customerName)}</td>
                    <td class="px-3 py-2.5">${stBadge}</td>
                    <td class="px-3 py-2.5 font-black text-white">${isRet ? 'مرتجع' : escapeHTML(o.amount) + ' ج.م'} + <span class="text-wassalOrange">${escapeHTML(o.fee)} ج.م</span> ${o.deliveredTs ? `(${deliveryMins}د)` : ''}</td>
                </tr>
            `;
        }).join('');

    document.getElementById('rstats-body').innerHTML = `
        <div class="text-xs font-bold text-wassalOrange">الفترة المعروضة: ${escapeHTML(periodNames[period])}</div>

        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-center text-xs">
            <div class="bg-obsidian border border-statusPicked/40 rounded-xl p-3">
                <div class="text-[10px] text-statusPicked font-bold">طلع / استلم</div>
                <div class="text-xl font-black text-white mt-1">${pickedCount}</div>
            </div>
            <div class="bg-obsidian border border-emerald-500/40 rounded-xl p-3">
                <div class="text-[10px] text-emerald-300 font-bold">سلّم بنجاح</div>
                <div class="text-xl font-black text-emerald-300 mt-1">${deliveredCount}</div>
            </div>
            <div class="bg-obsidian border border-red-500/40 rounded-xl p-3">
                <div class="text-[10px] text-red-400 font-bold">مرتجع</div>
                <div class="text-xl font-black text-red-400 mt-1">${returnedCount}</div>
            </div>
            <div class="bg-obsidian border border-statusDone/40 rounded-xl p-3">
                <div class="text-[10px] text-statusDone font-bold">تم التوريد</div>
                <div class="text-xl font-black text-statusDone mt-1">${settledList.length}</div>
            </div>
            <div class="bg-obsidian border border-wassalOrange/40 rounded-xl p-3">
                <div class="text-[10px] text-wassalOrange font-bold">رسوم التوصيل</div>
                <div class="text-base font-black text-wassalOrange mt-1.5">${totalFees} ج.م</div>
            </div>
            <div class="bg-obsidian border border-slateBorder rounded-xl p-3">
                <div class="text-[10px] text-slate-400">مبالغ موردة</div>
                <div class="text-base font-black text-white mt-1.5">${totalMerchantCash} ج.م</div>
            </div>
        </div>

        <div class="border border-slateBorder rounded-xl overflow-hidden">
            <div class="bg-slateCard px-3.5 py-2.5 text-xs font-black text-white border-b border-slateBorder">سجل رحلات المندوب في هذه الفترة</div>
            <div class="overflow-x-auto max-h-60">
                <table class="w-full text-right text-xs">
                    <thead class="bg-obsidian text-slate-400 border-b border-slateBorder">
                        <tr>
                            <th class="px-3 py-2">#</th>
                            <th class="px-3 py-2">التاريخ</th>
                            <th class="px-3 py-2">المتجر</th>
                            <th class="px-3 py-2">العميل</th>
                            <th class="px-3 py-2">الحالة</th>
                            <th class="px-3 py-2">المبلغ والمدة</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slateBorder">${rowsHTML}</tbody>
                </table>
            </div>
        </div>
    `;

    const modal = document.getElementById('modal-rider-stats');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

// ==================== RENDER RIDERS, STORES, ACCOUNTING ====================
function renderRiders() {
    const stats = getAnalyticsSummary(getCurrentMonthStr());
    const topToday = [...stats.riderStats].sort((a, b) => b.todayCount - a.todayCount)[0];
    const topMonth = stats.riderStats[0];

    const headingEl = document.getElementById('riders-view-heading');
    if (headingEl) headingEl.textContent = `أسطول المناديب والموتوسيكلات (${appState.riders.length} طيارين)`;

    document.getElementById('riders-top-today-badge').textContent = (topToday && topToday.todayCount > 0)
        ? `نجم اليوم: ${topToday.rider.name} (${topToday.todayCount} أوردر)` : `نجم اليوم: —`;
    document.getElementById('riders-top-month-badge').textContent = (topMonth && topMonth.monthCount > 0)
        ? `نجم الشهر: ${topMonth.rider.name} (${topMonth.monthCount} أوردر)` : `نجم الشهر: —`;

    const grid = document.getElementById('riders-grid');
    if (appState.riders.length === 0) {
        grid.innerHTML = `<div class="col-span-full bg-slateDark border border-dashed border-slateBorder rounded-2xl p-10 text-center text-slate-400 text-xs">لا يوجد مناديب مسجلون حالياً.</div>`;
        return;
    }

    grid.innerHTML = appState.riders.map((r, idx) => {
        const rStat = stats.riderStats.find(item => item.rider.id === r.id) || { todayCount: 0, monthCount: 0, feeMonth: 0, avgMins: null };
        const riderOrders = appState.orders.filter(o => o.riderId === r.id);
        const activeOrder = riderOrders.find(o => isOrderActiveInRoom(o));
        const isTopMonth = topMonth && topMonth.rider.id === r.id && topMonth.monthCount > 0;

        const statusMap = {
            available: { label: 'متاح في المكتب', cls: 'bg-statusDone/15 border border-statusDone/40 text-statusDone' },
            busy: { label: 'في مهمة', cls: 'bg-statusOnway/15 border border-statusOnway/40 text-statusOnway' },
            off: { label: 'خارج العمل / غير متاح', cls: 'bg-slateCard border border-slateBorder text-slate-400' }
        };
        const stObj = statusMap[r.status] || statusMap.available;

        let destHTML = `<div class="text-xs text-slate-500 bg-obsidian rounded-xl p-2.5 border border-slateBorder">متواجد بالمكتب وجاهز لاستلام أوردرات</div>`;
        if (activeOrder) {
            const st = getStore(activeOrder.storeId);
            const { totalMins } = getOrderDurations(activeOrder);
            destHTML = `
                <div class="text-xs bg-statusOnway/10 border border-statusOnway/30 rounded-xl p-2.5 space-y-1">
                    <div class="flex justify-between font-black text-statusOnway">
                        <span>مهمة حالية (#${escapeHTML(activeOrder.id)})</span>
                        <span>منذ ${totalMins} د</span>
                    </div>
                    <div class="text-white font-bold">${escapeHTML(st.name)} ➔ ${escapeHTML(activeOrder.address)}</div>
                </div>
            `;
        } else if (r.status === 'off') {
            destHTML = `<div class="text-xs text-slate-400 bg-obsidian/70 rounded-xl p-2.5 border border-dashed border-slateBorder">خارج العمل حالياً (مخفي من قائمة اختيار الطلبات الجديدة)</div>`;
        }

        const adminRiderBtns = isAdminUser() ? `
            <button type="button" data-action="toggle-rider-avail" data-id="${escapeHTML(r.id)}" class="px-2.5 py-2 rounded-xl bg-slateCard hover:bg-slateHover border border-slateBorder text-xs font-bold text-slate-200">
                ${r.status === 'off' ? '🟢 تفعيل' : '⚪ إيقاف'}
            </button>
            <button type="button" data-action="edit-rider" data-id="${escapeHTML(r.id)}" class="px-2.5 py-2 rounded-xl bg-statusOnway/15 hover:bg-statusOnway text-statusOnway hover:text-obsidian border border-statusOnway/30 text-xs font-black">
                تعديل
            </button>
        ` : '';

        return `
            <div data-action="open-rider-stats" data-id="${escapeHTML(r.id)}" class="cursor-pointer bg-slateDark border ${isTopMonth ? 'border-wassalOrange/70 shadow-lg shadow-orange-500/10' : 'border-slateBorder hover:border-wassalOrange/60'} ${r.status === 'off' ? 'opacity-75' : ''} transition-all rounded-2xl p-5 flex flex-col justify-between space-y-4">
                <div class="space-y-3">
                    <div class="flex items-start justify-between gap-2">
                        <div class="flex items-center gap-3">
                            <div class="w-11 h-11 rounded-xl wassal-grad text-obsidian font-black flex items-center justify-center text-sm shadow-md shrink-0">#${idx + 1}</div>
                            <div>
                                <div class="flex items-center gap-1.5">
                                    <h3 class="font-black text-base text-white">${escapeHTML(r.name)}</h3>
                                    ${isTopMonth ? `<span class="text-xs">👑</span>` : ''}
                                </div>
                                <p class="text-xs text-slate-400">${escapeHTML(r.bike)} • <span class="text-wassalOrange font-bold">${escapeHTML(r.plate)}</span></p>
                            </div>
                        </div>
                        <span class="px-2.5 py-1 rounded-lg text-[11px] font-black shrink-0 ${stObj.cls}">${stObj.label}</span>
                    </div>
                    ${destHTML}
                </div>

                <div class="pt-3 border-t border-slateBorder space-y-3">
                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                        <div class="bg-obsidian rounded-xl p-2 border border-statusDone/30">
                            <div class="text-[10px] text-statusDone font-bold">اليوم</div>
                            <div class="font-black text-white text-base mt-0.5">${rStat.todayCount}</div>
                        </div>
                        <div class="bg-obsidian rounded-xl p-2 border border-wassalOrange/30">
                            <div class="text-[10px] text-wassalOrange font-bold">الشهر</div>
                            <div class="font-black text-wassalOrange text-base mt-0.5">${rStat.monthCount}</div>
                        </div>
                        <div class="bg-obsidian rounded-xl p-2 border border-slateBorder">
                            <div class="text-[10px] text-slate-400">توصيل الشهر</div>
                            <div class="font-black text-white text-xs mt-1">${rStat.feeMonth} ج.م</div>
                        </div>
                        <div class="bg-obsidian rounded-xl p-2 border border-slateBorder">
                            <div class="text-[10px] text-slate-400">السرعة</div>
                            <div class="font-black text-statusOnway text-xs mt-1">${rStat.avgMins !== null ? rStat.avgMins + ' د' : '—'}</div>
                        </div>
                    </div>
                    <div class="flex items-center gap-1.5">
                        <button type="button" data-action="open-rider-stats" data-id="${escapeHTML(r.id)}" class="flex-1 py-2 px-2 rounded-xl wassal-grad text-obsidian text-xs font-black">
                            📊 كشف الأداء
                        </button>
                        ${adminRiderBtns}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function renderStores() {
    const stats = getAnalyticsSummary(getCurrentMonthStr());
    const ranked = stats.storeStats;
    const top = ranked[0];

    const banner = document.getElementById('top-merchant-banner');
    if (top && top.monthCount > 0) {
        banner.innerHTML = `
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div class="flex items-center gap-4">
                    <div class="w-14 h-14 rounded-2xl wassal-grad text-obsidian flex items-center justify-center text-2xl shadow-lg shadow-orange-500/25 shrink-0">👑</div>
                    <div>
                        <div class="text-xs font-black text-statusPicked">أكثر تاجر / متجر عملاً مع وصّل هذا الشهر</div>
                        <h3 class="text-xl font-black text-white mt-0.5">${escapeHTML(top.store.name)} <span class="text-xs px-2.5 py-0.5 rounded-full bg-wassalOrange/20 text-wassalOrange font-bold mr-1">${escapeHTML(top.store.category)}</span></h3>
                        <p class="text-xs text-slate-400 mt-1">يستحوذ على <strong class="text-white">${top.sharePct}%</strong> من إجمالي أوردرات الشهر بمبيعات موردة قدرها <strong class="text-statusDone">${top.settledMonth.toLocaleString('ar-EG')} ج.م</strong></p>
                    </div>
                </div>
                <div class="grid grid-cols-3 gap-3 text-center">
                    <div class="bg-obsidian/90 border border-slateBorder rounded-xl px-4 py-2.5">
                        <div class="text-[10px] text-slate-400 font-bold">أوردرات اليوم</div>
                        <div class="text-lg font-black text-white">${top.todayCount}</div>
                    </div>
                    <div class="bg-obsidian/90 border border-wassalOrange/40 rounded-xl px-4 py-2.5">
                        <div class="text-[10px] text-wassalOrange font-bold">أوردرات الشهر</div>
                        <div class="text-lg font-black text-wassalOrange">${top.monthCount}</div>
                    </div>
                    <div class="bg-obsidian/90 border border-slateBorder rounded-xl px-4 py-2.5">
                        <div class="text-[10px] text-slate-400 font-bold">طلبات تم توريدها</div>
                        <div class="text-lg font-black text-statusDone">${top.settledCount}</div>
                    </div>
                </div>
            </div>
        `;
    } else {
        banner.innerHTML = `<div class="text-xs text-slate-400 text-center py-2">لا توجد أوردرات مسجلة هذا الشهر لعرض ترتيب المتاجر</div>`;
    }

    const grid = document.getElementById('stores-grid');
    if (ranked.length === 0) {
        grid.innerHTML = `<div class="col-span-full bg-slateDark border border-dashed border-slateBorder rounded-2xl p-10 text-center text-slate-400 text-xs">لا توجد متاجر مسجلة حالياً.</div>`;
        return;
    }

    grid.innerHTML = ranked.slice(0, 10).map((item, idx) => {
        const s = item.store;
        const isFirst = idx === 0 && item.monthCount > 0;
        return `
            <div class="bg-slateDark border ${isFirst ? 'border-statusPicked/70 shadow-lg shadow-orange-500/10' : 'border-slateBorder hover:border-wassalOrange/50'} transition-all rounded-2xl p-5 space-y-4">
                <div class="flex items-start justify-between">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="px-2 py-0.5 rounded-md ${isFirst ? 'bg-statusPicked text-obsidian font-black' : 'bg-obsidian text-slate-300 border border-slateBorder font-bold'} text-[11px]">#${idx + 1}</span>
                            <span class="text-[10px] px-2.5 py-0.5 rounded-md bg-wassalOrange/15 border border-wassalOrange/30 text-wassalOrange font-black">${escapeHTML(s.category)}</span>
                        </div>
                        <h3 class="font-black text-base text-white mt-2">${escapeHTML(s.name)} ${isFirst ? '👑' : ''}</h3>
                    </div>
                </div>

                <div class="space-y-1">
                    <div class="flex justify-between text-[11px]">
                        <span class="text-slate-400">نسبة مساهمته في أوردرات الشهر</span>
                        <span class="font-black text-white">${item.sharePct}%</span>
                    </div>
                    <div class="w-full h-2 bg-obsidian rounded-full overflow-hidden border border-slateBorder">
                        <div class="h-full wassal-grad rounded-full transition-all duration-500" style="width:${item.sharePct}%"></div>
                    </div>
                </div>

                <div class="text-xs text-slate-400 space-y-1">
                    <p>📍 ${escapeHTML(s.address)}</p>
                    <p>📞 ${escapeHTML(s.phone)}</p>
                </div>

                <div class="grid grid-cols-3 gap-2 text-center text-xs pt-2 border-t border-slateBorder">
                    <div class="bg-obsidian rounded-xl p-2 border border-slateBorder">
                        <div class="text-[10px] text-slate-400">اليوم</div>
                        <div class="font-black text-white text-sm">${item.todayCount}</div>
                    </div>
                    <div class="bg-obsidian rounded-xl p-2 border border-wassalOrange/30">
                        <div class="text-[10px] text-wassalOrange">الشهر</div>
                        <div class="font-black text-wassalOrange text-sm">${item.monthCount}</div>
                    </div>
                    <div class="bg-obsidian rounded-xl p-2 border border-slateBorder">
                        <div class="text-[10px] text-slate-400">مبيعات الشهر</div>
                        <div class="font-black text-statusDone text-xs mt-0.5">${item.settledMonth} ج.م</div>
                    </div>
                </div>

                <div class="pt-2 flex items-center gap-2">
                    <button type="button" data-action="open-store-statement" data-id="${escapeHTML(s.id)}" class="flex-1 py-2.5 rounded-xl wassal-grad wassal-grad-hover text-obsidian font-black text-xs shadow-md">
                        📄 كشف حساب وتصفية
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function getOrdersReportData() {
    const from = document.getElementById('orders-report-from')?.value || '';
    const to = document.getElementById('orders-report-to')?.value || '';
    const type = document.getElementById('orders-report-type')?.value || uiState.ordersReportType || 'all';
    const riderId = document.getElementById('orders-report-rider')?.value || uiState.ordersReportRider || 'all';
    const storeId = document.getElementById('orders-report-store')?.value || uiState.ordersReportStore || 'all';
    const customerQuery = type === 'customer' ? (document.getElementById('orders-report-customer')?.value || uiState.ordersReportCustomer || '').trim().toLocaleLowerCase('ar') : '';
    uiState.ordersReportFrom = from;
    uiState.ordersReportTo = to;
    uiState.ordersReportType = type;
    uiState.ordersReportRider = riderId;
    uiState.ordersReportStore = storeId;
    uiState.ordersReportCustomer = document.getElementById('orders-report-customer')?.value || '';
    const allInRange = appState.orders.filter(order => {
        const date = String(order.dateStr || '');
        return (!from || date >= from) && (!to || date <= to);
    });
    let rows = allInRange;
    if (type === 'cash') rows = rows.filter(order => order.status === 'settled');
    if (type === 'rider') {
        rows = rows.filter(order => ['delivered', 'settled'].includes(order.status));
        if (riderId !== 'all') rows = rows.filter(order => String(order.riderId) === String(riderId));
    }
    if (type === 'store' && storeId !== 'all') rows = rows.filter(order => String(order.storeId) === String(storeId));
    if (customerQuery) rows = rows.filter(order => String(order.customerName || '').toLocaleLowerCase('ar').includes(customerQuery));
    return { rows: rows.sort((a, b) => String(b.dateStr || '').localeCompare(String(a.dateStr || '')) || String(b.id).localeCompare(String(a.id))), allInRange, type, riderId, storeId };
}

function renderOrdersReport() {
    const body = document.getElementById('orders-report-body');
    if (!body) return;
    const riderSelect = document.getElementById('orders-report-rider');
    const currentRider = riderSelect?.value || uiState.ordersReportRider || 'all';
    if (riderSelect) {
        riderSelect.innerHTML = `<option value="all">كل الطيارين</option>` + appState.riders.map(r => `<option value="${escapeHTML(r.id)}">${escapeHTML(r.name)}</option>`).join('');
        riderSelect.value = appState.riders.some(r => String(r.id) === String(currentRider)) ? currentRider : 'all';
    }
    const storeSelect = document.getElementById('orders-report-store');
    const currentStore = storeSelect?.value || uiState.ordersReportStore || 'all';
    if (storeSelect) {
        storeSelect.innerHTML = `<option value="all">كل المتاجر</option>` + appState.stores.map(store => `<option value="${escapeHTML(store.id)}">${escapeHTML(store.name)}</option>`).join('');
        storeSelect.value = appState.stores.some(store => String(store.id) === String(currentStore)) ? currentStore : 'all';
    }
    const { rows, allInRange, type, riderId, storeId } = getOrdersReportData();
    document.getElementById('orders-report-rider-filter')?.classList.toggle('hidden', type !== 'rider');
    document.getElementById('orders-report-store-filter')?.classList.toggle('hidden', type !== 'store');
    document.getElementById('orders-report-customer-filter')?.classList.toggle('hidden', type !== 'customer');
    const reportStoreName = appState.stores.find(store => String(store.id) === String(storeId))?.name || '';
    const reportTitles = { all: 'تقرير كل الأوردرات', cash: 'تقرير التحصيلات النقدية', rider: riderId === 'all' ? 'تقرير كل الطيارين' : 'كشف حساب الطيار', store: storeId === 'all' ? 'تقرير كل المتاجر' : `تقرير متجر ${reportStoreName}`, customer: 'تقرير أوردرات العميل' };
    const reportHeading = document.getElementById('orders-report-heading');
    if (reportHeading) reportHeading.textContent = uiText(reportTitles[type] || reportTitles.all);
    const cashRows = (type === 'all' ? allInRange : rows).filter(order => order.status === 'settled');
    const merchantCash = cashRows.reduce((sum, order) => sum + (Number(order.amount) || 0), 0);
    const deliveryCash = cashRows.reduce((sum, order) => sum + (Number(order.fee) || 0), 0);
    const customerSource = type === 'all' ? allInRange : rows;
    const customerCount = new Set(customerSource.map(order => String(order.customerName || '').trim()).filter(Boolean)).size;
    const riderDeliveredAmount = rows.reduce((sum, order) => sum + (Number(order.amount) || 0), 0);
    const riderDeliveredFees = rows.reduce((sum, order) => sum + (Number(order.fee) || 0), 0);
    const summaries = type === 'rider' ? [
        ['طلبات سلّمها الطيار', rows.length, 'text-white'],
        ['قيمة الطلبات', `${riderDeliveredAmount.toLocaleString('ar-EG')} ج.م`, 'text-statusDone'],
        ['رسوم التوصيل', `${riderDeliveredFees.toLocaleString('ar-EG')} ج.م`, 'text-wassalOrange'],
        ['إجمالي القيم', `${(riderDeliveredAmount + riderDeliveredFees).toLocaleString('ar-EG')} ج.م`, 'text-white']
    ] : type === 'store' ? [
        ['عدد الأوردرات', rows.length, 'text-white'],
        ['المتاجر الظاهرة', new Set(rows.map(order => String(order.storeId))).size, 'text-wassalOrange'],
        ['قيمة الطلبات الموردة', `${cashRows.reduce((sum, order) => sum + (Number(order.amount) || 0), 0).toLocaleString('ar-EG')} ج.م`, 'text-statusDone'],
        ['رسوم التوصيل الموردة', `${cashRows.reduce((sum, order) => sum + (Number(order.fee) || 0), 0).toLocaleString('ar-EG')} ج.م`, 'text-wassalOrange']
    ] : [
        ['عدد الأوردرات في الفترة', rows.length, 'text-white'],
        ['أوردرات تم توريدها', cashRows.length, 'text-statusDone'],
        ['قيمة الأوردرات المحصلة', `${merchantCash.toLocaleString('ar-EG')} ج.م`, 'text-white'],
        ['قيمة التوصيل المحصلة', `${deliveryCash.toLocaleString('ar-EG')} ج.م`, 'text-wassalOrange'],
        ['إجمالي النقدية المحصلة', `${(merchantCash + deliveryCash).toLocaleString('ar-EG')} ج.م`, 'text-statusDone'],
        ['عدد العملاء', customerCount, 'text-white']
    ];
    document.getElementById('orders-report-summary').innerHTML = summaries.map(([label, value, color]) => `<div class="bg-obsidian border border-slateBorder rounded-xl p-3"><div class="text-[10px] text-neutral-400">${label}</div><strong class="block mt-1 font-black ${color}">${value}</strong></div>`).join('');
    const statusNames = { received: 'تم الاستلام', onway: 'في الطريق', delivered: 'تم التسليم - بانتظار التوريد', returning: 'مرتجع - بانتظار الإرجاع', settled: 'تم التوريد', returned: 'تم إرجاعه للمتجر', cancelled: 'تم الإلغاء' };
    if (rows.length === 0) {
        body.innerHTML = `<tr><td colspan="10" class="py-8 text-center text-slate-400">لا توجد أوردرات مطابقة للفترة والفلاتر المحددة.</td></tr>`;
        return;
    }
    body.innerHTML = rows.map(order => {
        const rider = appState.riders.find(item => String(item.id) === String(order.riderId));
        return `<tr data-action="open-drawer" data-id="${escapeHTML(order.id)}" class="hover:bg-slateCard/80 cursor-pointer"><td class="px-3 py-2.5 text-slate-300">${escapeHTML(order.dateStr || '—')}</td><td class="px-3 py-2.5 font-mono font-black text-wassalOrange">#${escapeHTML(order.id)}</td><td class="px-3 py-2.5 text-slate-300">${escapeHTML(getStore(order.storeId).name)}</td><td class="px-3 py-2.5 font-bold text-white">${escapeHTML(order.customerName || '—')}</td><td class="px-3 py-2.5 text-slate-300">${escapeHTML(rider?.name || '—')}</td><td class="px-3 py-2.5 text-slate-300">${statusNames[order.status] || escapeHTML(order.status || '—')}</td><td class="px-3 py-2.5 text-statusDone">${formatTime12(order.deliveredTs)}</td><td class="px-3 py-2.5 font-bold">${(Number(order.amount) || 0).toLocaleString('ar-EG')} ج.م</td><td class="px-3 py-2.5 font-bold text-wassalOrange">${(Number(order.fee) || 0).toLocaleString('ar-EG')} ج.م</td><td class="px-3 py-2.5 font-black text-statusDone">${((Number(order.amount) || 0) + (Number(order.fee) || 0)).toLocaleString('ar-EG')} ج.م</td></tr>`;
    }).join('');
}

function exportOrdersReportCSV() {
    const { rows } = getOrdersReportData();
    const header = ['التاريخ', 'رقم الأوردر', 'المتجر', 'اسم العميل', 'الطيار', 'الحالة', 'وقت التسليم', 'قيمة الأوردر', 'التوصيل', 'الإجمالي'];
    const statusNames = { received: 'تم الاستلام', onway: 'في الطريق', delivered: 'تم التسليم', returning: 'مرتجع', settled: 'تم التوريد', returned: 'تم إرجاعه للمتجر', cancelled: 'تم الإلغاء' };
    const csv = [header, ...rows.map(order => [order.dateStr, order.id, getStore(order.storeId).name, order.customerName, getRider(order.riderId).name, statusNames[order.status] || order.status, order.deliveredTs ? formatDateTime12(order.deliveredTs) : '', Number(order.amount) || 0, Number(order.fee) || 0, (Number(order.amount) || 0) + (Number(order.fee) || 0)])].map(row => row.map(sanitizeCSVCell).join(',')).join('\r\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `WASSAL_Orders_${uiState.ordersReportFrom || 'all'}_${uiState.ordersReportTo || 'all'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

function renderDeliveryReview() {
    const dateInput = document.getElementById('delivery-review-date');
    const date = dateInput?.value || getSystemTodayStr();
    const reviewedOrders = appState.orders.filter(order => {
        if (order.status !== 'settled') return false;
        const settledDate = order.settledTs ? (() => { const d = new Date(Number(order.settledTs)); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })() : order.dateStr;
        return settledDate === date;
    }).sort((a, b) => (Number(b.settledTs) || 0) - (Number(a.settledTs) || 0));
    const amount = reviewedOrders.reduce((sum, order) => sum + (Number(order.amount) || 0), 0);
    const fees = reviewedOrders.reduce((sum, order) => sum + (Number(order.fee) || 0), 0);
    const summary = document.getElementById('delivery-review-summary');
    if (summary) summary.innerHTML = [
        ['عدد الطلبات الموردة', reviewedOrders.length], ['قيمة الطلبات', `${amount.toLocaleString('ar-EG')} ج.م`],
        ['رسوم التوصيل', `${fees.toLocaleString('ar-EG')} ج.م`], ['إجمالي التحصيل', `${(amount + fees).toLocaleString('ar-EG')} ج.م`]
    ].map(([label, value]) => `<div class="bg-slateDark border border-slateBorder rounded-xl p-3"><div class="text-[10px] text-neutral-400">${label}</div><strong class="block mt-1 text-white font-black">${value}</strong></div>`).join('');
    const body = document.getElementById('delivery-review-body');
    if (!body) return;
    const badge = document.getElementById('nav-badge-delivery-review');
    if (badge) badge.textContent = reviewedOrders.length;
    body.innerHTML = reviewedOrders.length ? reviewedOrders.map(order => {
        const rider = getRider(order.riderId);
        const store = getStore(order.storeId);
        return `<tr data-action="open-drawer" data-id="${escapeHTML(order.id)}" class="cursor-pointer hover:bg-slateCard/80"><td class="p-3 font-black text-wassalOrange">#${escapeHTML(order.id)}</td><td class="p-3"><div class="font-bold text-white">${escapeHTML(order.customerName || '—')}</div><div class="text-[10px] text-neutral-400">${escapeHTML(store.name)} • ${escapeHTML(order.items || 'بدون أصناف مسجلة')}</div></td><td class="p-3 text-neutral-200">${escapeHTML(rider.name)}</td><td class="p-3 text-neutral-300">تسليم ${formatTime12(order.deliveredTs)}<br>توريد ${formatTime12(order.settledTs)}</td><td class="p-3 font-bold">${(Number(order.amount) || 0).toLocaleString('ar-EG')} + <span class="text-wassalOrange">${(Number(order.fee) || 0).toLocaleString('ar-EG')}</span> ج.م</td><td class="p-3 text-statusDone font-bold">اضغط لعرض التفاصيل</td></tr>`;
    }).join('') : `<tr><td colspan="6" class="p-8 text-center text-neutral-400">لا توجد طلبات موردة في التاريخ المحدد.</td></tr>`;
}

function renderAccounting() {
    const targetMonth = uiState.reportMonth || getCurrentMonthStr();
    const stats = getAnalyticsSummary(targetMonth);

    document.getElementById('pnl-today-date').textContent = `وردية اليوم: ${stats.today}`;
    document.getElementById('pnl-today-rev').textContent = `${stats.todayRev.toLocaleString('ar-EG')} ج.م`;
    document.getElementById('pnl-today-exp').textContent = `${stats.todayExp.toLocaleString('ar-EG')} ج.م`;
    const todayNetEl = document.getElementById('pnl-today-net');
    todayNetEl.textContent = `${stats.todayProfit.toLocaleString('ar-EG')} ج.م`;
    todayNetEl.className = `font-black text-lg ${stats.todayProfit >= 0 ? 'text-wassalOrange' : 'text-red-400'}`;
    const todayMargin = stats.todayRev > 0 ? Math.round((stats.todayProfit / stats.todayRev) * 100) : 0;
    document.getElementById('pnl-today-margin').textContent = `هامش الربح: ${todayMargin}%`;
    document.getElementById('pnl-today-settled').textContent = `${stats.todaySettled.toLocaleString('ar-EG')} ج.م`;

    document.getElementById('pnl-month-label').textContent = `الفترة المحاسبية: ${targetMonth}`;
    document.getElementById('pnl-month-orders-count').textContent = stats.monthSettledOrders.length;
    document.getElementById('pnl-month-exp-count').textContent = stats.monthExpensesList.length;
    document.getElementById('pnl-month-rev').textContent = `${stats.monthRev.toLocaleString('ar-EG')} ج.م`;
    document.getElementById('pnl-month-exp').textContent = `${stats.monthExp.toLocaleString('ar-EG')} ج.م`;
    const monthNetEl = document.getElementById('pnl-month-net');
    monthNetEl.textContent = `${stats.monthProfit.toLocaleString('ar-EG')} ج.م`;
    monthNetEl.className = `font-black text-lg ${stats.monthProfit >= 0 ? 'text-statusDone' : 'text-red-400'}`;
    const monthMargin = stats.monthRev > 0 ? Math.round((stats.monthProfit / stats.monthRev) * 100) : 0;
    document.getElementById('pnl-month-margin').textContent = `هامش الربح: ${monthMargin}%`;
    document.getElementById('pnl-month-settled').textContent = `${stats.monthSettled.toLocaleString('ar-EG')} ج.م`;

    const catTotals = {};
    stats.monthExpensesList.forEach(e => {
        catTotals[e.category] = (catTotals[e.category] || 0) + Number(e.amount);
    });
    const catEntries = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
    const barsContainer = document.getElementById('expense-categories-bars');
    if (catEntries.length === 0) {
        barsContainer.innerHTML = `<div class="col-span-full text-center text-xs text-slate-500 py-1">لا توجد مصروفات مسجلة في شهر ${escapeHTML(targetMonth)}</div>`;
    } else {
        barsContainer.innerHTML = catEntries.map(([cat, val]) => {
            const pct = stats.monthExp > 0 ? Math.round((val / stats.monthExp) * 100) : 0;
            return `
                <div class="bg-slateDark border border-slateBorder rounded-xl p-2.5 space-y-1.5">
                    <div class="flex justify-between text-[11px]">
                        <span class="font-bold text-slate-200 truncate">${escapeHTML(cat)}</span>
                        <span class="font-black text-red-400">${val} ج.م (${pct}%)</span>
                    </div>
                    <div class="w-full h-1.5 bg-obsidian rounded-full overflow-hidden">
                        <div class="h-full bg-red-500 rounded-full" style="width:${pct}%"></div>
                    </div>
                </div>
            `;
        }).join('');
    }

    const filteredExpenses = stats.monthExpensesList.filter(e => uiState.expenseCatFilter === 'all' || e.category === uiState.expenseCatFilter);
    const expTbody = document.getElementById('expenses-table-body');
    if (filteredExpenses.length === 0) {
        expTbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-slate-500">لا توجد مصروفات مطابقة</td></tr>`;
    } else {
        expTbody.innerHTML = filteredExpenses.map(e => {
            const rdName = e.riderId ? getRider(e.riderId).name : 'مصروف إداري عام';
            const delExpBtn = isAdminUser()
                ? `<button type="button" data-action="delete-expense" data-id="${escapeHTML(e.id)}" class="admin-only-btn px-2.5 py-1.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 font-bold">حذف</button>`
                : '—';
            return `
                <tr class="hover:bg-slateCard/80">
                    <td class="px-3.5 py-3 text-slate-400 font-mono">${escapeHTML(e.dateStr)}</td>
                    <td class="px-3.5 py-3">
                        <div class="font-bold text-white">${escapeHTML(e.title)}</div>
                        ${e.notes ? `<div class="text-[10px] text-slate-400">${escapeHTML(e.notes)}</div>` : ''}
                    </td>
                    <td class="px-3.5 py-3"><span class="px-2 py-0.5 rounded bg-obsidian border border-slateBorder text-[11px] text-slate-300">${escapeHTML(e.category)}</span></td>
                    <td class="px-3.5 py-3 text-slate-300 font-bold">${escapeHTML(rdName)}</td>
                    <td class="px-3.5 py-3 font-black text-red-400">${Number(e.amount).toLocaleString('ar-EG')} ج.م</td>
                    <td class="px-3.5 py-3 text-center no-print">${delExpBtn}</td>
                </tr>
            `;
        }).join('');
    }

    const storesBody = document.getElementById('stores-accounting-body');
    if (stats.storeStats.length === 0) {
        storesBody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-slate-500">لا توجد متاجر مسجلة بعد</td></tr>`;
    } else {
        storesBody.innerHTML = stats.storeStats.slice(0, 10).map((item, idx) => {
            const s = item.store;
            const rankBadge = idx === 0 && item.monthCount > 0 ? '👑 #1' : `#${idx + 1}`;
            return `
                <tr class="hover:bg-slateCard/80 ${idx === 0 && item.monthCount > 0 ? 'bg-statusPicked/5' : ''}">
                    <td class="px-4 py-3 font-black ${idx === 0 && item.monthCount > 0 ? 'text-statusPicked' : 'text-slate-400'}">${rankBadge}</td>
                    <td class="px-4 py-3 font-black text-white">${escapeHTML(s.name)}</td>
                    <td class="px-4 py-3 text-slate-400">${escapeHTML(s.category)}</td>
                    <td class="px-4 py-3 font-bold text-white">${item.todayCount}</td>
                    <td class="px-4 py-3 font-black text-wassalOrange text-sm">${item.monthCount}</td>
                    <td class="px-4 py-3">
                        <div class="flex items-center gap-2">
                            <div class="w-16 h-1.5 bg-obsidian rounded-full overflow-hidden">
                                <div class="h-full wassal-grad" style="width:${item.sharePct}%"></div>
                            </div>
                            <span class="font-bold text-slate-200">${item.sharePct}%</span>
                        </div>
                    </td>
                    <td class="px-4 py-3 font-black text-statusDone">${item.settledMonth.toLocaleString('ar-EG')} ج.م</td>
                </tr>
            `;
        }).join('');
    }

    const ridersBody = document.getElementById('riders-accounting-body');
    if (stats.riderStats.length === 0) {
        ridersBody.innerHTML = `<tr><td colspan="8" class="py-8 text-center text-slate-500">لا يوجد مناديب مسجلون بعد</td></tr>`;
    } else {
        ridersBody.innerHTML = stats.riderStats.map((item, idx) => {
            const r = item.rider;
            const rankBadge = idx === 0 && item.monthCount > 0 ? '🏆 #1' : `#${idx + 1}`;
            return `
                <tr class="hover:bg-slateCard/80">
                    <td class="px-4 py-3 font-black ${idx === 0 && item.monthCount > 0 ? 'text-wassalOrange' : 'text-slate-400'}">${rankBadge}</td>
                    <td class="px-4 py-3 font-black text-white">${escapeHTML(r.name)}</td>
                    <td class="px-4 py-3 text-slate-400">${escapeHTML(r.bike)} (${escapeHTML(r.plate)})</td>
                    <td class="px-4 py-3 font-black text-statusDone text-sm">${item.todayCount}</td>
                    <td class="px-4 py-3 font-black text-wassalOrange text-sm">${item.monthCount}</td>
                    <td class="px-4 py-3 font-bold text-statusOnway">${item.avgMins !== null ? item.avgMins + ' دقيقة' : '—'}</td>
                    <td class="px-4 py-3 font-bold text-white">${item.settledMonth.toLocaleString('ar-EG')} ج.م</td>
                    <td class="px-4 py-3 font-black text-wassalOrange">${item.feeMonth.toLocaleString('ar-EG')} ج.م</td>
                </tr>
            `;
        }).join('');
    }
    renderOrdersReport();
}

// ==================== BACKUP, VALIDATED RESTORE & PROTECTED CSV EXPORT ====================
function downloadFullBackupJSON() {
    const payload = {
        exportedAt: new Date().toISOString(),
        exportedBy: currentUser ? currentUser.email : 'unknown',
        system: 'WASSAL Delivery Operations (Firestore Secured)',
        data: appState
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `WASSAL_Backup_${getActiveShiftDate()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('💾 تم تحميل النسخة الاحتياطية الكاملة بنجاح');
}

function handleRestoreBackupFile(file) {
    if (!isAdminUser()) {
        showToast('⛔ استعادة النسخة الاحتياطية متاحة لمدير النظام فقط');
        return;
    }
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
        try {
            const parsed = JSON.parse(ev.target.result);
            const restored = parsed.data ? parsed.data : parsed;

            // فحص صارم لهيكل البيانات ونوع الحقول قبل الاستعادة
            const validationError = validateBackupSchema(restored);
            if (validationError) {
                showToast(`⚠️ مرفوض: ${validationError}`);
                return;
            }

            if (!await openAppMessage({ title: 'استعادة نسخة احتياطية', message: uiText(`تم فحص الملف بنجاح (${restored.orders.length} طلب، ${restored.riders.length} مندوب). سيتم دمج السجلات، مع إبقاء الطلبات التي تم توريدها وإغلاقها دون أي تعديل. هل تريد المتابعة؟`), confirmLabel: 'متابعة' })) {
                return;
            }

            await withActionLock('restore-backup', async () => {
                setSyncStatus('pending');
                const backedUp = await saveCloudBackupSnapshot(`نسخة تلقائية قبل الاستعادة (${getActiveShiftDate()})`);
                if (!backedUp) {
                    setSyncStatus('online');
                    showToast('⛔ تعذر حفظ النسخة الاحتياطية السحابية. حمّل نسخة JSON على جهازك أولاً. لم يتم تغيير أي شيء.');
                    return;
                }

                const ops = [];
                const finalizedOrderIds = new Set(appState.orders.filter(order => ['settled', 'returned'].includes(order.status)).map(order => String(order.id)));
                const skippedFinalizedCount = (restored.orders || []).filter(order => finalizedOrderIds.has(String(order.id))).length;

                (restored.riders || []).forEach(r => ops.push({ type: 'set', ref: fb.doc(fb.db, 'wassal_riders', String(r.id)), data: r }));
                (restored.stores || []).forEach(s => ops.push({ type: 'set', ref: fb.doc(fb.db, 'wassal_stores', String(s.id)), data: s }));
                (restored.orders || []).filter(order => !finalizedOrderIds.has(String(order.id))).forEach(o => ops.push({ type: 'set', ref: fb.doc(fb.db, 'wassal_orders', String(o.id)), data: o }));
                (restored.expenses || []).forEach(e => ops.push({ type: 'set', ref: fb.doc(fb.db, 'wassal_expenses', String(e.id)), data: e }));

                ops.push({
                    type: 'set',
                    ref: fb.doc(fb.db, 'wassal_meta', 'config'),
                    data: {
                        activeDate: restored.activeDate || getSystemTodayStr(),
                        nextOrderNum: Number(restored.nextOrderNum) || 101,
                        closedDays: Array.isArray(restored.closedDays) ? restored.closedDays : []
                    }
                });

                await commitOperationsInChunks(ops);
                await writeAuditLog('استعادة نسخة احتياطية', 'BACKUP_RESTORE', `تمت استعادة ${restored.orders.length - skippedFinalizedCount} طلب و ${restored.riders.length} مندوب؛ تم تجاوز ${skippedFinalizedCount} طلب مغلق بعد التوريد`);

                setSyncStatus('online');
                const modal = document.getElementById('modal-security');
                if (modal) {
                    modal.classList.add('hidden');
                    modal.classList.remove('flex');
                }
                showToast(`✅ تم استعادة البيانات؛ تم الحفاظ على ${skippedFinalizedCount} طلب مغلق دون تعديل`);
            });
        } catch (err) {
            console.error(err);
            setSyncStatus('offline');
            showToast('⚠️ تعذر قراءة أو رفع ملف النسخة الاحتياطية');
        }
    };
    reader.readAsText(file);
}

function exportMonthlyCSV() {
    const targetMonth = uiState.reportMonth || getCurrentMonthStr();
    const stats = getAnalyticsSummary(targetMonth);
    const lines = [
        [sanitizeCSVCell(`تقرير وصّل المحاسبي - شهر ${targetMonth}`)],
        [],
        [sanitizeCSVCell('ملخص الأرباح والخسائر'), sanitizeCSVCell('القيمة (ج.م)')],
        [sanitizeCSVCell('إيرادات التوصيل المحققة'), sanitizeCSVCell(stats.monthRev)],
        [sanitizeCSVCell('إجمالي المصروفات'), sanitizeCSVCell(stats.monthExp)],
        [sanitizeCSVCell('صافي الربح الشهري'), sanitizeCSVCell(stats.monthProfit)],
        [sanitizeCSVCell('مبالغ بضائع موردة للتجار'), sanitizeCSVCell(stats.monthSettled)],
        [],
        [
            sanitizeCSVCell('رقم الطلب'),
            sanitizeCSVCell('التاريخ'),
            sanitizeCSVCell('الحالة'),
            sanitizeCSVCell('المتجر'),
            sanitizeCSVCell('العميل'),
            sanitizeCSVCell('الهاتف'),
            sanitizeCSVCell('العنوان'),
            sanitizeCSVCell('الأصناف'),
            sanitizeCSVCell('المندوب'),
            sanitizeCSVCell('قيمة الأوردر'),
            sanitizeCSVCell('رسوم التوصيل'),
            sanitizeCSVCell('سبب المرتجع')
        ]
    ];

    stats.monthOrders.forEach(o => {
        const st = getStore(o.storeId);
        const rd = getRider(o.riderId);
        lines.push([
            sanitizeCSVCell(o.id),
            sanitizeCSVCell(o.dateStr),
            sanitizeCSVCell(o.status),
            sanitizeCSVCell(st.name),
            sanitizeCSVCell(o.customerName),
            sanitizeCSVCell(o.phone),
            sanitizeCSVCell(o.address),
            sanitizeCSVCell(o.items || ''),
            sanitizeCSVCell(rd.name),
            sanitizeCSVCell(o.amount),
            sanitizeCSVCell(o.fee),
            sanitizeCSVCell(o.returnReason || '')
        ]);
    });

    const csvContent = '\uFEFF' + lines.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `WASSAL_Report_${targetMonth}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`📊 تم تصدير تقرير شهر ${targetMonth} محمياً من Formula Injection`);
}

function populateSelects() {
    const storeSel = document.getElementById('input-order-store');
    if (storeSel) {
        storeSel.innerHTML = appState.stores.length
            ? appState.stores.map(s => `<option value="${escapeHTML(s.id)}">${escapeHTML(s.name)} (${escapeHTML(s.category)})</option>`).join('')
            : `<option value="">-- أضف متجراً أولاً --</option>`;
    }

    const riderSel = document.getElementById('input-order-rider');
    if (riderSel) {
        const availableRiders = appState.riders.filter(r => r.status === 'available');
        if (availableRiders.length === 0) {
            riderSel.innerHTML = `<option value="">-- لا يوجد مناديب متاحين حالياً بالمكتب --</option>`;
        } else {
            riderSel.innerHTML = availableRiders
                .map(r => `<option value="${escapeHTML(r.id)}">🟢 ${escapeHTML(r.name)} (${escapeHTML(r.plate)})</option>`)
                .join('');
        }
    }

    const expRiderSel = document.getElementById('exp-rider');
    if (expRiderSel) {
        expRiderSel.innerHTML = `<option value="">مصروف عام (بدون مندوب)</option>` +
            appState.riders.map(r => `<option value="${escapeHTML(r.id)}">${escapeHTML(r.name)} (${escapeHTML(r.plate)})</option>`).join('');
    }
}

function renderAll() {
    renderKPIs();
    renderFleetRibbon();
    renderOrdersBoardAndTable();
    renderArchive();
    renderRiders();
    renderStores();
    renderAccounting();
    renderOrdersReport();
    renderDeliveryReview();
    renderAuditLogs();
    renderUsersRolesList();
    renderCloudBackupsList();
    applyRolePermissionsUI();

    if (uiState.selectedOrderId) {
        const exists = appState.orders.find(o => String(o.id) === String(uiState.selectedOrderId));
        if (exists) openOrderDrawer(uiState.selectedOrderId);
        else closeOrderDrawer();
    }
}

// ==================== EVENT LISTENERS ====================
document.addEventListener('DOMContentLoaded', () => {
    const reviewDate = document.getElementById('delivery-review-date');
    if (reviewDate) {
        reviewDate.value = getSystemTodayStr();
        reviewDate.addEventListener('change', renderDeliveryReview);
    }
    document.getElementById('app-message-accept')?.addEventListener('click', () => closeAppMessage(true));
    document.getElementById('app-message-cancel')?.addEventListener('click', () => closeAppMessage(false));
    document.getElementById('modal-app-message')?.addEventListener('click', event => {
        if (event.target.id === 'modal-app-message') closeAppMessage(false);
    });
    const monthPicker = document.getElementById('report-month-picker');
    if (monthPicker) {
        monthPicker.value = uiState.reportMonth;
        monthPicker.addEventListener('change', (e) => {
            uiState.reportMonth = e.target.value || getCurrentMonthStr();
            renderAccounting();
        });
    }

    const reportFrom = document.getElementById('orders-report-from');
    const reportTo = document.getElementById('orders-report-to');
    const reportType = document.getElementById('orders-report-type');
    const reportRider = document.getElementById('orders-report-rider');
    const reportStore = document.getElementById('orders-report-store');
    const reportCustomer = document.getElementById('orders-report-customer');
    if (reportFrom) reportFrom.value = uiState.ordersReportFrom;
    if (reportTo) reportTo.value = uiState.ordersReportTo;
    if (reportType) reportType.value = uiState.ordersReportType;
    [reportFrom, reportTo, reportType, reportRider, reportStore].filter(Boolean).forEach(input => input.addEventListener('change', renderOrdersReport));
    if (reportCustomer) reportCustomer.addEventListener('input', renderOrdersReport);

    const archPicker = document.getElementById('archive-date-picker');
    if (archPicker) {
        archPicker.value = uiState.archiveDateFilter;
        archPicker.addEventListener('change', (e) => {
            uiState.archiveDateFilter = e.target.value || '';
            renderArchive();
        });
    }

    const expCatFilter = document.getElementById('filter-expense-cat');
    if (expCatFilter) {
        expCatFilter.addEventListener('change', (e) => {
            uiState.expenseCatFilter = e.target.value;
            renderAccounting();
        });
    }

    const expDate = document.getElementById('exp-date');
    if (expDate) expDate.value = getActiveShiftDate();

    const itemsListEl = document.getElementById('order-items-list');
    if (itemsListEl) {
        itemsListEl.addEventListener('input', (e) => {
            if (e.target.classList.contains('item-price')) {
                recalcOrderItemsTotal();
            }
        });
    }

    const editItemsList = document.getElementById('edit-order-items-list');
    if (editItemsList) {
        editItemsList.addEventListener('input', (event) => {
            if (!isAdminUser() || !event.target.classList.contains('edit-item-price')) return;
            const total = collectEditOrderItems().reduce((sum, item) => sum + item.price, 0);
            document.getElementById('edit-order-amount').value = total;
        });
    }

    const phoneInp = document.getElementById('input-order-phone');
    if (phoneInp) {
        phoneInp.addEventListener('input', (e) => {
            const val = e.target.value.trim();
            if (val.length >= 8) {
                const match = appState.orders.find(o => o.phone === val);
                if (match) {
                    const custInp = document.getElementById('input-order-customer');
                    const addrInp = document.getElementById('input-order-address');
                    if (custInp && !custInp.value) custInp.value = match.customerName;
                    if (addrInp && !addrInp.value) addrInp.value = match.address;
                    showToast(`✨ تم استدعاء بيانات العميل (${match.customerName}) تلقائياً`);
                }
            }
        });
    }

    document.getElementById('input-restore-backup')?.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) handleRestoreBackupFile(file);
        e.target.value = '';
    });

    // Firebase Auth Login Form
    document.getElementById('form-firebase-login')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('input-login-email').value.trim();
        const password = document.getElementById('input-login-password').value;
        const errEl = document.getElementById('login-error-msg');
        const submitBtn = document.getElementById('btn-login-submit');
        if (errEl) errEl.classList.add('hidden');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'جاري التحقق والدخول...';
        }
        try {
            await fb.signInWithEmailAndPassword(fb.auth, email, password);
            showToast('🔓 مرحباً بك في نظام وصّل المؤمّن');
        } catch (err) {
            console.error('Login error:', err);
            if (errEl) {
                errEl.textContent = '⚠️ البريد الإلكتروني أو كلمة المرور غير صحيحة';
                errEl.classList.remove('hidden');
            }
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = 'تسجيل الدخول لغرفة العمليات';
            }
        }
    }); // <--- نهاية كود تسجيل الدخول الموجودة عندك بالفعل

    // ============== الصق الكود الجديد هنا ==============
    // Create Staff User Account (Admin Only - Using Secondary Auth Instance)
    document.getElementById('form-create-staff-user')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdminUser()) {
            showToast('⛔ إنشاء الحسابات متاح لمدير النظام فقط');
            return;
        }
        await withActionLock('create-staff-user', async () => {
            const staffName = document.getElementById('new-staff-name').value.trim();
            const staffRole = document.getElementById('new-staff-role').value;
            const staffEmail = document.getElementById('new-staff-email').value.trim();
            const staffPassword = document.getElementById('new-staff-password').value;
            const submitBtn = document.getElementById('btn-create-staff-submit');

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'جاري إنشاء الحساب...';
            }

            try {
                const cred = await fb.createUserWithEmailAndPassword(fb.secondaryAuth, staffEmail, staffPassword);
                const newUid = cred.user.uid;
                await fb.signOut(fb.secondaryAuth);

                await fb.setDoc(fb.doc(fb.db, 'wassal_users', newUid), {
                    uid: newUid,
                    name: staffName,
                    email: staffEmail,
                    role: staffRole,
                    createdAt: Date.now()
                });

                await writeAuditLog('إنشاء حساب موظف', staffEmail, `الاسم: ${staffName} | الصلاحية: ${staffRole}`);
                e.target.reset();
                showToast(`✅ تم إنشاء حساب (${staffName}) وتفعيل صلاحيته فوراً`);
            } catch (err) {
                console.error('Create staff error:', err);
                const msg = err.code === 'auth/email-already-in-use'
                    ? '⚠️ هذا البريد الإلكتروني مسجل بالفعل'
                    : '⚠️ تعذر إنشاء الحساب (تأكد أن كلمة المرور 6 أحرف على الأقل)';
                showToast(msg);
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'إنشاء الحساب وتفعيل الصلاحية فوراً';
                }
            }
        });
    });
    // Role change listener in Security Modal <--- هذا السطر موجود عندك بالفعل
    document.addEventListener('change', async (e) => {
        const sel = e.target.closest('[data-action="change-user-role"]');
        if (sel && isAdminUser()) {
            const targetUid = sel.getAttribute('data-uid');
            const newRole = sel.value;
            const targetUser = registeredUsers.find(u => u.uid === targetUid);
            const saved = await fsSaveDoc('wassal_users', targetUid, { role: newRole });
            if (saved) {
                await writeAuditLog('تعديل صلاحية موظف', targetUser ? targetUser.email : targetUid, `تغيير الصلاحية إلى: ${newRole}`);
                showToast(`✅ تم تحديث صلاحية الموظف إلى ${newRole === 'admin' ? 'مدير النظام' : 'موظف عمليات'}`);
            }
        }
    });

    document.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const action = btn.getAttribute('data-action');
        const id = btn.getAttribute('data-id');

        if (['delete-order', 'delete-store', 'delete-rider', 'reset-demo'].includes(action)) {
            showToast('الحذف وتصفير النظام غير متاحين للحفاظ على السجلات');
            return;
        }

        if (action === 'logout-firebase') {
            e.stopPropagation();
            if (fb && fb.auth) {
                await fb.signOut(fb.auth);
                showToast('🔒 تم تسجيل الخروج بنجاح');
            }
            return;
        }

        if (action === 'open-security-modal') {
            e.stopPropagation();
            renderUsersRolesList();
            renderCloudBackupsList();
            const m = document.getElementById('modal-security');
            m.classList.remove('hidden');
            m.classList.add('flex');
            return;
        }

        if (action === 'create-cloud-snapshot') {
            e.stopPropagation();
            await withActionLock('cloud-snap', async () => {
                const ok = await saveCloudBackupSnapshot(`لقطة يدوية (${getActiveShiftDate()})`);
                if (ok) {
                    await writeAuditLog('لقطة احتياطية سحابية', 'CLOUD_SNAPSHOT', 'تم حفظ نسخة احتياطية فورية على السيرفر');
                    showToast('☁️ تم حفظ لقطة احتياطية على السحابة بنجاح');
                }
            });
            return;
        }

        if (action === 'download-cloud-snapshot') {
            e.stopPropagation();
            const snap = cloudBackups.find(b => b.id === id);
            if (snap && snap.snapshotJson) {
                const blob = new Blob([snap.snapshotJson], { type: 'application/json;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `WASSAL_CloudSnapshot_${snap.shiftDate || 'backup'}_${snap.id}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                showToast('⬇️ تم تحميل اللقطة السحابية');
            }
            return;
        }

        if (action === 'download-backup') {
            e.stopPropagation();
            downloadFullBackupJSON();
            return;
        }

        if (action === 'reset-demo') {
            e.stopPropagation();
            await resetAllDataSafely();
            return;
        }

        if (action === 'add-order-item-row') {
            e.stopPropagation();
            addOrderItemRow();
            return;
        }

        if (action === 'remove-order-item-row') {
            e.stopPropagation();
            const row = btn.closest('.order-item-row');
            if (row) {
                row.remove();
                recalcOrderItemsTotal();
            }
            return;
        }

        if (action === 'add-edit-order-item-row') {
            addEditOrderItemRow();
            if (isAdminUser()) document.getElementById('edit-order-amount').value = collectEditOrderItems().reduce((sum, item) => sum + item.price, 0);
            return;
        }

        if (action === 'remove-edit-order-item-row') {
            btn.closest('.edit-order-item-row')?.remove();
            const items = collectEditOrderItems();
            if (isAdminUser()) document.getElementById('edit-order-amount').value = items.reduce((sum, item) => sum + item.price, 0);
            return;
        }

        if (action === 'toggle-sidebar') {
            document.getElementById('sidebar').classList.toggle('translate-x-full');
            document.getElementById('sidebar-backdrop').classList.toggle('hidden');
            return;
        }

        if (action === 'switch-tab') {
            const tab = btn.getAttribute('data-tab');
            if (tab === 'audit' && !isAdminUser()) {
                showToast('⛔ سجل التدقيق متاح لمدير النظام فقط');
                return;
            }
            uiState.activeTab = tab;

            document.querySelectorAll('.nav-tab').forEach(el => {
                el.classList.remove('wassal-grad', 'text-obsidian', 'shadow-lg', 'shadow-orange-500/20', 'font-extrabold');
                el.classList.add('text-slate-300', 'font-bold');
            });
            const activeNavBtn = document.getElementById(`tab-btn-${tab}`);
            if (activeNavBtn) {
                activeNavBtn.classList.add('wassal-grad', 'text-obsidian', 'shadow-lg', 'shadow-orange-500/20', 'font-extrabold');
                activeNavBtn.classList.remove('text-slate-300', 'font-bold');
            }

            document.querySelectorAll('.view-section').forEach(sec => sec.classList.add('hidden'));
            document.getElementById(`view-${tab}`).classList.remove('hidden');

            const titles = {
                operations: ['متابعة الطلبات الجارية', 'تم الاستلام ➔ تحرك للعميل ➔ تم التسليم (أو مرتجع) ➔ تم التوريد والعودة'],
                archive: ['أرشيف الطلبات المنتهية وإقفال اليوميات', 'استعراض الطلبات المؤرشفة حسب التاريخ وإقفال اليومية الحالية مع نسخة احتياطية'],
                'delivery-review': ['مراجعة التوريد', 'مراجعة طلبات اليوم أو أي تاريخ سابق بعد توريدها وفتح تفاصيل كل طلب'],
                reports: ['مركز التقارير', 'تقارير الطلبات والتحصيلات والعملاء وكشوف حساب الطيارين'],
                riders: ['أسطول المناديب والموتوسيكلات', 'إدارة كاملة للأسطول وكشوف أداء لكل مندوب'],
                stores: ['المتاجر المتعاقدة وترتيب الأكثر عملاً', 'تحليل حجم الطلبات لكل متجر وكشوف الحساب والتصفية'],
                accounting: ['المحاسبة والمصروفات والتقارير', 'قائمة الدخل اليومية والشهرية، إدارة المصروفات، وتصدير التقارير المحمية'],
                audit: ['سجل التدقيق والرقابة (Audit Log)', 'توثيق غير قابل للتعديل لكل عملية تعديل أو حذف أو إقفال يومية']
            };
            document.getElementById('header-title').textContent = titles[tab][0];
            document.getElementById('header-subtitle').textContent = titles[tab][1];

            document.getElementById('sidebar').classList.add('translate-x-full');
            document.getElementById('sidebar-backdrop').classList.add('hidden');
            return;
        }

        if (action === 'open-close-day-modal') {
            e.stopPropagation();
            openCloseDayModal();
            return;
        }

        if (action === 'archive-select-date') {
            uiState.archiveDateFilter = btn.getAttribute('data-date');
            renderArchive();
            return;
        }

        if (action === 'archive-show-all') {
            uiState.archiveDateFilter = '';
            const archInp = document.getElementById('archive-date-picker');
            if (archInp) archInp.value = '';
            renderArchive();
            return;
        }

        if (action === 'open-rider-stats') {
            e.stopPropagation();
            openRiderStatsModal(id, 'today');
            return;
        }

        if (action === 'set-rstats-period') {
            const p = btn.getAttribute('data-period');
            if (uiState.selectedRiderStatsId) {
                openRiderStatsModal(uiState.selectedRiderStatsId, p);
            }
            return;
        }

        if (action === 'open-return-modal') {
            e.stopPropagation();
            openReturnModal(id);
            return;
        }

        if (action === 'open-cancel-order') {
            e.stopPropagation();
            const order = appState.orders.find(item => String(item.id) === String(id));
            if (!order || !['received', 'onway'].includes(order.status)) return;
            document.getElementById('cancel-order-id').value = order.id;
            document.getElementById('cancel-order-summary').textContent = `#${order.id} • ${order.customerName || 'بدون اسم'}`;
            document.getElementById('cancel-order-reason').value = '';
            const cancelModal = document.getElementById('modal-cancel-order');
            cancelModal.classList.remove('hidden'); cancelModal.classList.add('flex');
            return;
        }

        if (action === 'open-edit-order') {
            e.stopPropagation();
            openEditOrderModal(id);
            return;
        }

        if (action === 'open-store-statement') {
            e.stopPropagation();
            openStoreStatementModal(id);
            return;
        }

        if (action === 'filter-by-rider-pill') {
            uiState.riderFilter = (uiState.riderFilter === id) ? 'all' : id;
            renderFleetRibbon();
            renderOrdersBoardAndTable();
            return;
        }

        if (action === 'set-view-mode') {
            uiState.viewMode = btn.getAttribute('data-mode');
            const isKanban = uiState.viewMode === 'kanban';
            document.getElementById('operations-kanban-container').classList.toggle('hidden', !isKanban);
            document.getElementById('operations-table-container').classList.toggle('hidden', isKanban);

            document.getElementById('view-btn-kanban').className = isKanban
                ? 'px-3 py-1.5 rounded-lg text-xs font-black wassal-grad text-obsidian flex items-center gap-1.5 transition-all'
                : 'px-3 py-1.5 rounded-lg text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1.5 transition-all';
            document.getElementById('view-btn-table').className = !isKanban
                ? 'px-3 py-1.5 rounded-lg text-xs font-black wassal-grad text-obsidian flex items-center gap-1.5 transition-all'
                : 'px-3 py-1.5 rounded-lg text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1.5 transition-all';
            return;
        }

        if (action === 'set-status-filter') {
            uiState.statusFilter = btn.getAttribute('data-status');
            document.querySelectorAll('.status-chip').forEach(chip => {
                const active = chip.getAttribute('data-status') === uiState.statusFilter;
                chip.classList.toggle('bg-slateCard', active);
                chip.classList.toggle('text-white', active);
                chip.classList.toggle('font-black', active);
            });
            renderOrdersBoardAndTable();
            return;
        }

        if (action === 'move-onway') {
            e.stopPropagation();
            await withActionLock(`move-${id}`, async () => {
                const o = appState.orders.find(item => item.id === id);
                if (o && o.status === 'received') {
                    const updated = { ...o, status: 'onway', departedTs: Date.now() };
                    const ok = await fsSaveDoc('wassal_orders', id, updated);
                    if (ok) {
                        copyToClipboardSafe(buildWhatsAppMessage(updated));
                        showToast(`🔵 تم تسجيل تحرك #${o.id} (${formatTime12(updated.departedTs)}) ونسخ رسالة واتساب`);
                    }
                }
            });
            return;
        }

        if (action === 'move-delivered') {
            e.stopPropagation();
            await withActionLock(`move-${id}`, async () => {
                const o = appState.orders.find(item => item.id === id);
                if (o && o.status === 'onway') {
                    const nowTs = Date.now();
                    const updated = {
                        ...o,
                        status: 'delivered',
                        departedTs: o.departedTs || nowTs,
                        deliveredTs: nowTs
                    };
                    const ok = await fsSaveDoc('wassal_orders', id, updated);
                    if (ok) {
                        copyToClipboardSafe(buildWhatsAppMessage(updated));
                        showToast(`🟢 تم تسليم #${o.id} — بانتظار توريد المبلغ للمتجر`);
                    }
                }
            });
            return;
        }

        if (action === 'move-settled') {
            e.stopPropagation();
            await withActionLock(`move-${id}`, async () => {
                const o = appState.orders.find(item => item.id === id);
                if (o && o.status === 'delivered') {
                    const nowTs = Date.now();
                    const updated = { ...o, status: 'settled', settledTs: nowTs };
                    const ok = await fsSaveDoc('wassal_orders', id, updated);
                    if (ok) {
                        const rd = getRider(o.riderId);
                        const stillBusy = appState.orders.some(other => other.id !== id && other.riderId === rd.id && isOrderActiveInRoom(other));
                        if (!stillBusy && rd.id) {
                            await fsSaveDoc('wassal_riders', rd.id, { status: 'available' });
                        }
                        copyToClipboardSafe(buildWhatsAppMessage(updated));
                        showToast(`✅ تم توريد #${o.id} للمتجر وأصبح المندوب متاحاً بالمكتب!`);
                    }
                }
            });
            return;
        }

        if (action === 'move-returned-done') {
            e.stopPropagation();
            await withActionLock(`move-${id}`, async () => {
                const o = appState.orders.find(item => item.id === id);
                if (o && o.status === 'returning') {
                    const nowTs = Date.now();
                    const updated = { ...o, status: 'returned', settledTs: nowTs };
                    const ok = await fsSaveDoc('wassal_orders', id, updated);
                    if (ok) {
                        const rd = getRider(o.riderId);
                        const stillBusy = appState.orders.some(other => other.id !== id && other.riderId === rd.id && isOrderActiveInRoom(other));
                        if (!stillBusy && rd.id) {
                            await fsSaveDoc('wassal_riders', rd.id, { status: 'available' });
                        }
                        copyToClipboardSafe(buildWhatsAppMessage(updated));
                        showToast(`📦 تم تسليم مرتجع #${o.id} للمتجر وعاد المندوب متاحاً بالمكتب!`);
                    }
                }
            });
            return;
        }

        if (action === 'copy-whatsapp') {
            e.stopPropagation();
            const o = appState.orders.find(item => item.id === id);
            if (o) {
                copyToClipboardSafe(buildWhatsAppMessage(o));
                showToast(`📋 تم نسخ رسالة الواتساب للطلب #${o.id}`);
            }
            return;
        }

        if (action === 'open-drawer') {
            openOrderDrawer(id);
            return;
        }

        if (action === 'close-drawer') {
            closeOrderDrawer();
            return;
        }

        if (action === 'open-new-order') {
            populateSelects();
            resetOrderItemsRows();
            document.getElementById('modal-order-active-day').textContent = getActiveShiftDate();
            const now = new Date();
            document.getElementById('input-order-time').value = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
            const st = getStore(document.getElementById('input-order-store').value);
            if (st && st.fee) document.getElementById('input-order-fee').value = st.fee;
            const modal = document.getElementById('modal-new-order');
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            return;
        }

        if (action === 'open-rider-modal') {
            if (!isAdminUser()) {
                showToast('⛔ إضافة وتعديل المناديب متاح لمدير النظام فقط');
                return;
            }
            document.getElementById('modal-rider-title').textContent = '+ إضافة مندوب جديد';
            document.getElementById('input-rider-id').value = '';
            document.getElementById('form-rider').reset();
            const modal = document.getElementById('modal-rider');
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            return;
        }

        if (action === 'edit-rider') {
            e.stopPropagation();
            if (!isAdminUser()) return;
            const r = appState.riders.find(item => item.id === id);
            if (!r) return;
            document.getElementById('modal-rider-title').textContent = `تعديل بيانات المندوب: ${r.name}`;
            document.getElementById('input-rider-id').value = r.id;
            document.getElementById('input-rider-name').value = r.name;
            document.getElementById('input-rider-bike').value = r.bike;
            document.getElementById('input-rider-plate').value = r.plate;
            document.getElementById('input-rider-phone').value = r.phone || '';
            const modal = document.getElementById('modal-rider');
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            return;
        }

        if (action === 'toggle-rider-avail') {
            e.stopPropagation();
            if (!isAdminUser()) return;
            await withActionLock(`toggle-rider-${id}`, async () => {
                const r = appState.riders.find(item => item.id === id);
                if (!r) return;
                const hasActive = appState.orders.some(o => o.riderId === r.id && isOrderActiveInRoom(o));
                if (hasActive) {
                    showToast('⚠️ لا يمكن إيقاف مندوب لديه طلب جاري الآن');
                    return;
                }
                const nextStatus = r.status === 'off' ? 'available' : 'off';
                const ok = await fsSaveDoc('wassal_riders', r.id, { status: nextStatus });
                if (ok) showToast(`تم تحديث حالة ${r.name} إلى: ${nextStatus === 'available' ? 'متاح بالمكتب' : 'خارج العمل'}`);
            });
            return;
        }

        if (action === 'open-new-store') {
            if (!isAdminUser()) {
                showToast('⛔ إضافة المتاجر متاح لمدير النظام فقط');
                return;
            }
            const modal = document.getElementById('modal-new-store');
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            return;
        }

        if (action === 'export-csv') {
            exportMonthlyCSV();
            return;
        }

        if (action === 'print-report') {
            window.print();
            return;
        }

        if (action === 'print-orders-report') {
            window.print();
            return;
        }

        if (action === 'export-orders-report') {
            exportOrdersReportCSV();
            return;
        }

        if (action === 'close-modal') {
            const modalId = btn.getAttribute('data-modal');
            const modal = document.getElementById(modalId);
            modal.classList.add('hidden');
            modal.classList.remove('flex');
            return;
        }

        if (action === 'delete-expense') {
            e.stopPropagation();
            if (!isAdminUser()) { showToast('⛔ حذف المصروفات متاح لمدير النظام فقط'); return; }
            const expense = appState.expenses.find(item => String(item.id) === String(id));
            if (!expense) return;
            const confirmed = await openAppMessage({ title: 'حذف مصروف', message: `سيتم حذف المصروف «${expense.title}» بقيمة ${Number(expense.amount).toLocaleString('ar-EG')} ج.م. هل تريد المتابعة؟`, confirmLabel: 'حذف المصروف' });
            if (!confirmed) return;
            const deleted = await fsDeleteDoc('wassal_expenses', expense.id);
            if (deleted) {
                await writeAuditLog('حذف مصروف', expense.title, `المبلغ: ${expense.amount} ج.م | التاريخ: ${expense.dateStr}`);
                showToast(`تم حذف المصروف «${expense.title}»`);
            }
            return;
        }

        if (action === 'app-message-accept') { closeAppMessage(true); return; }
        if (action === 'app-message-cancel') { closeAppMessage(false); return; }
    });

    document.getElementById('search-input').addEventListener('input', () => {
        renderOrdersBoardAndTable();
    });

    document.getElementById('form-cancel-order')?.addEventListener('submit', async event => {
        event.preventDefault();
        const orderId = document.getElementById('cancel-order-id').value;
        const order = appState.orders.find(item => String(item.id) === String(orderId));
        if (!order || !['received', 'onway'].includes(order.status)) return;
        await withActionLock(`cancel-${orderId}`, async () => {
            const now = Date.now();
            const reason = document.getElementById('cancel-order-reason').value.trim();
            const updated = { ...order, status: 'cancelled', cancelledTs: now, cancelledBy: currentUser?.email || currentUser?.uid || 'unknown', cancelReason: reason };
            const ok = await fsSaveDoc('wassal_orders', orderId, updated);
            if (!ok) return;
            const rider = getRider(order.riderId);
            const hasOtherActiveOrder = appState.orders.some(other => String(other.id) !== String(orderId) && other.riderId === order.riderId && isOrderActiveInRoom(other));
            if (!hasOtherActiveOrder && rider.id) await fsSaveDoc('wassal_riders', rider.id, { status: 'available' });
            await writeAuditLog('إلغاء طلب', `#${orderId}`, `العميل: ${order.customerName || '—'}${reason ? ` | السبب: ${reason}` : ''}`);
            const modal = document.getElementById('modal-cancel-order'); modal.classList.add('hidden'); modal.classList.remove('flex');
            showToast(`تم إلغاء الطلب #${orderId} ونقله إلى سجل الطلبات الملغاة`);
        });
    });

    // Close Day Form with Auto Cloud Snapshot & Audit Log
    document.getElementById('form-close-day').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdminUser()) return;

        await withActionLock('close-day', async () => {
            const activeD = getActiveShiftDate();
            const nextDate = document.getElementById('input-next-shift-date').value;
            if (!nextDate) return;

            const fin = computeShiftFinancials(activeD);

            // أخذ لقطة احتياطية سحابية تلقائية قبل الإقفال
            await saveCloudBackupSnapshot(`نسخة تلقائية قبل إقفال يومية ${activeD}`);

            const closedSummary = {
                dateStr: activeD,
                closedAt: Date.now(),
                closedBy: currentUser ? currentUser.email : 'admin',
                ordersCount: fin.settledCount,
                returnedCount: fin.returnedCount,
                settledCash: fin.merchantGoodsSettled,
                revenue: fin.realizedDeliveryRevenue,
                expenses: fin.expensesTotal,
                netProfit: fin.netOperatingProfit
            };

            const updatedClosedDays = [closedSummary, ...appState.closedDays.filter(c => c.dateStr !== activeD)];
            appState.closedDays = updatedClosedDays;
            appState.activeDate = nextDate;
            uiState.archiveDateFilter = nextDate;
            uiState.reportMonth = nextDate.slice(0, 7);

            const ok = await fsSaveMeta();
            if (ok) {
                await writeAuditLog('إقفال يومية', activeD, `صافي الربح: ${fin.netOperatingProfit} ج.م | الإيراد: ${fin.realizedDeliveryRevenue} ج.م | بدء يوم: ${nextDate}`);

                const expDateInp = document.getElementById('exp-date');
                if (expDateInp) expDateInp.value = nextDate;

                const monthPicker = document.getElementById('report-month-picker');
                if (monthPicker) monthPicker.value = uiState.reportMonth;

                const modal = document.getElementById('modal-close-day');
                modal.classList.add('hidden');
                modal.classList.remove('flex');
                showToast(`🔒 تم حفظ نسخة احتياطية وإقفال يوم ${activeD} — بدأ الآن يوم ${nextDate}`);
            }
        });
    });

    // Return Order Form
    document.getElementById('form-return-order').addEventListener('submit', async (e) => {
        e.preventDefault();
        const orderId = document.getElementById('input-return-order-id').value;
        await withActionLock(`return-${orderId}`, async () => {
            const reasonSel = document.getElementById('input-return-reason-select').value;
            const reasonNote = document.getElementById('input-return-reason-note').value.trim();
            const feeMode = document.getElementById('input-return-fee-mode').value;

            const o = appState.orders.find(item => item.id === orderId);
            if (!o) return;

            const finalReason = reasonNote ? `${reasonSel} — ${reasonNote}` : reasonSel;
            let updatedFee = Number(o.fee);
            if (feeMode === 'zero') {
                updatedFee = 0;
            } else if (feeMode === 'half') {
                updatedFee = Math.round(Number(o.fee) / 2);
            }

            const nowTs = Date.now();
            const updatedOrder = {
                ...o,
                status: 'returning',
                returnReason: finalReason,
                fee: updatedFee,
                departedTs: o.departedTs || nowTs,
                returnedTs: nowTs
            };

            const ok = await fsSaveDoc('wassal_orders', orderId, updatedOrder);
            if (ok) {
                await writeAuditLog('تسجيل مرتجع', `#${o.id}`, `السبب: ${finalReason} | رسوم التوصيل: ${updatedFee} ج.م`);
                const modal = document.getElementById('modal-return-order');
                modal.classList.add('hidden');
                modal.classList.remove('flex');

                copyToClipboardSafe(buildWhatsAppMessage(updatedOrder));
                showToast(`↩️ تم تسجيل الطلب #${o.id} كمرتجع (${finalReason})`);
            }
        });
    });

    // Edit / Reassign Order Form with Audit Log
    document.getElementById('form-edit-order').addEventListener('submit', async (e) => {
        e.preventDefault();
        const orderId = document.getElementById('edit-order-id').value;
        await withActionLock(`edit-${orderId}`, async () => {
            const o = appState.orders.find(item => item.id === orderId);
            if (!o) return;
            if (['settled', 'returned'].includes(o.status)) {
                showToast('⛔ الطلب تم توريده وإغلاقه؛ متاح للمراجعة فقط.');
                const modal = document.getElementById('modal-edit-order');
                modal.classList.add('hidden');
                modal.classList.remove('flex');
                return;
            }

            const newRiderId = document.getElementById('edit-order-rider').value;
            const oldRiderId = o.riderId;

            const updatedOrder = {
                ...o,
                riderId: newRiderId,
                customerName: document.getElementById('edit-order-customer').value.trim(),
                phone: document.getElementById('edit-order-phone').value.trim(),
                address: document.getElementById('edit-order-address').value.trim()
            };

            const changes = [];
            if (oldRiderId !== newRiderId) {
                changes.push(`تحويل المندوب من (${getRider(oldRiderId).name}) إلى (${getRider(newRiderId).name})`);
            }
            if (o.customerName !== updatedOrder.customerName) changes.push(`تعديل اسم العميل`);
            if (o.address !== updatedOrder.address) changes.push(`تعديل العنوان`);

            const itemsData = collectEditOrderItems();
            updatedOrder.itemsData = itemsData;
            updatedOrder.items = itemsData.map(item => `${item.name} (${item.price} ج.م)`).join(' + ');
            if (o.items !== updatedOrder.items) changes.push('تعديل أصناف الأوردر وأسعارها');

            if (isAdminUser()) {
                const newAmt = Number(document.getElementById('edit-order-amount').value) || 0;
                const newFee = Number(document.getElementById('edit-order-fee').value) || 0;
                if (Number(o.amount) !== newAmt) changes.push(`قيمة الأوردر: ${o.amount} ➔ ${newAmt}`);
                if (Number(o.fee) !== newFee) changes.push(`التوصيل: ${o.fee} ➔ ${newFee}`);
                updatedOrder.amount = newAmt;
                updatedOrder.fee = newFee;
            }

            const ok = await fsSaveDoc('wassal_orders', orderId, updatedOrder);
            if (ok) {
                if (oldRiderId !== newRiderId) {
                    const oldStillBusy = appState.orders.some(other => other.id !== orderId && other.riderId === oldRiderId && isOrderActiveInRoom(other));
                    if (!oldStillBusy && oldRiderId) {
                        await fsSaveDoc('wassal_riders', oldRiderId, { status: 'available' });
                    }
                    if (isOrderActiveInRoom(updatedOrder) && newRiderId) {
                        await fsSaveDoc('wassal_riders', newRiderId, { status: 'busy' });
                    }
                }

                if (changes.length > 0) {
                    await writeAuditLog('تعديل طلب', `#${o.id}`, changes.join(' | '));
                }

                const modal = document.getElementById('modal-edit-order');
                modal.classList.add('hidden');
                modal.classList.remove('flex');
                showToast(`✏️ تم حفظ تعديلات الطلب #${o.id}`);
            }
        });
    });

    // New Order Submit (Atomic Server Transaction + Action Lock)
    document.getElementById('form-new-order').addEventListener('submit', async (e) => {
        e.preventDefault();
        await withActionLock('create-order', async () => {
            const storeId = document.getElementById('input-order-store').value;
            const riderId = document.getElementById('input-order-rider').value;
            if (!storeId) { showToast('⚠️ يرجى اختيار أو إضافة متجر أولاً'); return; }
            if (!riderId) { showToast('⚠️ لا يوجد مناديب متاحين حالياً بالمكتب'); return; }

            const rider = appState.riders.find(r => r.id === riderId);
            if (!rider || rider.status !== 'available') {
                showToast('⚠️ هذا المندوب لم يعد متاحاً، يرجى اختيار مندوب متاح بالمكتب');
                populateSelects();
                return;
            }

            const activeD = getActiveShiftDate();
            const timeVal = document.getElementById('input-order-time').value;
            const [ay, am, ad] = activeD.split('-').map(Number);
            const tsDate = new Date(ay, am - 1, ad);
            if (timeVal) {
                const [hh, mm] = timeVal.split(':').map(Number);
                tsDate.setHours(hh, mm, 0, 0);
            } else {
                const now = new Date();
                tsDate.setHours(now.getHours(), now.getMinutes(), now.getSeconds(), 0);
            }

            const { itemsText, itemsData, computedTotal } = collectOrderItemsText();
            const manualAmountVal = document.getElementById('input-order-amount').value;
            const finalAmount = manualAmountVal !== '' ? Number(manualAmountVal) : computedTotal;

            const orderPayload = {
                dateStr: activeD,
                storeId,
                riderId,
                customerName: document.getElementById('input-order-customer').value.trim(),
                phone: document.getElementById('input-order-phone').value.trim(),
                address: document.getElementById('input-order-address').value.trim(),
                items: itemsText,
                itemsData,
                amount: finalAmount,
                fee: Number(document.getElementById('input-order-fee').value) || 0,
                status: 'received',
                receivedTs: tsDate.getTime(),
                departedTs: null,
                deliveredTs: null,
                settledTs: null
            };

            const submitBtn = document.getElementById('btn-submit-new-order');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'جاري الحفظ والتأكيد...';
            }

            try {
                const createdOrder = await createOrderAtomically(orderPayload);
                if (createdOrder) {
                    await fsSaveDoc('wassal_riders', rider.id, { status: 'busy' });
                    copyToClipboardSafe(buildWhatsAppMessage(createdOrder));

                    e.target.reset();
                    resetOrderItemsRows();
                    const modal = document.getElementById('modal-new-order');
                    modal.classList.add('hidden');
                    modal.classList.remove('flex');
                    showToast(`🟡 تم تسجيل #${createdOrder.id} على يوم ${activeD} وتأكيده من السيرفر!`);
                }
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'تسجيل الاستلام الآن';
                }
            }
        });
    });

    // Add / Edit Rider Submit
    document.getElementById('form-rider').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdminUser()) return;
        await withActionLock('save-rider', async () => {
            const existingId = document.getElementById('input-rider-id').value;
            const name = document.getElementById('input-rider-name').value.trim();
            const bike = document.getElementById('input-rider-bike').value.trim();
            const plate = document.getElementById('input-rider-plate').value.trim();
            const phone = document.getElementById('input-rider-phone').value.trim();

            if (existingId) {
                const r = appState.riders.find(item => item.id === existingId);
                if (r) {
                    const ok = await fsSaveDoc('wassal_riders', r.id, { ...r, name, bike, plate, phone });
                    if (ok) {
                        await writeAuditLog('تعديل مندوب', name, `لوحة: ${plate}`);
                        showToast(`✅ تم تحديث بيانات المندوب ${name}`);
                    }
                }
            } else {
                const newId = 'r' + Date.now();
                const ok = await fsSaveDoc('wassal_riders', newId, { id: newId, name, bike, plate, phone, status: 'available' });
                if (ok) {
                    await writeAuditLog('إضافة مندوب', name, `لوحة: ${plate}`);
                    showToast(`🏍️ تمت إضافة المندوب ${name} للأسطول`);
                }
            }

            e.target.reset();
            const modal = document.getElementById('modal-rider');
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        });
    });

    // Add Store Submit
    document.getElementById('form-new-store').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdminUser()) return;
        await withActionLock('save-store', async () => {
            const newStore = {
                id: 's' + Date.now(),
                name: document.getElementById('input-store-name').value.trim(),
                category: document.getElementById('input-store-category').value,
                phone: document.getElementById('input-store-phone').value.trim(),
                address: document.getElementById('input-store-address').value.trim()
            };
            const ok = await fsSaveDoc('wassal_stores', newStore.id, newStore);
            if (ok) {
                await writeAuditLog('إضافة متجر', newStore.name, `التصنيف: ${newStore.category}`);
                e.target.reset();
                const modal = document.getElementById('modal-new-store');
                modal.classList.add('hidden');
                modal.classList.remove('flex');
                showToast(`🏪 تمت إضافة متجر "${newStore.name}"`);
            }
        });
    });

    // New Expense Submit
    document.getElementById('form-new-expense').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdminUser()) return;
        await withActionLock('save-expense', async () => {
            const newExp = {
                id: 'exp-' + Date.now(),
                title: document.getElementById('exp-title').value.trim(),
                category: document.getElementById('exp-category').value,
                amount: Number(document.getElementById('exp-amount').value) || 0,
                riderId: document.getElementById('exp-rider').value,
                dateStr: document.getElementById('exp-date').value || getActiveShiftDate(),
                notes: document.getElementById('exp-notes').value.trim(),
                recordedBy: currentUser ? currentUser.email : 'admin'
            };
            if (newExp.amount <= 0) return;

            const ok = await fsSaveDoc('wassal_expenses', newExp.id, newExp);
            if (ok) {
                await writeAuditLog('تسجيل مصروف', newExp.title, `المبلغ: ${newExp.amount} ج.م | التصنيف: ${newExp.category}`);
                document.getElementById('exp-title').value = '';
                document.getElementById('exp-amount').value = '';
                document.getElementById('exp-notes').value = '';
                showToast(`💸 تم تسجيل مصروف "${newExp.title}" (${newExp.amount} ج.م)`);
            }
        });
    });

    // Live Clock & Timers
    function updateClock() {
        const now = new Date();
        const clockEl = document.getElementById('live-clock');
        if (clockEl) {
            clockEl.textContent = now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        }
    }
    updateClock();
    setInterval(updateClock, 1000);
    setInterval(() => {
        renderFleetRibbon();
        renderOrdersBoardAndTable();
    }, 30000);

    initAuthAndFirestore();
});
