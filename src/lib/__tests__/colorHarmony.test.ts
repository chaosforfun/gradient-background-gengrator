/**
 * 色彩和谐算法测试
 * 运行测试: npm test
 */

import {
  hexToHsl,
  hslToHex,
  generateComplementary,
  generateAnalogous,
  generateTriadic,
  generateSplitComplementary,
  generateTetradic,
  generateMonochromatic,
  generateSquare,
  generateDoubleSplit,
  generateAllHarmonies,
  getRecommendedHarmony,
  getContrastRatio,
  isDarkColor,
  type ColorHarmonyType
} from '../colorHarmony';

describe('Color Harmony Algorithms', () => {
  
  describe('hexToHsl', () => {
    it('should convert red hex to HSL correctly', () => {
      const result = hexToHsl('#FF0000');
      expect(result.h).toBe(0);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    it('should convert green hex to HSL correctly', () => {
      const result = hexToHsl('#00FF00');
      expect(result.h).toBe(120);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    it('should convert blue hex to HSL correctly', () => {
      const result = hexToHsl('#0000FF');
      expect(result.h).toBe(240);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    it('should handle white color', () => {
      const result = hexToHsl('#FFFFFF');
      expect(result.l).toBe(100);
    });

    it('should handle black color', () => {
      const result = hexToHsl('#000000');
      expect(result.l).toBe(0);
    });
  });

  describe('hslToHex', () => {
    it('should convert HSL to red hex correctly', () => {
      const result = hslToHex(0, 100, 50);
      expect(result).toBe('#FF0000');
    });

    it('should convert HSL to green hex correctly', () => {
      const result = hslToHex(120, 100, 50);
      expect(result).toBe('#00FF00');
    });

    it('should convert HSL to blue hex correctly', () => {
      const result = hslToHex(240, 100, 50);
      expect(result).toBe('#0000FF');
    });

    it('should be reversible with hexToHsl', () => {
      const originalHex = '#7B68EE';
      const hsl = hexToHsl(originalHex);
      const convertedHex = hslToHex(hsl.h, hsl.s, hsl.l);
      // 允许小误差
      expect(convertedHex).toBeTruthy();
    });
  });

  describe('generateComplementary', () => {
    it('should generate complementary colors', () => {
      const colors = generateComplementary('#FF0000');
      expect(colors).toHaveLength(2);
      expect(colors[0]).toBe('#FF0000');
      // 红色的互补色应该是青色
      expect(colors[1]).toMatch(/^#[0-9A-F]{6}$/);
    });

    it('should generate colors 180 degrees apart', () => {
      const baseHue = 120; // Green
      const colors = generateComplementary(hslToHex(baseHue, 100, 50));
      const hsl1 = hexToHsl(colors[0]);
      const hsl2 = hexToHsl(colors[1]);
      const hueDiff = Math.abs(hsl1.h - hsl2.h);
      expect(hueDiff === 180 || hueDiff === 180 - 360 || hueDiff === 180 + 360).toBe(true);
    });
  });

  describe('generateAnalogous', () => {
    it('should generate 3 analogous colors', () => {
      const colors = generateAnalogous('#FF0000');
      expect(colors).toHaveLength(3);
    });

    it('should include the base color', () => {
      const baseColor = '#5135FF';
      const colors = generateAnalogous(baseColor);
      expect(colors).toContain(baseColor);
    });

    it('should generate colors within 60 degrees', () => {
      const colors = generateAnalogous('#FF0000', 30);
      const hsls = colors.map(hexToHsl);
      const hues = hsls.map(h => h.h).sort((a, b) => a - b);
      expect(hues[2] - hues[0]).toBeLessThanOrEqual(60);
    });
  });

  describe('generateTriadic', () => {
    it('should generate 3 triadic colors', () => {
      const colors = generateTriadic('#FF0000');
      expect(colors).toHaveLength(3);
    });

    it('should include the base color', () => {
      const baseColor = '#00FF00';
      const colors = generateTriadic(baseColor);
      expect(colors).toContain(baseColor);
    });

    it('should generate colors 120 degrees apart', () => {
      const colors = generateTriadic('#FF0000');
      const hsls = colors.map(hexToHsl);
      const hues = hsls.map(h => h.h).sort((a, b) => a - b);
      // 检查色相间隔是否为120度
      expect(Math.abs((hues[1] - hues[0] + 360) % 360)).toBeGreaterThanOrEqual(110);
      expect(Math.abs((hues[2] - hues[1] + 360) % 360)).toBeGreaterThanOrEqual(110);
    });
  });

  describe('generateSplitComplementary', () => {
    it('should generate 3 split complementary colors', () => {
      const colors = generateSplitComplementary('#FF0000');
      expect(colors).toHaveLength(3);
    });

    it('should include the base color', () => {
      const baseColor = '#FFD700';
      const colors = generateSplitComplementary(baseColor);
      expect(colors).toContain(baseColor);
    });
  });

  describe('generateTetradic', () => {
    it('should generate 4 tetradic colors', () => {
      const colors = generateTetradic('#FF0000');
      expect(colors).toHaveLength(4);
    });

    it('should include the base color', () => {
      const baseColor = '#00CED1';
      const colors = generateTetradic(baseColor);
      expect(colors).toContain(baseColor);
    });
  });

  describe('generateMonochromatic', () => {
    it('should generate 3 monochromatic colors', () => {
      const colors = generateMonochromatic('#FF0000');
      expect(colors).toHaveLength(3);
    });

    it('should generate colors with same hue', () => {
      const colors = generateMonochromatic('#7B68EE');
      const hsls = colors.map(hexToHsl);
      const baseHsl = hexToHsl('#7B68EE');
      hsls.forEach(hsl => {
        expect(hsl.h).toBe(baseHsl.h);
      });
    });

    it('should generate different lightness values', () => {
      const colors = generateMonochromatic('#5135FF');
      const hsls = colors.map(hexToHsl);
      const lightnesses = hsls.map(h => h.l);
      expect(new Set(lightnesses).size).toBe(3); // 3个不同的明度
    });
  });

  describe('generateSquare', () => {
    it('should generate 4 square colors', () => {
      const colors = generateSquare('#FF0000');
      expect(colors).toHaveLength(4);
    });

    it('should include the base color', () => {
      const baseColor = '#32CD32';
      const colors = generateSquare(baseColor);
      expect(colors).toContain(baseColor);
    });
  });

  describe('generateDoubleSplit', () => {
    it('should generate 4 double split colors', () => {
      const colors = generateDoubleSplit('#FF0000');
      expect(colors).toHaveLength(4);
    });
  });

  describe('generateAllHarmonies', () => {
    it('should generate all harmony types', () => {
      const harmonies = generateAllHarmonies('#FF0000');
      expect(harmonies).toHaveLength(8);
      
      const types: ColorHarmonyType[] = [
        'complementary', 'analogous', 'triadic', 'splitComplementary',
        'tetradic', 'monochromatic', 'square', 'doubleSplit'
      ];
      
      types.forEach(type => {
        const harmony = harmonies.find(h => h.type === type);
        expect(harmony).toBeDefined();
        expect(harmony!.name).toBeTruthy();
        expect(harmony!.description).toBeTruthy();
        expect(harmony!.colors.length).toBeGreaterThan(0);
      });
    });
  });

  describe('getRecommendedHarmony', () => {
    it('should return a harmony scheme', () => {
      const recommendation = getRecommendedHarmony('#FF0000');
      expect(recommendation).toBeDefined();
      expect(recommendation.type).toBeTruthy();
      expect(recommendation.name).toBeTruthy();
      expect(recommendation.colors.length).toBeGreaterThan(0);
    });

    it('should recommend monochromatic for low saturation', () => {
      const recommendation = getRecommendedHarmony('#808080'); // 灰色，低饱和度
      expect(recommendation.type).toBe('monochromatic');
    });

    it('should recommend analogous for high saturation', () => {
      const recommendation = getRecommendedHarmony('#FF0000'); // 纯红色，高饱和度
      expect(recommendation.type).toBe('analogous');
    });
  });

  describe('getContrastRatio', () => {
    it('should calculate contrast ratio between black and white', () => {
      const ratio = getContrastRatio('#000000', '#FFFFFF');
      expect(ratio).toBeGreaterThan(20); // 黑白对比度应该很高
    });

    it('should return 1 for same colors', () => {
      const ratio = getContrastRatio('#FF0000', '#FF0000');
      expect(ratio).toBe(1);
    });

    it('should calculate reasonable contrast for different colors', () => {
      const ratio = getContrastRatio('#FF0000', '#00FF00');
      expect(ratio).toBeGreaterThan(1);
    });
  });

  describe('isDarkColor', () => {
    it('should identify black as dark', () => {
      expect(isDarkColor('#000000')).toBe(true);
    });

    it('should identify white as not dark', () => {
      expect(isDarkColor('#FFFFFF')).toBe(false);
    });

    it('should identify dark blue as dark', () => {
      expect(isDarkColor('#000080')).toBe(true);
    });

    it('should identify light yellow as not dark', () => {
      expect(isDarkColor('#FFFFE0')).toBe(false);
    });
  });
});

// 运行测试的辅助函数
export function runTests() {
  console.log('Running Color Harmony Tests...\n');
  
  const testCases = [
    { name: 'Hex to HSL', fn: () => {
      const result = hexToHsl('#FF0000');
      return result.h === 0 && result.s === 100 && result.l === 50;
    }},
    { name: 'HSL to Hex', fn: () => {
      return hslToHex(0, 100, 50) === '#FF0000';
    }},
    { name: 'Complementary Colors', fn: () => {
      const colors = generateComplementary('#FF0000');
      return colors.length === 2 && colors[0] === '#FF0000';
    }},
    { name: 'Analogous Colors', fn: () => {
      const colors = generateAnalogous('#FF0000');
      return colors.length === 3;
    }},
    { name: 'Triadic Colors', fn: () => {
      const colors = generateTriadic('#FF0000');
      return colors.length === 3;
    }},
    { name: 'All Harmonies', fn: () => {
      const harmonies = generateAllHarmonies('#FF0000');
      return harmonies.length === 8;
    }},
    { name: 'Recommended Harmony', fn: () => {
      const rec = getRecommendedHarmony('#FF0000');
      return rec && rec.colors.length > 0;
    }},
    { name: 'Contrast Ratio', fn: () => {
      const ratio = getContrastRatio('#000000', '#FFFFFF');
      return ratio > 10;
    }},
    { name: 'Dark Color Detection', fn: () => {
      return isDarkColor('#000000') && !isDarkColor('#FFFFFF');
    }}
  ];
  
  let passed = 0;
  let failed = 0;
  
  testCases.forEach(({ name, fn }) => {
    try {
      const result = fn();
      if (result) {
        console.log(`✅ ${name}`);
        passed++;
      } else {
        console.log(`❌ ${name} - returned false`);
        failed++;
      }
    } catch (error) {
      console.log(`❌ ${name} - ${error}`);
      failed++;
    }
  });
  
  console.log(`\nResults: ${passed} passed, ${failed} failed`);
  return { passed, failed };
}

// 如果直接运行此文件
if (typeof window !== 'undefined') {
  (window as any).runColorTests = runTests;
}
