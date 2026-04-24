export const SEO_CONFIG = {
  siteName: "AgriSystem - Nền tảng nông sản số Việt Nam",
  defaultDescription: "Mua sắm nông sản sạch, chất lượng cao từ mạng lưới đại lý tin cậy trên toàn quốc. Giao hàng nhanh chóng và uy tín.",
  baseUrl: process.env.NEXT_PUBLIC_BASE_URL || "https://agrisystem.vn",
  defaultOgImage: "/og-image.jpg",
  twitterHandle: "@agrisystem",
};

export function getMetadata(title?: string, description?: string, slug?: string) {
  const finalTitle = title ? `${title} | ${SEO_CONFIG.siteName}` : SEO_CONFIG.siteName;
  const finalDesc = description || SEO_CONFIG.defaultDescription;
  const url = slug ? `${SEO_CONFIG.baseUrl}/products/${slug}` : SEO_CONFIG.baseUrl;

  return {
    metadataBase: new URL(SEO_CONFIG.baseUrl),
    title: finalTitle,
    description: finalDesc,
    icons: {
      icon: "/favicon.png",
    },
    openGraph: {
      title: finalTitle,
      description: finalDesc,
      url,
      siteName: SEO_CONFIG.siteName,
      images: [
        {
          url: SEO_CONFIG.defaultOgImage,
          width: 1200,
          height: 630,
        },
      ],
      locale: "vi_VN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: finalTitle,
      description: finalDesc,
      creator: SEO_CONFIG.twitterHandle,
    },
    alternates: {
      canonical: url,
    },
  };
}
