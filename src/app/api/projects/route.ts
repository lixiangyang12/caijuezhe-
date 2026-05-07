import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function GET() {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('projects')
      .select('id, name, industry, stage, current_status, created_at')
      .order('created_at', { ascending: false });
    if (error) throw new Error(`查询失败: ${error.message}`);
    return NextResponse.json({ data });
  } catch (err) {
    const message = err instanceof Error ? err.message : '未知错误';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const client = getSupabaseClient();

    const projectData = {
      name: body.name,
      description: body.description,
      industry: body.industry || null,
      stage: body.stage || null,
      team_info: body.team_info || null,
      business_model: body.business_model || null,
      competitive_advantage: body.competitive_advantage || null,
      financial_info: body.financial_info || null,
      target_market: body.target_market || null,
      current_status: 'draft',
    };

    const { data, error } = await client
      .from('projects')
      .insert(projectData)
      .select('id, name, current_status, created_at')
      .single();
    if (error) throw new Error(`创建失败: ${error.message}`);
    return NextResponse.json({ data });
  } catch (err) {
    const message = err instanceof Error ? err.message : '未知错误';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
