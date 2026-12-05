import path from "node:path";

const fileName = (data) => path.basename(data.page.inputPath);

export default {
  layout: "layout.html",
  permalink: fileName,
  eleventyComputed: { fileName },
};
