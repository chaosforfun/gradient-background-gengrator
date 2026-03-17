'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { hslToHex, hexToHsl } from '@/lib/colorHarmony';
import { cn } from '@/lib/utils';

interface ColorWheelProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  maxColors?: number;
  size?: number;
  className?: string;
}

// 预定义的颜色标签
const colorLabels = ['主色', '辅色', '点缀1', '点缀2', '点缀3', '点缀4', '点缀5', '点缀6'];

// 预定义的颜色指示器样式（用于区分不同颜色点）
const indicatorStyles = [
  { ringColor: '#000000', ringWidth: 3 },
  { ringColor: '#FFFFFF', ringWidth: 3 },
  { ringColor: '#FF0000', ringWidth: 3 },
  { ringColor: '#00FF00', ringWidth: 3 },
  { ringColor: '#0000FF', ringWidth: 3 },
  { ringColor: '#FFFF00', ringWidth: 3 },
  { ringColor: '#FF00FF', ringWidth: 3 },
  { ringColor: '#00FFFF', ringWidth: 3 },
];

export function ColorWheel({
  colors,
  onColorsChange,
  maxColors = 8,
  size = 280,
  className
}: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState<number | null>(null);
  const [hoveredHandle, setHoveredHandle] = useState<number | null>(null);

  // 绘制色轮
  const drawColorWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size / 2 - 20;

    // 清空画布
    ctx.clearRect(0, 0, size, size);

    // 绘制色轮背景
    for (let angle = 0; angle < 360; angle++) {
      const startAngle = ((angle - 1) * Math.PI) / 180;
      const endAngle = (angle * Math.PI) / 180;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();

      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
      const hue = angle;
      gradient.addColorStop(0, '#FFFFFF');
      gradient.addColorStop(0.5, hslToHex(hue, 100, 50));
      gradient.addColorStop(1, '#000000');

      ctx.fillStyle = gradient;
      ctx.fill();
    }

    // 绘制外圈色相环
    const wheelGradient = ctx.createConicGradient(0, centerX, centerY);
    for (let i = 0; i <= 360; i += 10) {
      wheelGradient.addColorStop(i / 360, hslToHex(i, 100, 50));
    }

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 8, 0, Math.PI * 2);
    ctx.lineWidth = 12;
    ctx.strokeStyle = wheelGradient;
    ctx.stroke();

    // 绘制内圈白色背景
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 5, 0, Math.PI * 2);
    ctx.fillStyle = 'white';
    ctx.fill();

    // 重新绘制饱和度和明度渐变
    for (let angle = 0; angle < 360; angle += 2) {
      const startAngle = (angle * Math.PI) / 180;
      const endAngle = ((angle + 2) * Math.PI) / 180;

      const satGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius - 10);
      satGradient.addColorStop(0, '#FFFFFF');
      satGradient.addColorStop(0.7, hslToHex(angle, 100, 50));
      satGradient.addColorStop(1, '#000000');

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius - 10, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = satGradient;
      ctx.fill();
    }
  }, [size]);

  // 将颜色转换为画布坐标
  const colorToPosition = useCallback((color: string) => {
    const { h, s, l } = hexToHsl(color);
    const centerX = size / 2;
    const centerY = size / 2;
    const maxRadius = size / 2 - 30;

    // 计算饱和度和明度对应的位置
    // 饱和度决定距离中心的距离，色相决定角度
    const angleRad = (h * Math.PI) / 180;
    const distance = (s / 100) * maxRadius;

    const x = centerX + Math.cos(angleRad) * distance;
    const y = centerY + Math.sin(angleRad) * distance;

    return { x, y, h, s, l };
  }, [size]);

  // 将画布坐标转换为颜色
  const positionToColor = useCallback((x: number, y: number) => {
    const centerX = size / 2;
    const centerY = size / 2;
    const maxRadius = size / 2 - 30;

    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // 计算角度（色相）
    let angle = Math.atan2(dy, dx) * (180 / Math.PI);
    if (angle < 0) angle += 360;

    // 计算饱和度（距离中心的远近）
    let saturation = Math.min((distance / maxRadius) * 100, 100);
    if (saturation < 5) saturation = 5; // 最小饱和度

    // 明度固定为50%以获得最鲜艳的颜色
    const lightness = 50;

    return hslToHex(Math.round(angle), Math.round(saturation), lightness);
  }, [size]);

  // 获取相对于容器的坐标
  const getRelativePosition = useCallback((clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) return { x: 0, y: 0 };

    const rect = container.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  }, []);

  // 处理拖动开始
  const handleDragStart = useCallback((index: number) => {
    setIsDragging(index);
    setHoveredHandle(index);
  }, []);

  // 处理拖动
  const handleDrag = useCallback((clientX: number, clientY: number) => {
    if (isDragging === null) return;

    const { x, y } = getRelativePosition(clientX, clientY);
    const newColor = positionToColor(x, y);

    // 更新对应索引的颜色
    const newColors = [...colors];
    newColors[isDragging] = newColor;
    onColorsChange(newColors);
  }, [isDragging, colors, positionToColor, getRelativePosition, onColorsChange]);

  // 处理拖动结束
  const handleDragEnd = useCallback(() => {
    setIsDragging(null);
  }, []);

  // 全局鼠标事件（用于拖动时即使鼠标离开组件也能继续拖动）
  useEffect(() => {
    if (isDragging === null) return;

    const handleGlobalMouseMove = (e: MouseEvent) => {
      handleDrag(e.clientX, e.clientY);
    };

    const handleGlobalMouseUp = () => {
      handleDragEnd();
    };

    const handleGlobalTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        handleDrag(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handleGlobalTouchEnd = () => {
      handleDragEnd();
    };

    window.addEventListener('mousemove', handleGlobalMouseMove);
    window.addEventListener('mouseup', handleGlobalMouseUp);
    window.addEventListener('touchmove', handleGlobalTouchMove, { passive: false });
    window.addEventListener('touchend', handleGlobalTouchEnd);

    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      window.removeEventListener('touchmove', handleGlobalTouchMove);
      window.removeEventListener('touchend', handleGlobalTouchEnd);
    };
  }, [isDragging, handleDrag, handleDragEnd]);

  // 初始绘制和重绘
  useEffect(() => {
    drawColorWheel();
  }, [drawColorWheel]);

  // 计算所有颜色的位置
  const colorPositions = colors.map(color => colorToPosition(color));

  return (
    <div ref={containerRef} className={cn("relative select-none", className)} style={{ width: size, height: size }}>
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="cursor-crosshair touch-none"
      />

      {/* 渲染所有颜色指示器 */}
      {colors.map((color, index) => {
        const pos = colorPositions[index];
        const style = indicatorStyles[index % indicatorStyles.length];
        const isHovered = hoveredHandle === index;
        const isDraggingThis = isDragging === index;

        return (
          <div
            key={index}
            className={cn(
              "absolute rounded-full shadow-lg transition-transform duration-150",
              isDraggingThis ? "cursor-grabbing scale-125 z-30" : "cursor-grab hover:scale-110",
              isHovered && !isDraggingThis && "scale-110 z-20"
            )}
            style={{
              left: pos.x - 14,
              top: pos.y - 14,
              width: 28,
              height: 28,
              backgroundColor: color,
              boxShadow: `0 0 0 ${style.ringWidth}px ${style.ringColor}, 0 4px 12px rgba(0,0,0,0.4)`,
              zIndex: isDraggingThis ? 30 : isHovered ? 20 : 10 - index,
              touchAction: 'none',
            }}
            onMouseEnter={() => setHoveredHandle(index)}
            onMouseLeave={() => !isDraggingThis && setHoveredHandle(null)}
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleDragStart(index);
            }}
            onTouchStart={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleDragStart(index);
            }}
          >
            {/* 颜色标签 */}
            <span
              className={cn(
                "absolute -top-7 left-1/2 -translate-x-1/2 text-xs font-medium px-2 py-0.5 rounded shadow-sm whitespace-nowrap transition-opacity pointer-events-none",
                isHovered || isDraggingThis ? "opacity-100" : "opacity-0"
              )}
              style={{
                backgroundColor: 'rgba(255,255,255,0.95)',
                color: '#333',
              }}
            >
              {colorLabels[index] || `颜色${index + 1}`}
            </span>

            {/* 序号标记 */}
            <span
              className="absolute inset-0 flex items-center justify-center text-xs font-bold pointer-events-none"
              style={{
                color: pos.l > 50 ? '#000' : '#fff',
                textShadow: pos.l > 50 ? 'none' : '0 1px 2px rgba(0,0,0,0.5)',
              }}
            >
              {index + 1}
            </span>
          </div>
        );
      })}

      {/* 中心点 */}
      <div
        className="absolute w-2 h-2 bg-white rounded-full shadow-md pointer-events-none"
        style={{
          left: size / 2 - 4,
          top: size / 2 - 4
        }}
      />
    </div>
  );
}
