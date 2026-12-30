import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Blog() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [activeCategory, setActiveCategory] = useState("All");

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

  const filteredBlogs =
    activeCategory === "All"
      ? blogs
      : blogs.filter((blog) => blog.category === activeCategory);

  const openGallery = (blog) => {
    setSelectedBlog(blog);
    setSelectedImage(0);
    document.body.style.overflow = "hidden";
  };

  const closeGallery = () => {
    setSelectedBlog(null);
    setSelectedImage(0);
    document.body.style.overflow = "";
  };

  useEffect(() => {
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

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

  // Close gallery with Escape and navigate using arrow keys
  useEffect(() => {
    if (!selectedBlog) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeGallery();
      if (event.key === "ArrowRight") showNextImage();
      if (event.key === "ArrowLeft") showPreviousImage();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedBlog]);

  return (
    <section className="min-h-screen overflow-hidden bg-[#F8F6F1] pt-24 sm:pt-28 md:pt-32 pb-16 sm:pb-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* HERO */}
        <div className="mb-10 sm:mb-14 md:mb-16">
          <p className="mb-3 text-xs sm:text-sm uppercase tracking-[0.2em] sm:tracking-[0.3em] text-[#FF9800]">
            The Gen Media Journal
          </p>

          <h1 className="text-4xl leading-tight sm:text-5xl md:text-6xl lg:text-7xl font-bold text-[#2C2C2C]">
            Our Moments.
            <br />
            Our Stories.
          </h1>

          <p className="mt-4 sm:mt-6 max-w-xl text-sm sm:text-base leading-7 text-gray-600">
            A collection of moments, experiences, events and memories from Gen
            Media Agency and Academy.
          </p>
        </div>

        {/* CATEGORY FILTER */}
        <div className="mb-8 sm:mb-10 flex gap-2 sm:gap-3 overflow-x-auto pb-2">
          {["All", "Agency", "Academy"].map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`shrink-0 rounded-full px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-semibold transition ${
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
          <div className="py-16 sm:py-20 text-center">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-[#FF9800]" />
            <p className="text-sm sm:text-base text-gray-500">
              Loading our moments...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-xl bg-red-50 p-5 text-center text-sm text-red-600">
            {error}
          </div>
        )}

        {/* EMPTY */}
        {!loading && !error && filteredBlogs.length === 0 && (
          <div className="py-16 sm:py-20 text-center">
            <h2 className="text-xl sm:text-2xl font-bold text-[#2C2C2C]">
              No moments to share yet.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-gray-500">
              Check back soon for updates from Gen Media.
            </p>
          </div>
        )}

        {/* BLOG GRID */}
        {!loading && !error && filteredBlogs.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8">
            {filteredBlogs.map((blog) => (
              <article
                key={blog._id}
                onClick={() => openGallery(blog)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openGallery(blog);
                  }
                }}
                role="button"
                tabIndex={0}
                className="group min-w-0 cursor-pointer overflow-hidden rounded-2xl bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                {/* IMAGE */}
                <div className="relative aspect-[4/3] overflow-hidden bg-gray-200">
                  {blog.images?.[0] && (
                    <img
                      src={blog.images[0]}
                      alt={blog.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  )}

                  <span className="absolute left-3 top-3 sm:left-4 sm:top-4 rounded-full bg-[#FF9800] px-3 sm:px-4 py-1.5 text-[10px] sm:text-xs font-bold text-white">
                    {blog.category}
                  </span>

                  {blog.images?.length > 1 && (
                    <span className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 rounded-full bg-black/70 px-3 py-1.5 text-[10px] sm:text-xs font-semibold text-white">
                      {blog.images.length} Photos
                    </span>
                  )}
                </div>

                {/* CONTENT */}
                <div className="p-5 sm:p-6">
                  <h2 className="text-lg sm:text-xl font-bold text-[#2C2C2C] transition group-hover:text-[#FF9800]">
                    {blog.title}
                  </h2>

                  {blog.description && (
                    <p className="mt-3 text-sm leading-6 sm:leading-7 text-gray-600 line-clamp-3">
                      {blog.description}
                    </p>
                  )}

                  <p className="mt-4 sm:mt-5 text-sm font-semibold text-[#FF9800]">
                    View Gallery →
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* GALLERY MODAL */}
      {selectedBlog && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/95 p-3 sm:p-5 md:p-8"
          onClick={closeGallery}
        >
          <div
            className="relative my-auto w-full max-w-5xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* CLOSE */}
            <button
              onClick={closeGallery}
              className="absolute -top-10 right-0 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-2xl text-white transition hover:bg-[#FF9800]"
              aria-label="Close gallery"
            >
              &times;
            </button>

            {/* MAIN IMAGE */}
            <div className="relative flex min-h-[220px] max-h-[65vh] sm:max-h-[70vh] items-center justify-center">
              <img
                src={selectedBlog.images[selectedImage]}
                alt={`${selectedBlog.title} photo ${selectedImage + 1}`}
                className="max-h-[65vh] sm:max-h-[70vh] max-w-full rounded-lg sm:rounded-xl object-contain"
              />

              {selectedBlog.images.length > 1 && (
                <>
                  <button
                    onClick={showPreviousImage}
                    className="absolute left-1 sm:left-3 flex h-9 w-9 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-black/60 text-lg sm:text-xl text-white transition hover:bg-[#FF9800]"
                    aria-label="Previous image"
                  >
                    &#10094;
                  </button>

                  <button
                    onClick={showNextImage}
                    className="absolute right-1 sm:right-3 flex h-9 w-9 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-black/60 text-lg sm:text-xl text-white transition hover:bg-[#FF9800]"
                    aria-label="Next image"
                  >
                    &#10095;
                  </button>
                </>
              )}
            </div>

            {/* DETAILS */}
            <div className="mt-4 sm:mt-5 px-2 text-center text-white">
              <p className="text-[10px] sm:text-xs uppercase tracking-widest text-[#FF9800]">
                {selectedBlog.category}
              </p>

              <h2 className="mt-2 text-xl sm:text-2xl font-bold">
                {selectedBlog.title}
              </h2>

              {selectedBlog.description && (
                <p className="mx-auto mt-2 max-w-2xl text-xs sm:text-sm leading-6 text-gray-300">
                  {selectedBlog.description}
                </p>
              )}

              <p className="mt-3 text-xs sm:text-sm text-gray-400">
                {selectedImage + 1} / {selectedBlog.images.length}
              </p>
            </div>

            {/* THUMBNAILS */}
            {selectedBlog.images.length > 1 && (
              <div className="mt-4 sm:mt-5 flex justify-start sm:justify-center gap-2 sm:gap-3 overflow-x-auto pb-3">
                {selectedBlog.images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    onClick={() => setSelectedImage(index)}
                    className={`h-14 w-16 sm:h-16 sm:w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      selectedImage === index
                        ? "border-[#FF9800]"
                        : "border-transparent opacity-60"
                    }`}
                    aria-label={`View photo ${index + 1}`}
                  >
                    <img
                      src={image}
                      alt={`Thumbnail ${index + 1}`}
                      loading="lazy"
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
