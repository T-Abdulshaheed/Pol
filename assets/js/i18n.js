/* =========================================================================
   0. MULTI-LANGUAGE ENGINE (KURDISH / ARABIC / ENGLISH) + ARENA SYNC
========================================================================= */
const LANG_STORAGE_KEY = 'polakam_lang';
const LANG_CODES = { ckb: 'KU', ar: 'AR', en: 'EN' };
let currentAppLang = 'ckb';
try {
  const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
  if (savedLang && ['ckb', 'ar', 'en'].includes(savedLang)) currentAppLang = savedLang;
} catch (e) {}

const CERT_DEFAULTS_BY_LANG = {
  ckb: {
    title: 'ئەستێرەی وانە',
    male: 'وەک ڕێزلێنانێک بۆ زیرەکی و بەشداریی چالاکانەی کوڕە قوتابیی سەرکەوتوومان لە وانەی ئەمڕۆدا',
    female: 'وەک ڕێزلێنانێک بۆ زیرەکی و بەشداریی چالاکانەی کچە قوتابیی سەرکەوتوومان لە وانەی ئەمڕۆدا',
    sig: 'مامۆستا عبدالشهید'
  },
  ar: {
    title: 'نجم الدرس',
    male: 'تقديرًا لذكاء ومشاركة طالبنا المتميز الفاعلة في درس اليوم',
    female: 'تقديرًا لذكاء ومشاركة طالبتنا المتميزة الفاعلة في درس اليوم',
    sig: 'أ. عبدالشهيد'
  },
  en: {
    title: 'Star of the Lesson',
    male: 'In recognition of our outstanding student\'s brilliance and active participation in today\'s lesson',
    female: 'In recognition of our outstanding student\'s brilliance and active participation in today\'s lesson',
    sig: 'Mr. Abdulshaheed'
  }
};

const I18N_ROWS = [["پۆلەکەم", "صفي", "My Class"], ["ئامرازی تەختەی زیرەک", "أداة السبورة الذكية", "Smartboard Classroom Tool"], ["ئەم سایتە درووستکراوە لەلایەن (مامۆستا عبدالشهید)", "تم تطوير هذا الموقع بواسطة (أ. عبدالشهيد)", "Created by (Mr. Abdulshaheed)"], ["مامۆستا عبدالشهید", "أ. عبدالشهيد", "Mr. Abdulshaheed"], ["گۆڕینی زمان", "تغيير اللغة", "Change Language"], ["خەریکی پشکنینی هەژمارە...", "جارٍ التحقق من الحساب...", "Checking account..."], ["بۆ چوونە ناو بەرنامەکە، سەرەتا بە ئیمێڵەکەت داخڵ بە یان هەژمارێک دروست بکە", "للدخول إلى البرنامج، سجّل الدخول ببريدك الإلكتروني أو أنشئ حسابًا جديدًا", "Sign in with your email or create an account to enter"], ["چوونەژوورەوە", "تسجيل الدخول", "Sign In"], ["دروستکردنی هەژمار", "إنشاء حساب", "Sign Up"], ["دروستکردنی هەژماری نوێ", "إنشاء حساب جديد", "Create Account"], ["ئیمێڵی مامۆستا", "البريد الإلكتروني للمعلم", "Teacher Email"], ["وشەی نهێنی", "كلمة المرور", "Password"], ["لانیکەم ٦ پیت یان ژمارە", "6 أحرف أو أرقام على الأقل", "At least 6 characters"], ["پیشاندان", "إظهار", "Show"], ["شاردنەوە", "إخفاء", "Hide"], ["دووبارەکردنەوەی وشەی نهێنی", "تأكيد كلمة المرور", "Confirm Password"], ["وشەی نهێنی دووبارە بنووسە", "أعد كتابة كلمة المرور", "Re-enter password"], ["وشەی نهێنیم لەبیرچووە؟", "نسيت كلمة المرور؟", "Forgot password?"], ["هاوکاتکردن لە هەموو ئامێرەکاندا", "مزامنة عبر جميع الأجهزة", "Synced across all devices"], ["پلانی ساڵانە • ٣٦٥ ڕۆژ", "الخطة السنوية • 365 يومًا", "Annual Plan • 365 Days"], ["چالاککردنی هەژمار", "تفعيل الحساب", "Activate Account"], ["بۆ بەکارهێنانی «پۆلەکەم»، کۆدی چالاککردنی ساڵانەت لێرە بنووسە؛ هەر کۆدێک تەنها بۆ یەک هەژمار کار دەکات.", "لاستخدام «صفي»، أدخل كود التفعيل السنوي هنا؛ كل كود يعمل لحساب واحد فقط.", "To use My Class, enter your annual activation code below. Each code works for one account only."], ["ئیمێڵی داخڵبوو:", "البريد المسجّل:", "Signed-in email:"], ["کۆپی", "نسخ", "Copy"], ["کۆپی کرا ✓", "تم النسخ ✓", "Copied ✓"], ["کۆدی چالاککردنی ساڵانە", "كود التفعيل السنوي", "Annual Activation Code"], ["چالاککردنی هەژمار بۆ یەک ساڵ ✓", "تفعيل الحساب لمدة سنة ✓", "Activate Account for 1 Year ✓"], ["کۆدی چالاککردنت نییە؟", "ليس لديك كود تفعيل؟", "Don't have an activation code?"], ["پەیوەندی بە بەڕێوەبەرەوە بکە بۆ بەدەستهێنانی کۆدی پلانی ساڵانە، پاشان کۆدەکە لێرە دابنێ تا هەژمارەکەت لە هەموو ئامێرەکانتدا بۆ ماوەی یەک ساڵ چالاک بێت.", "تواصل مع الإدارة للحصول على كود الخطة السنوية، ثم أدخله هنا لتفعيل حسابك على جميع أجهزتك لمدة سنة كاملة.", "Contact the administrator to get an annual plan code, then enter it here to activate your account across all devices for one year."], ["← چوونەدەرەوە / گۆڕینی هەژمار", "← تسجيل الخروج / تبديل الحساب", "← Sign Out / Switch Account"], ["ماوەی بەشداریکردنەکەت تەواو بووە", "انتهت مدة اشتراكك", "Your Subscription Has Expired"], ["بۆ بەردەوامبوون بۆ ساڵێکی نوێ، کۆدێکی چالاککردنی نوێ بنووسە؛ هەموو پۆل و داتاکانت پارێزراون.", "للاستمرار لسنة جديدة، أدخل كود تفعيل جديد؛ جميع صفوفك وبياناتك محفوظة.", "Enter a new activation code to renew for another year. All your classes and data are safely preserved."], ["ماوەی پلانی ساڵانەکەت تەواو بووە.", "انتهت مدة خطتك السنوية.", "Your annual plan has expired."], ["هەژمارەکەت ڕاگیراوە", "تم إيقاف حسابك", "Account Suspended"], ["ئەم هەژمارە لەلایەن بەڕێوەبەرەوە ڕاگیراوە. تکایە پەیوەندی بە بەڕێوەبەرەوە بکە.", "تم إيقاف هذا الحساب من قبل الإدارة. يرجى التواصل مع الإدارة.", "This account has been suspended by the administrator. Please contact support."], ["دەستگەیشتن بەم هەژمارە بە کاتی ڕاگیراوە.", "تم تعليق الوصول إلى هذا الحساب مؤقتًا.", "Access to this account is temporarily suspended."], ["تکایە کۆدێکی چالاککردنی دروست بنووسە.", "يرجى إدخال كود تفعيل صحيح.", "Please enter a valid activation code."], ["خەریکی پشکنین و چالاککردنی کۆدەکەیە...", "جارٍ التحقق من الكود وتفعيل الحساب...", "Verifying and activating code..."], ["هەژمارەکەت بۆ ماوەی یەک ساڵ چالاک کرا ✓", "تم تفعيل حسابك لمدة سنة واحدة ✓", "Your account is activated for 1 year ✓"], ["بەخێربێیت! هەژمارەکەت بۆ یەک ساڵ چالاک کرا ✓", "مرحبًا بك! تم تفعيل حسابك لمدة سنة واحدة ✓", "Welcome! Your account is activated for 1 year ✓"], ["ئەم کۆدە بوونی نییە یان بە هەڵە نووسراوە.", "هذا الكود غير موجود أو مكتوب بشكل خاطئ.", "This code does not exist or is mistyped."], ["ئەم کۆدە هەڵوەشێنراوەتەوە و کار ناکات.", "تم إلغاء هذا الكود ولا يعمل.", "This code has been revoked."], ["ئەم کۆدە پێشتر بۆ هەژمارێکی تر بەکارهاتووە (هەر کۆدێک بۆ یەک ئەکاونتە).", "تم استخدام هذا الكود مسبقًا لحساب آخر (كل كود لحساب واحد فقط).", "This code has already been used by another account (one code per account)."], ["ئەم کۆدە پێشتر لەسەر ئەم هەژمارەت بەکارهێنراوە.", "تم استخدام هذا الكود مسبقًا على حسابك هذا.", "This code was already redeemed on your account."], ["کردنەوەی مینیو", "فتح القائمة", "Open Menu"], ["داخستنی مینیو", "إغلاق القائمة", "Close Menu"], ["مینیوی سەرەکی", "القائمة الرئيسية", "Main Menu"], ["بەشەکان", "الأقسام", "Menu"], ["هەڵبژاردنی پۆل", "اختيار الصف", "Select Class"], ["شاشەی تەواو", "ملء الشاشة", "Fullscreen"], ["دەرچوون لە تەواو", "خروج من ملء الشاشة", "Exit Fullscreen"], ["هەژمار و هاوکاتکردنی هەوری", "الحساب والمزامنة السحابية", "Account & Cloud Sync"], ["بەڕێوەبردنی پۆل", "إدارة الصف", "Classroom Management"], ["چالاکییەکانی ناو وانە", "أنشطة داخل الدرس", "In-Lesson Activities"], ["ڕێزلێنان و بڵاوکردنەوە", "التكريم والنشر", "Recognition & Posts"], ["لیستی قوتابییان", "قائمة الطلاب", "Student Roster"], ["خاڵی قوتابییان", "نقاط الطلاب", "Student Points"], ["گرووپەکان", "المجموعات", "Groups"], ["چەرخی هەڵبژاردن", "عجلة الاختيار", "Spin Wheel"], ["کاتژمێری چالاکی", "مؤقت النشاط", "Activity Timer"], ["پێوەری دەنگەدەنگ", "مقياس الضوضاء", "Noise Meter"], ["مەیدانی پێشبڕکێ", "ساحة المسابقات", "Competition Arena"], ["ئەستێرەی وانە", "نجم الدرس", "Star of the Lesson"], ["پۆستە ڕۆژانەکان", "المنشورات اليومية", "Daily Posts"], ["زیادکردنی پۆلی نوێ", "إضافة صف جديد", "Add New Class"], ["دەنگ چالاکە", "الصوت مفعّل", "Sound On"], ["بێدەنگ", "صامت", "Muted"], ["چالاککردن یان بێدەنگکردنی دەنگ", "تشغيل أو كتم الصوت", "Toggle Sound"], ["دەنگ چالاک کرا", "تم تشغيل الصوت", "Sound enabled"], ["دەنگ کوژێنرایەوە", "تم كتم الصوت", "Sound muted"], ["دابەزاندنی ئەپ", "تثبيت التطبيق", "Install App"], ["ئەپ دامەزراوە", "التطبيق مثبّت", "App Installed"], ["دابەزاندنی ئەپڵیکەیشن", "تثبيت التطبيق", "Install Application"], ["لیستی قوتابییان و پۆلەکان", "قائمة الطلاب والصفوف", "Students & Classes"], ["هەر ناوێک لە دێڕێکدا بلکێنە (Paste)؛ خاڵەکانی قوتابییانی پێشوو بە پارێزراوی دەمێننەوە.", "ألصق كل اسم في سطر مستقل؛ ستبقى نقاط الطلاب السابقين محفوظة.", "Paste one student name per line; existing students' points are preserved."], ["+ پۆلی نوێ", "+ صف جديد", "+ New Class"], ["گۆڕینی ناو", "إعادة تسمية", "Rename"], ["سڕینەوە", "حذف", "Delete"], ["ناوەکانی پۆلی چالاک (", "أسماء الصف النشط (", "Active class names ("], ["ناو)", "اسم)", "names)"], ["پڕکردنەوەی نموونەی ئامادە", "تعبئة أسماء تجريبية", "Load sample names"], ["داتاکان خۆکارانە لە وێبگەڕ پاشەکەوت دەکرێن", "يتم حفظ البيانات تلقائيًا في المتصفح", "Data is saved automatically in your browser"], ["داتاکان خۆکارانە لە هەژمارەکەت و هەموو ئامێرەکاندا هاوکات دەکرێن", "تتم مزامنة البيانات تلقائيًا مع حسابك وجميع أجهزتك", "Data syncs automatically across all your devices"], ["لە وێبگەڕ پاشەکەوت کرا (کێشە لە پەیوەندیی هەوری)", "تم الحفظ محليًا (مشكلة في الاتصال السحابي)", "Saved locally (cloud sync issue)"], ["پاککردنەوە", "مسح", "Clear"], ["پاشەکەوتکردنی لیست", "حفظ القائمة", "Save Roster"], ["قوتابییانی تۆمارکراو", "الطلاب المسجّلون", "Registered Students"], ["هیچ قوتابییەک لەم پۆلەدا تۆمار نەکراوە", "لا يوجد طلاب مسجلون في هذا الصف", "No students registered in this class"], ["ناوەکان لە خانەی لای ڕاست بنووسە و «پاشەکەوتکردنی لیست» دابگرە.", "اكتب الأسماء في الحقل المقابل ثم اضغط «حفظ القائمة».", "Enter names in the box and click \"Save Roster\"."], ["لیستی نموونە دانرا؛ «پاشەکەوتکردنی لیست» دابگرە", "تم وضع أسماء تجريبية؛ اضغط «حفظ القائمة»", "Sample list loaded; click \"Save Roster\""], ["پۆلی نوێ", "صف جديد", "New Class"], ["گۆڕینی ناوی پۆل", "تغيير اسم الصف", "Rename Class"], ["ناوی پۆل بنووسە:", "اكتب اسم الصف:", "Enter class name:"], ["بۆ نموونە: پۆلی دەیەم - أ", "مثال: الصف العاشر - أ", "e.g., Grade 7 - A"], ["پاشگەزبوونەوە", "إلغاء", "Cancel"], ["پاشەکەوتکردن", "حفظ", "Save"], ["دڵنیابوونەوە", "تأكيد", "Confirm"], ["بەڵێ، دڵنیام", "نعم، متأكد", "Yes, Confirm"], ["تکایە ناوێک بۆ پۆلەکە بنووسە", "يرجى كتابة اسم للصف", "Please enter a class name"], ["ناوی پۆل نوێ کرایەوە", "تم تحديث اسم الصف", "Class renamed"], ["لانیکەم دەبێت یەک پۆل بمێنێتەوە", "يجب أن يبقى صف واحد على الأقل", "At least one class must remain"], ["سڕینەوەی پۆل", "حذف الصف", "Delete Class"], ["پۆلەکە سڕایەوە", "تم حذف الصف", "Class deleted"], ["پاککردنەوەی لیست", "مسح القائمة", "Clear Roster"], ["لیست پاک کرایەوە", "تم مسح القائمة", "Roster cleared"], ["ماوە لەم گەڕەدا:", "المتبقي في هذه الجولة:", "Remaining this round:"], ["↺ لە سەرەتاوە دەستپێبکەوە", "↺ إعادة الجولة من البداية", "↺ Reset Round"], ["بسووڕێنە", "أدر العجلة", "Spin"], ["دەسووڕێتەوە...", "جارٍ التدوير...", "Spinning..."], ["✓ هەموو قوتابییان بەشدار بوون", "✓ شارك جميع الطلاب", "✓ All students picked"], ["قوتابیی هەڵبژێردراو", "الطالب المختار", "Selected Student"], ["ئامادەیە بۆ سووڕان", "جاهز للتدوير", "Ready to spin"], ["+١ خاڵ بدە بەم قوتابییە", "+1 نقطة لهذا الطالب", "+1 Point to Student"], ["ئەوانەی وەڵامیان داوەتەوە", "الذين شاركوا", "Already Picked"], ["هێشتا کەس هەڵنەبژێردراوە لەم گەڕەدا.", "لم يتم اختيار أحد في هذه الجولة بعد.", "No one picked in this round yet."], ["هیچ ناوێک نییە", "لا توجد أسماء", "No names"], ["هەموویان بەشدار بوون", "شارك الجميع", "All picked"], ["هەموو قوتابییان بەشدار بوون؛ «لە سەرەتاوە دەستپێبکەوە» دابگرە", "شارك جميع الطلاب؛ اضغط «إعادة الجولة من البداية»", "All students picked; click \"Reset Round\""], ["گەڕی چەرخ لە سەرەتاوە دەستی پێکردەوە", "تمت إعادة جولة العجلة من البداية", "Wheel round reset"], ["هەموو خاڵەکان لە وێبگەڕدا دەمێننەوە لە وانەیەک بۆ وانەیەکی تر.", "تبقى جميع النقاط محفوظة من درس إلى آخر.", "All points are saved from lesson to lesson."], ["ڕیزکردن بەپێی خاڵ", "ترتيب حسب النقاط", "Sort by Points"], ["ڕیزکردنی ئاسایی (لیست)", "الترتيب الأصلي (القائمة)", "Default Order"], ["سفرکردنەوەی خاڵەکان", "تصفير النقاط", "Reset Points"], ["هیچ قوتابییەک نییە؛ سەرەتا لە بەشی «لیستی قوتابییان» ناوەکان تۆمار بکە.", "لا يوجد طلاب؛ أضف الأسماء أولًا من قسم «قائمة الطلاب».", "No students yet; add names in \"Student Roster\" first."], ["★ پێشەنگ", "★ المتصدر", "★ Leader"], ["خاڵ", "نقطة", "pts"], ["کەمکردنەوەی خاڵ", "إنقاص نقطة", "Subtract point"], ["زیادکردنی خاڵ", "إضافة نقطة", "Add point"], ["خاڵەکانی ئەم پۆلە سفر کرانەوە", "تم تصفير نقاط هذا الصف", "Class points reset"], ["پێوەری دەنگەدەنگی پۆل", "مقياس ضوضاء الصف", "Classroom Noise Meter"], ["بەپێی بەرزیی دەنگی پۆل شریتەکە لە سەوزەوە بۆ زەرد و سوور دەگۆڕێت.", "يتغير الشريط من الأخضر إلى الأصفر والأحمر حسب ارتفاع الصوت.", "The bar shifts from green to yellow and red based on classroom volume."], ["کاراکردنی مایکرۆفۆن", "تفعيل الميكروفون", "Enable Microphone"], ["ڕاگرتنی مایکرۆفۆن", "إيقاف الميكروفون", "Stop Microphone"], ["تکایە بێدەنگ بن", "الهدوء من فضلكم", "Quiet Please"], ["ئاستی دەنگ لە سنووری گونجاو تێپەڕیوە", "مستوى الصوت تجاوز الحد المسموح", "Noise level exceeded the limit"], ["ئامادە (هێواش)", "جاهز (هادئ)", "Ready (Quiet)"], ["دەنگ زۆر بەرزە!", "الصوت مرتفع جدًا!", "Too Loud!"], ["دەنگی مامناوەند", "صوت متوسط", "Moderate Noise"], ["هێواش و ئارام", "هادئ ومناسب", "Quiet & Calm"], ["ئاستی مامناوەند", "مستوى متوسط", "Moderate Level"], ["بەرز — تکایە بێدەنگ بن", "مرتفع — الهدوء من فضلكم", "Loud — Quiet Please"], ["هەستیاریی مایکرۆفۆن", "حساسية الميكروفون", "Microphone Sensitivity"], ["تاقیکردنەوەی دەستی (بێ مایکرۆفۆن)", "اختبار يدوي (بدون ميكروفون)", "Manual Test (No Mic)"], ["لە کاتی داواکردنی مۆڵەتی مایکرۆفۆن لە وێبگەڕدا «Allow» هەڵبژێرە.", "عند طلب إذن الميكروفون في المتصفح اختر «Allow».", "Select \"Allow\" when your browser requests microphone permission."], ["وێبگەڕ پشتگیریی مایکرۆفۆن ناکات؛ سلایدەری دەستی بەکاربهێنە", "المتصفح لا يدعم الميكروفون؛ استخدم شريط الاختبار اليدوي", "Browser does not support microphone; use manual test slider"], ["مایکرۆفۆن کارا کرا", "تم تفعيل الميكروفون", "Microphone enabled"], ["مۆڵەتی مایکرۆفۆن نەدرا؛ دەتوانیت سلایدەری تاقیکردنەوە بەکاربهێنیت", "لم يُمنح إذن الميكروفون؛ يمكنك استخدام شريط الاختبار", "Microphone permission denied; you can use the manual slider"], ["دابەشکردنی گرووپەکان", "توزيع المجموعات", "Random Groups"], ["ژمارەی گرووپ دیاری بکە بۆ دابەشکردنی هەڕەمەکی و هاوسەنگی هەموو قوتابییان.", "حدد عدد المجموعات لتوزيع جميع الطلاب عشوائيًا بشكل متوازن.", "Pick the number of groups to randomly and evenly divide all students."], ["ژمارەی گرووپ:", "عدد المجموعات:", "Groups:"], ["٢ گرووپ", "مجموعتان", "2 Groups"], ["٣ گرووپ", "3 مجموعات", "3 Groups"], ["٤ گرووپ", "4 مجموعات", "4 Groups"], ["٥ گرووپ", "5 مجموعات", "5 Groups"], ["٦ گرووپ", "6 مجموعات", "6 Groups"], ["٧ گرووپ", "7 مجموعات", "7 Groups"], ["٨ گرووپ", "8 مجموعات", "8 Groups"], ["دابەشکردنی هەڕەمەکی", "توزيع عشوائي", "Shuffle Groups"], ["لیستی قوتابییان گۆڕاوە؛ بۆ دەرکەوتنی هەموو ناوە نوێیەکان دووبارە دابەشکردن بکە.", "تغيّرت قائمة الطلاب؛ أعد التوزيع لظهور جميع الأسماء الجديدة.", "Student roster changed; reshuffle to include all updated names."], ["نوێکردنەوەی گرووپەکان", "تحديث المجموعات", "Update Groups"], ["سەرەتا ناوی قوتابییان لە بەشی «لیستی قوتابییان» زیاد بکە.", "أضف أسماء الطلاب أولًا في قسم «قائمة الطلاب».", "Add students in \"Student Roster\" first."], ["دوگمەی «دابەشکردنی هەڕەمەکی» دابگرە بۆ دابەشکردنی هەموو قوتابییان.", "اضغط «توزيع عشوائي» لتقسيم جميع الطلاب.", "Click \"Shuffle Groups\" to divide all students."], ["هیچ قوتابییەک لەم پۆلەدا نییە", "لا يوجد طلاب في هذا الصف", "No students in this class"], ["گرووپی سەوز", "المجموعة الخضراء", "Green Group"], ["گرووپی شین", "المجموعة الزرقاء", "Blue Group"], ["گرووپی زەرد", "المجموعة الصفراء", "Yellow Group"], ["گرووپی مۆر", "المجموعة البنفسجية", "Purple Group"], ["گرووپی سووری کاڵ", "المجموعة الوردية", "Rose Group"], ["گرووپی تیل", "المجموعة الفيروزية", "Teal Group"], ["گرووپی نیلی", "المجموعة النيلية", "Indigo Group"], ["گرووپی نارنجی", "المجموعة البرتقالية", "Orange Group"], ["زیادکردنی خاڵێک بۆ هەموو گرووپەکە", "إضافة نقطة لجميع أعضاء المجموعة", "Award +1 point to entire group"], ["+١", "+1", "+1"], ["١ خولەک", "1 دقيقة", "1 min"], ["٢ خولەک", "دقيقتان", "2 min"], ["٣ خولەک", "3 دقائق", "3 min"], ["٥ خولەک", "5 دقائق", "5 min"], ["١٠ خولەک", "10 دقائق", "10 min"], ["دانان", "تعيين", "Set"], ["ئامادەیە بۆ دەستپێکردن", "جاهز للبدء", "Ready to start"], ["کاتژمێر کار دەکات...", "المؤقت يعمل...", "Timer running..."], ["کات تەواو بوو!", "انتهى الوقت!", "Time's up!"], ["▶ دەستپێبکە", "▶ ابدأ", "▶ Start"], ["⏸ وەستاندن", "⏸ إيقاف مؤقت", "⏸ Pause"], ["↺ سفرکردنەوە", "↺ إعادة ضبط", "↺ Reset"], ["لە کاتی تەواوبوونی کاتژمێرەکە، دەنگی زەنگ بە ئاشکرا لێ دەدات.", "عند انتهاء المؤقت سيصدر صوت جرس واضح.", "A clear chime plays when the timer finishes."], ["کاتی چالاکی تەواو بوو!", "انتهى وقت النشاط!", "Activity time is up!"], ["ڕێکخستنی بڕوانامەی ئەستێرەی وانە", "إعداد شهادة نجم الدرس", "Star of the Lesson Certificate"], ["لەگەڵ هەر دەستکارییەک بڕوانامەکە ڕاستەوخۆ نوێ دەبێتەوە", "تتحدث الشهادة مباشرة مع كل تعديل", "Live preview updates with every change"], ["★ بەرزترین خاڵ", "★ الأعلى نقاطًا", "★ Top Scorer"], ["هەڵبژاردنی قوتابی", "اختيار الطالب", "Select Student"], ["قوتابییەک هەڵبژێرە", "اختر طالبًا", "Select a student"], ["ڕەگەز (بۆ گۆڕینی دەستەواژە)", "الجنس (لتغيير العبارة)", "Gender (adjusts phrasing)"], ["قوتابی (کوڕ)", "طالب (ذكر)", "Boy"], ["قوتابی (کچ)", "طالبة (أنثى)", "Girl"], ["ناوی قوتابی", "اسم الطالب", "Student Name"], ["خاڵەکان", "النقاط", "Points"], ["بەشدارییەکان", "المشاركات", "Participations"], ["پلە / ڕیزبەندی", "المركز / الترتيب", "Rank"], ["کەپسوولی خاڵ", "شارة النقاط", "Points Badge"], ["کەپسوولی بەشداری", "شارة المشاركة", "Participation Badge"], ["کەپسوولی پلە", "شارة المركز", "Rank Badge"], ["ناونیشانی بڕوانامە", "عنوان الشهادة", "Certificate Title"], ["دەستەواژەی ڕێزلێنان", "عبارة التقدير", "Appreciation Message"], ["واژۆی مامۆستا", "توقيع المعلم", "Teacher Signature"], ["ڕێکەوت", "التاريخ", "Date"], ["نمایش لە شاشەی تەواو", "عرض بملء الشاشة", "Present Fullscreen"], ["چاپکردن", "طباعة", "Print"], ["خاڵەکان:", "النقاط:", "Points:"], ["بەشداری:", "المشاركات:", "Participations:"], ["پلە:", "المركز:", "Rank:"], ["نمایشی تەواوی بڕوانامەی ئەستێرەی وانە", "العرض الكامل لشهادة نجم الدرس", "Fullscreen Star Certificate"], ["چاپکردنی بڕوانامە", "طباعة الشهادة", "Print Certificate"], ["ئاهەنگگێڕان دووبارە", "احتفال مجددًا", "Celebrate Again"], ["✕ داخستن", "✕ إغلاق", "✕ Close"], ["داخستن", "إغلاق", "Close"], ["پۆست و ئاگادارییە ڕۆژانەکان", "المنشورات والإعلانات اليومية", "Daily Posts & Announcements"], ["ڕاستەوخۆ", "مباشر", "Live"], ["هەموو بابەت، وێنە، و ئاگادارییە نوێیەکان بەپێی بەشەکان لێرەدا دەبینیت.", "تجد هنا جميع المواضيع والصور والإعلانات الجديدة حسب الأقسام.", "View all latest updates, photos, and announcements by section."], ["گەڕان لە پۆستەکان...", "البحث في المنشورات...", "Search posts..."], ["هەمووی", "الكل", "All"], ["خەریکی بارکردنی پۆستەکانە...", "جارٍ تحميل المنشورات...", "Loading posts..."], ["هێشتا هیچ پۆستێک بڵاونەکراوەتەوە.", "لم يُنشر أي منشور بعد.", "No posts published yet."], ["هیچ پۆستێک لەم بەشەدا نەدۆزرایەوە.", "لم يُعثر على منشورات في هذا القسم.", "No posts found in this section."], ["★ جێگیرکراو", "★ مثبّت", "★ Pinned"], ["بێ ناونیشان", "بدون عنوان", "Untitled"], ["وێنەی پۆست", "صورة المنشور", "Post image"], ["گەورەکردنی وێنە", "تكبير الصورة", "Zoom image"], ["ڤیدیۆی یوتیوب", "فيديو يوتيوب", "YouTube Video"], ["بینین لە YouTube", "مشاهدة على YouTube", "Watch on YouTube"], ["کردنەوەی بەستەری پاشکۆ", "فتح الرابط المرفق", "Open Attachment"], ["دابەزاندنی پۆلەکەم وەک ئەپ", "تثبيت «صفي» كتطبيق", "Install My Class as an App"], ["لەسەر تەختەی زیرەک، کۆمپیوتەر و مۆبایل دایبمەزرێنە", "ثبّته على السبورة الذكية والكمبيوتر والهاتف", "Install on smartboards, computers, and phones"], ["✓ ئەم ئەپڵیکەیشنە پێشتر لەسەر ئەم ئامێرە دامەزراوە.", "✓ هذا التطبيق مثبّت بالفعل على هذا الجهاز.", "✓ This app is already installed on this device."], ["کۆمپیوتەر و تەختەی زیرەک (Chrome / Edge):", "الكمبيوتر والسبورة الذكية (Chrome / Edge):", "Desktop & Smartboard (Chrome / Edge):"], ["لە گۆشەی بۆڕی ناونیشان کلیک لە ئایکۆنی دابەزاندن (Install) بکە، یان لە مینیوی", "في شريط العنوان اضغط على أيقونة التثبيت (Install)، أو من القائمة", "Click the Install icon in the address bar, or open menu"], ["هەڵبژێرە.", "واختره.", "to install."], ["مۆبایل و تابلێتی ئەندرۆید (Android):", "هواتف وأجهزة أندرويد (Android):", "Android Phones & Tablets:"], ["لە وێبگەڕ کلیک لە", "في المتصفح اضغط على", "In your browser tap"], ["بکە و", "ثم اختر", "and choose"], ["یان", "أو", "or"], ["دابگرە.", ".", "."], ["ئایفۆن و ئایپاد (iOS Safari):", "آيفون وآيباد (iOS Safari):", "iPhone & iPad (iOS Safari):"], ["لە Safari دوگمەی", "في Safari اضغط زر", "In Safari tap"], ["دابگرە و پاشان", "ثم اختر", "then select"], ["دامەزراندنی ڕاستەوخۆ", "تثبيت مباشر", "Install Now"], ["باشە", "حسنًا", "OK"], ["پۆلەکەم وەک ئەپڵیکەیشن دامەزرا!", "تم تثبيت «صفي» كتطبيق!", "My Class has been installed as an app!"], ["ئایکۆنی پۆلەکەم", "أيقونة صفي", "My Class Icon"], ["هەژمارەکەت پەیوەستە", "حسابك متصل", "Account Connected"], ["پلانی بەشداریکردن:", "خطة الاشتراك:", "Subscription Plan:"], ["پلانی ساڵانە", "الخطة السنوية", "Annual Plan"], ["هەژماری بەڕێوەبەر (هەمیشەیی)", "حساب الإدارة (دائم)", "Admin Account (Lifetime)"], ["چالاک نەکراوە", "غير مفعّل", "Not Activated"], ["کۆدی چالاککردن:", "كود التفعيل:", "Activation Code:"], ["ڕێکەوتی بەسەرچوون:", "تاريخ الانتهاء:", "Expiry Date:"], ["دۆخی هاوکاتکردن:", "حالة المزامنة:", "Sync Status:"], ["هاوکاتکراوە ✓", "متزامن ✓", "Synced ✓"], ["خەریکی پاشەکەوتکردنە...", "جارٍ الحفظ...", "Syncing..."], ["کێشە لە هاوکاتکردن", "خطأ في المزامنة", "Sync Error"], ["دوایین پاشەکەوت:", "آخر حفظ:", "Last Sync:"], ["ژمارەی پۆلەکان:", "عدد الصفوف:", "Classes:"], ["↻ هاوکاتکردن ئێستا", "↻ مزامنة الآن", "↻ Sync Now"], ["چوونەدەرەوە", "تسجيل الخروج", "Sign Out"], ["دەرچوون + پاککردنەوەی ئامێر", "خروج + مسح بيانات الجهاز", "Sign Out + Clear Device"], ["گونجاوە بۆ تەختەی زیرەکی هاوبەش لە قوتابخانە", "مناسب للسبورة الذكية المشتركة في المدرسة", "Recommended for shared school smartboards"], ["هەموو داتاکانت بە سەرکەوتوویی هاوکات کران ✓", "تمت مزامنة جميع بياناتك بنجاح ✓", "All your data synced successfully ✓"], ["دەرچوویت لە هەژمارەکەت", "تم تسجيل الخروج من حسابك", "Signed out of your account"], ["دەرچوویت و داتاکانی ئەم ئامێرە پاک کرانەوە", "تم تسجيل الخروج ومسح بيانات هذا الجهاز", "Signed out and cleared local device data"], ["هەژمار", "الحساب", "Account"], ["ئەم ئیمێڵە پێشتر تۆمار کراوە؛ بچۆ سەر بەشی چوونەژوورەوە.", "هذا البريد مسجّل مسبقًا؛ انتقل إلى تسجيل الدخول.", "This email is already registered; please sign in."], ["شێوازی ئیمێڵەکە دروست نییە.", "صيغة البريد الإلكتروني غير صحيحة.", "Invalid email format."], ["وشەی نهێنی زۆر لاوازە (لانیکەم ٦ پیت یان ژمارە بنووسە).", "كلمة المرور ضعيفة جدًا (6 أحرف أو أرقام على الأقل).", "Password is too weak (use at least 6 characters)."], ["وشەی نهێنی دەبێت لانیکەم ٦ پیت یان ژمارە بێت.", "يجب أن تكون كلمة المرور 6 أحرف أو أرقام على الأقل.", "Password must be at least 6 characters."], ["دوو وشە نهێنییەکە وەک یەک نین.", "كلمتا المرور غير متطابقتين.", "Passwords do not match."], ["ئیمێڵ یان وشەی نهێنی هەڵەیە.", "البريد الإلكتروني أو كلمة المرور غير صحيحة.", "Incorrect email or password."], ["هەوڵی زۆر دراوە؛ تکایە چەند خولەکێک بوەستە.", "محاولات كثيرة؛ يرجى الانتظار بضع دقائق.", "Too many attempts; please wait a few minutes."], ["پەیوەندی بە ئینتەرنێتەوە نییە.", "لا يوجد اتصال بالإنترنت.", "No internet connection."], ["دۆمەینەکە لە Firebase Authorized domains زیاد نەکراوە.", "النطاق غير مضاف في النطاقات المصرح بها في Firebase.", "Domain is not added in Firebase Authorized domains."], ["مۆڵەت لە Firestore Rules ڕێک نەخراوە؛ تکایە یاساکانی نوێ بڵاو بکەرەوە.", "صلاحيات Firestore Rules غير مضبوطة؛ يرجى نشر القواعد الجديدة.", "Firestore Rules permission denied; please publish updated rules."], ["تکایە یاساکانی Firestore Rules بڵاو بکەرەوە.", "يرجى نشر قواعد Firestore Rules.", "Please publish updated Firestore Rules."], ["هەڵەیەک ڕوویدا.", "حدث خطأ.", "An error occurred."], ["خەریکی دروستکردنی هەژمارە...", "جارٍ إنشاء الحساب...", "Creating account..."], ["خەریکی چوونەژوورەوەیە...", "جارٍ تسجيل الدخول...", "Signing in..."], ["سەرەتا ئیمێڵەکەت لە خانەی سەرەوە بنووسە.", "أدخل بريدك الإلكتروني في الحقل أعلاه أولًا.", "Enter your email address above first."], ["بەستەری گۆڕینی وشەی نهێنی نێردرا بۆ ئیمێڵەکەت (سەیری Spamـیش بکە).", "تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك (تحقق من البريد العشوائي أيضًا).", "Password reset link sent to your email (check Spam too)."], ["پەڕەی سەرەکی", "الصفحة الرئيسية", "Home"], ["پڕۆفایلی مامۆستا", "ملف المعلم", "Teacher Profile"], ["دەستکاریکردنی پڕۆفایل", "تعديل الملف", "Edit Profile"], ["ڕاپۆرتی تەواو و چاپکردن", "التقرير الكامل والطباعة", "Full Report & Print"], ["هەژمار و بەشداریکردن", "الحساب والاشتراك", "Account & Plan"], ["کۆی پۆلەکان", "إجمالي الصفوف", "Total Classes"], ["کۆی قوتابییان", "إجمالي الطلاب", "Total Students"], ["کۆی خاڵەکان", "إجمالي النقاط", "Total Points"], ["کۆی بەشدارییەکان", "إجمالي المشاركات", "Total Participations"], ["پوختەی خێرای هەموو بەشەکان", "ملخص سريع لجميع الأقسام", "Quick Overview of All Sections"], ["کلیک لە هەر کارتێک بکە بۆ کردنەوەی ڕاستەوخۆی بەشەکە", "اضغط على أي بطاقة للانتقال مباشرة إلى القسم", "Click any card to jump directly into that tool"], ["بەڕێوەبردنی ناوەکان و پۆلەکان", "إدارة الأسماء والصفوف", "Manage rosters & classes"], ["ماوە لەم گەڕەدا", "المتبقي في هذه الجولة", "Remaining in this round"], ["پێشەنگی ئێستا", "المتصدر الحالي", "Current leader"], ["ئامادە", "جاهز", "Ready"], ["چالاک", "نشط", "Live"], ["دابەشکردنی هەڕەمەکیی پۆل", "توزيع عشوائي للطلاب", "Random classroom teams"], ["چاودێریی بەرزیی دەنگی پۆل", "مراقبة مستوى صوت الصف", "Live classroom volume monitor"], ["٣ شێواز", "3 أنماط", "3 Modes"], ["چەرخ • ژمارەکان • Gameshow", "العجلة • الأرقام • Gameshow", "Wheel • Numbers • Gameshow"], ["بڕوانامە", "شهادة", "Award"], ["ئاگاداری و بابەتە ڕاستەوخۆکان", "الإعلانات والمنشورات المباشرة", "Live announcements & updates"], ["سێ پێشەنگەکەی پۆلی چالاک", "أوائل الصف النشط (أفضل 3)", "Active Class Top 3"], ["★ بڕوانامە بۆ یەکەم", "★ شهادة للأول", "★ Award #1"], ["بینینی ڕاپۆرتی تەواو", "عرض التقرير الكامل", "View Full Report"], ["ڕاپۆرت و بەراوردی هەموو پۆلەکان", "تقرير ومقارنة جميع الصفوف", "All Classes Report & Comparison"], ["کلیک لە هەر پۆلێک بکە بۆ گۆڕینی پۆلی چالاک", "اضغط على أي صف للتبديل إليه مباشرة", "Click any class row to switch to it"], ["ڕاپۆرتی هەموو پۆلەکان", "تقرير جميع الصفوف", "All Classes Report"], ["زانیارییەکانی مامۆستا", "معلومات المعلم", "Teacher Information"], ["ئاڤاتاری پڕۆفایل", "أيقونة الملف الشخصي", "Profile Avatar"], ["ناوی تەواوی مامۆستا", "الاسم الكامل للمعلم", "Teacher Full Name"], ["بۆ نموونە: مامۆستا عبدالشهید", "مثال: أ. عبدالشهيد", "e.g., Mr. Abdulshaheed"], ["ناوی قوتابخانە یان پەیمانگا", "اسم المدرسة أو المعهد", "School or Institution"], ["بۆ نموونە: قوتابخانەی فام", "مثال: مدرسة فام", "e.g., Fam School"], ["وانە / پسپۆڕی", "المادة / التخصص", "Subject / Specialty"], ["بۆ نموونە: زمانی عەرەبی", "مثال: اللغة العربية", "e.g., Arabic Language"], ["دروشمی پۆل یان تێبینیی کورت (ئارەزوومەندانە)", "شعار الصف أو ملاحظة قصيرة (اختياري)", "Short note or academic year (optional)"], ["بۆ نموونە: ساڵی خوێندنی ٢٠٢٦ - ٢٠٢٧", "مثال: العام الدراسي 2026 - 2027", "e.g., Academic Year 2026 - 2027"], ["بەکارهێنانی ناوی مامۆستا وەک واژۆی بڕوانامەی «ئەستێرەی وانە»", "استخدام اسم المعلم كتوقيع لشهادة «نجم الدرس»", "Use teacher name as Star Certificate signature"], ["تەنها پۆلی چالاک", "الصف النشط فقط", "Active Class Only"], ["هەموو پۆلەکان", "جميع الصفوف", "All Classes"], ["⬇ داگرتنی Excel (CSV)", "⬇ تحميل Excel (CSV)", "⬇ Export Excel (CSV)"], ["چاپکردنی ڕاپۆرت", "طباعة التقرير", "Print Report"], ["زانیارییەکانی مامۆستا پاشەکەوت کران ✓", "تم حفظ معلومات المعلم ✓", "Teacher profile saved ✓"], ["ڕاپۆرت بە فۆرماتی Excel (CSV) دابەزێنرا ✓", "تم تنزيل التقرير بصيغة Excel (CSV) ✓", "Report exported as Excel (CSV) ✓"], ["هێشتا هیچ خاڵێک لەم پۆلەدا تۆمار نەکراوە.", "لم تُسجّل نقاط في هذا الصف بعد.", "No points recorded in this class yet."], ["پۆلی چالاک", "الصف النشط", "Active"], ["بێ خاڵ", "بلا نقاط", "No points"], ["ڕاپۆرتی فەرمیی پۆل", "التقرير الرسمي للصف", "Official Class Report"], ["ڕاپۆرتی گشتیی هەموو پۆلەکان", "التقرير الشامل لجميع الصفوف", "All Classes Summary Report"], ["تێکڕای خاڵ", "متوسط النقاط", "Avg Points"], ["ڕیزبەندی", "الترتيب", "Rank"], ["پۆل", "الصف", "Class"], ["بەشداری", "المشاركات", "Participations"], ["ئاست", "التقييم", "Performance"], ["نایاب", "ممتاز", "Excellent"], ["زۆر باش", "جيد جدًا", "Very Good"], ["باش", "جيد", "Good"], ["پێویستی بە هاندانە", "يحتاج تشجيعًا", "Needs Encouragement"], ["قوتابخانە:", "المدرسة:", "School:"], ["وانە:", "المادة:", "Subject:"], ["مامۆستا:", "المعلم:", "Teacher:"], ["قوتابخانەکەت زیاد بکە", "أضف اسم مدرستك", "Add your school"], ["مامۆستا", "المعلم", "Teacher"], ["ڕێزلێنان و پەیوەندی", "التكريم والتواصل", "Recognition & Contact"], ["فیدباک", "الملاحظات والاقتراحات", "Feedback"], ["پێشنیار", "اقتراح", "Suggest"], ["ناردنی پێشنیار یان ڕاپۆرتکردنی ناڕێکی", "إرسال اقتراح أو الإبلاغ عن مشكلة", "Send a suggestion or report an issue"], ["پانێڵی بەڕێوەبردن", "لوحة الإدارة", "Admin Panel"], ["⚙ کردنەوەی پانێڵی بەڕێوەبردن", "⚙ فتح لوحة الإدارة", "⚙ Open Admin Panel"], ["پەیوەندی لەگەڵ گەشەپێدەر", "التواصل مع المطوّر", "Contact Developer"], ["فیدباک و پێشنیارەکان", "الملاحظات والاقتراحات", "Feedback & Suggestions"], ["ئەگەر هەر ناڕێکییەکت بینی یان پێشنیارێکت هەیە بۆ باشترکردنی «پۆلەکەم»، لێرەوە بۆمان بنووسە؛ پەیامەکەت ڕاستەوخۆ دەگاتە بەڕێوەبەر.", "إذا واجهت أي مشكلة أو كان لديك اقتراح لتطوير «صفي»، اكتبه هنا؛ ستصل رسالتك مباشرة إلى الإدارة.", "If you spot any issue or have a suggestion to improve My Class, write to us here — your message goes straight to the admin."], ["جۆری پەیام", "نوع الرسالة", "Message Type"], ["ناڕێکی / کێشەی تەکنیکی", "مشكلة / خلل تقني", "Bug / Technical Issue"], ["پێشنیار بۆ باشترکردن", "اقتراح للتحسين", "Improvement Suggestion"], ["تێبینیی گشتی", "ملاحظة عامة", "General Note"], ["بەشی پەیوەندیدار", "القسم المعني", "Related Section"], ["گشتی / هەموو سایتەکە", "عام / الموقع بالكامل", "General / Whole App"], ["دەقی فیدباک یان پێشنیارەکەت", "نص الملاحظة أو الاقتراح", "Your Feedback or Suggestion"], ["تکایە بە ڕوونی ناڕێکییەکە یان پێشنیارەکەت لێرە بنووسە...", "يرجى كتابة المشكلة أو الاقتراح بوضوح هنا...", "Please clearly describe the issue or your suggestion here..."], ["ناردنی فیدباک ✓", "إرسال الملاحظة ✓", "Send Feedback ✓"], ["فیدباکە نێردراوەکانت", "ملاحظاتك المرسلة", "Your Sent Feedback"], ["هێشتا هیچ فیدباکێکت نەناردووە.", "لم ترسل أي ملاحظات بعد.", "You haven't sent any feedback yet."], ["تکایە لانیکەم ٥ پیت بنووسە.", "يرجى كتابة 5 أحرف على الأقل.", "Please write at least 5 characters."], ["خەریکی ناردنی فیدباکە...", "جارٍ إرسال الملاحظة...", "Sending feedback..."], ["سوپاس! فیدباکەکەت بە سەرکەوتوویی گەیشتە بەڕێوەبەر ✓", "شكرًا لك! وصلت ملاحظتك إلى الإدارة بنجاح ✓", "Thank you! Your feedback has been sent to the admin ✓"], ["نوێ", "جديد", "New"], ["خوێندراوەتەوە", "تمت القراءة", "Reviewed"], ["چارەسەرکراو", "تم الحل", "Resolved"], ["گەڕانی خێرای مۆبایل", "التنقل السريع للجوال", "Mobile Quick Navigation"], ["سەرەکی", "الرئيسية", "Home"], ["چەرخ", "العجلة", "Wheel"], ["کاتژمێر", "المؤقت", "Timer"], ["زیاتر", "المزيد", "More"], ["چالاککردن", "التفعيل", "Activate"], ["چالاککردنی هەژمار ←", "تفعيل الحساب ←", "Activate Account →"], ["چالاککردن ✓", "تفعيل ✓", "Activate ✓"], ["وەشانی خۆڕایی", "النسخة المجانية", "Free Plan"], ["هەژمار چالاکە ✓", "الحساب مفعّل ✓", "Account Active ✓"], ["وەشانی خۆڕایی (١ پۆل • ١٠ قوتابی • ٢ گرووپ) — بۆ کردنەوەی هەموو بەشەکان هەژمارەکەت چالاک بکە", "النسخة المجانية (صف واحد • 10 طلاب • مجموعتان) — فعّل حسابك لفتح جميع الأقسام", "Free Plan (1 Class • 10 Students • 2 Groups) — Activate to unlock all features"], ["کۆدی چالاککردنەکەت لێرە بنووسە بۆ کردنەوەی هەموو بەشەکان و لابردنی سنووری پۆل و قوتابییان.", "أدخل كود التفعيل هنا لفتح جميع الأقسام وإزالة قيود الصفوف والطلاب.", "Enter your activation code below to unlock all sections and remove class/student limits."], ["ئەم بەشە تەنها بۆ هەژماری چالاککراوە — تکایە هەژمارەکەت چالاک بکە", "هذا القسم متاح للحسابات المفعّلة فقط — يرجى تفعيل حسابك", "This section requires an activated account — please activate your account"], ["لە وەشانی خۆڕاییدا تەنها ١ پۆل ڕێگەپێدراوە — بۆ پۆلی زیاتر هەژمارەکەت چالاک بکە", "النسخة المجانية تسمح بصف واحد فقط — فعّل حسابك لإضافة المزيد", "Free plan allows 1 class only — activate your account for unlimited classes"], ["لە وەشانی خۆڕاییدا تەنها ١٠ قوتابی ڕێگەپێدراوە — بۆ زیاتر هەژمارەکەت چالاک بکە", "النسخة المجانية تسمح بـ 10 طلاب فقط — فعّل حسابك لإضافة المزيد", "Free plan allows up to 10 students — activate your account for unlimited students"], ["لە وەشانی خۆڕاییدا تەنها ٢ گرووپ ڕێگەپێدراوە — بۆ زیاتر هەژمارەکەت چالاک بکە", "النسخة المجانية تسمح بمجموعتين فقط — فعّل حسابك لإضافة المزيد", "Free plan allows up to 2 groups — activate your account for up to 8 groups"], ["مانگانە", "شهري", "Monthly"], ["وەرزانە", "فصلي", "Quarterly"], ["باشترین هەڵبژاردە", "الأفضل قيمة", "Best Value"], ["پلانی ١ مانگ", "خطة شهر واحد", "1 Month Plan"], ["پلانی ٣ مانگ", "خطة 3 أشهر", "3 Months Plan"], ["پلانی ١ ساڵ", "خطة سنة كاملة", "1 Year Plan"], ["5,000 د.ع", "5,000 د.ع", "5,000 IQD"], ["10,000 د.ع", "10,000 د.ع", "10,000 IQD"], ["15,000 د.ع", "15,000 د.ع", "15,000 IQD"], ["٣٠ ڕۆژ دەستگەیشتنی تەواو بە هەموو بەشەکان", "30 يومًا من الوصول الكامل لجميع الأقسام", "30 days of full access to all sections"], ["٩٠ ڕۆژ دەستگەیشتنی تەواو بە داشکاندنەوە", "90 يومًا من الوصول الكامل بخصم مميز", "90 days of full access with savings"], ["٣٦٥ ڕۆژ دەستگەیشتنی تەواو بۆ هەموو ساڵەکە", "365 يومًا من الوصول الكامل طوال العام", "365 days of full access all year long"], ["پەیوەندی بۆ بەدەستهێنانی کۆدی چالاککردن", "تواصل للحصول على كود التفعيل", "Contact to Get an Activation Code"], ["بۆ کڕین و وەرگرتنی کۆدی هەر پلانێک، لە ڕێگەی واتسئاپ یان ئیمێڵەوە پەیوەندیمان پێوە بکە:", "لشراء واستلام كود أي خطة، تواصل معنا عبر واتساب أو البريد الإلكتروني:", "To purchase and receive an activation code for any plan, contact us via WhatsApp or Email:"], ["واتسئاپ (WhatsApp)", "واتساب (WhatsApp)", "WhatsApp"], ["ئیمێڵ (Email)", "البريد الإلكتروني (Email)", "Email"], ["هەژمارەکەت بە سەرکەوتوویی چالاک کرا ✓", "تم تفعيل حسابك بنجاح ✓", "Your account has been activated ✓"], ["بەخێربێیت! هەژمارەکەت بە سەرکەوتوویی چالاک کرا ✓", "مرحبًا بك! تم تفعيل حسابك بنجاح ✓", "Welcome! Your account has been activated ✓"]];
const I18N_MAP = { ar: Object.create(null), en: Object.create(null) };
I18N_ROWS.forEach(([k, ar, en]) => {
  I18N_MAP.ar[k] = ar;
  I18N_MAP.en[k] = en;
});

const I18N_PATTERNS = [
  [/^(\d+)\s+قوتابی$/, '$1 طالب', '$1 students'],
  [/^(\d+)\s+کەس$/, '$1 طالب', '$1 students'],
  [/^(\d+)\s+پۆست$/, '$1 منشور', '$1 posts'],
  [/^(\d+)\s+پۆل\s*•\s*(\d+)\s+قوتابی$/, '$1 صف • $2 طالب', '$1 classes • $2 students'],
  [/^پلانی ساڵانە \((\d+) ڕۆژ ماوە\)$/, 'الخطة السنوية (متبقي $1 يوم)', 'Annual Plan ($1 days left)'],
  [/^بڕوانامەی ڕێزلێنان • ([\s\S]+)$/, 'شهادة تقدير • $1', 'Certificate of Appreciation • $1'],
  [/^پۆلی «([\s\S]+)» زیاد کرا$/, 'تمت إضافة الصف «$1»', 'Class "$1" added'],
  [/^چوویتە ناو «([\s\S]+)»$/, 'انتقلت إلى «$1»', 'Switched to "$1"'],
  [/^دڵنیایت لە سڕینەوەی پۆلی «([\s\S]+)» لەگەڵ هەموو خاڵ و داتاکانی؟$/, 'هل أنت متأكد من حذف الصف «$1» مع جميع نقاطه وبياناته؟', 'Are you sure you want to delete "$1" and all its points and data?'],
  [/^دڵنیایت لە پاککردنەوەی هەموو ناوەکانی پۆلی «([\s\S]+)»؟$/, 'هل أنت متأكد من مسح جميع أسماء الصف «$1»؟', 'Are you sure you want to clear all names in "$1"?'],
  [/^دڵنیایت لە سفرکردنەوەی خاڵی هەموو قوتابییانی پۆلی «([\s\S]+)»؟$/, 'هل أنت متأكد من تصفير نقاط جميع طلاب الصف «$1»؟', 'Are you sure you want to reset all points in "$1"?'],
  [/^لیستی ([\s\S]+) بە (\d+) قوتابی پاشەکەوت کرا$/, 'تم حفظ قائمة $1 بـ $2 طالب', 'Saved $1 with $2 students'],
  [/^\+١ خاڵ درا بە ([\s\S]+) \(کۆ: (-?\d+)\)$/, '+1 نقطة لـ $1 (المجموع: $2)', '+1 point awarded to $1 (Total: $2)'],
  [/^\+١ خاڵ درا بە هەموو ئەندامانی ([\s\S]+)$/, '+1 نقطة لجميع أعضاء $1', '+1 point awarded to all members of $1'],
  [/^قوتابییان بەسەر (\d+) گرووپدا دابەش کران$/, 'تم توزيع الطلاب على $1 مجموعات', 'Students divided into $1 groups'],
  [/^بەرزترین خاڵ دیاری کرا: ([\s\S]+)$/, 'تم اختيار الأعلى نقاطًا: $1', 'Top scorer selected: $1'],
  [/^پلانی ساڵانەکەت لە ڕێکەوتی ([\s\S]+) بەسەرچووە\.$/, 'انتهت خطتك السنوية بتاريخ $1.', 'Your annual plan expired on $1.'],
  [/^هەڵە لە خوێندنەوەی پۆستەکان: ([\s\S]+)$/, 'خطأ في قراءة المنشورات: $1', 'Error loading posts: $1'],
  [/^([\s\S]+) \((-?\d+) خاڵ\)$/, '$1 ($2 نقطة)', '$1 ($2 pts)'],
  [/^(-?\d+) خاڵ$/, '$1 نقطة', '$1 pts'],
  [/^پۆلی (\d+)$/, 'الصف $1', 'Class $1'],
  [/^(\d+) گرووپ$/, '$1 مجموعات', '$1 groups'],
  [/^پێشەنگ: ([\s\S]+) \((-?\d+) خاڵ\)$/, 'المتصدر: $1 ($2 نقطة)', 'Leader: $1 ($2 pts)'],
  [/^تێکڕا: ([\d.]+) خاڵ$/, 'المتوسط: $1 نقطة', 'Avg: $1 pts'],
  [/^(\d+) بەشداری$/, '$1 مشاركة', '$1 participations']
];

function translateString(str) {
  if (currentAppLang === 'ckb' || str == null) return str;
  const raw = String(str);
  const trimmed = raw.trim();
  if (!trimmed) return raw;
  const exact = I18N_MAP[currentAppLang][trimmed];
  if (exact !== undefined) return raw.replace(trimmed, exact);
  const idx = currentAppLang === 'ar' ? 1 : 2;
  for (let i = 0; i < I18N_PATTERNS.length; i++) {
    const rule = I18N_PATTERNS[i];
    if (rule[0].test(trimmed)) {
      let out = trimmed.replace(rule[0], rule[idx]);
      // If group name is embedded inside toast, translate it too
      if (out.includes('گرووپی ')) {
        for (const gKey of Object.keys(I18N_MAP[currentAppLang])) {
          if (gKey.startsWith('گرووپی ') && out.includes(gKey)) {
            out = out.replace(gKey, I18N_MAP[currentAppLang][gKey]);
          }
        }
      }
      return raw.replace(trimmed, out);
    }
  }
  return raw;
}
window.t = translateString;

const __origTextMap = new WeakMap();
const __origAttrMap = new WeakMap();

function isInsideNoI18n(node) {
  let el = node.nodeType === 1 ? node : node.parentElement;
  while (el) {
    if (el.hasAttribute && el.hasAttribute('data-no-i18n')) return true;
    el = el.parentElement;
  }
  return false;
}

function translateTextNode(node) {
  if (!node || !node.parentNode) return;
  const tag = node.parentNode.nodeName;
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') return;
  if (isInsideNoI18n(node)) return;
  const rec = __origTextMap.get(node);
  const src = rec && node.data === rec.t ? rec.o : node.data;
  const out = translateString(src);
  __origTextMap.set(node, { o: src, t: out });
  if (node.data !== out) node.data = out;
}

function translateElementAttrs(el) {
  if (!el || el.nodeType !== 1 || !el.hasAttribute) return;
  if (isInsideNoI18n(el)) return;
  const attrs = ['placeholder', 'title', 'aria-label', 'alt'];
  for (const a of attrs) {
    if (!el.hasAttribute(a)) continue;
    const map = __origAttrMap.get(el) || {};
    const rec = map[a];
    const val = el.getAttribute(a);
    const src = rec && val === rec.t ? rec.o : val;
    const out = translateString(src);
    map[a] = { o: src, t: out };
    __origAttrMap.set(el, map);
    if (val !== out) el.setAttribute(a, out);
  }
}

function translateSubtree(root) {
  if (!root) return;
  if (root.nodeType === 3) {
    translateTextNode(root);
    return;
  }
  if (root.nodeType !== 1) return;
  if (isInsideNoI18n(root)) return;
  translateElementAttrs(root);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n = walker.nextNode();
  while (n) {
    if (n.nodeType === 3) translateTextNode(n);
    else if (n.nodeType === 1) translateElementAttrs(n);
    n = walker.nextNode();
  }
}

function updateLangSwitcherUI() {
  const code = LANG_CODES[currentAppLang] || 'KU';
  document.querySelectorAll('.app-lang-code').forEach(el => {
    el.textContent = code;
  });
  document.querySelectorAll('[data-lang-opt]').forEach(btn => {
    const isAct = btn.getAttribute('data-lang-opt') === currentAppLang;
    btn.classList.toggle('bg-calm-tealSoft', isAct);
    btn.classList.toggle('text-calm-tealDark', isAct);
    const chk = btn.querySelector('.lang-check');
    if (chk) chk.classList.toggle('hidden', !isAct);
  });
}

function closeLangMenus() {
  document.querySelectorAll('.lang-menu-pop').forEach(m => m.classList.add('hidden'));
}

function toggleLangMenu(which, ev) {
  if (ev) ev.stopPropagation();
  playUiClick('action');
  const target = document.getElementById('lang-menu-' + which);
  if (!target) return;
  const wasHidden = target.classList.contains('hidden');
  closeLangMenus();
  if (wasHidden) target.classList.remove('hidden');
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('#header-lang-btn') && !e.target.closest('#gate-lang-wrap') && !e.target.closest('.lang-menu-pop')) {
    closeLangMenus();
  }
});

(function setupModalBackdropClose() {
  const pm = document.getElementById('profile-modal');
  if (pm) {
    pm.addEventListener('click', (e) => {
      if (e.target === pm) closeProfileModal();
    });
  }
  const rm = document.getElementById('report-modal');
  if (rm) {
    rm.addEventListener('click', (e) => {
      if (e.target === rm) closeReportModal();
    });
  }
})();

function syncCertDefaultsForLanguage(prevLang, nextLang) {
  const titleEl = document.getElementById('cert-title-input');
  const sentEl = document.getElementById('cert-sentence-input');
  const sigEl = document.getElementById('cert-sig-input');
  if (!titleEl || !sentEl || !sigEl) return;

  const allTitles = Object.values(CERT_DEFAULTS_BY_LANG).map(x => x.title);
  const allMales = Object.values(CERT_DEFAULTS_BY_LANG).map(x => x.male);
  const allFemales = Object.values(CERT_DEFAULTS_BY_LANG).map(x => x.female);
  const allSigs = Object.values(CERT_DEFAULTS_BY_LANG).map(x => x.sig);

  const nextDef = CERT_DEFAULTS_BY_LANG[nextLang] || CERT_DEFAULTS_BY_LANG.ckb;
  if (allTitles.includes(titleEl.value.trim())) {
    titleEl.value = nextDef.title;
  }
  if (allMales.includes(sentEl.value.trim()) || allFemales.includes(sentEl.value.trim())) {
    sentEl.value = appState.cert.gender === 'female' ? nextDef.female : nextDef.male;
  }
  if (allSigs.includes(sigEl.value.trim())) {
    sigEl.value = nextDef.sig;
  }
}


function syncPostsVisibilityForLang(isInit = false) {
  const isKurdish = currentAppLang === 'ckb';
  const navPostsBtn = document.getElementById('nav-posts-btn');
  const homePostsCard = document.getElementById('home-card-posts');
  if (navPostsBtn) navPostsBtn.classList.toggle('hidden', !isKurdish);
  if (homePostsCard) homePostsCard.classList.toggle('hidden', !isKurdish);
  if (!isKurdish && typeof appState !== 'undefined' && appState.activeTab === 'posts' && typeof switchTab === 'function') {
    if (!isInit) switchTab('home');
  }
}

function setAppLang(lang, isInit = false) {
  if (!['ckb', 'ar', 'en'].includes(lang)) lang = 'ckb';
  const prevLang = currentAppLang;
  currentAppLang = lang;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
    localStorage.setItem('arena_lang', lang);
  } catch (e) {}

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
  document.title = translateString('پۆلەکەم');

  const rosterTa = document.getElementById('roster-textarea');
  if (rosterTa) rosterTa.dir = lang === 'en' ? 'ltr' : 'rtl';

  updateLangSwitcherUI();
  closeLangMenus();
  syncPostsVisibilityForLang(isInit);

  if (!isInit) {
    syncCertDefaultsForLanguage(prevLang, lang);
  }

  translateSubtree(document.body);

  if (!isInit) {
    if (typeof renderStarCertificatePreview === 'function') renderStarCertificatePreview();
    if (typeof renderHomeDashboard === 'function') renderHomeDashboard();
    if (document.getElementById('report-modal') && !document.getElementById('report-modal').classList.contains('hidden')) {
      renderFullReportContent();
    }
    if (appState.activeTab === 'wheel' && typeof resizeAndDrawWheel === 'function') {
      requestAnimationFrame(() => resizeAndDrawWheel());
    }
    syncArenaLanguage();
    playUiClick('tab');
  }
}

let __i18nObserver = null;
function initAppI18n() {
  setAppLang(currentAppLang, true);
  if (__i18nObserver) return;
  __i18nObserver = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === 'characterData') {
        translateTextNode(m.target);
      } else if (m.type === 'attributes') {
        translateElementAttrs(m.target);
      } else if (m.addedNodes && m.addedNodes.length) {
        m.addedNodes.forEach(node => translateSubtree(node));
      }
    }
  });
  __i18nObserver.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['placeholder', 'title', 'aria-label', 'alt']
  });
}
