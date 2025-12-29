import { NextResponse } from "next/server";
import { getServiceSupabaseClient } from "@/lib/supabase";

type InsertBody = {
  userName?: string;
  message?: string;
};

export async function GET() {
  try {
    const supabase = getServiceSupabaseClient();
    const { data, error } = await supabase
      .from("visitor")
      .select("id, userName, message, createdAt")
      .order("createdAt", { ascending: false });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ entries: data ?? [] });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body: InsertBody = await request.json();
    const userName = (body.userName ?? "").trim();
    const message = (body.message ?? "").trim();
    if (userName.length === 0 || message.length === 0) {
      return NextResponse.json({ error: "Name and message are required" }, { status: 400 });
    }
    const supabase = getServiceSupabaseClient();
    const { data, error } = await supabase
      .from("visitor")
      .insert({ userName, message })
      .select("id, userName, message, createdAt")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ entry: data }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}


