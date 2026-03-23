import { NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { v4 as uuidv4 } from "uuid";
import sharp from "sharp";
import { corsHeaders, handlePreflight } from "@/lib/cors";

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const BUCKET   = process.env.AWS_S3_BUCKET_NAME;
const CDN_BASE = process.env.AWS_CDN_BASE_URL;

export async function OPTIONS(req) {
  return handlePreflight(req);
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file     = formData.get("file");
    const type     = formData.get("type") || "cover";

    if (!file) {
      return NextResponse.json({ success: false, error: "No file uploaded" }, { status: 400, headers: corsHeaders(request) });
    }

    const raw    = await file.arrayBuffer();
    const buffer = Buffer.from(raw);

    const maxWidth = type === "cover" ? 1200 : 900;
    const quality  = type === "cover" ? 80   : 75;

    const optimised = await sharp(buffer)
      .resize({ width: maxWidth, withoutEnlargement: true })
      .webp({ quality })
      .toBuffer();

    const folder = type === "cover" ? "blog_cms/covers" : "blog_cms/inline";
    const key    = `${folder}/${uuidv4()}.webp`;

    await s3.send(new PutObjectCommand({
      Bucket:      BUCKET,
      Key:         key,
      Body:        optimised,
      ContentType: "image/webp",
    }));

    return NextResponse.json({ success: true, url: `${CDN_BASE}/${key}` }, { headers: corsHeaders(request) });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Upload failed: " + error.message }, { status: 500, headers: corsHeaders(request) });
  }
}
