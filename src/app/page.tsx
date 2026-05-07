'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Scale, Shield, Brain, Target, TrendingDown, Zap } from 'lucide-react';

const dimensions = [
  { icon: Target, name: '市场规模与时机', weight: '15%', desc: 'TAM/SAM/SOM测算，时机窗口判定' },
  { icon: Brain, name: '创始团队', weight: '15%', desc: '团队完整性、经验匹配度、领导力评估' },
  { icon: Shield, name: '产品与技术壁垒', weight: '12%', desc: '技术护城河、专利布局、差异化程度' },
  { icon: Scale, name: '商业模式', weight: '12%', desc: '盈利路径清晰度、LTV/CAC比率、收入结构' },
  { icon: TrendingDown, name: '竞争格局', weight: '10%', desc: '竞争对手矩阵、进入壁垒、市场份额预测' },
  { icon: Zap, name: '财务健康度', weight: '10%', desc: '现金流状况、烧钱速率、融资能力' },
  { icon: Target, name: '用户与增长', weight: '8%', desc: '用户获取效率、留存曲线、增长飞轮' },
  { icon: Shield, name: '法律与合规风险', weight: '8%', desc: '合规隐患、知识产权、监管趋势' },
  { icon: TrendingDown, name: '致命风险变量', weight: '5%', desc: '关键假设验证、黑天鹅脆弱点' },
  { icon: Brain, name: '心理韧性指数', weight: '5%', desc: '创始人抗压能力、决策偏差、团队凝聚力' },
];

const verdictLevels = [
  { level: 'S', title: '天选之子', range: '85-100', color: 'text-gradient-gold' },
  { level: 'A', title: '值得下注', range: '70-84', color: 'text-emerald-400' },
  { level: 'B', title: '谨慎乐观', range: '55-69', color: 'text-blue-400' },
  { level: 'C', title: '前路凶险', range: '40-54', color: 'text-orange-400' },
  { level: 'D', title: '死刑宣判', range: '0-39', color: 'text-gradient-doom' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Scale className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold text-gradient-gold">裁决者</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/projects">
              <Button variant="ghost" className="text-muted-foreground hover:text-foreground">
                项目列表
              </Button>
            </Link>
            <Link href="/projects/new">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                开始审判
                <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-30" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px]" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary text-sm mb-8">
            <Scale className="h-3.5 w-3.5" />
            AI驱动的创业评估系统
          </div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
            <span className="text-gradient-gold">裁决者</span>
            <span className="text-muted-foreground mx-3">·</span>
            <span className="text-foreground">创业真相</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            十维度铁血评估，从市场规模到心理韧性，用AI审判每一个创业项目的生死存亡。
            不听故事，只看数据。
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/projects/new">
              <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 text-lg px-8 h-12 glow-gold">
                提交项目审判
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/projects">
              <Button size="lg" variant="outline" className="text-lg px-8 h-12 border-border">
                查看历史审判
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Verdict Levels */}
      <section className="py-20 border-t border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">铁血判决等级</h2>
            <p className="text-muted-foreground text-lg">综合十维度评分，给出最终裁决</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {verdictLevels.map((v) => (
              <div
                key={v.level}
                className="relative group p-6 rounded-xl border border-border/50 bg-card/50 hover:bg-card hover:border-primary/30 transition-all duration-300 text-center"
              >
                <div className={`text-5xl font-black mb-2 ${v.color}`}>{v.level}</div>
                <div className="text-lg font-semibold text-foreground mb-1">{v.title}</div>
                <div className="text-sm text-muted-foreground">{v.range}分</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ten Dimensions */}
      <section className="py-20 border-t border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">十维度审判体系</h2>
            <p className="text-muted-foreground text-lg">全方位、无死角地剖析每一个创业项目</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {dimensions.map((d, i) => (
              <div
                key={i}
                className="group p-5 rounded-xl border border-border/50 bg-card/50 hover:bg-card hover:border-primary/30 transition-all duration-300"
              >
                <div className="flex items-center gap-2 mb-3">
                  <d.icon className="h-5 w-5 text-primary" />
                  <span className="text-sm font-semibold text-primary">{d.weight}</span>
                </div>
                <h3 className="font-semibold text-foreground mb-1 text-sm">{d.name}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{d.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 border-t border-border/50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">审判流程</h2>
            <p className="text-muted-foreground text-lg">三步完成铁血审判</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: '提交项目',
                desc: '填写创业项目基本信息、团队资料、商业模式等核心数据，提交审判申请。',
              },
              {
                step: '02',
                title: 'AI审判',
                desc: '大模型对十维度进行深度分析，结合行业数据与市场逻辑，给出结构化评分与判词。',
              },
              {
                step: '03',
                title: '裁决报告',
                desc: '获取完整的评估报告，含雷达图、各维度判词、致命风险预警和行动建议。',
              },
            ].map((item) => (
              <div key={item.step} className="relative p-8 rounded-xl border border-border/50 bg-card/50">
                <div className="text-5xl font-black text-primary/20 mb-4">{item.step}</div>
                <h3 className="text-xl font-bold text-foreground mb-3">{item.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 border-t border-border/50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">
            你的创业项目，<span className="text-gradient-gold">经得起审判吗？</span>
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            不要自欺欺人。让AI告诉你真相。
          </p>
          <Link href="/projects/new">
            <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 text-lg px-10 h-14 glow-gold">
              开始审判
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-primary" />
            <span className="text-sm font-semibold text-gradient-gold">裁决者</span>
            <span className="text-sm text-muted-foreground">· 创业真相</span>
          </div>
          <p className="text-xs text-muted-foreground">AI驱动的创业项目评估系统</p>
        </div>
      </footer>
    </div>
  );
}
