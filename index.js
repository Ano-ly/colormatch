const colord = require("colord").colord;

const convertFromHsl = (hsl, format = 'hsl') => { 
    const {h, s, l} = hsl;
    const f = format.toLowerCase();
    
    if (f === 'hsl') return `hsl(${h}, ${s}%, ${l}%)`;
    if (f === 'rgb') return colord(hsl).toRgbString();
    if (f === 'hex') return colord(hsl).toHex();
    
    throw new Error("Invalid format. Use 'hsl', 'rgb', or 'hex'.");
}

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
        return convertFromHsl(targetHsl, format);
    });
  }
  return results;
}

function getOneMatch(color, format) {
  const colorInstance = colord(color);
  if (!colorInstance.isValid()) {
    throw new Error(`'${color}' is not a valid color format.`);
  }

  return calculateHarmonies(colorInstance.toHsl(), format);
}

function getMatch(colors, format) {
  if (!Array.isArray(colors)) {
    throw new Error("The first argument must be an array of color strings.");
  }

  const combinedResults = { complementary: [], analogous: [], triadic: [], monochromatic: [] };
  colors.forEach(c => {
    const res = getOneMatch(c, format);
    for (const key in res) combinedResults[key].push(...res[key]);
  });
  return combinedResults;
}

module.exports = { getOneMatch, getMatch };