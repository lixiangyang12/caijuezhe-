'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Scale, ArrowLeft, AlertTriangle, Lightbulb, Download } from 'lucide-react';

const ReactECharts = dynamic(() => import('echarts-for-react'), { ssr: false });

interface DimensionScore {
  name: string;
  score: number;
  verdict: string;
}

interface EvaluationData {
  id: string;
  project_id: string;
  model_used: string;
  dimension_scores: DimensionScore[];
  overall_score: string;
  verdict_level: string;
  verdict_text: string;
  detailed_report: string;
  created_at: string;
}

interface ParsedResult {
  dimensions: DimensionScore[];
  overall_score: number;
  verdict_level: string;
  verdict_title: string;
  verdict_text: string;
  fatal_risks: string[];
  action_advice: string;
}

const verdictConfig: Record<string, { title: string; color: string; bg: string; glow: string }> = {
  S: { title: '天选之子', color: 'text-yellow-400', bg: 'bg-yellow-400/10 border-yellow-400/30', glow: 'glow-gold' },
  A: { title: '值得下注', color: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/30', glow: '' },
  B: { title: '谨慎乐观', color: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/30', glow: '' },
  C: { title: '前路凶险', color: 'text-orange-400', bg: 'bg-orange-400/10 border-orange-400/30', glow: '' },
  D: { title: '死刑宣判', color: 'text-red-400', bg: 'bg-red-400/10 border-red-400/30', glow: 'glow-doom' },
};

const modelNames: Record<string, string> = {
  'glm-5-0-260211': 'GLM-5 旗舰版',
  'glm-4-7-251222': 'GLM-4.7',
  'deepseek-r1-250528': 'DeepSeek R1',
  'deepseek-v3-2-251201': 'DeepSeek V3.2',
  'doubao-seed-2-0-pro-260215': '豆包 Seed 2.0 Pro',
  'doubao-seed-2-0-lite-260215': '豆包 Seed 2.0 Lite',
  'kimi-k2-5-260127': 'Kimi K2.5',
  'qwen-3-5-plus-260215': 'Qwen3.5 Plus',
  'minimax-m2-5-260212': 'MiniMax M2.5',
};

export default function ReportPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const projectId = params.id as string;
  const evalId = searchParams.get('eval_id');

  const [evaluation, setEvaluation] = useState<EvaluationData | null>(null);
  const [parsedResult, setParsedResult] = useState<ParsedResult | null>(null);
  const [loading, setLoading] = useState(true);
  const reportRef = useRef<HTMLDivElement>(null);

  const fetchEvaluation = useCallback(async () => {
    if (!evalId) return;
    try {
      const res = await fetch(`/api/evaluations/${evalId}`);
      const json = await res.json();
      if (json.data) {
        setEvaluation(json.data);
        // Parse detailed_report for full result
        try {
          const jsonMatch = json.data.detailed_report?.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            setParsedResult(parsed);
          }
        } catch {
          // Use dimension_scores from DB
          if (json.data.dimension_scores) {
            const scores = Array.isArray(json.data.dimension_scores) ? json.data.dimension_scores : [];
            const overallScore = parseFloat(json.data.overall_score) || 0;
            let verdictLevel = 'C';
            if (overallScore >= 85) verdictLevel = 'S';
            else if (overallScore >= 70) verdictLevel = 'A';
            else if (overallScore >= 55) verdictLevel = 'B';
            else if (overallScore >= 40) verdictLevel = 'C';
            else verdictLevel = 'D';

            const titles: Record<string, string> = {
              S: '天选之子', A: '值得下注', B: '谨慎乐观', C: '前路凶险', D: '死刑宣判',
            };

            setParsedResult({
              dimensions: scores,
              overall_score: overallScore,
              verdict_level: json.data.verdict_level || verdictLevel,
              verdict_title: titles[json.data.verdict_level || verdictLevel] || '谨慎乐观',
              verdict_text: json.data.verdict_text || '',
              fatal_risks: [],
              action_advice: '',
            });
          }
        }
      }
    } catch {
      // handle
    } finally {
      setLoading(false);
    }
  }, [evalId]);

  useEffect(() => {
    fetchEvaluation();
  }, [fetchEvaluation]);

  const getRadarOption = () => {
    if (!parsedResult?.dimensions) return {};
    const dims = parsedResult.dimensions;
    return {
      color: ['#D4A843'],
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(15,15,30,0.9)',
        borderColor: 'rgba(212,168,67,0.3)',
        textStyle: { color: '#e0e0e0' },
      },
      radar: {
        indicator: dims.map((d: DimensionScore) => ({
          name: d.name,
          max: 100,
        })),
        shape: 'polygon',
        splitNumber: 5,
        axisName: {
          color: '#888',
          fontSize: 11,
        },
        splitLine: {
          lineStyle: { color: 'rgba(255,255,255,0.05)' },
        },
        splitArea: {
          areaStyle: { color: ['rgba(212,168,67,0.02)', 'rgba(212,168,67,0.04)'] },
        },
        axisLine: {
          lineStyle: { color: 'rgba(255,255,255,0.08)' },
        },
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: dims.map((d: DimensionScore) => d.score),
              name: '评分',
              areaStyle: {
                color: 'rgba(212,168,67,0.15)',
              },
              lineStyle: {
                color: '#D4A843',
                width: 2,
              },
              itemStyle: {
                color: '#D4A843',
              },
            },
          ],
        },
      ],
    };
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-yellow-400';
    if (score >= 70) return 'text-emerald-400';
    if (score >= 55) return 'text-blue-400';
    if (score >= 40) return 'text-orange-400';
    return 'text-red-400';
  };

  const getScoreBarColor = (score: number) => {
    if (score >= 85) return 'bg-yellow-400';
    if (score >= 70) return 'bg-emerald-400';
    if (score >= 55) return 'bg-blue-400';
    if (score >= 40) return 'bg-orange-400';
    return 'bg-red-400';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Scale className="h-12 w-12 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">正在加载裁决报告...</p>
        </div>
      </div>
    );
  }

  if (!evaluation || !parsedResult) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">评估报告不存在</h2>
          <Link href={`/projects/${projectId}`}>
            <Button variant="ghost">返回项目详情</Button>
          </Link>
        </div>
      </div>
    );
  }

  const config = verdictConfig[parsedResult.verdict_level] || verdictConfig.C;
  const overallScore = Math.round(parsedResult.overall_score);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Scale className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold text-gradient-gold">裁决者</span>
          </Link>
          <Link href={`/projects/${projectId}`}>
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              <ArrowLeft className="mr-1 h-4 w-4" />
              返回项目
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8" ref={reportRef}>
        {/* Verdict Header */}
        <div className={`relative rounded-2xl border p-8 mb-8 text-center ${config.bg} ${config.glow}`}>
          <div className="absolute top-4 right-4">
            <Badge variant="outline" className="text-xs text-muted-foreground">
              {modelNames[evaluation.model_used] || evaluation.model_used}
            </Badge>
          </div>
          <div className={`text-8xl font-black ${config.color} animate-pulse-verdict mb-2`}>
            {parsedResult.verdict_level}
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">{config.title}</h1>
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className={`text-5xl font-black ${config.color}`}>{overallScore}</div>
            <div className="text-muted-foreground text-lg">/ 100</div>
          </div>
          {/* Score ring */}
          <div className="flex justify-center mb-6">
            <svg width="120" height="120" className="transform -rotate-90">
              <circle cx="60" cy="60" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
              <circle
                cx="60" cy="60" r="45" fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${(overallScore / 100) * 283} 283`}
                className={`${config.color} animate-score-reveal`}
              />
            </svg>
          </div>
          <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed text-lg">
            {parsedResult.verdict_text}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Radar Chart */}
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">十维度雷达图</CardTitle>
              <CardDescription>各维度评分可视化</CardDescription>
            </CardHeader>
            <CardContent>
              <ReactECharts
                option={getRadarOption()}
                style={{ height: '400px', width: '100%' }}
                opts={{ renderer: 'canvas' }}
              />
            </CardContent>
          </Card>

          {/* Dimension Scores */}
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">维度评分明细</CardTitle>
              <CardDescription>各维度得分与判词</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 max-h-[460px] overflow-y-auto pr-2">
              {parsedResult.dimensions.map((dim: DimensionScore, idx: number) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{dim.name}</span>
                    <span className={`text-sm font-bold ${getScoreColor(dim.score)}`}>{dim.score}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                    <div
                      className={`h-full rounded-full ${getScoreBarColor(dim.score)} transition-all duration-1000`}
                      style={{ width: `${dim.score}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{dim.verdict}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Fatal Risks */}
        {parsedResult.fatal_risks && parsedResult.fatal_risks.length > 0 && (
          <Card className="bg-card/50 border-red-400/20 mb-6">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-400" />
                致命风险预警
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {parsedResult.fatal_risks.map((risk: string, idx: number) => (
                  <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-red-400/5 border border-red-400/10">
                    <span className="text-red-400 font-bold text-sm mt-0.5">#{idx + 1}</span>
                    <p className="text-sm text-foreground">{risk}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Advice */}
        {parsedResult.action_advice && (
          <Card className="bg-card/50 border-primary/20 mb-6">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-primary" />
                行动建议
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {parsedResult.action_advice}
              </p>
            </CardContent>
          </Card>
        )}

        <Separator className="my-8 bg-border/50" />

        {/* Footer */}
        <div className="flex items-center justify-between text-sm text-muted-foreground pb-8">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-primary" />
            <span>裁决者 · 创业真相</span>
          </div>
          <div>
            评估时间：{new Date(evaluation.created_at).toLocaleString('zh-CN')} | 模型：{modelNames[evaluation.model_used] || evaluation.model_used}
          </div>
        </div>
      </main>
    </div>
  );
}
