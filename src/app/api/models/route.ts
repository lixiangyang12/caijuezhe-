import { NextResponse } from 'next/server';

const MODELS = [
  {
    id: 'glm-5-0-260211',
    name: 'GLM-5 旗舰版',
    provider: '智谱AI',
    description: '新一代旗舰基座模型，面向Agentic Engineering打造，复杂推理与长程任务表现优异',
    recommended: true,
  },
  {
    id: 'glm-4-7-251222',
    name: 'GLM-4.7',
    provider: '智谱AI',
    description: '更强编程能力与稳定的多步骤推理，执行复杂智能体任务提升明显',
    recommended: false,
  },
  {
    id: 'deepseek-r1-250528',
    name: 'DeepSeek R1',
    provider: 'DeepSeek',
    description: '671B满血最新版R1，深度推理能力强，适合复杂分析任务',
    recommended: true,
  },
  {
    id: 'deepseek-v3-2-251201',
    name: 'DeepSeek V3.2',
    provider: 'DeepSeek',
    description: '平衡推理能力与输出长度，日常使用的最佳选择',
    recommended: false,
  },
  {
    id: 'doubao-seed-2-0-pro-260215',
    name: '豆包 Seed 2.0 Pro',
    provider: '字节跳动',
    description: '旗舰级全能通用模型，复杂推理与长链路任务执行场景表现优异',
    recommended: true,
  },
  {
    id: 'doubao-seed-2-0-lite-260215',
    name: '豆包 Seed 2.0 Lite',
    provider: '字节跳动',
    description: '均衡型模型，兼顾性能与成本，适合快速评估',
    recommended: false,
  },
  {
    id: 'kimi-k2-5-260127',
    name: 'Kimi K2.5',
    provider: '月之暗面',
    description: 'Kimi最智能模型，Agent、代码、视觉理解及通用智能SoTA表现',
    recommended: false,
  },
  {
    id: 'qwen-3-5-plus-260215',
    name: 'Qwen3.5 Plus',
    provider: '阿里云',
    description: '原生视觉语言系列Plus模型，融合线性注意力与稀疏MoE，推理效率高',
    recommended: false,
  },
  {
    id: 'minimax-m2-5-260212',
    name: 'MiniMax M2.5',
    provider: 'MiniMax',
    description: '编码与智能体领域SOTA，专为Agent Universe设计',
    recommended: false,
  },
];

export async function GET() {
  return NextResponse.json({ data: MODELS });
}
