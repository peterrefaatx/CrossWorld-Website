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
  "/images/articles/v2-nomad-legal-appeal",
  "/images/articles/approval-digital-nomad-egypt-autonomo-uge",
  "/images/articles/approval-digital-nomad-egypt-autonomo",
  "/images/articles/approval-digital-nomad-egypt-silencio-positivo",
  "/images/articles/approval-nomada-digital-familiares-espana",
  "/images/articles/approval-residencia-menor-nacido-espana",
  "/images/articles/best-digital-nomad-visas-spain",
  "/images/articles/nomad-beckham-taxes",
  "/images/articles/nomad-cities-comparison",
  "/images/articles/nomad-freelancer-autonomo",
  "/images/articles/nomad-legal-appeal",
  "/images/articles/nomad-medical-insurance",
  "/images/articles/nomad-residency-renewal",
  "/images/articles/nomad-spain-application",
  "/images/articles/nomad-visa-requirements",
  "/images/articles/non-lucrative-bank-income-iprem",
  "/images/articles/non-lucrative-rejection-appeal",
  "/images/articles/spain-citizenship-newborn-rights",
  "/images/Spanish_passport",
  "/images/regularization",
  "/images/spanish_citizenship_requirements_process_2026",
  "/images/spanish_nationality_law_pp_2026",
  "/images/ss_article_cover",
  "/images/sspp11",
  "/images/volu",
  "/images/services/formacion-profesional",
  "/images/services/formacion-profesional-privada",
  "/images/services/formacion-profesional-residencia",
  "/images/services/degree-homologation-desk",
  "/images/services/nomad-family-spain",
  "/images/services/nomad-vs-nonlucrative",
  "/images/services/non-lucrativa-residency",
  "/images/services/remote-contractor-spain",
  "/images/services/schengen-bank-statement",
  "/images/services/spain-apartment-padron",
  "/images/services/spain-citizenship-passport",
  "/images/services/spanish-universities-campus",
  "/images/services/student-graduate-work-permit",
  "/images/services/student-visa-campus",
  "/images/services/student-work-parttime",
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

