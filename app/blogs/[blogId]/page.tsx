'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { apiClient } from '@/lib/api';
import ReactMarkdown from 'react-markdown';

export default function BlogDetailPage() {
  const router = useRouter();
  const params = useParams();
  const blogId = params?.blogId as string;

  const [blog, setBlog] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showSeoMetadata, setShowSeoMetadata] = useState(false);

  useEffect(() => {
    if (blogId) {
      loadBlog();
    }
  }, [blogId]);

  // Update document head with SEO metadata dynamically
  useEffect(() => {
    if (blog && typeof window !== 'undefined') {
      const currentUrl = window.location.href;
      const pageTitle = blog.metaTitle || blog.title || 'Blog Post';
      const pageDescription = blog.metaDescription || blog.excerpt || '';

      // Update page title
      document.title = pageTitle;

      // Helper function to update or create meta tag
      const updateMetaTag = (selector: string, attributeType: 'name' | 'property', attributeValue: string, content: string) => {
        let meta = document.querySelector(selector);
        if (!meta) {
          meta = document.createElement('meta');
          meta.setAttribute(attributeType, attributeValue);
          document.head.appendChild(meta);
        }
        meta.setAttribute('content', content);
      };

      // Standard meta tags
      if (pageDescription) {
        updateMetaTag('meta[name="description"]', 'name', 'description', pageDescription);
      }

      // Open Graph meta tags
      updateMetaTag('meta[property="og:title"]', 'property', 'og:title', pageTitle);
      if (pageDescription) {
        updateMetaTag('meta[property="og:description"]', 'property', 'og:description', pageDescription);
      }
      updateMetaTag('meta[property="og:url"]', 'property', 'og:url', currentUrl);
      updateMetaTag('meta[property="og:type"]', 'property', 'og:type', 'article');

      // Twitter Card meta tags
      updateMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
      updateMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', pageTitle);
      if (pageDescription) {
        updateMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', pageDescription);
      }

      // Canonical URL
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', currentUrl);
    }

    // Cleanup function to reset title when component unmounts
    return () => {
      if (typeof window !== 'undefined') {
        document.title = 'Multi-Agent System - AI-Powered Assistant';
      }
    };
  }, [blog]);

  const loadBlog = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getBlog(blogId);
      setBlog(response.blog);
    } catch (error) {
      console.error('Failed to load blog:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'draft':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'archived':
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      default:
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-16 w-16 border-4 border-accent border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-400">Loading blog...</p>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">📝</div>
          <h2 className="text-2xl font-bold mb-4">Blog not found</h2>
          <button
            onClick={() => router.push('/blogs')}
            className="bg-gradient-to-r from-accent to-accent-secondary hover:opacity-90 text-background px-6 py-3 rounded-lg font-medium transition-all"
          >
            Back to Blogs
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-background text-foreground flex flex-col overflow-hidden">
      {/* Fixed Header */}
      <header className="border-b border-border bg-card-bg/95 backdrop-blur-sm flex-shrink-0 z-50 shadow-lg">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button
              onClick={() => router.push('/blogs')}
              className="flex items-center space-x-2 text-accent hover:text-accent-secondary transition-all group"
            >
              <span className="transform group-hover:-translate-x-1 transition-transform">←</span>
              <span>Back to Blogs</span>
            </button>
            <div className="flex items-center space-x-3">
              {blog && blog.metaTitle && blog.metaDescription && blog.slug && (
                <button
                  onClick={() => setShowSeoMetadata(!showSeoMetadata)}
                  className="flex items-center space-x-2 bg-gradient-to-r from-accent/20 to-accent-secondary/20 hover:from-accent/30 hover:to-accent-secondary/30 text-accent px-4 py-2 rounded-lg text-sm font-medium transition-all border border-accent/30 hover:border-accent/50"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>SEO Metadata</span>
                  <svg 
                    className={`w-4 h-4 transition-transform duration-200 ${showSeoMetadata ? 'rotate-180' : ''}`}
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              )}
              <button
                onClick={() => router.push(`/blogs/${blogId}/edit`)}
                className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 px-4 py-2 rounded-lg text-sm font-medium transition-all border border-blue-500/20 hover:border-blue-500/40"
              >
                ✏️ Edit
              </button>
            </div>
          </div>
          {/* SEO Metadata Dropdown */}
          {blog && showSeoMetadata && blog.metaTitle && blog.metaDescription && blog.slug && (
            <div className="border-t border-border/50 py-4 animate-slide-up">
              <div className="space-y-3 text-sm">
                <div className="bg-background/50 p-3 rounded-lg">
                  <span className="text-gray-400 font-medium block mb-1 text-xs">Meta Title:</span>
                  <span className="text-foreground">{blog.metaTitle}</span>
                </div>
                <div className="bg-background/50 p-3 rounded-lg">
                  <span className="text-gray-400 font-medium block mb-1 text-xs">Meta Description:</span>
                  <span className="text-foreground">{blog.metaDescription}</span>
                </div>
                <div className="bg-background/50 p-3 rounded-lg">
                  <span className="text-gray-400 font-medium block mb-1 text-xs">Slug:</span>
                  <span className="text-accent font-mono">/{blog.slug}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Scrollable Main Content */}
      <main className="flex-1 overflow-y-auto min-h-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20">
        <article className="animate-slide-up">
          {/* Article Header */}
          <div className="mb-10">
            {/* Status and Meta Info */}
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <span className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wide border ${getStatusColor(blog.status)}`}>
                {blog.status}
              </span>
              <div className="flex items-center space-x-4 text-sm">
                <span className="flex items-center space-x-1 text-gray-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{blog.readingTime} min read</span>
                </span>
                <span className="flex items-center space-x-1 text-gray-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <span>{blog.views} views</span>
                </span>
              </div>
            </div>

            {/* Title */}
            <h1 className="text-4xl md:text-6xl font-extrabold mb-6 bg-gradient-to-r from-accent via-accent-secondary to-accent bg-clip-text text-transparent leading-tight">
              {blog.title}
            </h1>

            {/* Excerpt */}
            {blog.excerpt && (
              <p className="text-xl md:text-2xl text-gray-300 mb-8 leading-relaxed font-light">
                {blog.excerpt}
              </p>
            )}

            {/* Author and Date */}
            <div className="flex items-center space-x-4 text-sm text-gray-400 pb-6 border-b border-border/50">
              {blog.author && (
                <>
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-accent to-accent-secondary flex items-center justify-center text-xs font-bold text-background">
                      {blog.author.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-medium">By {blog.author}</span>
                  </div>
                  <span>•</span>
                </>
              )}
              <span>{new Date(blog.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}</span>
            </div>
          </div>

          {/* Keywords */}
          {blog.keywords && blog.keywords.length > 0 && (
            <div className="mb-10">
              <h3 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wide">Keywords</h3>
              <div className="flex flex-wrap gap-2">
                {blog.keywords.map((keyword: string, index: number) => (
                  <span
                    key={index}
                    className="bg-gradient-to-r from-accent/20 to-accent-secondary/20 text-accent border border-accent/30 px-4 py-2 rounded-full text-sm font-medium hover:from-accent/30 hover:to-accent-secondary/30 transition-all cursor-default"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Categories and Tags */}
          {(blog.categories?.length > 0 || blog.tags?.length > 0) && (
            <div className="flex flex-wrap gap-6 mb-10 pb-8 border-b border-border/50">
              {blog.categories?.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Categories</h3>
                  <div className="flex flex-wrap gap-2">
                    {blog.categories.map((category: string, index: number) => (
                      <span key={index} className="bg-purple-500/20 border border-purple-500/30 text-purple-400 px-3 py-1 rounded-lg text-sm font-medium">
                        {category}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {blog.tags?.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {blog.tags.map((tag: string, index: number) => (
                      <span key={index} className="bg-pink-500/20 border border-pink-500/30 text-pink-400 px-3 py-1 rounded-lg text-sm font-medium">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Blog Content */}
          <div className="prose prose-invert prose-lg max-w-none">
            <div className="text-foreground space-y-6 leading-relaxed">
              <ReactMarkdown
                components={{
                  h1: ({ ...props }) => (
                    <h1 className="text-4xl font-extrabold mt-12 mb-6 text-accent bg-gradient-to-r from-accent to-accent-secondary bg-clip-text text-transparent" {...props} />
                  ),
                  h2: ({ ...props }) => (
                    <h2 className="text-3xl font-bold mt-10 mb-5 text-accent-secondary" {...props} />
                  ),
                  h3: ({ ...props }) => (
                    <h3 className="text-2xl font-semibold mt-8 mb-4 text-foreground" {...props} />
                  ),
                  p: ({ ...props }) => (
                    <p className="mb-6 leading-relaxed text-lg text-gray-200" {...props} />
                  ),
                  ul: ({ ...props }) => (
                    <ul className="list-disc list-outside ml-6 mb-6 space-y-3" {...props} />
                  ),
                  ol: ({ ...props }) => (
                    <ol className="list-decimal list-outside ml-6 mb-6 space-y-3" {...props} />
                  ),
                  li: ({ ...props }) => (
                    <li className="text-gray-200 pl-2" {...props} />
                  ),
                  code: ({ ...props }) => (
                    <code className="bg-card-bg border border-border px-2 py-0.5 rounded text-accent text-sm font-mono" {...props} />
                  ),
                  pre: ({ ...props }) => (
                    <pre className="bg-card-bg border border-border p-6 rounded-xl overflow-x-auto mb-6 shadow-lg" {...props} />
                  ),
                  blockquote: ({ ...props }) => (
                    <blockquote className="border-l-4 border-accent pl-6 py-2 italic my-6 text-gray-300 bg-accent/5 rounded-r-lg" {...props} />
                  ),
                  a: ({ ...props }) => (
                    <a className="text-accent hover:text-accent-secondary underline decoration-accent/50 hover:decoration-accent-secondary transition-all" {...props} />
                  ),
                  strong: ({ ...props }) => (
                    <strong className="font-bold text-accent" {...props} />
                  ),
                  em: ({ ...props }) => (
                    <em className="italic text-accent-secondary" {...props} />
                  ),
                }}
              >
                {blog.content}
              </ReactMarkdown>
            </div>
          </div>
        </article>

        {/* Back to Top Button */}
        <div className="mt-12 flex justify-center">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="bg-gradient-to-r from-accent to-accent-secondary hover:opacity-90 text-background px-8 py-3 rounded-full font-medium transition-all shadow-lg hover:shadow-xl flex items-center space-x-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
            <span>Back to Top</span>
          </button>
        </div>
        </div>
      </main>
    </div>
  );
}
