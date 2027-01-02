# قارئ أسعار SHEIN على GitHub Actions

مسار مجاني بالكامل: إيموليتور أندرويد على رانر GitHub، التطبيق متسطّب في صورة الجهاز (snapshot)،
والقارئ بيشتغل بـadb ويرفع الأسعار على `/api/app-price`.

## الملفات
```
.github/workflows/bootstrap.yml   مرة واحدة: يثبت SHEIN من Aurora Store + يحفظ snapshot
.github/workflows/cart.yml        القراءة: بيسترجع الـsnapshot ويقرا سلة
scripts/bootstrap_aurora.py       تحكم في واجهة Aurora عبر adb
scripts/cart_reader.py            القارئ (نفس منطق الإنتاج)
scripts/priceocr.py               تقسيم أسطر الأسعار من السكرين
scripts/priceocr3.py              تمييز الأرقام بقوالب من خط SHEIN
scripts/digit_bank.json           بنك الأرقام ٠–٩
```

## الإعداد (مرة واحدة)
1. **الريبو**: ارفع الملفات بنفس المسارات.
2. **توكن GitHub** (لو أنا اللي هرفع): fine-grained PAT على ريبو واحد:
   - Contents: Read and write
   - Workflows: Read and write
3. **Secrets**:
   - `PRICE_KEY` = مفتاح الـworker (`x-app-price-key`)
4. شغّل **bootstrap-shein-image** مرة واحدة من تبويب Actions.
   - بيثبت Aurora Store من إصدار المشروع الرسمي، ويثبت SHEIN منه.
   - بيطبع `package_path` + بصمة شهادة التطبيق في `cert.txt` (artifact) — احفظها للمقارنة.
   - بيحفظ `~/.android/avd` في الكاش باسم `avd-Linux-api34-pixel6-shein-v1`.

## التشغيل اليومي
- `shein-cart-price` → Run workflow → اكتب `cart_url`.
- أو `repository_dispatch` بنوع `shein-cart` و`client_payload.cart_url` (ده اللي الـworker يستخدمه).
- اللوج بيطبع: `boot_s`, `read_s`, عدد السطور, الأسعار, وكل `POST` ونتيجته.
- السكرين شوتس بتترفع كـartifact اسمه `cart-shots`.

## الأزمنة المتوقعة
| مرحلة | بارد | مع snapshot |
|---|---|---|
| checkout + KVM + java | 20–30 ث | 20–30 ث |
| استرجاع كاش الـAVD | — | 30–60 ث |
| إقلاع الإيموليتور | 2–3 دقايق | 5–10 ث |
| قراية السلة | 30–60 ث | 30–60 ث |
| **الإجمالي** | **4–6 دقايق** | **~1.5–2.5 دقيقة** |

## الدقايق المجانية
- ريبو **عام**: غير محدودة.
- ريبو **خاص**: 2000 دقيقة/شهر. الكارت ~2 دقيقة مع الـsnapshot → **~1000 كارت شهريًا**.

## الأمان
- مفيش أي سر غير `PRICE_KEY`.
- مفيش أي اتصال خارجي غير: GitHub، Aurora/GitHub releases، و`POST /api/app-price`.
- السلة بتفتح كـguest — مفيش حساب SHEIN ولا بيانات شخصية على الجهاز.

## لو فشل
- **Aurora اتغير**: `bootstrap_aurora.py` بيطبع كل شاشة في اللوج؛ عدّل نصوص الأزرار في `tap_text`.
- **SHEIN مش بيتسطّب**: شوف اللوج، وتأكد إن Aurora عمل جلسة مجهولة.
- **القراية غلط**: نزّل artifact `cart-shots` وشوف السكرين.
