import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: '裁决者 · 创业真相',
    template: '%s | 裁决者 · 创业真相',
  },
  description: 'AI驱动的创业项目十维度铁血评估系统，从市场到心理韧性，用数据审判创业真相。',
  keywords: [
    '创业评估',
    'AI评估',
    '创业风险',
    '投资决策',
    '创业评分',
    '裁决者',
    '十维度评估',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="dark">
      <body className="antialiased min-h-screen bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
