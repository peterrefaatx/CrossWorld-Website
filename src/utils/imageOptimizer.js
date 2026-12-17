/**
 * Shared image URL optimizer for local static WebP/thumbnails, Cloudinary avatars,
 * and backend RSS proxy resizing.
 */

const OPTIMIZED_LOCAL_BASES = new Set([
  "/images/articles/v2-ngo-vulnerability-report",
  "/images/articles/v2-european-volunteering-spain",
  "/images/articles/v2-spain-regularization-update",
  "/images/articles/v2-spanish-citizenship-fasttrack",
  "/images/articles/v2-social-security-nuss-spain",
  "/images/articles/v2-nomad-visa-requirements",
  "/images/articles/v2-nomad-beckham-tax",
  "/images/articles/v2-nomad-spain-application",
  "/images/articles/v2-nomad-freelancer-autonomo",
  "/images/articles/v2-nomad-cities-comparison",
  "/images/articles/v2-nomad-medical-insurance",
  "/images/articles/v2-nomad-residency-renewal",
  "/images/articles/v2-nomad-legal-appeal",
  "/images/articles/v2-schengen-visa-rejection-egypt",
  "/images/articles/v2-schengen-bank-statement-egypt",
  "/images/articles/v2-non-lucrative-visa-spain",
  "/images/articles/v2-nlv-vs-digital-nomad-spain",
  "/images/articles/v2-nlv-renewal-work-switch",
  "/images/articles/v2-spain-student-visa-guide",
  "/images/articles/v2-student-work-rights-spain",
  "/images/articles/v2-degree-homologation-spain",
  "/images/articles/v2-spanish-universities-international",
  "/images/articles/v2-student-to-work-residency",
  "/images/articles/v2-nomad-family-dependents",
  "/images/articles/v2-remote-employee-vs-contractor",
  "/images/articles/v2-nomad-permanent-residency-citizenship",
  "/images/articles/v2-spain-apartment-banking-padron",
  "/images/articles/v2-public-vocational-training-fp",
  "/images/articles/v2-private-vocational-training-fp",
  "/images/articles/v2-fp-to-residency-work",
  "/images/articles/v2-best-digital-nomad-visas-2026",
  "/images/articles/v2-spain-birthright-citizenship-rights",
  "/images/articles/v2-spain-pp-nationality-law",
  "/images/articles/v2-nlv-rejection-appeal-spain",
  "/images/articles/v2-nlv-bank-passive-income",
  "/images/articles/v2-master-degree-spain-guide",
  "/images/articles/v2-undergraduate-pce-uned-spain",
  "/images/articles/v2-english-taught-degrees-spain",
  "/images/articles/v2-university-costs-living-spain",
  "/images/articles/v2-post-study-job-search-spain",
  "/images/articles/v2-spain-smi-2027-nomad-update",
  "/images/articles/v2-spain-immigration-boe-update-2026",
  "/images/articles/v2-fp-language-majors-spain",
  "/images/articles/v2-spain-residency-renewal-rejections",
  "/images/articles/approval-digital-nomad-egypt-autonomo-uge",
  "/images/articles/approval-digital-nomad-egypt-autonomo",
  "/images/articles/approval-digital-nomad-egypt-silencio-positivo",
  "/images/articles/approval-nomada-digital-familiares-espana",
  "/images/articles/approval-residencia-menor-nacido-espana",
  "/images/spanish_citizenship_requirements_process_2026",
  "/images/services/formacion-profesional",
  "/images/services/formacion-profesional-privada",
  "/images/services/formacion-profesional-residencia",
  "/images/services/degree-homologation-desk",
]);

/**
 * Returns an optimized image URL for rendering inside <img> elements.
 *
 * @param {string} url - Original image path or external URL.
 * @param {Object} [options]
 * @param {'thumb' | 'full'} [options.variant='thumb'] - Thumbnail (<=520px) or full (<=960px).
 * @param {number} [options.width] - Target pixel width for Cloudinary / RSS proxy.
 * @param {number} [options.height] - Optional target pixel height for Cloudinary crops.
 * @param {string} [options.crop='fill'] - Cloudinary crop mode when height is provided.
 * @param {boolean} [options.faceGravity=false] - Center crop around faces (useful for avatars).
 * @returns {string}
 */
export function getOptimizedImageUrl(url, options = {}) {
  if (!url || typeof url !== "string") return url;

  const {
    variant = "thumb",
    width,
    height,
    crop = "fill",
    faceGravity = false,
  } = options;

  // 1. Cloudinary dynamic transform injection
  if (url.includes("res.cloudinary.com") && url.includes("/image/upload/")) {
    const marker = "/image/upload/";
    const idx = url.indexOf(marker);
    const prefix = url.slice(0, idx + marker.length);
    const rest = url.slice(idx + marker.length);

    // Avoid double-injecting if transformations are already present
    const firstSegment = rest.split("/")[0] || "";
    const hasTransforms = /(?:^|,)(?:w_|h_|c_|f_|q_)/.test(firstSegment);
    if (!hasTransforms) {
      const parts = [];
      if (width) parts.push(`w_${width}`);
      if (height) parts.push(`h_${height}`);
      if (width && height && crop) parts.push(`c_${crop}`);
      if (faceGravity) parts.push("g_face");
      parts.push("f_auto", "q_auto");
      return `${prefix}${parts.join(",")}/${rest}`;
    }
    return url;
  }

  // 2. Backend RSS image proxy width parameter for sharp WebP conversion
  if (url.includes("/rss/image-proxy")) {
    if (width && !url.includes("&w=") && !url.includes("?w=")) {
      const separator = url.includes("?") ? "&" : "?";
      return `${url}${separator}w=${width}`;
    }
    return url;
  }

  // 3. Verified local static images -> .webp or -thumb.webp
  if (url.startsWith("/images/")) {
    const cleanPath = url.split("?")[0].split("#")[0];
    const baseNoExt = cleanPath.replace(/\.(jpe?g|png|webp)$/i, "");
    if (OPTIMIZED_LOCAL_BASES.has(baseNoExt)) {
      return variant === "full" ? `${baseNoExt}.webp` : `${baseNoExt}-thumb.webp`;
    }
  }

  return url;
}

export default getOptimizedImageUrl;

