import { basePath } from "./products";
import type { MetadataRoute } from "next";
import { absolute } from "./site";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: basePath + "/",
      disallow: [
        "/account",
        "/seller",
        "/auth/",
        "/checkout",
        "/bag",
        "/wishlist",
        "/sign-in",
      ].map((path) => basePath + path),
    },
    sitemap: absolute("/sitemap.xml"),
  };
}
