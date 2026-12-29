const base = "http://localhost:3400";

// Sizes are transfer sizes in bytes, times are milliseconds.
const budget = ({ score, paint, script, total }) => ({
  "categories:performance": ["error", { minScore: score }],
  "largest-contentful-paint": ["error", { maxNumericValue: paint }],
  "resource-summary:script:size": ["error", { maxNumericValue: script }],
  "resource-summary:total:size": ["error", { maxNumericValue: total }],
  "cumulative-layout-shift": ["error", { maxNumericValue: 0.1 }],
  "total-blocking-time": ["error", { maxNumericValue: 200 }],
});

module.exports = {
  ci: {
    collect: {
      startServerCommand: "npm run start -- -p 3400",
      startServerReadyPattern: "Ready",
      url: ["/", "/about", "/blog", "/blog/mdx-markdown-differences", "/work/naokikaneko-com"].map(
        (path) => base + path,
      ),
      numberOfRuns: 3,
    },
    assert: {
      assertMatrix: [
        {
          matchingUrlPattern: `^${base}/$`,
          assertions: budget({ score: 0.9, paint: 2800, script: 195_000, total: 410_000 }),
        },
        {
          // Articles carry images, so they get more room. This matches any other URL, even after a
          // redirect, because a page that matches nothing would pass unchecked.
          matchingUrlPattern: `^(?!${base}/$)`,
          assertions: budget({ score: 0.75, paint: 5000, script: 195_000, total: 1_400_000 }),
        },
      ],
    },
    upload: { target: "filesystem", outputDir: ".lighthouseci" },
  },
};
