import type { MetadataRoute } from "next";
import { absolute } from "./site";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/account",
        "/seller",
        "/auth/",
        "/checkout",
        "/bag",
        "/wishlist",
        "/sign-in",
      ],
    },
    sitemap: absolute("/sitemap.xml"),
  };
}
