import React, { useState, useRef, useEffect } from 'react';

interface ColorWheelProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  mode: 'free' | 'recommended';
  onModeChange: (mode: 'free' | 'recommended') => void;
}

interface Color {
  h: number;
  s: number;
  l: number;
}

const ColorWheel: React.FC<ColorWheelProps> = ({
  colors,
  onColorsChange,
  mode,
  onModeChange
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // HSL转HEX
  const hslToHex = (h: number, s: number, l: number): string => {
    s /= 100;
    l /= 100;
    const k = (n: number) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return `#${[f(0), f(8), f(4)].map(x => {
      const hex = Math.round(x * 255).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    }).join('')}`;
  };

  // 绘制颜色点
  const drawColorPoint = (ctx: CanvasRenderingContext2D, x: number, y: number, isSelected: boolean) => {
    ctx.beginPath();
    ctx.arc(x, y, isSelected ? 8 : 6, 0, 2 * Math.PI);
    ctx.fillStyle = isSelected ? 'white' : 'rgba(255, 255, 255, 0.8)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  };

  // 初始化颜色数组，确保至少有两个颜色
  useEffect(() => {
    if (colors.length < 2) {
      onColorsChange(['#5135FF', '#FF5828']);
    }
  }, [colors.length, onColorsChange]);

  // 绘制色轮
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(centerX, centerY) - 10;



    // 颜色转换为位置
    const colorToPosition = (color: string) => {
      const { h, s } = hexToHsl(color);
      const angle = (h * Math.PI) / 180;
      const distance = radius * (s / 100);
      
      return {
        x: centerX + distance * Math.cos(angle),
        y: centerY + distance * Math.sin(angle)
      };
    };

    // 清除画布
    ctx.clearRect(0, 0, width, height);

    // 绘制色轮
    for (let angle = 0; angle < 360; angle++) {
      const startAngle = (angle * Math.PI) / 180;
      const endAngle = ((angle + 1) * Math.PI) / 180;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();

      const gradient = ctx.createLinearGradient(
        centerX, centerY,
        centerX + radius * Math.cos(startAngle),
        centerY + radius * Math.sin(startAngle)
      );
      gradient.addColorStop(0, 'white');
      gradient.addColorStop(1, `hsl(${angle}, 100%, 50%)`);

      ctx.fillStyle = gradient;
      ctx.fill();
    }

    // 绘制中心白色区域
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * 0.3, 0, 2 * Math.PI);
    ctx.fillStyle = 'white';
    ctx.fill();

    // 绘制选中的颜色点
    colors.forEach((color, index) => {
      const { x, y } = colorToPosition(color);
      drawColorPoint(ctx, x, y, index === selectedIndex);
    });
  }, [colors, selectedIndex]);



  // HEX转HSL
  const hexToHsl = (hex: string): Color => {
    let r = 0, g = 0, b = 0;
    if (hex.length === 4) {
      r = parseInt(hex[1] + hex[1], 16);
      g = parseInt(hex[2] + hex[2], 16);
      b = parseInt(hex[3] + hex[3], 16);
    } else if (hex.length === 7) {
      r = parseInt(hex[1] + hex[2], 16);
      g = parseInt(hex[3] + hex[4], 16);
      b = parseInt(hex[5] + hex[6], 16);
    }

    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }

    return {
      h: h * 360,
      s: s * 100,
      l: l * 100
    };
  };

  // 颜色转换为位置
  const colorToPosition = (color: string, centerX: number, centerY: number, radius: number) => {
    const { h, s } = hexToHsl(color);
    const angle = (h * Math.PI) / 180;
    const distance = radius * (s / 100);
    
    return {
      x: centerX + distance * Math.cos(angle),
      y: centerY + distance * Math.sin(angle)
    };
  };

  // 位置转换为颜色
  const positionToColor = (x: number, y: number, centerX: number, centerY: number, radius: number) => {
    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.min(Math.sqrt(dx * dx + dy * dy), radius);
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    const h = (angle + 360) % 360;
    const s = (distance / radius) * 100;
    const l = 50;

    return hslToHex(h, s, l);
  };

  // 处理鼠标按下
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    // 检查是否点击了已有的颜色点
    let clickedIndex = null;
    for (let i = 0; i < colors.length; i++) {
      const { x: colorX, y: colorY } = colorToPosition(colors[i], centerX, centerY, radius);
      const distance = Math.sqrt((x - colorX) ** 2 + (y - colorY) ** 2);
      if (distance <= 8) {
        clickedIndex = i;
        break;
      }
    }

    if (clickedIndex !== null) {
      setSelectedIndex(clickedIndex);
      setIsDragging(true);
    } else if (mode === 'free' && colors.length < 2) {
      // 在自由模式下，如果颜色不足两个，添加新颜色
      const newColor = positionToColor(x, y, centerX, centerY, radius);
      onColorsChange([...colors, newColor]);
      setSelectedIndex(colors.length);
      setIsDragging(true);
    }
  };

  // 处理鼠标移动
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging || selectedIndex === null) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    const newColor = positionToColor(x, y, centerX, centerY, radius);
    const newColors = [...colors];
    newColors[selectedIndex] = newColor;

    if (mode === 'recommended' && selectedIndex === 0) {
      // 在推荐模式下，当修改第一个颜色时，自动生成推荐颜色
      const recommendedColor = generateRecommendedColor(newColor);
      newColors[1] = recommendedColor;
    }

    onColorsChange(newColors);
  };

  // 处理鼠标释放
  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // 生成推荐颜色
  const generateRecommendedColor = (baseColor: string): string => {
    const { h, s, l } = hexToHsl(baseColor);
    
    // 尝试几种常见的颜色搭配方案
    const schemes = [
      (h: number) => (h + 180) % 360, // 互补色
      (h: number) => (h + 120) % 360, // 三角色
      (h: number) => (h + 90) % 360,  // 分裂互补色
      (h: number) => (h + 60) % 360   // 类似色
    ];

    // 选择最佳方案
    let bestColor = '';
    let bestScore = -Infinity;

    for (const scheme of schemes) {
      const newH = scheme(h);
      const newColor = hslToHex(newH, s, l);
      const score = calculateColorHarmony(baseColor, newColor);
      
      if (score > bestScore) {
        bestScore = score;
        bestColor = newColor;
      }
    }

    return bestColor;
  };

  // 计算颜色和谐度
  const calculateColorHarmony = (color1: string, color2: string): number => {
    const c1 = hexToHsl(color1);
    const c2 = hexToHsl(color2);
    
    // 计算色相差异
    const hueDiff = Math.abs(c1.h - c2.h);
    const normalizedHueDiff = Math.min(hueDiff, 360 - hueDiff);
    
    // 计算饱和度和亮度差异
    const satDiff = Math.abs(c1.s - c2.s);
    const lightDiff = Math.abs(c1.l - c2.l);
    
    // 理想的和谐方案
    const idealHarmonies = [0, 60, 90, 120, 180, 240, 270, 300];
    let harmonyScore = 0;
    
    for (const ideal of idealHarmonies) {
      harmonyScore = Math.max(harmonyScore, 100 - Math.abs(normalizedHueDiff - ideal));
    }
    
    // 考虑饱和度和亮度的平衡
    const balanceScore = 100 - (satDiff + lightDiff) / 2;
    
    // 综合评分
    return (harmonyScore * 0.7) + (balanceScore * 0.3);
  };

  return (
    <div className="space-y-4">
      {/* 模式选择 */}
      <div className="flex gap-4">
        <button
          className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${mode === 'free' ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'}`}
          onClick={() => onModeChange('free')}
        >
          自由选择
        </button>
        <button
          className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${mode === 'recommended' ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'}`}
          onClick={() => onModeChange('recommended')}
        >
          推荐选择
        </button>
      </div>

      {/* 色轮 */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={300}
          height={300}
          className="w-full h-auto border border-border rounded-xl cursor-crosshair"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
      </div>

      {/* 颜色预览 */}
      <div className="flex gap-4">
        {colors.map((color, index) => (
          <div key={index} className="flex-1 space-y-2">
            <div className="w-full h-12 rounded-lg" style={{ backgroundColor: color }} />
            <input
              type="text"
              value={color.toUpperCase()}
              onChange={(e) => {
                const newColors = [...colors];
                newColors[index] = e.target.value;
                onColorsChange(newColors);
              }}
              className="w-full px-3 py-2 font-mono text-sm rounded-lg border border-border"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ColorWheel;