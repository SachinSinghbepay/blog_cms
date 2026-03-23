import mongoose, { Schema } from "mongoose";

const PostSchema = new Schema(
  {
    title:      { type: String, required: true, trim: true },
    slug:       { type: String, unique: true, trim: true },
    content:    { type: Schema.Types.Mixed, required: true },
    excerpt:    { type: String, default: "" },
    coverImage: { type: String },
    tags:       { type: [String], default: [] },
    categories: { type: [String], default: [] },
    status:     { type: String, enum: ["draft", "published"], default: "draft" },
    publishedAt: { type: Date },
    metaTitle:  { type: String, default: "" },
    metaDesc:   { type: String, default: "" },
  },
  { timestamps: true }
);

// ── Indexes ───────────────────────────────────────────────────────────────────
// slug already has unique:true (creates an index automatically)
PostSchema.index({ status: 1, createdAt: -1 }); // list page: filter by status + sort by date
PostSchema.index({ categories: 1 });             // filter by category
PostSchema.index({ tags: 1 });                   // filter by tag
PostSchema.index({ publishedAt: -1 });           // public blog: latest published first
// ─────────────────────────────────────────────────────────────────────────────

PostSchema.pre("validate", function () {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-");
  }
});

PostSchema.pre("save", function () {
  if (this.isModified("status") && this.status === "published" && !this.publishedAt) {
    this.publishedAt = new Date();
  }
});

delete mongoose.models.Post;
const Post = mongoose.model("Post", PostSchema);
export default Post;
