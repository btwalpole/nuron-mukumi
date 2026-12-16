import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import postcss from "postcss";
import postcssImport from "postcss-import";
import { urlFor } from "./src/_utils/imageUrl.js";

async function buildCss() {
  const input = "src/css/global.css";
  const output = "_site/css/global.css";
  const source = await readFile(input, "utf8");
  const result = await postcss([postcssImport()]).process(source, {
    from: input,
    to: output,
  });

  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, result.css);
}

export default function (eleventyConfig) {
  eleventyConfig.setInputDirectory("src");
  eleventyConfig.setOutputDirectory("_site");
  eleventyConfig.addWatchTarget("src/css/");
  eleventyConfig.on("eleventy.after", buildCss);
  // Set directories to pass through to the dist folder
  eleventyConfig.addPassthroughCopy("src/images");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/fonts");
  eleventyConfig.addPassthroughCopy("src/favicon.ico");
  eleventyConfig.addPassthroughCopy("src/favicon.svg");
  eleventyConfig.addPassthroughCopy("src/apple-touch-icon.png");
   eleventyConfig.addFilter("sanityImage", (image, width) => {
    // The Sanity URL builder is immutable: each call returns a new builder
    let imageBuilder = urlFor(image).auto("format");

    if (width) {
      imageBuilder = imageBuilder.width(width);
    }

    return imageBuilder.url();
  });

  // "https://www.youtube.com/watch?v=abc" → "abc"; null for non-YouTube URLs
  eleventyConfig.addFilter("youtubeId", (url) => {
    if (!url) return null;
    try {
      const { hostname, pathname, searchParams } = new URL(url);
      const host = hostname.replace(/^(www\.|m\.)/, "");
      if (host === "youtu.be") return pathname.slice(1) || null;
      if (host === "youtube.com" || host === "youtube-nocookie.com") {
        if (searchParams.get("v")) return searchParams.get("v");
        const match = pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/);
        return match ? match[1] : null;
      }
    } catch {}
    return null;
  });

  // "https://www.facebook.com/…" → "Facebook"
  eleventyConfig.addFilter("siteName", (url) => {
    try {
      const host = new URL(url).hostname.replace(/^www\./, "");
      const name = host.split(".").slice(-2, -1)[0] || host;
      return name.charAt(0).toUpperCase() + name.slice(1);
    } catch {
      return "another site";
    }
  });

  // Year at build time, e.g. for the footer copyright
  eleventyConfig.addShortcode("year", () => `${new Date().getFullYear()}`);

  // "+49 (0) 69 17511457" → "+496917511457"
  eleventyConfig.addFilter("telHref", (phone) => {
    if (!phone) return "";
    return phone.replace(/\(0\)/g, "").replace(/[^\d+]/g, "");
  });

  // "https://www.mb-concerts.com/" → "mb-concerts.com"
  eleventyConfig.addFilter("displayUrl", (url) => {
    if (!url) return "";
    return url.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
  });

  // 43749938 → "43.7 MB"
  eleventyConfig.addFilter("fileSize", (bytes) => {
    if (!bytes) return "";
    const mb = bytes / 1_000_000;
    return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(bytes / 1000)} KB`;
  });
}

export const config = {
  markdownTemplateEngine: "njk",
  htmlTemplateEngine: "njk",
};
