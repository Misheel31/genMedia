import mongoose from "mongoose";

const blogSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },

  category: {
    type: String,
    enum: ["Agency", "Academy"],
    required: true,
  },

  description: {
    type: String,
    default: "",
    trim: true,
  },

  images: {
    type: [String],
    required: true,
    validate: {
      validator: (images) => images.length > 0,
      message: "At least one image is required",
    },
  },

  status: {
    type: String,
    enum: ["Draft", "Published"],
    default: "Draft",
  },

  featured: {
    type: Boolean,
    default: false,
  },

  publishedAt: {
    type: Date,
    default: null,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Blog = mongoose.model("Blog", blogSchema);

export default Blog;
