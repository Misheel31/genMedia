import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Blog() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [activeCategory, setActiveCategory] = useState("All");

  // Fetch published blogs from backend
  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/blogs`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load blog posts.");
        }

        setBlogs(Array.isArray(data) ? data : data.blogs || []);
      } catch (err) {
        console.error("Fetch blogs error:", err);
        setError("Unable to load blog posts. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  // Filter blogs by category
  const filteredBlogs =
    activeCategory === "All"
      ? blogs
      : blogs.filter((blog) => blog.category === activeCategory);

  // Open blog gallery
  const openGallery = (blog) => {
    setSelectedBlog(blog);
    setSelectedImage(0);
  };

  // Close gallery
  const closeGallery = () => {
    setSelectedBlog(null);
    setSelectedImage(0);
  };

  // Navigate gallery images
  const showNextImage = () => {
    if (!selectedBlog?.images?.length) return;

    setSelectedImage((prev) => (prev + 1) % selectedBlog.images.length);
  };

  const showPreviousImage = () => {
    if (!selectedBlog?.images?.length) return;

    setSelectedImage(
      (prev) =>
        (prev - 1 + selectedBlog.images.length) % selectedBlog.images.length,
    );
  };

  return (
    <section className="min-h-screen bg-[#F8F6F1] pt-32 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        {/* HERO SECTION */}
        <div className="mb-16">
          <p className="text-[#FF9800] uppercase tracking-[0.3em] text-sm mb-4">
            The Gen Media Journal
          </p>

          <h1 className="text-5xl md:text-7xl font-bold text-[#2C2C2C]">
            Our Moments.
            <br />
            Our Stories.
          </h1>

          <p className="mt-6 text-gray-600 max-w-xl leading-7">
            A collection of moments, experiences, events and memories from Gen
            Media Agency and Academy.
          </p>
        </div>

        {/* CATEGORY FILTER */}
        <div className="flex flex-wrap gap-3 mb-10">
          {["All", "Agency", "Academy"].map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`rounded-full px-6 py-2.5 text-sm font-semibold transition ${
                activeCategory === category
                  ? "bg-[#2C2C2C] text-white"
                  : "border border-[#2C2C2C]/20 text-[#2C2C2C] hover:bg-[#2C2C2C] hover:text-white"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* LOADING */}
        {loading && (
          <div className="py-20 text-center">
            <p className="text-gray-500">Loading our moments...</p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-xl bg-red-50 p-6 text-center text-red-600">
            {error}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && filteredBlogs.length === 0 && (
          <div className="py-20 text-center">
            <h2 className="text-2xl font-bold text-[#2C2C2C]">
              No moments to share yet.
            </h2>
            <p className="mt-3 text-gray-500">
              Check back soon for updates from Gen Media.
            </p>
          </div>
        )}

        {/* BLOG GRID */}
        {!loading && !error && filteredBlogs.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredBlogs.map((blog) => (
              <article
                key={blog._id}
                onClick={() => openGallery(blog)}
                className="group cursor-pointer overflow-hidden rounded-2xl bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                {/* COVER IMAGE */}
                <div className="relative aspect-[4/3] overflow-hidden bg-gray-200">
                  {blog.images?.[0] && (
                    <img
                      src={blog.images[0]}
                      alt={blog.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  )}

                  <span className="absolute left-4 top-4 rounded-full bg-[#FF9800] px-4 py-1.5 text-xs font-bold text-white">
                    {blog.category}
                  </span>

                  {blog.images?.length > 1 && (
                    <span className="absolute bottom-4 right-4 rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white">
                      {blog.images.length} Photos
                    </span>
                  )}
                </div>

                {/* BLOG CONTENT */}
                <div className="p-6">
                  <h2 className="text-xl font-bold text-[#2C2C2C] transition group-hover:text-[#FF9800]">
                    {blog.title}
                  </h2>

                  {blog.description && (
                    <p className="mt-3 text-sm leading-7 text-gray-600 line-clamp-3">
                      {blog.description}
                    </p>
                  )}

                  <p className="mt-5 text-sm font-semibold text-[#FF9800]">
                    View Gallery →
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* PHOTO GALLERY POPUP */}
      {selectedBlog && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
          onClick={closeGallery}
        >
          <div
            className="relative w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* CLOSE BUTTON */}
            <button
              onClick={closeGallery}
              className="absolute -top-12 right-0 text-3xl text-white hover:text-[#FF9800]"
              aria-label="Close gallery"
            >
              &times;
            </button>

            {/* MAIN IMAGE */}
            <div className="relative flex items-center justify-center">
              <img
                src={selectedBlog.images[selectedImage]}
                alt={`${selectedBlog.title} photo ${selectedImage + 1}`}
                className="max-h-[65vh] max-w-full rounded-xl object-contain"
              />

              {selectedBlog.images.length > 1 && (
                <>
                  <button
                    onClick={showPreviousImage}
                    className="absolute left-2 rounded-full bg-black/60 px-4 py-3 text-white hover:bg-[#FF9800]"
                    aria-label="Previous image"
                  >
                    &#10094;
                  </button>

                  <button
                    onClick={showNextImage}
                    className="absolute right-2 rounded-full bg-black/60 px-4 py-3 text-white hover:bg-[#FF9800]"
                    aria-label="Next image"
                  >
                    &#10095;
                  </button>
                </>
              )}
            </div>

            {/* GALLERY DETAILS */}
            <div className="mt-5 text-center text-white">
              <p className="text-xs uppercase tracking-widest text-[#FF9800]">
                {selectedBlog.category}
              </p>

              <h2 className="mt-2 text-2xl font-bold">{selectedBlog.title}</h2>

              {selectedBlog.description && (
                <p className="mx-auto mt-2 max-w-2xl text-sm text-gray-300">
                  {selectedBlog.description}
                </p>
              )}

              <p className="mt-3 text-sm text-gray-400">
                {selectedImage + 1} / {selectedBlog.images.length}
              </p>
            </div>

            {/* THUMBNAILS */}
            {selectedBlog.images.length > 1 && (
              <div className="mt-5 flex justify-center gap-3 overflow-x-auto pb-2">
                {selectedBlog.images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    onClick={() => setSelectedImage(index)}
                    className={`h-16 w-20 flex-shrink-0 overflow-hidden rounded-lg border-2 ${
                      selectedImage === index
                        ? "border-[#FF9800]"
                        : "border-transparent opacity-60"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`Thumbnail ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default Blog;
