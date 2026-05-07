'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Scale, Plus, ArrowRight, Clock, Building2, Loader2 } from 'lucide-react';

interface Project {
  id: string;
  name: string;
  industry: string | null;
  stage: string | null;
  current_status: string;
  created_at: string;
}

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  draft: { label: '待审判', variant: 'secondary' },
  evaluating: { label: '审判中', variant: 'default' },
  evaluated: { label: '已裁决', variant: 'outline' },
};

const stageMap: Record<string, string> = {
  idea: '创意期',
  mvp: 'MVP',
  seed: '种子轮',
  angel: '天使轮',
  series_a: 'A轮',
  series_b: 'B轮',
  series_c: 'C轮+',
  growth: '成长期',
  mature: '成熟期',
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/projects');
      const json = await res.json();
      if (json.data) setProjects(json.data);
    } catch {
      // silently handle
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Scale className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold text-gradient-gold">裁决者</span>
          </Link>
          <Link href="/projects/new">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Plus className="mr-1 h-4 w-4" />
              提交新项目
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">项目列表</h1>
          <p className="text-muted-foreground mt-2">所有已提交的创业项目，等待裁决者的审判</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-20">
            <Scale className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-muted-foreground mb-2">尚无项目</h2>
            <p className="text-muted-foreground mb-6">提交你的第一个创业项目，接受裁决者的审判</p>
            <Link href="/projects/new">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Plus className="mr-1 h-4 w-4" />
                提交项目
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => {
              const status = statusMap[project.current_status] || statusMap.draft;
              return (
                <Card
                  key={project.id}
                  className="bg-card/50 border-border/50 hover:border-primary/30 transition-all duration-300 group"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg group-hover:text-primary transition-colors">
                        {project.name}
                      </CardTitle>
                      <Badge variant={status.variant} className="text-xs">
                        {status.label}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      {project.industry && (
                        <div className="flex items-center gap-2">
                          <Building2 className="h-3.5 w-3.5" />
                          <span>{project.industry}</span>
                        </div>
                      )}
                      {project.stage && (
                        <div className="flex items-center gap-2">
                          <Scale className="h-3.5 w-3.5" />
                          <span>{stageMap[project.stage] || project.stage}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{new Date(project.created_at).toLocaleDateString('zh-CN')}</span>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-border/50">
                      <Link href={`/projects/${project.id}`}>
                        <Button variant="ghost" size="sm" className="w-full text-muted-foreground hover:text-primary">
                          查看详情
                          <ArrowRight className="ml-1 h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
