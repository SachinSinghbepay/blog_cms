import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Post from "@/models/Post";
import { corsHeaders, handlePreflight } from "@/lib/cors";

export async function OPTIONS(req) {
  return handlePreflight(req);
}

export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const filter = status ? { status } : {};
    const posts = await Post.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, data: posts }, { headers: corsHeaders(req) });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500, headers: corsHeaders(req) });
  }
}

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    const { title, slug, content, excerpt, coverImage, tags, categories, status, metaTitle, metaDesc } = body;

    if (!title || !content) {
      return NextResponse.json({ success: false, error: "Title and content are required" }, { status: 400, headers: corsHeaders(req) });
    }

    const post = await Post.create({
      title, slug, content, excerpt, coverImage,
      tags: tags ?? [],
      categories: categories ?? [],
      status: status ?? "draft",
      metaTitle: metaTitle ?? "",
      metaDesc: metaDesc ?? "",
    });

    return NextResponse.json({ success: true, data: post }, { status: 201, headers: corsHeaders(req) });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500, headers: corsHeaders(req) });
  }
}
