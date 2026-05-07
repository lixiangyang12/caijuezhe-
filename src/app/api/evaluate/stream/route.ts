import { NextRequest } from 'next/server';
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
- 85-100: S级 天选之子
- 70-84: A级 值得下注
- 55-69: B级 谨慎乐观
- 40-54: C级 前路凶险
- 0-39: D级 死刑宣判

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

注意：只返回JSON，不要返回其他文字`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { project_id, model } = body;

    if (!project_id) {
      return new Response(JSON.stringify({ error: '缺少项目ID' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Fetch project data
    const supabase = getSupabaseClient();
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('*')
      .eq('id', project_id)
      .maybeSingle();
    if (projectError) throw new Error(`查询项目失败: ${projectError.message}`);
    if (!project) {
      return new Response(JSON.stringify({ error: '项目不存在' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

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

    const selectedModel = model || 'glm-5-0-260211';

    const config = new Config();
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const llmClient = new LLMClient(config, customHeaders);

    const messages = [
      { role: 'system' as const, content: SYSTEM_PROMPT },
      { role: 'user' as const, content: `请对以下创业项目进行十维度铁血评估：\n${projectInfo}` },
    ];

    const stream = llmClient.stream(messages, {
      model: selectedModel,
      temperature: 0.7,
    });

    // Create a ReadableStream for SSE
    const encoder = new TextEncoder();
    let fullContent = '';

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            if (chunk.content) {
              const text = chunk.content.toString();
              fullContent += text;
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content: text })}\n\n`)
              );
            }
          }

          // Parse and save the final result
          try {
            const jsonMatch = fullContent.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const evaluationResult = JSON.parse(jsonMatch[0]);

              const evaluationData = {
                project_id,
                model_used: selectedModel,
                dimension_scores: evaluationResult.dimensions || [],
                overall_score: String(evaluationResult.overall_score || 0),
                verdict_level: evaluationResult.verdict_level || 'C',
                verdict_text: evaluationResult.verdict_text || '',
                detailed_report: fullContent,
              };

              const { data: savedEval, error: saveError } = await supabase
                .from('evaluations')
                .insert(evaluationData)
                .select('id')
                .single();

              if (!saveError && savedEval) {
                await supabase
                  .from('projects')
                  .update({ current_status: 'evaluated', updated_at: new Date().toISOString() })
                  .eq('id', project_id);

                controller.enqueue(
                  encoder.encode(
                    `data: ${JSON.stringify({ done: true, evaluation_id: savedEval.id, result: evaluationResult })}\n\n`
                  )
                );
              } else {
                controller.enqueue(
                  encoder.encode(
                    `data: ${JSON.stringify({ done: true, result: evaluationResult, save_error: saveError?.message })}\n\n`
                  )
                );
              }
            } else {
              controller.enqueue(
                encoder.encode(
                  `data: ${JSON.stringify({ done: true, error: '无法解析AI响应' })}\n\n`
                )
              );
            }
          } catch (parseErr) {
            const msg = parseErr instanceof Error ? parseErr.message : '解析失败';
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ done: true, error: msg })}\n\n`
              )
            );
          }

          controller.close();
        } catch (streamErr) {
          const msg = streamErr instanceof Error ? streamErr.message : '流式传输错误';
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ error: msg })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : '未知错误';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
