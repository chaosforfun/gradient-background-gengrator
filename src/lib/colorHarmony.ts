/**
 * 色彩和谐算法模块
 * 基于色彩理论的经典配色方案
 */

export type ColorHarmonyType = 
  | 'complementary'      // 互补色
  | 'analogous'          // 类似色
  | 'triadic'            // 三角色
  | 'splitComplementary' // 分裂互补色
  | 'tetradic'           // 四角色
  | 'monochromatic'      // 单色
  | 'square'             // 方形色
  | 'doubleSplit';       // 双分裂互补色

export interface HarmonyScheme {
  type: ColorHarmonyType;
  name: string;
  description: string;
  colors: string[];
}

/**
 * 将十六进制颜色转换为HSL
 */
export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  // 移除#前缀
  hex = hex.replace(/^#/, '');
  
  // 解析RGB值
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

/**
 * 将HSL转换为十六进制颜色
 */
export function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;
  
  let r = 0, g = 0, b = 0;
  
  if (h >= 0 && h < 60) {
    r = c; g = x; b = 0;
  } else if (h >= 60 && h < 120) {
    r = x; g = c; b = 0;
  } else if (h >= 120 && h < 180) {
    r = 0; g = c; b = x;
  } else if (h >= 180 && h < 240) {
    r = 0; g = x; b = c;
  } else if (h >= 240 && h < 300) {
    r = x; g = 0; b = c;
  } else if (h >= 300 && h < 360) {
    r = c; g = 0; b = x;
  }
  
  const toHex = (n: number) => {
    const hex = Math.round((n + m) * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

/**
 * 确保色相在0-360范围内
 */
function normalizeHue(h: number): number {
  return ((h % 360) + 360) % 360;
}

/**
 * 生成互补色方案
 * 在色轮上相对的两个颜色
 */
export function generateComplementary(baseColor: string): string[] {
  const { h, s, l } = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex(normalizeHue(h + 180), s, l)
  ];
}

/**
 * 生成类似色方案
 * 色轮上相邻的颜色
 */
export function generateAnalogous(baseColor: string, angle: number = 30): string[] {
  const { h, s, l } = hexToHsl(baseColor);
  return [
    hslToHex(normalizeHue(h - angle), s, l),
    baseColor,
    hslToHex(normalizeHue(h + angle), s, l)
  ];
}

/**
 * 生成三角色方案
 * 色轮上等距的三个颜色
 */
export function generateTriadic(baseColor: string): string[] {
  const { h, s, l } = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex(normalizeHue(h + 120), s, l),
    hslToHex(normalizeHue(h + 240), s, l)
  ];
}

/**
 * 生成分裂互补色方案
 * 基础色 + 互补色两侧的颜色
 */
export function generateSplitComplementary(baseColor: string, splitAngle: number = 30): string[] {
  const { h, s, l } = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex(normalizeHue(h + 180 - splitAngle), s, l),
    hslToHex(normalizeHue(h + 180 + splitAngle), s, l)
  ];
}

/**
 * 生成四角色方案
 * 两组互补色
 */
export function generateTetradic(baseColor: string): string[] {
  const { h, s, l } = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex(normalizeHue(h + 90), s, l),
    hslToHex(normalizeHue(h + 180), s, l),
    hslToHex(normalizeHue(h + 270), s, l)
  ];
}

/**
 * 生成单色方案
 * 同一色相，不同明度和饱和度
 */
export function generateMonochromatic(baseColor: string): string[] {
  const { h, s } = hexToHsl(baseColor);
  return [
    hslToHex(h, s, 25),
    hslToHex(h, s, 50),
    hslToHex(h, s, 75)
  ];
}

/**
 * 生成方形色方案
 * 色轮上等距的四个颜色
 */
export function generateSquare(baseColor: string): string[] {
  const { h, s, l } = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex(normalizeHue(h + 90), s, l),
    hslToHex(normalizeHue(h + 180), s, l),
    hslToHex(normalizeHue(h + 270), s, l)
  ];
}

/**
 * 生成双分裂互补色方案
 * 两组分裂互补色
 */
export function generateDoubleSplit(baseColor: string): string[] {
  const { h, s, l } = hexToHsl(baseColor);
  return [
    hslToHex(normalizeHue(h - 30), s, l),
    baseColor,
    hslToHex(normalizeHue(h + 150), s, l),
    hslToHex(normalizeHue(h + 210), s, l)
  ];
}

/**
 * 根据基础色生成所有配色方案
 */
export function generateAllHarmonies(baseColor: string): HarmonyScheme[] {
  return [
    {
      type: 'complementary',
      name: '互补色',
      description: '色轮上相对的两个颜色，对比强烈',
      colors: generateComplementary(baseColor)
    },
    {
      type: 'analogous',
      name: '类似色',
      description: '色轮上相邻的颜色，和谐统一',
      colors: generateAnalogous(baseColor)
    },
    {
      type: 'triadic',
      name: '三角色',
      description: '色轮上等距的三个颜色，平衡而丰富',
      colors: generateTriadic(baseColor)
    },
    {
      type: 'splitComplementary',
      name: '分裂互补色',
      description: '基础色加互补色两侧的颜色，对比和谐',
      colors: generateSplitComplementary(baseColor)
    },
    {
      type: 'tetradic',
      name: '四角色',
      description: '两组互补色，色彩丰富',
      colors: generateTetradic(baseColor)
    },
    {
      type: 'monochromatic',
      name: '单色',
      description: '同一色相的不同明度，简洁优雅',
      colors: generateMonochromatic(baseColor)
    },
    {
      type: 'square',
      name: '方形色',
      description: '色轮上等距的四个颜色',
      colors: generateSquare(baseColor)
    },
    {
      type: 'doubleSplit',
      name: '双分裂互补色',
      description: '两组分裂互补色，层次丰富',
      colors: generateDoubleSplit(baseColor)
    }
  ];
}

/**
 * 获取最佳推荐配色方案
 * 根据色彩特性智能选择最适合的方案
 */
export function getRecommendedHarmony(baseColor: string): HarmonyScheme {
  const { s, l } = hexToHsl(baseColor);
  
  // 根据饱和度选择推荐方案
  if (s < 20) {
    // 低饱和度推荐单色方案
    return {
      type: 'monochromatic',
      name: '单色',
      description: '低饱和度色彩适合单色方案',
      colors: generateMonochromatic(baseColor)
    };
  }
  
  if (s > 80) {
    // 高饱和度推荐类似色方案
    return {
      type: 'analogous',
      name: '类似色',
      description: '高饱和度色彩适合类似色方案',
      colors: generateAnalogous(baseColor)
    };
  }
  
  // 中等饱和度推荐互补色或三角色
  if (l > 40 && l < 60) {
    return {
      type: 'triadic',
      name: '三角色',
      description: '中等明度适合三角色方案',
      colors: generateTriadic(baseColor)
    };
  }
  
  return {
    type: 'complementary',
    name: '互补色',
    description: '经典的互补色方案',
    colors: generateComplementary(baseColor)
  };
}

/**
 * 计算两种颜色的对比度
 */
export function getContrastRatio(color1: string, color2: string): number {
  const getLuminance = (hex: string) => {
    const rgb = parseInt(hex.slice(1), 16);
    const r = (rgb >> 16) & 0xff;
    const g = (rgb >>  8) & 0xff;
    const b = (rgb >>  0) & 0xff;
    
    const [lr, lg, lb] = [r, g, b].map(c => {
      c /= 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    
    return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
  };
  
  const l1 = getLuminance(color1);
  const l2 = getLuminance(color2);
  
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * 判断颜色是否为深色
 */
export function isDarkColor(hex: string): boolean {
  const rgb = parseInt(hex.slice(1), 16);
  const r = (rgb >> 16) & 0xff;
  const g = (rgb >>  8) & 0xff;
  const b = (rgb >>  0) & 0xff;
  
  // 计算亮度
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness < 128;
}
