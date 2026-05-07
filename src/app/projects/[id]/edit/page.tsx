'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Scale, ArrowLeft, Loader2, Save } from 'lucide-react';

const industries = [
  '人工智能', '企业服务', '金融科技', '医疗健康', '教育科技',
  '电商零售', '社交娱乐', '游戏', '网络安全', '物联网',
  '新能源', '生物科技', '航空航天', '餐饮食品', '房地产科技',
  '农业科技', '物流运输', '文旅出行', 'SaaS', '其他',
];

const stages = [
  { value: 'idea', label: '创意期' },
  { value: 'mvp', label: 'MVP阶段' },
  { value: 'seed', label: '种子轮' },
  { value: 'angel', label: '天使轮' },
  { value: 'series_a', label: 'A轮' },
  { value: 'series_b', label: 'B轮' },
  { value: 'series_c', label: 'C轮及以上' },
  { value: 'growth', label: '成长期' },
  { value: 'mature', label: '成熟期' },
];

interface ProjectForm {
  name: string;
  description: string;
  industry: string;
  stage: string;
  team_info: string;
  business_model: string;
  competitive_advantage: string;
  financial_info: string;
  target_market: string;
}

export default function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [originalName, setOriginalName] = useState('');

  const [form, setForm] = useState<ProjectForm>({
    name: '',
    description: '',
    industry: '',
    stage: '',
    team_info: '',
    business_model: '',
    competitive_advantage: '',
    financial_info: '',
    target_market: '',
  });

  useEffect(() => {
    async function fetchProject() {
      try {
        const res = await fetch(`/api/projects/${id}`);
        const json = await res.json();
        if (json.data) {
          const p = json.data;
          setOriginalName(p.name || '');
          setForm({
            name: p.name || '',
            description: p.description || '',
            industry: p.industry || '',
            stage: p.stage || '',
            team_info: p.team_info || '',
            business_model: p.business_model || '',
            competitive_advantage: p.competitive_advantage || '',
            financial_info: p.financial_info || '',
            target_market: p.target_market || '',
          });
        }
      } catch {
        // handle
      } finally {
        setLoading(false);
      }
    }
    fetchProject();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.description.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.data?.id) {
        router.push(`/projects/${json.data.id}`);
      }
    } catch {
      // handle error
    } finally {
      setSubmitting(false);
    }
  };

  const updateField = (field: keyof ProjectForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Scale className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold text-gradient-gold">裁决者</span>
          </Link>
          <Link href={`/projects/${id}`}>
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              <ArrowLeft className="mr-1 h-4 w-4" />
              返回详情
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">编辑项目</h1>
          <p className="text-muted-foreground mt-2">
            修改「{originalName}」的信息，更新后可重新发起审判
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">基本信息</CardTitle>
              <CardDescription>项目核心信息，标记 * 的为必填项</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">项目名称 *</Label>
                <Input
                  id="name"
                  placeholder="例如：AI驱动的法律咨询平台"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  required
                  className="bg-secondary/50 border-border/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">项目描述 *</Label>
                <Textarea
                  id="description"
                  placeholder="详细描述你的项目做什么、解决什么问题、为谁创造价值..."
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  required
                  rows={5}
                  className="bg-secondary/50 border-border/50"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="industry">行业领域</Label>
                  <Select value={form.industry} onValueChange={(v) => updateField('industry', v)}>
                    <SelectTrigger className="bg-secondary/50 border-border/50">
                      <SelectValue placeholder="选择行业" />
                    </SelectTrigger>
                    <SelectContent>
                      {industries.map((ind) => (
                        <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stage">发展阶段</Label>
                  <Select value={form.stage} onValueChange={(v) => updateField('stage', v)}>
                    <SelectTrigger className="bg-secondary/50 border-border/50">
                      <SelectValue placeholder="选择阶段" />
                    </SelectTrigger>
                    <SelectContent>
                      {stages.map((s) => (
                        <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Team Info */}
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">团队信息</CardTitle>
              <CardDescription>创始团队背景、经验和分工</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="描述核心团队成员的背景、经验和当前分工。例如：CEO-10年互联网产品经验，CTO-前阿里P8技术专家..."
                value={form.team_info}
                onChange={(e) => updateField('team_info', e.target.value)}
                rows={4}
                className="bg-secondary/50 border-border/50"
              />
            </CardContent>
          </Card>

          {/* Business Model */}
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">商业模式</CardTitle>
              <CardDescription>盈利路径、收入结构和客户获取策略</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="描述你的商业模式：如何赚钱？收费方式？目标客户的付费意愿？客单价和复购率预期..."
                value={form.business_model}
                onChange={(e) => updateField('business_model', e.target.value)}
                rows={4}
                className="bg-secondary/50 border-border/50"
              />
            </CardContent>
          </Card>

          {/* Competitive Advantage */}
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">竞争优势</CardTitle>
              <CardDescription>你的护城河在哪里？</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="描述你的核心竞争优势：技术壁垒、数据壁垒、网络效应、品牌优势、先发优势等..."
                value={form.competitive_advantage}
                onChange={(e) => updateField('competitive_advantage', e.target.value)}
                rows={4}
                className="bg-secondary/50 border-border/50"
              />
            </CardContent>
          </Card>

          {/* Financial & Market */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">财务信息</CardTitle>
                <CardDescription>当前财务状况</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="月收入、月支出、现金流状况、融资历史等..."
                  value={form.financial_info}
                  onChange={(e) => updateField('financial_info', e.target.value)}
                  rows={4}
                  className="bg-secondary/50 border-border/50"
                />
              </CardContent>
            </Card>
            <Card className="bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">目标市场</CardTitle>
                <CardDescription>你的市场有多大？</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="TAM/SAM/SOM估算、目标用户画像、市场增长趋势等..."
                  value={form.target_market}
                  onChange={(e) => updateField('target_market', e.target.value)}
                  rows={4}
                  className="bg-secondary/50 border-border/50"
                />
              </CardContent>
            </Card>
          </div>

          {/* Submit */}
          <div className="flex items-center justify-end gap-4 pt-4">
            <Link href={`/projects/${id}`}>
              <Button variant="ghost" type="button">取消</Button>
            </Link>
            <Button
              type="submit"
              className="bg-primary text-primary-foreground hover:bg-primary/90 min-w-[160px]"
              disabled={submitting || !form.name.trim() || !form.description.trim()}
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  保存中...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  保存修改
                </>
              )}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
