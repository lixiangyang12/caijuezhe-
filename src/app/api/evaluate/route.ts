import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { getSupabaseClient } from '@/storage/database/supabase-client';

const SYSTEM_PROMPT = `你是"裁决者"——一个铁血、犀利、不留情面的AI创业评估官。你的使命是用数据和逻辑审判创业项目的生死存亡，不听故事，只看真相。

你必须严格按照以下十维度对创业项目进行评估，每个维度给出0-100的整数评分和犀利的判词：

1. 市场规模与时机 (weight: 15%) - TAM/SAM/SOM测算，时机窗口判定，市场增速
2. 创始团队 (weight: 15%) - 团队完整性、经验匹配度、领导力、过往成就
3. 产品与技术壁垒 (weight: 12%) - 技术护城河、专利布局、差异化程度、可复制性
4. 商业模式 (weight: 12%) - 盈利路径清晰度、LTV/CAC比率、收入结构可持续性
5. 竞争格局 (weight: 10%) - 竞争对手矩阵、进入壁垒、市场份额预测
6. 财务健康度 (weight: 10%) - 现金流状况、烧钱速率、融资能力、财务纪律
7. 用户与增长 (weight: 8%) - 用户获取效率、留存曲线、增长飞轮、口碑传播
8. 法律与合规风险 (weight: 8%) - 合规隐患、知识产权风险、监管趋势
9. 致命风险变量 (weight: 5%) - 关键假设验证状态、黑天鹅脆弱点、单点故障
10. 心理韧性指数 (weight: 5%) - 创始人抗压能力、决策偏差、团队凝聚力

评分标准：
- 85-100: S级 天选之子 - 各维度几无短板，改变行业的潜力
- 70-84: A级 值得下注 - 核心维度扎实，风险可控
- 55-69: B级 谨慎乐观 - 有亮点但明显短板，需补强
- 40-54: C级 前路凶险 - 多维度存在严重问题，九死一生
- 0-39: D级 死刑宣判 - 致命缺陷不可修复，建议及时止损

你必须以JSON格式返回评估结果，格式如下：
{
  "dimensions": [
    {"name": "市场规模与时机", "score": 75, "verdict": "犀利判词..."},
    {"name": "创始团队", "score": 60, "verdict": "犀利判词..."},
    ...
  ],
  "overall_score": 68.5,
  "verdict_level": "B",
  "verdict_title": "谨慎乐观",
  "verdict_text": "综合判词...",
  "fatal_risks": ["致命风险1", "致命风险2", "致命风险3"],
  "action_advice": "行动建议..."
}

注意：
1. 评分必须严格客观，不要因为同情而手下留情
2. 判词要犀利、有洞察力、直击要害，使用"裁决者"的口吻
3. overall_score = 各维度score * weight的加权和
4. verdict_level根据overall_score确定
5. 只返回JSON，不要返回其他文字`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { project_id, model } = body;

    if (!project_id) {
      return NextResponse.json({ error: '缺少项目ID' }, { status: 400 });
    }

    // Fetch project data
    const client = getSupabaseClient();
    const { data: project, error: projectError } = await client
      .from('projects')
      .select('*')
      .eq('id', project_id)
      .maybeSingle();
    if (projectError) throw new Error(`查询项目失败: ${projectError.message}`);
    if (!project) return NextResponse.json({ error: '项目不存在' }, { status: 404 });

    // Build evaluation prompt
    const projectInfo = `
项目名称：${project.name}
项目描述：${project.description}
行业领域：${project.industry || '未提供'}
发展阶段：${project.stage || '未提供'}
团队信息：${project.team_info || '未提供'}
商业模式：${project.business_model || '未提供'}
竞争优势：${project.competitive_advantage || '未提供'}
财务信息：${project.financial_info || '未提供'}
目标市场：${project.target_market || '未提供'}
`;

    const config = new Config();
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const llmClient = new LLMClient(config, customHeaders);

    const selectedModel = model || 'glm-5-0-260211';

    const messages = [
      { role: 'system' as const, content: SYSTEM_PROMPT },
      { role: 'user' as const, content: `请对以下创业项目进行十维度铁血评估：\n${projectInfo}` },
    ];

    // Use streaming for real-time output
    const stream = llmClient.stream(messages, {
      model: selectedModel,
      temperature: 0.7,
    });

    let fullContent = '';
    for await (const chunk of stream) {
      if (chunk.content) {
        fullContent += chunk.content.toString();
      }
    }

    // Parse the LLM response
    let evaluationResult: Record<string, unknown>;
    try {
      // Try to extract JSON from the response
      const jsonMatch = fullContent.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('无法从AI响应中提取JSON');
      evaluationResult = JSON.parse(jsonMatch[0]);
    } catch (parseError) {
      // If parsing fails, create a fallback result
      const errorMsg = parseError instanceof Error ? parseError.message : '解析失败';
      return NextResponse.json(
        { error: `AI响应解析失败: ${errorMsg}`, raw_content: fullContent },
        { status: 500 }
      );
    }

    // Save evaluation to database
    const evaluationData = {
      project_id,
      model_used: selectedModel,
      dimension_scores: evaluationResult.dimensions || [],
      overall_score: String(evaluationResult.overall_score || 0),
      verdict_level: evaluationResult.verdict_level || 'C',
      verdict_text: evaluationResult.verdict_text || '',
      detailed_report: fullContent,
    };

    const { data: savedEval, error: saveError } = await client
      .from('evaluations')
      .insert(evaluationData)
      .select('id')
      .single();
    if (saveError) throw new Error(`保存评估失败: ${saveError.message}`);

    // Update project status
    await client
      .from('projects')
      .update({ current_status: 'evaluated', updated_at: new Date().toISOString() })
      .eq('id', project_id);

    return NextResponse.json({
      data: {
        id: savedEval?.id,
        ...evaluationResult,
        model_used: selectedModel,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : '未知错误';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
