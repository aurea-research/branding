import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { strict as assert } from "node:assert";

const tokens = await Bun.file(join(import.meta.dir, "tokens.css")).text();
const color = (token: string) => {
  const value = tokens.match(new RegExp(`--${token}: (#[0-9a-f]{6});`))?.[1];
  assert(value, `Token ausente: ${token}`);
  return value;
};
const [obsidian, ivory, marble, stone, gold] = ["obsidian", "ivory", "marble", "stone", "aureate"].map(color);
const mark = "M1 13 6 3H9L7.5 6H7L3.5 13ZM7 10H10L11.5 7 15 13H12L11.5 12H6Z";
const word = "M1 30H10V28H7L10 21H21L24 28H20V30H33V28H30L18 2H16L4 28H1ZM11 19 15.5 8 20 19ZM36 8H46V10H44V22Q44 28 49 28Q53 28 55 23V10H52V8H62V10H59V28H62V30H55V26Q52 31 46 31Q39 31 39 23V10H36ZM65 8H73V13Q77 7 82 8V13Q76 11 73 17V28H77V30H65V28H69V10H65ZM105 25Q102 31 95 31Q84 31 84 20Q84 8 95 8Q106 8 106 19H89Q89 28 97 28Q101 28 104 24ZM89 17H101Q100 10 95 10Q90 10 89 17ZM109 13Q112 8 119 8Q128 8 128 16V26Q128 29 131 28V30Q126 32 124 27Q120 31 115 31Q108 31 108 25Q108 19 123 18V16Q123 10 118 10Q114 10 112 15ZM123 20Q113 21 113 25Q113 28 117 28Q121 28 123 25Z";
const svg = (width: number, height: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" fill-rule="evenodd">${body}</svg>\n`;
const path = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`;
const save = async (name: string, content: string) => {
  const output = join(import.meta.dir, "assets", name + ".svg");
  await mkdir(join(output, ".."), { recursive: true });
  await writeFile(output, content);
};
const symbol = (ink: string, accent: string) =>
  path(mark, ink) + `<path d="M8 7h2v2H8z" fill="${accent}"/>`;

for (const [variant, ink, accent] of [["positive", obsidian, obsidian], ["negative", ivory, gold], ["mono", ivory, ivory]]) {
  await save(`logos/symbol-${variant}`, svg(16, 16, symbol(ink, accent)));
  await save(`logos/wordmark-${variant}`, svg(132, 34, path(word, ink)));
  await save(`logos/horizontal-${variant}`, svg(176, 36,
    `<g transform="translate(0 2) scale(2)">${symbol(ink, accent)}</g><g transform="translate(44 1)">${path(word, ink)}</g>`));
  await save(`logos/vertical-${variant}`, svg(132, 86,
    `<g transform="translate(48 0) scale(2.25)">${symbol(ink, accent)}</g><g transform="translate(0 50)">${path(word, ink)}</g>`));
}
await save("logos/favicon", svg(16, 16, `<path fill="${obsidian}" d="M0 0h16v16H0z"/>${symbol(ivory, gold)}`));

const width = 105;
const height = 167;
const result = Bun.spawnSync(["magick", join(import.meta.dir, "assets/source/met-248784.jpg"),
  "-resize", `${width}x${height}!`, "-colorspace", "gray", "-depth", "8", "gray:-"]);
assert.equal(result.exitCode, 0, result.stderr.toString());
assert.equal(result.stdout.length, width * height);
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// Hand-traced margins exclude the photograph's pedestal and backdrop.
const edges = [[0, 38, 65], [9, 22, 72], [19, 14, 86], [36, 6, 94], [55, 3, 99],
  [72, 9, 98], [95, 17, 89], [116, 30, 87], [133, 28, 88], [149, 30, 90],
  [161, 43, 78], [166, 53, 70]];
const bands = Array.from({ length: 5 }, () => "");
for (let y = 3; y < height - 2; y++) {
  const next = edges.findIndex(([row]) => row >= y);
  const [start, lo, hi] = edges[next - 1];
  const [end, left, right] = edges[next];
  const weight = (y - start) / (end - start);
  for (let x = Math.ceil(lo + (left - lo) * weight); x < hi + (right - hi) * weight; x++) {
    const seam = 54 + Math.floor((y - 70) / 18) * 5;
    const fragmented = x < seam;
    const value = Math.max(0, (result.stdout[y * width + x] - 38) / 217);
    const threshold = (bayer[(y % 4) * 4 + x % 4] + 0.5) / 16;
    if (value * (fragmented ? 0.74 : 1) < threshold) continue;
    if (fragmented && y % 8 < 2) continue;
    const px = 154 + x * 4 + (fragmented ? -14 - (y % 8 < 4 ? 10 : 0) : 0);
    const py = 20 + y * 4;
    bands[Math.min(4, Math.floor(y / 34))] += `M${px} ${py}h${fragmented ? 3 : 4}v${fragmented ? 2 : 4}h-${fragmented ? 3 : 4}z`;
  }
}
assert(bands.every(band => band.length > 1000));
await save("campaigns/marble", svg(640, 710,
  `<path d="M40 160H607M40 360H607M40 560H607M90 44V666M544 44V666" fill="none" stroke="#45423c" stroke-dasharray="2 6"/>
  ${bands.map((d, i) => path(d, [stone, marble, ivory, marble, stone][i])).join("")}
  <path d="M95 349h12v12H95zM550 554h8v8h-8z" fill="${gold}"/>`));

const cells = (family: string) => {
  let silhouette = "";
  for (let x = 0; x < 62; x++) {
    const rhythm = Math.sin(x * Math.PI / 20);
    for (let y = 0; y < 21; y++) {
      const active = family === "versus" ? [7, 11, 15].includes(y) && (x + y * 3) % 21 < 12
        : family === "lyra" ? Math.abs(y - 10 - 4 * rhythm) < 1.1 || Math.abs(y - 10 + 4 * rhythm) < 0.7
        : (x - 31) ** 2 / 600 + (y - 10) ** 2 / 87 < 1 && (x + y * 2) % 7 > 2;
      if (active) silhouette += `M${x * 5 + 8} ${y * 5 + 8}h4v4h-4z`;
    }
  }
  return silhouette;
};
for (const family of ["versus", "lyra", "epos"]) {
  await save(`models/${family}`, svg(330, 122, path(cells(family), ivory) + path("M163 108h5v5h-5z", gold)));
}

const marbleArt = (await Bun.file(join(import.meta.dir, "assets/campaigns/marble.svg")).text())
  .replace(/^.*?fill-rule="evenodd">/, "").replace(/<\/svg>\n$/, "");
await save("campaigns/social", svg(1200, 630, `
  <path fill="${obsidian}" d="M0 0h1200v630H0z"/>
  <path d="M60 52H1140M60 578H1140M608 52V578" stroke="#514c42" fill="none"/>
  <g transform="translate(60 96) scale(2.4)">${symbol(ivory, gold)}</g>
  <g transform="translate(113 96) scale(1.25)">${path(word, ivory)}</g>
  <g transform="translate(59 285)" fill="${ivory}" font-family="Liberation Serif" font-size="72">
    <text>The art of</text><text y="80" font-style="italic">intelligence.</text>
  </g>
  <g transform="translate(660 63) scale(.72)" fill-rule="evenodd">${marbleArt}</g>`));
const social = join(import.meta.dir, "assets/campaigns/social");
const rendered = Bun.spawnSync(["magick", "-background", obsidian, social + ".svg", "-strip", "PNG24:" + social + ".png"]);
assert.equal(rendered.exitCode, 0, rendered.stderr.toString());

await save("logos/horizontal-animated", svg(176, 36, `
  <style>
    @media (prefers-reduced-motion: no-preference) {
      #mark { animation: register 720ms steps(6, end) both; }
      @keyframes register { from { clip-path: inset(0 55% 0 0); } to { clip-path: inset(0); } }
    }
  </style>
  <g id="mark"><g transform="translate(0 2) scale(2)">${symbol(ivory, gold)}</g></g>
  <g transform="translate(44 1)">${path(word, ivory)}</g>`));

const versusPlate = path(cells("versus"), ivory);
const readmePlates = {
  workdir: `<g transform="translate(590 -113) scale(.61)">${marbleArt}</g>`,
  research: `<g transform="translate(545 44)" opacity=".8">${Array.from({ length: 7 }, (_, row) =>
    `<path d="M${row * 16} ${row * 19}h${296 - row * 11}" stroke="${row === 3 ? gold : stone}" stroke-width="2" stroke-dasharray="${6 + row * 3} 5"/>`).join("")}</g>`,
  training: `<g transform="translate(505 19) scale(1.18)">${versusPlate}</g>`,
  branding: `<g transform="translate(658 12) scale(11.5)">${symbol(ivory, gold)}</g>`,
  models: `<g transform="translate(529 24) scale(.58)">${versusPlate}</g>
    <g transform="translate(674 67) scale(.58)">${path(cells("lyra"), marble)}</g>
    <g transform="translate(570 105) scale(.58)">${path(cells("epos"), stone)}</g>`,
};
for (const [scope, artwork] of Object.entries(readmePlates)) {
  await save(`readme/${scope}`, svg(960, 206, `
    <path d="M0 0h960v206H0z" fill="${obsidian}"/>
    <path d="M29 24h902v158H29zM481 24v158" fill="none" stroke="#514c42"/>
    <g transform="translate(69 72) scale(3.65)">${symbol(ivory, gold)}</g>
    <g transform="translate(146 72) scale(1.82)">${path(word, ivory)}</g>
    <clipPath id="plate"><path d="M482 25h448v156H482z"/></clipPath>
    <g clip-path="url(#plate)">${artwork}</g>
    <path d="M477 99h8v8h-8z" fill="${gold}"/>`));
}
await save("readme/footer", svg(960, 30, `
  <path d="M0 0h960v30H0z" fill="${obsidian}"/>
  <path d="M29 15h416m70 0h416" stroke="#514c42"/>
  <g transform="translate(472 7)">${symbol(ivory, gold)}</g>`));
