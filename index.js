const colord = require("colord");

function calculateHarmonies(hsl, format) {
  const rules = {
    complementary: [(hsl.h + 180) % 360],
    analogous: [(hsl.h + 30) % 360, (hsl.h - 30 + 360) % 360],
    triadic: [(hsl.h + 120) % 360, (hsl.h + 240) % 360],
    monochromatic: [
        { ...hsl, l: Math.min(hsl.l + 20, 100) }, 
        { ...hsl, l: Math.max(hsl.l - 20, 0) }
    ]
  };
  const results = {};
  for (const [type, values] of Object.entries(rules)) {
    results[type] = values.map(val => {
        const targetHsl = typeof val === 'number' ? { ...hsl, h: val } : val;
        return convert.fromHsl(targetHsl, format);
    });
  }
  return results;
}

const convertFromHsl = (hsl, format) => {
    if (format === 'HSL') return `hsl(${h}, ${s}%, ${l}%)`;
    if (format === 'RGB') return colord(hsl).toRgbString();
    if (format === 'HEX') return colord(hsl).toHslString();
    return `hsl(${h}, ${s}%, ${l}%)`;
}

function getOneMatch(color, format) {
  return calculateHarmonies(colord(color).toHsl(), format);
}

function getMatch(colors, format) {
  const combinedResults = { complementary: [], analogous: [], triadic: [], monochromatic: [] };
  colors.forEach(c => {
    const res = getOneMatch(c, format);
    for (const key in res) combinedResults[key].push(...res[key]);
  });
  return combinedResults;
}

module.exports = { getOneMatch, getMatch };