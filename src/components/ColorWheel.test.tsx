import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ColorWheel from './ColorWheel';

// 模拟 Canvas API
const mockGetContext = jest.fn(() => ({
  clearRect: jest.fn(),
  beginPath: jest.fn(),
  arc: jest.fn(),
  closePath: jest.fn(),
  createLinearGradient: jest.fn(() => ({
    addColorStop: jest.fn()
  })),
  fillStyle: '',
  fill: jest.fn(),
  strokeStyle: '',
  lineWidth: 0,
  stroke: jest.fn()
}));

HTMLCanvasElement.prototype.getContext = mockGetContext;

describe('ColorWheel Component', () => {
  const mockColors = ['#5135FF', '#FF5828'];
  const mockOnColorsChange = jest.fn();
  const mockOnModeChange = jest.fn();

  beforeEach(() => {
    mockGetContext.mockClear();
    mockOnColorsChange.mockClear();
    mockOnModeChange.mockClear();
  });

  test('renders ColorWheel component with default props', () => {
    render(
      <ColorWheel
        colors={mockColors}
        onColorsChange={mockOnColorsChange}
        mode="free"
        onModeChange={mockOnModeChange}
      />
    );

    expect(screen.getByText('自由选择')).toBeInTheDocument();
    expect(screen.getByText('推荐选择')).toBeInTheDocument();
  });

  test('switches between free and recommended modes', () => {
    render(
      <ColorWheel
        colors={mockColors}
        onColorsChange={mockOnColorsChange}
        mode="free"
        onModeChange={mockOnModeChange}
      />
    );

    fireEvent.click(screen.getByText('推荐选择'));
    expect(mockOnModeChange).toHaveBeenCalledWith('recommended');

    fireEvent.click(screen.getByText('自由选择'));
    expect(mockOnModeChange).toHaveBeenCalledWith('free');
  });

  test('displays color inputs for each color', () => {
    render(
      <ColorWheel
        colors={mockColors}
        onColorsChange={mockOnColorsChange}
        mode="free"
        onModeChange={mockOnModeChange}
      />
    );

    const colorInputs = screen.getAllByDisplayValue(/^#[0-9A-F]{6}$/);
    expect(colorInputs).toHaveLength(2);
    expect(colorInputs[0]).toHaveDisplayValue('#5135FF');
    expect(colorInputs[1]).toHaveDisplayValue('#FF5828');
  });

  test('updates colors when input values change', () => {
    render(
      <ColorWheel
        colors={mockColors}
        onColorsChange={mockOnColorsChange}
        mode="free"
        onModeChange={mockOnModeChange}
      />
    );

    const colorInputs = screen.getAllByDisplayValue(/^#[0-9A-F]{6}$/);
    fireEvent.change(colorInputs[0], { target: { value: '#FF0000' } });

    expect(mockOnColorsChange).toHaveBeenCalledWith(['#FF0000', '#FF5828']);
  });

  test('initializes with at least two colors', () => {
    render(
      <ColorWheel
        colors={[]}
        onColorsChange={mockOnColorsChange}
        mode="free"
        onModeChange={mockOnModeChange}
      />
    );

    expect(mockOnColorsChange).toHaveBeenCalledWith(['#5135FF', '#FF5828']);
  });
});

// 测试色彩推荐算法
const calculateColorHarmony = (color1: string, color2: string): number => {
  // 简化的色彩和谐度计算，用于测试
  const hexToHsl = (hex: string) => {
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
    let h = 0, s = 0, l = (max + min) / 2;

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

    return { h: h * 360, s: s * 100, l: l * 100 };
  };

  const c1 = hexToHsl(color1);
  const c2 = hexToHsl(color2);
  
  const hueDiff = Math.abs(c1.h - c2.h);
  const normalizedHueDiff = Math.min(hueDiff, 360 - hueDiff);
  
  const idealHarmonies = [0, 60, 90, 120, 180, 240, 270, 300];
  let harmonyScore = 0;
  
  for (const ideal of idealHarmonies) {
    harmonyScore = Math.max(harmonyScore, 100 - Math.abs(normalizedHueDiff - ideal));
  }
  
  const satDiff = Math.abs(c1.s - c2.s);
  const lightDiff = Math.abs(c1.l - c2.l);
  const balanceScore = 100 - (satDiff + lightDiff) / 2;
  
  return (harmonyScore * 0.7) + (balanceScore * 0.3);
};

describe('Color Harmony Algorithm', () => {
  test('calculates harmony score for complementary colors', () => {
    const score = calculateColorHarmony('#FF0000', '#00FFFF'); // 互补色
    expect(score).toBeGreaterThan(80);
  });

  test('calculates harmony score for analogous colors', () => {
    const score = calculateColorHarmony('#FF0000', '#FF8000'); // 类似色
    expect(score).toBeGreaterThan(70);
  });

  test('calculates harmony score for triadic colors', () => {
    const score = calculateColorHarmony('#FF0000', '#00FF00'); // 三角色
    expect(score).toBeGreaterThan(75);
  });
});