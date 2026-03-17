'use client';

import React, { useState, useEffect } from 'react';
import { ColorWheel } from './ColorWheel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  generateAllHarmonies, 
  getRecommendedHarmony,
  type ColorHarmonyType,
  type HarmonyScheme 
} from '@/lib/colorHarmony';
import { 
  Shuffle, 
  Sparkles, 
  Palette, 
  Lightbulb,
  Check,
  RefreshCw,
  Plus,
  Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';

type SelectionMode = 'free' | 'recommended';

interface ColorPickerProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  className?: string;
}

const harmonyTypeLabels: Record<ColorHarmonyType, string> = {
  complementary: '互补色',
  analogous: '类似色',
  triadic: '三角色',
  splitComplementary: '分裂互补色',
  tetradic: '四角色',
  monochromatic: '单色',
  square: '方形色',
  doubleSplit: '双分裂互补色'
};

// 颜色标签
const colorLabels = ['主色', '辅色', '点缀1', '点缀2', '点缀3', '点缀4', '点缀5', '点缀6'];

export function ColorPicker({ colors, onColorsChange, className }: ColorPickerProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [harmonies, setHarmonies] = useState<HarmonyScheme[]>([]);
  const [selectedHarmony, setSelectedHarmony] = useState<ColorHarmonyType | null>(null);
  const [recommended, setRecommended] = useState<HarmonyScheme | null>(null);
  const [baseColor, setBaseColor] = useState(colors[0] || '#5135FF');

  // 当基础颜色改变时更新 harmonies
  useEffect(() => {
    const allHarmonies = generateAllHarmonies(baseColor);
    setHarmonies(allHarmonies);
    setRecommended(getRecommendedHarmony(baseColor));
  }, [baseColor]);

  // 处理色轮颜色变化
  const handleWheelColorsChange = (newColors: string[]) => {
    onColorsChange(newColors.slice(0, 8)); // 最多8个颜色
  };

  // 处理单个颜色变化（从输入框）
  const handleColorChange = (index: number, newColor: string) => {
    const updatedColors = [...colors];
    updatedColors[index] = newColor.toUpperCase();
    onColorsChange(updatedColors);
  };

  // 添加新颜色
  const addColor = () => {
    if (colors.length < 8) {
      const randomColor = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0').toUpperCase();
      onColorsChange([...colors, randomColor]);
    }
  };

  // 删除颜色
  const removeColor = (index: number) => {
    if (colors.length > 1) {
      const newColors = colors.filter((_, i) => i !== index);
      onColorsChange(newColors);
    }
  };

  // 随机生成所有颜色
  const handleRandomColors = () => {
    const count = colors.length || 4;
    const newColors = Array.from({ length: count }, () => 
      '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0').toUpperCase()
    );
    onColorsChange(newColors);
    setSelectedHarmony(null);
  };

  // 应用配色方案
  const applyHarmony = (harmony: HarmonyScheme) => {
    setSelectedHarmony(harmony.type);
    onColorsChange(harmony.colors.slice(0, 8));
  };

  // 应用推荐方案
  const applyRecommended = () => {
    if (recommended) {
      applyHarmony(recommended);
    }
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* 模式切换 */}
      <div className="flex gap-2 p-1 bg-muted rounded-lg">
        <button
          onClick={() => setMode('free')}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md text-sm font-medium transition-all",
            mode === 'free' 
              ? "bg-card text-foreground shadow-sm" 
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Palette className="w-4 h-4" />
          自由选择
        </button>
        <button
          onClick={() => setMode('recommended')}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md text-sm font-medium transition-all",
            mode === 'recommended' 
              ? "bg-card text-foreground shadow-sm" 
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Sparkles className="w-4 h-4" />
          推荐选择
        </button>
      </div>

      {/* 自由选择模式 */}
      {mode === 'free' && (
        <div className="space-y-6 animate-fade-in">
          {/* 色轮 - 支持多颜色拖动 */}
          <div className="flex justify-center">
            <ColorWheel
              colors={colors.length > 0 ? colors : ['#5135FF']}
              onColorsChange={handleWheelColorsChange}
              maxColors={8}
              size={280}
            />
          </div>

          {/* 颜色列表管理 */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-muted-foreground">颜色列表</label>
              <span className="text-xs font-mono bg-muted px-2 py-1 rounded-md text-muted-foreground">
                {colors.length}/8
              </span>
            </div>
            
            <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1 custom-scrollbar">
              {colors.map((color, index) => (
                <div key={index} className="flex items-center gap-2 group">
                  <div className="relative flex-shrink-0">
                    <Input
                      type="color"
                      value={color}
                      onChange={(e) => handleColorChange(index, e.target.value)}
                      className="w-10 h-10 p-1 rounded-lg cursor-pointer"
                    />
                  </div>
                  <div className="flex-1">
                    <Input
                      type="text"
                      value={color.toUpperCase()}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) {
                          handleColorChange(index, val);
                        }
                      }}
                      className="font-mono text-sm uppercase h-10"
                      maxLength={7}
                      placeholder="#000000"
                    />
                  </div>
                  <span className="text-xs text-muted-foreground w-12 flex-shrink-0">
                    {colorLabels[index] || `颜色${index + 1}`}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeColor(index)}
                    disabled={colors.length <= 1}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 flex-shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>

            {/* 添加颜色按钮 */}
            {colors.length < 8 && (
              <Button 
                variant="outline" 
                onClick={addColor}
                className="w-full"
                size="sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                添加颜色
              </Button>
            )}
          </div>

          {/* 随机按钮 */}
          <Button 
            variant="outline" 
            onClick={handleRandomColors}
            className="w-full"
          >
            <Shuffle className="w-4 h-4 mr-2" />
            随机颜色
          </Button>
        </div>
      )}

      {/* 推荐选择模式 */}
      {mode === 'recommended' && (
        <div className="space-y-6 animate-fade-in">
          {/* 基础色选择 */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-muted-foreground">选择基础颜色</label>
            <div className="flex gap-3 items-center">
              <div className="relative flex-shrink-0">
                <Input
                  type="color"
                  value={baseColor}
                  onChange={(e) => setBaseColor(e.target.value.toUpperCase())}
                  className="w-14 h-14 p-1 rounded-xl cursor-pointer border-2"
                />
              </div>
              <Input
                type="text"
                value={baseColor.toUpperCase()}
                onChange={(e) => {
                  const val = e.target.value;
                  if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) {
                    setBaseColor(val.toUpperCase());
                  }
                }}
                className="font-mono text-base uppercase flex-1"
                maxLength={7}
              />
            </div>
          </div>

          {/* 智能推荐 */}
          {recommended && (
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-primary" />
                <span className="font-medium text-foreground">智能推荐</span>
                <span className="text-sm text-primary ml-2">{recommended.name}</span>
              </div>
              <p className="text-sm text-muted-foreground">{recommended.description}</p>
              <div className="flex gap-2">
                {recommended.colors.map((color, idx) => (
                  <div
                    key={idx}
                    className="w-10 h-10 rounded-lg shadow-sm border border-border"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
              <Button 
                onClick={applyRecommended}
                className="w-full"
                size="sm"
              >
                <Check className="w-4 h-4 mr-2" />
                应用推荐方案
              </Button>
            </div>
          )}

          {/* 所有配色方案 */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-muted-foreground">所有配色方案</label>
            <div className="grid grid-cols-1 gap-3 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
              {harmonies.map((harmony) => (
                <button
                  key={harmony.type}
                  onClick={() => applyHarmony(harmony)}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-xl border transition-all text-left",
                    selectedHarmony === harmony.type
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50 hover:bg-muted/50"
                  )}
                >
                  {/* 颜色预览 */}
                  <div className="flex -space-x-1">
                    {harmony.colors.slice(0, 4).map((color, idx) => (
                      <div
                        key={idx}
                        className="w-8 h-8 rounded-full border-2 border-background shadow-sm"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                  
                  {/* 方案信息 */}
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-foreground">
                      {harmonyTypeLabels[harmony.type]}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {harmony.description}
                    </div>
                  </div>

                  {/* 选中标记 */}
                  {selectedHarmony === harmony.type && (
                    <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* 随机基础色 */}
          <Button 
            variant="outline" 
            onClick={() => {
              const randomColor = () => '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0').toUpperCase();
              setBaseColor(randomColor());
              setSelectedHarmony(null);
            }}
            className="w-full"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            随机基础色
          </Button>
        </div>
      )}

      {/* 当前颜色预览 */}
      <div className="pt-4 border-t border-border">
        <label className="text-sm font-medium text-muted-foreground mb-3 block">当前颜色组合</label>
        <div className="flex gap-2 flex-wrap">
          {colors.map((color, idx) => (
            <div
              key={idx}
              className="group relative"
            >
              <div
                className="w-10 h-10 rounded-lg shadow-sm border border-border cursor-pointer transition-transform hover:scale-110"
                style={{ backgroundColor: color }}
                title={color}
              />
              <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] font-mono text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                {color}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
