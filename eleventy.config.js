import fs from "node:fs";
import { imageSize } from "image-size";
import { load as parseYaml } from "js-yaml";

const INPUT = "src";
const OUTPUT = "_site";

export default function (eleventyConfig) {
  eleventyConfig.addDataExtension("yaml", (text) => parseYaml(text));
  eleventyConfig.setNunjucksEnvironmentOptions({ throwOnUndefined: true });
  eleventyConfig.addPassthroughCopy({
    [`${INPUT}/assets`]: "assets",
    [`${INPUT}/styles/style.css`]: "style.css",
  });

  // Page-specific styles: {% css %} in a page, output by layout.html
  eleventyConfig.addBundle("css");

  eleventyConfig.on("eleventy.before", ({ runMode }) => {
    if (runMode === "build") {
      fs.rmSync(OUTPUT, { recursive: true, force: true });
    }
  });

  eleventyConfig.addGlobalData("year", new Date().getFullYear());

  eleventyConfig.addShortcode("cover", (file, alt) => imageTag(file, alt, ' class="cover"'));
  eleventyConfig.addShortcode("photo", (file, alt) => imageTag(file, alt, ' class="photo" loading="lazy"'));
  eleventyConfig.addShortcode("image", (file, alt) => imageTag(file, alt));

  eleventyConfig.addFilter("dollars", (amount) => "$" + amount.toFixed(Number.isInteger(amount) ? 0 : 2));

  return {
    dir: { input: INPUT, output: OUTPUT, data: "data", includes: "templates" },
    htmlTemplateEngine: "njk",
  };
}

function imageTag(file, alt, attributes = "") {
  if (alt === undefined) {
    throw new Error(`Image "${file}" needs a description (use "" if it is purely decorative)`);
  }
  let { width, height, orientation } = imageSize(fs.readFileSync(`${INPUT}/assets/${file}`));
  if (orientation >= 5) [width, height] = [height, width];

  const safeAlt = alt.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
  return `<img src="assets/${file}" width="${width}" height="${height}" alt="${safeAlt}"${attributes}>`;
}
