# PRODUCT.md — CrossWorld Spain

> **Ground truth product context for CrossWorld Spain (`crossworldspain.com`).**

---

## 1. Product Purpose & Value Proposition

CrossWorld Spain is an elite, full-service legal immigration and relocation consultancy headquartered in Madrid, Spain.

We specialize in guiding non-EU high-earning remote professionals, entrepreneurs, students, and families to achieve legal residency, tax optimization (Beckham Law), and permanent European integration.

### Core Services:
1. **Digital Nomad Visa (DNV):** Fast-track 3-year residency via UGE-CE Madrid within 20 days + positive administrative silence.
2. **Post-Residency Concierge:** Biometric TIE appointments, Beckham Law 24% tax regime setup (Modelo 149), RETA Social Security (€80/mo tarifa plana), and 1 year of dedicated ongoing support.
3. **Non-Lucrative Residency (Visado No Lucrativo):** Passive income and bank solvency applications based on 2026 IPREM benchmarks.
4. **Student Visas & FP Degrees:** University admissions and 30 hrs/week work authorisations.
5. **Arraigo Regularization:** Sociolaboral, Socioformativo, and Segunda Oportunidad.
6. **Certified Sworn Translations & Legalizations (MAEC/Ministry of Justice).**

---

## 2. Target Audience & Personas

- **Primary:** Tech workers, freelancers, remote employees, and business owners from Egypt, GCC (UAE, Saudi Arabia, Qatar), and MENA seeking European residency with minimal tax friction.
- **Secondary:** Families seeking world-class healthcare, education, and safety in Spain.
- **Languages:** Arabic (العربية), English, and Spanish (Español).

---

## 3. Technology Stack & Architecture

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons, Framer Motion, Radix UI primitives.
- **Backend:** Node.js, Express, MongoDB (Atlas) + local JSON fallback, Nodemailer SMTP.
- **SEO & Static Rendering:** Custom static prerenderer (`scripts/prerender.js`), Sitemap generator, Schema.org Organization/Service/Article JSON-LD.
- **Internationalization:** `i18next` with complete Arabic (RTL) and English (LTR) language switching and strict trailing-slash routing.

