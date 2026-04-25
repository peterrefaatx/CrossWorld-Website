# Analytics Setup Guide

## Google Analytics 4 Setup

### 1. Create Google Analytics Account

1. Go to https://analytics.google.com
2. Click "Start measuring"
3. Create an account name
4. Configure data sharing settings
5. Accept terms of service

### 2. Create Property

1. Property name: "CrossWorld Spain Services"
2. Reporting time zone: Spain (GMT+1)
3. Currency: EUR
4. Click "Next"

### 3. Get Measurement ID

1. Choose "Web" platform
2. Enter website URL: `https://crossworld.com`
3. Stream name: "CrossWorld Website"
4. Copy your **Measurement ID** (format: G-XXXXXXXXXX)

### 4. Update Website

Open `index.html` and replace `G-XXXXXXXXXX` with your actual Measurement ID:

```html
<!-- Replace this line -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>

<!-- And this line -->
gtag('config', 'G-XXXXXXXXXX', {
```

### 5. Deploy Changes

```bash
git add index.html
git commit -m "feat: add Google Analytics tracking"
git push origin main
```

## Verify Installation

1. Go to Google Analytics
2. Navigate to Reports → Realtime
3. Visit your website
4. You should see yourself in the realtime report

## Custom Event Tracking

The website includes custom event tracking. Here's what's tracked:

### Automatic Events
- **Page views** - Every page navigation
- **Scroll depth** - How far users scroll
- **Outbound clicks** - External links

### Custom Events (Available)
```javascript
import { trackFormSubmit, trackServiceView, trackWhatsAppClick } from '@/lib/analytics';

// Track form submission
trackFormSubmit('contact-form');

// Track service page view
trackServiceView('Digital Nomad Visa');

// Track WhatsApp button click
trackWhatsAppClick();
```

## Privacy Compliance

The analytics setup includes:
- ✅ IP anonymization (`anonymize_ip: true`)
- ✅ Secure cookies (`SameSite=None;Secure`)
- ✅ GDPR-compliant configuration

### Add Cookie Consent (Optional)

For full GDPR compliance, consider adding a cookie consent banner:

```bash
npm install react-cookie-consent
```

Then add to your app:
```jsx
import CookieConsent from "react-cookie-consent";

<CookieConsent
  location="bottom"
  buttonText="أوافق"
  declineButtonText="رفض"
  enableDeclineButton
  onAccept={() => {
    // Enable analytics
    window.gtag('consent', 'update', {
      analytics_storage: 'granted'
    });
  }}
>
  نستخدم ملفات تعريف الارتباط لتحسين تجربتك.
</CookieConsent>
```

## Alternative: Plausible Analytics

For a privacy-first alternative (no cookies, GDPR-compliant by default):

1. Sign up at https://plausible.io
2. Add your domain
3. Replace Google Analytics script with:

```html
<script defer data-domain="crossworld.com" src="https://plausible.io/js/script.js"></script>
```

Benefits:
- No cookie banner needed
- Lightweight (< 1KB)
- Privacy-friendly
- Simple dashboard

## Monitoring Key Metrics

### Important Metrics to Track

1. **Traffic Sources**
   - Where visitors come from
   - Which marketing channels work best

2. **Popular Pages**
   - Most visited services
   - Content engagement

3. **User Behavior**
   - Average session duration
   - Pages per session
   - Bounce rate

4. **Conversions**
   - Form submissions
   - WhatsApp clicks
   - Service inquiries

5. **Demographics**
   - Geographic location
   - Language preferences
   - Device types

### Set Up Goals

1. Go to Admin → Data Streams → Web → Enhanced measurement
2. Enable:
   - ✅ Page views
   - ✅ Scrolls
   - ✅ Outbound clicks
   - ✅ Site search
   - ✅ Form interactions

3. Create custom conversions:
   - Event name: `form_submit`
   - Event name: `whatsapp_click`
   - Event name: `service_view`

## Reports to Monitor

### Weekly
- Realtime users
- Traffic sources
- Top pages

### Monthly
- User acquisition
- Engagement overview
- Conversions
- Demographics

## Troubleshooting

### Analytics Not Working?

1. **Check Measurement ID**
   ```bash
   # View source of your website
   # Search for "gtag" - should see your ID
   ```

2. **Check Browser Console**
   ```javascript
   // Should see gtag function
   console.log(typeof gtag);  // Should be "function"
   ```

3. **Verify in GA4**
   - Go to Realtime report
   - Visit your site
   - Should see activity within 30 seconds

4. **Check Ad Blockers**
   - Disable ad blockers
   - Try incognito mode

### Common Issues

**Issue**: No data showing
- **Solution**: Wait 24-48 hours for initial data

**Issue**: Realtime not working
- **Solution**: Check Measurement ID is correct

**Issue**: Events not tracking
- **Solution**: Check browser console for errors

## Support

- Google Analytics Help: https://support.google.com/analytics
- GA4 Documentation: https://developers.google.com/analytics/devguides/collection/ga4
