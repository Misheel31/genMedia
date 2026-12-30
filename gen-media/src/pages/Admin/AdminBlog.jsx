import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const emptyForm = {
  title: "",
  category: "Agency",
  description: "",
  images: "",
  status: "Draft",
  featured: false,
};

function AdminBlog() {
  const navigate = useNavigate();

  const [blogs, setBlogs] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("adminToken");

  // FETCH ALL BLOGS
  const fetchBlogs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/blogs/admin/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch blogs");
      }

      setBlogs(data);
    } catch (error) {
      console.error("Fetch blogs error:", error);
      setError(error.message || "Failed to load blogs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/admin");
      return;
    }

    fetchBlogs();
  }, []);

  // INPUT HANDLER
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // CHECKBOX HANDLER
  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  // RESET FORM
  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setSuccess("");
  };

  // CREATE / UPDATE BLOG
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!token) {
      navigate("/admin");
      return;
    }

    if (!form.title.trim()) {
      setError("Blog title is required.");
      return;
    }

    const images = form.images
      .split("\n")
      .map((image) => image.trim())
      .filter(Boolean);

    if (images.length === 0) {
      setError("Please enter at least one image path.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        images,
        status: form.status,
        featured: form.featured,
      };

      const url = editingId
        ? `${API_URL}/api/blogs/${editingId}`
        : `${API_URL}/api/blogs`;

      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || `Failed to ${editingId ? "update" : "create"} blog`,
        );
      }

      setSuccess(
        editingId ? "Blog updated successfully." : "Blog created successfully.",
      );

      resetForm();
      await fetchBlogs();
    } catch (error) {
      console.error("Save blog error:", error);
      setError(error.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  // EDIT BLOG
  const handleEdit = (blog) => {
    setEditingId(blog._id);

    setForm({
      title: blog.title || "",
      category: blog.category || "Agency",
      description: blog.description || "",
      images: Array.isArray(blog.images) ? blog.images.join("\n") : "",
      status: blog.status || "Draft",
      featured: Boolean(blog.featured),
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE BLOG
  const handleDelete = async (id) => {
    if (!token) {
      navigate("/admin");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this blog post?",
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(`${API_URL}/api/blogs/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete blog");
      }

      setSuccess("Blog deleted successfully.");

      if (editingId === id) {
        resetForm();
      }

      await fetchBlogs();
    } catch (error) {
      console.error("Delete blog error:", error);
      setError(error.message || "Failed to delete blog.");
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");

    navigate("/admin");
  };

  // PREVIEW IMAGE PATHS
  const imagePaths = form.images
    .split("\n")
    .map((image) => image.trim())
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-[#F8F6F1] text-[#2C2C2C]">
      {/* HEADER */}
      <header className="border-b border-[#2C2C2C]/10 bg-[#F8F6F1]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#FF9800]">
              The Gen Media
            </p>

            <h1 className="mt-1 text-2xl font-bold">Blog Management</h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/admin/dashboard")}
              className="rounded-lg border border-[#2C2C2C]/15 px-4 py-2 text-sm font-semibold transition hover:bg-[#2C2C2C] hover:text-white"
            >
              Dashboard
            </button>

            <button
              onClick={handleLogout}
              className="rounded-lg bg-[#2C2C2C] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#FF9800]"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8 lg:px-10">
        {/* MESSAGES */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* BLOG FORM */}
        <section className="rounded-2xl border border-[#2C2C2C]/10 bg-white p-6 shadow-sm lg:p-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF9800]">
                {editingId ? "Edit Blog" : "New Blog"}
              </p>

              <h2 className="mt-1 text-2xl font-bold">
                {editingId ? "Edit Blog Post" : "Create Blog Post"}
              </h2>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-[#2C2C2C]/15 px-4 py-2 text-sm font-semibold hover:bg-[#F8F6F1]"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-7">
            {/* TITLE */}
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Blog Title *
              </label>

              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleInputChange}
                placeholder="e.g. Hiking Adventure 2026"
                className="w-full rounded-xl border border-[#2C2C2C]/15 px-4 py-3 outline-none transition focus:border-[#FF9800]"
              />
            </div>

            {/* CATEGORY */}
            <div>
              <label className="mb-3 block text-sm font-semibold">
                Category *
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                {["Agency", "Academy"].map((category) => (
                  <label
                    key={category}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                      form.category === category
                        ? "border-[#FF9800] bg-[#FF9800]/10"
                        : "border-[#2C2C2C]/10 hover:border-[#FF9800]/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="category"
                      value={category}
                      checked={form.category === category}
                      onChange={handleInputChange}
                      className="h-4 w-4 accent-[#FF9800]"
                    />

                    <span className="text-sm font-medium">{category}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* DESCRIPTION */}
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Short Description (Optional)
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleInputChange}
                rows={4}
                placeholder="Write a short description about this event or moment..."
                className="w-full resize-y rounded-xl border border-[#2C2C2C]/15 px-4 py-3 outline-none focus:border-[#FF9800]"
              />
            </div>

            {/* IMAGES */}
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Photo Paths *
              </label>

              <textarea
                name="images"
                value={form.images}
                onChange={handleInputChange}
                rows={6}
                placeholder={
                  "/blog/hiking-2026/photo1.jpg\n/blog/hiking-2026/photo2.jpg\n/blog/hiking-2026/photo3.jpg"
                }
                className="w-full resize-y rounded-xl border border-[#2C2C2C]/15 px-4 py-3 font-mono text-sm outline-none focus:border-[#FF9800]"
              />

              <p className="mt-2 text-xs text-gray-500">
                Enter one image path per line. First image will be the cover
                photo.
              </p>

              {/* IMAGE PREVIEW */}
              {imagePaths.length > 0 && (
                <div className="mt-5">
                  <p className="mb-3 text-sm font-semibold">
                    Image Preview ({imagePaths.length})
                  </p>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {imagePaths.map((image, index) => (
                      <div
                        key={`${image}-${index}`}
                        className="overflow-hidden rounded-xl border border-[#2C2C2C]/10 bg-[#F8F6F1]"
                      >
                        <div className="aspect-square">
                          <img
                            src={image}
                            alt={`Blog photo ${index + 1}`}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        </div>

                        <p className="truncate px-2 py-2 text-xs text-gray-500">
                          Photo {index + 1}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* STATUS */}
            <div>
              <label className="mb-3 block text-sm font-semibold">
                Blog Status
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                {["Draft", "Published"].map((status) => (
                  <label
                    key={status}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                      form.status === status
                        ? "border-[#FF9800] bg-[#FF9800]/10"
                        : "border-[#2C2C2C]/10 hover:border-[#FF9800]/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="status"
                      value={status}
                      checked={form.status === status}
                      onChange={handleInputChange}
                      className="h-4 w-4 accent-[#FF9800]"
                    />

                    <div>
                      <p className="text-sm font-bold">{status}</p>

                      <p className="mt-1 text-xs text-gray-500">
                        {status === "Draft"
                          ? "Save without showing it publicly."
                          : "Make this post visible on the website."}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* FEATURED */}
            <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-[#2C2C2C]/10 bg-[#F8F6F1] p-4">
              <input
                type="checkbox"
                name="featured"
                checked={form.featured}
                onChange={handleCheckboxChange}
                className="h-5 w-5 accent-[#FF9800]"
              />

              <div>
                <p className="text-sm font-bold">Featured Blog</p>

                <p className="mt-1 text-xs text-gray-500">
                  Mark this post as featured for a future featured section on
                  the website.
                </p>
              </div>
            </label>

            {/* SUBMIT */}
            <div className="flex flex-wrap gap-3 border-t border-[#2C2C2C]/10 pt-6">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#FF9800] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#e88900] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Blog"
                    : "Create Blog"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-[#2C2C2C]/15 px-6 py-3 text-sm font-bold transition hover:bg-[#F8F6F1]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* EXISTING BLOGS */}
        <section className="mt-10">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF9800]">
                Existing Posts
              </p>

              <h2 className="mt-1 text-2xl font-bold">Blog Posts</h2>
            </div>

            <p className="text-sm text-gray-500">
              {blogs.length} post{blogs.length === 1 ? "" : "s"}
            </p>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-[#2C2C2C]/10 bg-white p-10 text-center">
              <p className="text-sm text-gray-500">Loading blog posts...</p>
            </div>
          ) : blogs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#2C2C2C]/20 bg-white p-10 text-center">
              <p className="font-semibold">No blog posts found.</p>

              <p className="mt-2 text-sm text-gray-500">
                Create your first blog post using the form above.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {blogs.map((blog) => (
                <div
                  key={blog._id}
                  className="overflow-hidden rounded-2xl border border-[#2C2C2C]/10 bg-white shadow-sm"
                >
                  {/* COVER IMAGE */}
                  {blog.images?.length > 0 ? (
                    <div className="relative aspect-video overflow-hidden bg-[#2C2C2C]">
                      <img
                        src={blog.images[0]}
                        alt={blog.title}
                        className="h-full w-full object-cover"
                      />

                      {blog.images.length > 1 && (
                        <span className="absolute bottom-3 right-3 rounded-full bg-black/70 px-3 py-1 text-xs font-semibold text-white">
                          +{blog.images.length - 1} photos
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="flex aspect-video items-center justify-center bg-[#2C2C2C] text-sm text-white/60">
                      No image
                    </div>
                  )}

                  {/* CONTENT */}
                  <div className="p-5">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#FF9800]/10 px-3 py-1 text-xs font-semibold text-[#FF9800]">
                        {blog.category}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          blog.status === "Published"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {blog.status}
                      </span>

                      {blog.featured && (
                        <span className="rounded-full bg-[#2C2C2C]/5 px-3 py-1 text-xs font-semibold">
                          Featured
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold leading-tight">{blog.title}</h3>

                    {blog.description && (
                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-600">
                        {blog.description}
                      </p>
                    )}

                    <p className="mt-3 text-xs text-gray-500">
                      {blog.images?.length || 0} photo
                      {blog.images?.length === 1 ? "" : "s"}
                    </p>

                    {/* ACTIONS */}
                    <div className="mt-5 flex gap-3 border-t border-[#2C2C2C]/10 pt-4">
                      <button
                        onClick={() => handleEdit(blog)}
                        className="flex-1 rounded-lg bg-[#2C2C2C] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#FF9800]"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(blog._id)}
                        className="flex-1 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default AdminBlog;
