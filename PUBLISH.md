# رفع الصفحة على GitHub

## قبل ما تبدأ

- محتاج حساب GitHub. لو مفيش: github.com/signup
- في الأوامر اللي تحت، بدّل `USERNAME` باسم المستخدم بتاعك على GitHub.

## 1) اعمل الريبو

افتح **github.com/new**، اسم الريبو: `ahmednabil-portfolio`، اختر **Public**، وبعدين **Create repository**.
ماتعلّمش على "Add a README file" (الملف موجود عندنا أصلاً).

## 2) ارفع الملفات

افتح Terminal (أو Git Bash على ويندوز) جوّه فولدر المشروع، ونفّذ:

```bash
cd ahmednabil-portfolio
git init
git add .
git commit -m "Portfolio v1"
git branch -M main
git remote add origin https://github.com/USERNAME/ahmednabil-portfolio.git
git push -u origin main
```

لو طلب منك باسورد: GitHub مش بيقبل باسورد الحساب. اعمل **Personal Access Token** من
Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token،
علّم على `repo`، وانسخ التوكن وحطه مكان الباسورد.

**من غير أوامر خالص:** من صفحة الريبو اختار **Add file → Upload files** واسحب الفولدر كله،
أو استخدم **GitHub Desktop**.

## 3) فعّل GitHub Pages

Settings → Pages → **Source: Deploy from a branch** → **Branch: main** → **/ (root)** → Save.

بعد دقيقة تقريبًا الصفحة تبقى شغالة على:

```
https://USERNAME.github.io/ahmednabil-portfolio/
```

ولو عايز اللينك يبقى `https://USERNAME.github.io` من غير اسم ريبو، اسم الريبو لازم يكون
`USERNAME.github.io` بالظبط (نفس اسم المستخدم).

## 4) أي تعديل بعد كده

```bash
git add .
git commit -m "update"
git push
```

GitHub Pages بيحدّث نفسه لوحده بعد حوالي 30 ثانية.
