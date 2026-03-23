import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Post from "@/models/Post";
import { corsHeaders, handlePreflight } from "@/lib/cors";

export async function OPTIONS(req) {
  return handlePreflight(req);
}

export async function GET(req, { params }) {
  try {
    await connectDB();
    const post = await Post.findById(params.id).lean();
    if (!post) return NextResponse.json({ success: false, error: "Post not found" }, { status: 404, headers: corsHeaders(req) });
    return NextResponse.json({ success: true, data: post }, { headers: corsHeaders(req) });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500, headers: corsHeaders(req) });
  }
}

export async function PATCH(req, { params }) {
  try {
    await connectDB();
    const body = await req.json();
    const post = await Post.findById(params.id);
    if (!post) return NextResponse.json({ success: false, error: "Post not found" }, { status: 404, headers: corsHeaders(req) });
    Object.assign(post, body);
    await post.save();
    return NextResponse.json({ success: true, data: post }, { headers: corsHeaders(req) });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500, headers: corsHeaders(req) });
  }
}

export async function DELETE(req, { params }) {
  try {
    await connectDB();
    const post = await Post.findByIdAndDelete(params.id);
    if (!post) return NextResponse.json({ success: false, error: "Post not found" }, { status: 404, headers: corsHeaders(req) });
    return NextResponse.json({ success: true, message: "Post deleted" }, { headers: corsHeaders(req) });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500, headers: corsHeaders(req) });
  }
}
