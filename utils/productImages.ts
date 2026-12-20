export interface ProductGalleryImage {
  id: string;
  image_url: string;
  alt_text: string | null;
  sort_order: number;
}

export interface RawProductImageInput {
  id: string;
  imageUrl?: string | null;
  image_url?: string | null;
  altText?: string | null;
  alt_text?: string | null;
  sortOrder?: number | null;
  sort_order?: number | null;
}

const BACK_PATTERN = /(_back|back_|back\s*view)/i;
const FRONT_PATTERN = /(_front|front_|front\s*view)/i;

/**
 * Combines Product.imag_url (which holds the primary front image for most seeded jackets)
 * with any rows from product_images (which may contain only back/detail images or both front and back).
 * Deduplicates by trimmed URL and guarantees a front image appears at index 0 when available.
 */
export function buildProductGalleryImages(
  primaryImageUrl: string | null | undefined,
  productImages: RawProductImageInput[] | null | undefined,
  productName: string
): ProductGalleryImage[] {
  const gallery: ProductGalleryImage[] = [];
  const seen = new Set<string>();

  const pushUnique = (img: ProductGalleryImage) => {
    const cleanUrl = img.image_url.trim();
    if (!cleanUrl || seen.has(cleanUrl)) return;
    seen.add(cleanUrl);
    gallery.push({
      ...img,
      image_url: cleanUrl,
    });
  };

  const primary = primaryImageUrl?.trim();
  if (primary) {
    pushUnique({
      id: 'primary-front',
      image_url: primary,
      alt_text: `${productName} - Front View`,
      sort_order: 0,
    });
  }

  const sortedExtras = [...(productImages || [])].sort((a, b) => {
    const aOrder = a.sortOrder ?? a.sort_order ?? 0;
    const bOrder = b.sortOrder ?? b.sort_order ?? 0;
    return aOrder - bOrder;
  });

  sortedExtras.forEach((img, idx) => {
    const url = (img.imageUrl ?? img.image_url ?? '').trim();
    if (!url) return;
    const alt = img.altText ?? img.alt_text ?? null;
    const inferredAlt =
      alt ||
      (BACK_PATTERN.test(url)
        ? `${productName} - Back View`
        : FRONT_PATTERN.test(url)
          ? `${productName} - Front View`
          : /(_detail|detail_)/i.test(url)
            ? `${productName} - Detail View`
            : `${productName} - View ${gallery.length + 1}`);

    pushUnique({
      id: img.id || `gallery-${idx + 1}`,
      image_url: url,
      alt_text: inferredAlt,
      sort_order: img.sortOrder ?? img.sort_order ?? idx + 1,
    });
  });

  // Safety guard: if index 0 looks like a back view and another image looks like a front view, move front to index 0
  if (gallery.length >= 2) {
    const firstIsBack =
      BACK_PATTERN.test(gallery[0].image_url) ||
      (gallery[0].alt_text ? BACK_PATTERN.test(gallery[0].alt_text) : false);

    if (firstIsBack) {
      const frontIndex = gallery.findIndex(
        (item, index) =>
          index > 0 &&
          (FRONT_PATTERN.test(item.image_url) ||
            (item.alt_text ? FRONT_PATTERN.test(item.alt_text) : false))
      );
      if (frontIndex > 0) {
        const [frontItem] = gallery.splice(frontIndex, 1);
        gallery.unshift(frontItem);
      }
    }
  }

  return gallery.map((item, idx) => ({
    ...item,
    sort_order: idx,
  }));
}

export function getPrimaryAndBackImages(
  primaryImageUrl: string | null | undefined,
  productImages: RawProductImageInput[] | null | undefined,
  productName: string
): {
  primaryImage: string;
  backImage: string | null;
  gallery: ProductGalleryImage[];
} {
  const gallery = buildProductGalleryImages(primaryImageUrl, productImages, productName);
  const primaryImage = gallery[0]?.image_url || primaryImageUrl?.trim() || '';
  const backImage =
    gallery.find(
      (item, idx) =>
        idx > 0 &&
        (BACK_PATTERN.test(item.image_url) ||
          (item.alt_text ? BACK_PATTERN.test(item.alt_text) : false))
    )?.image_url ||
    gallery[1]?.image_url ||
    null;

  return { primaryImage, backImage, gallery };
}

export function getImageViewLabel(img: ProductGalleryImage, index: number): string {
  const text = `${img.alt_text || ''} ${img.image_url}`;
  if (FRONT_PATTERN.test(text)) return 'Front';
  if (BACK_PATTERN.test(text)) return 'Back';
  if (/(_detail|detail_|close-up)/i.test(text)) return 'Detail';
  if (index === 0) return 'Front';
  if (index === 1) return 'Back';
  return `View ${index + 1}`;
}
