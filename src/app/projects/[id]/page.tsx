'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Scale, ArrowLeft, Play, Loader2, ExternalLink, Trash2, Pencil } from 'lucide-react';

interface Project {
  id: string;
  name: string;
  description: string;
  industry: string | null;
  stage: string | null;
  team_info: string | null;
  business_model: string | null;
  competitive_advantage: string | null;
  financial_info: string | null;
  target_market: string | null;
  current_status: string;
  created_at: string;
}

interface Evaluation {
  id: string;
  model_used: string;
  overall_score: string;
  verdict_level: string;
  verdict_text: string;
  created_at: string;
}

interface ModelOption {
  id: string;
  name: string;
  provider: string;
  description: string;
  recommended: boolean;
}

const stageMap: Record<string, string> = {
  idea: '创意期', mvp: 'MVP', seed: '种子轮', angel: '天使轮',
  series_a: 'A轮', series_b: 'B轮', series_c: 'C轮+', growth: '成长期', mature: '成熟期',
};

const verdictColors: Record<string, string> = {
  S: 'text-yellow-400 border-yellow-400/50',
  A: 'text-emerald-400 border-emerald-400/50',
  B: 'text-blue-400 border-blue-400/50',
  C: 'text-orange-400 border-orange-400/50',
  D: 'text-red-400 border-red-400/50',
};

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [models, setModels] = useState<ModelOption[]>([]);
  const [selectedModel, setSelectedModel] = useState('glm-5-0-260211');
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [streamContent, setStreamContent] = useState('');
  const [showStreamDialog, setShowStreamDialog] = useState(false);

  const fetchProject = useCallback(async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}`);
      const json = await res.json();
      if (json.data) setProject(json.data);
    } catch {
      // handle
    }
  }, [projectId]);

  const fetchEvaluations = useCallback(async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}/evaluations`);
      const json = await res.json();
      if (json.data) setEvaluations(json.data);
    } catch {
      // handle
    }
  }, [projectId]);

  const fetchModels = useCallback(async () => {
    try {
      const res = await fetch('/api/models');
      const json = await res.json();
      if (json.data) setModels(json.data);
    } catch {
      // handle
    }
  }, []);

  useEffect(() => {
    Promise.all([fetchProject(), fetchEvaluations(), fetchModels()]).finally(() => setLoading(false));
  }, [fetchProject, fetchEvaluations, fetchModels]);

  const handleEvaluate = async () => {
    if (!projectId) return;
    setEvaluating(true);
    setStreamContent('');
    setShowStreamDialog(true);

    try {
      const response = await fetch('/api/evaluate/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_id: projectId, model: selectedModel }),
      });

      if (!response.ok) {
        throw new Error('评估请求失败');
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('无法读取流');

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                setStreamContent((prev) => prev + data.content);
              }
              if (data.done) {
                setEvaluating(false);
                setShowStreamDialog(false);
                fetchProject();
                fetchEvaluations();
                if (data.evaluation_id) {
                  router.push(`/projects/${projectId}/report?eval_id=${data.evaluation_id}`);
                }
              }
              if (data.error) {
                setStreamContent((prev) => prev + `\n\n[错误] ${data.error}`);
              }
            } catch {
              // skip invalid JSON
            }
          }
        }
      }
    } catch {
      setStreamContent('评估请求失败，请重试');
      setEvaluating(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('确认删除此项目？所有相关评估也将被删除。')) return;
    try {
      await fetch(`/api/projects/${projectId}`, { method: 'DELETE' });
      router.push('/projects');
    } catch {
      // handle
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">项目不存在</h2>
          <Link href="/projects">
            <Button variant="ghost">返回项目列表</Button>
          </Link>
        </div>
      </div>
    );
  }

  const infoFields = [
    { label: '行业领域', value: project.industry },
    { label: '发展阶段', value: project.stage ? stageMap[project.stage] || project.stage : null },
    { label: '团队信息', value: project.team_info },
    { label: '商业模式', value: project.business_model },
    { label: '竞争优势', value: project.competitive_advantage },
    { label: '财务信息', value: project.financial_info },
    { label: '目标市场', value: project.target_market },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Scale className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold text-gradient-gold">裁决者</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href={`/projects/${projectId}/edit`}>
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                <Pencil className="h-4 w-4" />
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={handleDelete} className="text-destructive hover:text-destructive">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back */}
        <Link href="/projects">
          <Button variant="ghost" size="sm" className="text-muted-foreground mb-4">
            <ArrowLeft className="mr-1 h-4 w-4" />
            返回列表
          </Button>
        </Link>

        {/* Project Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold">{project.name}</h1>
              <Badge variant={project.current_status === 'evaluated' ? 'outline' : 'secondary'}>
                {project.current_status === 'evaluated' ? '已裁决' : '待审判'}
              </Badge>
            </div>
            <p className="text-muted-foreground mt-1">
              创建于 {new Date(project.created_at).toLocaleDateString('zh-CN')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Project Info */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">项目描述</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{project.description}</p>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {infoFields.filter(f => f.value).map((field) => (
                <Card key={field.label} className="bg-card/50 border-border/50">
                  <CardHeader className="pb-2">
                    <CardDescription>{field.label}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{field.value}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Right: Evaluation Panel */}
          <div className="space-y-6">
            <Card className="bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">发起审判</CardTitle>
                <CardDescription>选择AI模型，对项目进行十维度评估</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">选择模型</label>
                  <Select value={selectedModel} onValueChange={setSelectedModel}>
                    <SelectTrigger className="bg-secondary/50 border-border/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {models.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          <div className="flex items-center gap-2">
                            <span>{m.name}</span>
                            {m.recommended && (
                              <Badge variant="default" className="text-[10px] px-1 py-0">推荐</Badge>
                            )}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {models.find(m => m.id === selectedModel) && (
                    <p className="text-xs text-muted-foreground">
                      {models.find(m => m.id === selectedModel)?.description}
                    </p>
                  )}
                </div>
                <Button
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={handleEvaluate}
                  disabled={evaluating}
                >
                  {evaluating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      审判进行中...
                    </>
                  ) : (
                    <>
                      <Play className="mr-2 h-4 w-4" />
                      开始审判
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* History Evaluations */}
            {evaluations.length > 0 && (
              <Card className="bg-card/50 border-border/50">
                <CardHeader>
                  <CardTitle className="text-lg">历史裁决</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {evaluations.map((ev) => (
                    <Link
                      key={ev.id}
                      href={`/projects/${projectId}/report?eval_id=${ev.id}`}
                      className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:border-primary/30 hover:bg-card transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`text-2xl font-black ${verdictColors[ev.verdict_level] || ''}`}>
                          {ev.verdict_level}
                        </div>
                        <div>
                          <div className="text-sm font-medium">{ev.overall_score}分</div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(ev.created_at).toLocaleDateString('zh-CN')}
                          </div>
                        </div>
                      </div>
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    </Link>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      {/* Stream Dialog */}
      <Dialog open={showStreamDialog} onOpenChange={() => {}}>
        <DialogContent className="max-w-2xl max-h-[80vh] bg-card border-border/50" onInteractOutside={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {evaluating && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
              {evaluating ? '裁决者正在审判...' : '审判完成'}
            </DialogTitle>
            <DialogDescription>AI正在分析你的创业项目，请耐心等待</DialogDescription>
          </DialogHeader>
          <div className="mt-4 p-4 rounded-lg bg-secondary/30 border border-border/50 max-h-[50vh] overflow-y-auto">
            <pre className="text-sm text-muted-foreground whitespace-pre-wrap font-mono">
              {streamContent || '等待AI响应...'}
            </pre>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
