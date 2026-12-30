import Blog from "../models/blogModel.js";

// Create Blog
const createBlog = async (req, res) => {
  try {
    const { title, category, description, images, status, featured } = req.body;

    if (!title || !category || !Array.isArray(images) || images.length === 0) {
      return res.status(400).json({
        message: "Title, category and at least one image are required",
      });
    }

    const cleanImages = images
      .filter((image) => typeof image === "string")
      .map((image) => image.trim())
      .filter(Boolean);

    if (cleanImages.length === 0) {
      return res.status(400).json({
        message: "Please provide valid image paths",
      });
    }

    const blogStatus = status === "Published" ? "Published" : "Draft";

    const blog = await Blog.create({
      title: title.trim(),
      category,
      description: description?.trim() || "",
      images: cleanImages,
      status: blogStatus,
      featured: Boolean(featured),
      publishedAt: blogStatus === "Published" ? new Date() : null,
    });

    res.status(201).json({
      message: "Blog created successfully",
      blog,
    });
  } catch (error) {
    console.error("Create blog error:", error);

    res.status(500).json({
      message: "Failed to create blog",
      error: error.message,
    });
  }
};

// Public: Get published blogs
const getPublishedBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({
      status: "Published",
    }).sort({
      publishedAt: -1,
      createdAt: -1,
    });

    res.status(200).json(blogs);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch blogs",
      error: error.message,
    });
  }
};

// Admin: Get all blogs, including drafts
const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find().sort({
      createdAt: -1,
    });

    res.status(200).json(blogs);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch all blogs",
      error: error.message,
    });
  }
};

// Get single published blog
const getSinglePublishedBlog = async (req, res) => {
  try {
    const blog = await Blog.findOne({
      _id: req.params.id,
      status: "Published",
    });

    if (!blog) {
      return res.status(404).json({
        message: "Blog not found",
      });
    }

    res.status(200).json(blog);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch blog",
      error: error.message,
    });
  }
};

// Update Blog
const updateBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const { title, category, description, images, status, featured } = req.body;

    const blog = await Blog.findById(id);

    if (!blog) {
      return res.status(404).json({
        message: "Blog not found",
      });
    }

    if (title !== undefined) blog.title = title.trim();
    if (category !== undefined) blog.category = category;
    if (description !== undefined) {
      blog.description = description.trim();
    }

    if (images !== undefined) {
      if (!Array.isArray(images)) {
        return res.status(400).json({
          message: "Images must be an array",
        });
      }

      const cleanImages = images
        .filter((image) => typeof image === "string")
        .map((image) => image.trim())
        .filter(Boolean);

      if (cleanImages.length === 0) {
        return res.status(400).json({
          message: "At least one image is required",
        });
      }

      blog.images = cleanImages;
    }

    if (status !== undefined) {
      if (!["Draft", "Published"].includes(status)) {
        return res.status(400).json({
          message: "Invalid blog status",
        });
      }

      if (status === "Published" && blog.status !== "Published") {
        blog.publishedAt = new Date();
      }

      if (status === "Draft") {
        blog.publishedAt = null;
      }

      blog.status = status;
    }

    if (featured !== undefined) {
      blog.featured = Boolean(featured);
    }

    await blog.save();

    res.status(200).json({
      message: "Blog updated successfully",
      blog,
    });
  } catch (error) {
    console.error("Update blog error:", error);

    res.status(500).json({
      message: "Failed to update blog",
      error: error.message,
    });
  }
};

// Delete Blog
const deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);

    if (!blog) {
      return res.status(404).json({
        message: "Blog not found",
      });
    }

    res.status(200).json({
      message: "Blog deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete blog",
      error: error.message,
    });
  }
};

export {
  createBlog,
  deleteBlog,
  getAllBlogs,
  getPublishedBlogs,
  getSinglePublishedBlog,
  updateBlog,
};
