const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

async function render() {
  const logoPath = path.resolve(__dirname, '../public/images/logo last.png');
  const logoBase64 = fs.readFileSync(logoPath).toString('base64');
  const logoDataUrl = `data:image/png;base64,${logoBase64}`;

  const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&family=Montserrat:ital,wght@0,500;0,700;0,800;1,600&family=Tajawal:wght@500;700;800&display=swap" rel="stylesheet">
  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      width: 1080px;
      height: 1350px;
      background: radial-gradient(circle at 50% 8%, #152c48 0%, #091524 50%, #040810 100%);
      font-family: 'Cairo', sans-serif;
      color: #ffffff;
      overflow: hidden;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 52px 64px 44px 64px;
    }

    /* Background decorative ambient glows */
    .glow-orange {
      position: absolute;
      width: 550px;
      height: 550px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(234, 88, 12, 0.24) 0%, rgba(234, 88, 12, 0) 70%);
      top: 140px;
      left: -120px;
      filter: blur(60px);
      pointer-events: none;
    }
    .glow-blue {
      position: absolute;
      width: 650px;
      height: 650px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(30, 95, 175, 0.28) 0%, rgba(30, 95, 175, 0) 70%);
      top: 420px;
      right: -160px;
      filter: blur(75px);
      pointer-events: none;
    }
    .bg-grid {
      position: absolute;
      inset: 0;
      background-image: 
        linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
      background-size: 45px 45px;
      opacity: 0.7;
      pointer-events: none;
    }

    /* Top Logo Center Header */
    .top-header {
      position: relative;
      z-index: 10;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
    }

    .logo-badge {
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(246, 249, 253, 0.96) 100%);
      padding: 14px 48px 12px 48px;
      border-radius: 36px;
      box-shadow: 
        0 14px 40px rgba(0, 0, 0, 0.45),
        0 0 0 1px rgba(255, 255, 255, 0.25),
        0 0 30px rgba(234, 88, 12, 0.25);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      backdrop-filter: blur(10px);
      margin-bottom: 22px;
    }

    .logo-img {
      height: 72px;
      width: auto;
      object-fit: contain;
    }

    /* Urgent Tag */
    .urgent-badge {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      background: rgba(234, 88, 12, 0.16);
      border: 1px solid rgba(234, 88, 12, 0.55);
      padding: 7px 24px;
      border-radius: 50px;
      font-size: 16px;
      font-weight: 700;
      color: #ff9d5c;
      letter-spacing: 0.5px;
      box-shadow: 0 4px 20px rgba(234, 88, 12, 0.2);
      font-family: 'Tajawal', sans-serif;
    }
    .pulse-dot {
      width: 10px;
      height: 10px;
      background-color: #ea580c;
      border-radius: 50%;
      box-shadow: 0 0 12px #ea580c;
    }

    /* Main Headline Block */
    .hero-content {
      position: relative;
      z-index: 10;
      text-align: center;
      margin-top: 10px;
      margin-bottom: 20px;
    }

    .main-title {
      font-size: 46px;
      font-weight: 900;
      line-height: 1.25;
      color: #ffffff;
      margin-bottom: 12px;
      text-shadow: 0 4px 25px rgba(0,0,0,0.7);
    }

    .highlight-span {
      background: linear-gradient(135deg, #ff9647 0%, #ea580c 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      display: inline-block;
    }

    .sub-title {
      font-size: 22px;
      font-weight: 600;
      color: #94a3b8;
      font-family: 'Tajawal', sans-serif;
    }

    /* Quote Banner */
    .quote-box {
      position: relative;
      z-index: 10;
      background: linear-gradient(135deg, rgba(19, 36, 61, 0.88) 0%, rgba(13, 24, 40, 0.92) 100%);
      border: 1px solid rgba(255, 140, 66, 0.4);
      border-right: 6px solid #ea580c;
      border-radius: 20px;
      padding: 16px 28px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      box-shadow: 0 12px 35px rgba(0,0,0,0.4);
      margin-bottom: 22px;
    }

    .quote-text-ar {
      font-size: 21px;
      font-weight: 800;
      color: #ffffff;
    }
    .quote-text-es {
      font-size: 15px;
      font-weight: 600;
      font-style: italic;
      color: #ff914d;
      font-family: 'Montserrat', sans-serif;
      direction: ltr;
      display: block;
      margin-top: 2px;
    }
    .quote-source {
      background: rgba(255, 255, 255, 0.08);
      padding: 6px 14px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 700;
      color: #cbd5e1;
      white-space: nowrap;
    }

    /* 3 Insight Cards */
    .cards-stack {
      position: relative;
      z-index: 10;
      display: flex;
      flex-direction: column;
      gap: 16px;
      margin-bottom: 24px;
    }

    .info-card {
      background: linear-gradient(135deg, rgba(21, 38, 64, 0.78) 0%, rgba(12, 22, 38, 0.86) 100%);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 20px;
      padding: 18px 26px;
      display: flex;
      align-items: center;
      gap: 22px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
      backdrop-filter: blur(10px);
    }

    .card-icon-wrap {
      width: 58px;
      height: 58px;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      flex-shrink: 0;
    }
    .icon-1 {
      background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);
      box-shadow: 0 4px 15px rgba(14, 165, 233, 0.35);
    }
    .icon-2 {
      background: linear-gradient(135deg, #10b981 0%, #047857 100%);
      box-shadow: 0 4px 15px rgba(16, 185, 129, 0.35);
    }
    .icon-3 {
      background: linear-gradient(135deg, #f97316 0%, #c2410c 100%);
      box-shadow: 0 4px 15px rgba(249, 115, 22, 0.35);
    }

    .card-body {
      flex: 1;
    }
    .card-title {
      font-size: 21px;
      font-weight: 800;
      color: #ffffff;
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .card-badge {
      font-size: 12px;
      padding: 3px 12px;
      border-radius: 8px;
      font-weight: 700;
    }
    .badge-blue { background: rgba(14, 165, 233, 0.22); color: #38bdf8; border: 1px solid rgba(14, 165, 233, 0.4); }
    .badge-green { background: rgba(16, 185, 129, 0.22); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.4); }
    .badge-orange { background: rgba(249, 115, 22, 0.22); color: #fb923c; border: 1px solid rgba(249, 115, 22, 0.4); }

    .card-desc {
      font-size: 17px;
      font-weight: 500;
      color: #cbd5e1;
      line-height: 1.45;
      font-family: 'Tajawal', sans-serif;
    }

    /* Footer Bar */
    .footer-bar {
      position: relative;
      z-index: 10;
      background: linear-gradient(90deg, rgba(14, 25, 42, 0.96) 0%, rgba(20, 37, 62, 0.96) 100%);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 20px;
      padding: 18px 30px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      box-shadow: 0 10px 30px rgba(0,0,0,0.5);
    }

    .footer-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .footer-tagline {
      font-size: 17px;
      font-weight: 700;
      color: #f1f5f9;
      font-family: 'Tajawal', sans-serif;
    }
    .flag-icon {
      font-size: 22px;
    }

    .footer-right {
      display: flex;
      align-items: center;
      gap: 8px;
      direction: ltr;
      font-family: 'Montserrat', sans-serif;
      font-weight: 700;
      font-size: 18px;
      color: #ff914d;
      letter-spacing: 0.5px;
    }
  </style>
</head>
<body>
  <div class="glow-orange"></div>
  <div class="glow-blue"></div>
  <div class="bg-grid"></div>

  <!-- Top Logo in Center -->
  <div class="top-header">
    <div class="logo-badge">
      <img src="${logoDataUrl}" alt="CrossWorld Logo" class="logo-img">
    </div>
    <div class="urgent-badge">
      <div class="pulse-dot"></div>
      <span>قراءة قانونية عاجلة | Actualidad Legal 🇪🇸</span>
    </div>
  </div>

  <!-- Main Headline -->
  <div class="hero-content">
    <h1 class="main-title">
      هل اقترب تشديد شروط<br>
      <span class="highlight-span">الجنسية الإسبانية؟</span>
    </h1>
    <p class="sub-title">حقيقة مقترح الحزب الشعبي (PP) ومصير ملفات التقديم الحالية</p>
  </div>

  <!-- Quote Box -->
  <div class="quote-box">
    <div>
      <div class="quote-text-ar">«جواز السفر لا يُهدى.. بل يُستحق!»</div>
      <div class="quote-text-es">"El pasaporte no se regala, se tiene que merecer"</div>
    </div>
    <div class="quote-source">
      تصريح رئيس الـ PP
    </div>
  </div>

  <!-- 3 Key Insight Cards -->
  <div class="cards-stack">
    <!-- Card 1 -->
    <div class="info-card">
      <div class="card-icon-wrap icon-1">
        🏛️
      </div>
      <div class="card-body">
        <div class="card-title">
          <span>مقترح حزبي جديد</span>
          <span class="card-badge badge-blue">مستقبلي</span>
        </div>
        <div class="card-desc">
          المعارضة تقترح إخراج الجنسية من القانون المدني ووضع قانون مستقل يشدد معايير الاستحقاق في حال فوزهم.
        </div>
      </div>
    </div>

    <!-- Card 2 -->
    <div class="info-card">
      <div class="card-icon-wrap icon-2">
        ⚖️
      </div>
      <div class="card-body">
        <div class="card-title">
          <span>الوضع القانوني اليوم</span>
          <span class="card-badge badge-green">ساري 100%</span>
        </div>
        <div class="card-desc">
          لا تغيير حتى الآن! شروط التجنيس المعمول بها قانوناً مستمرة بنفس المدد واختبارات DELE / CCSE.
        </div>
      </div>
    </div>

    <!-- Card 3 -->
    <div class="info-card">
      <div class="card-icon-wrap icon-3">
        ⏳
      </div>
      <div class="card-body">
        <div class="card-title">
          <span>نصيحة خبراء CrossWorld</span>
          <span class="card-badge badge-orange">تنبيه هام</span>
        </div>
        <div class="card-desc">
          إذا استوفيت مدتك القانونية والشروط حالياً، <strong>لا تؤجل التقديم</strong> لحماية حقك المكتسب قانونياً.
        </div>
      </div>
    </div>
  </div>

  <!-- Footer -->
  <div class="footer-bar">
    <div class="footer-left">
      <span class="flag-icon">🇪🇸</span>
      <span class="footer-tagline">استشارات الإقامة والجنسية الإسبانية</span>
    </div>
    <div class="footer-right">
      <span>crossworldspain.com</span>
    </div>
  </div>
</body>
</html>`;

  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1080, height: 1350 },
    deviceScaleFactor: 2
  });

  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const outBrain = 'C:/Users/Michel/.gemini/antigravity-ide/brain/9dcda43f-2e2e-48b2-980f-db01f81f774c/spanish_citizenship_social_4_5.png';
  const outPublic = path.resolve(__dirname, '../public/images/spanish_citizenship_social_4_5.png');

  await page.screenshot({ path: outBrain, type: 'png' });
  await page.screenshot({ path: outPublic, type: 'png' });

  console.log('Successfully generated social media 4:5 image!');
  console.log('Output 1:', outBrain);
  console.log('Output 2:', outPublic);

  await browser.close();
}

render().catch(err => {
  console.error(err);
  process.exit(1);
});
