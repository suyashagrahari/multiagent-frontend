# 📸 Frontend Image Reference Guide

This document lists all images used in the frontend README and their locations.

## Image Locations

All images are stored in: `frontend/public/images/`

## Images Used in README

| Image File | Used In Section | Description |
|------------|----------------|-------------|
| `code-genrator-agent.png` | Visual Showcase, Dashboard, ChatMessage Component | Main code generation interface |
| `task-agent.png` | Task Management Visual Guide, Dashboard Tab 2 | Task agent interface |
| `task-agent-ui.png` | Task Management Visual Guide, Dashboard Tab 2 | Task management UI |
| `all-task.png` | Task Management Visual Guide, Dashboard Tab 2 | All tasks view |
| `blog-creation-agent.png` | Blog Visual Guide, Blogs Listing Page | Blog creation interface |
| `blogs-cards.png` | Blog Visual Guide, Blogs Listing Page | Blog listing cards |
| `blog-page.png` | Blog Visual Guide, Blog Detail Page | Individual blog page |
| `blog-content.png` | Blog Visual Guide, Blog Detail Page | Blog content display |
| `code-text.png` | Code Generation Visual Guide, Dashboard Tab 3, PreviewRenderer | Code editor view |
| `live-code-preview.png` | Code Generation Visual Guide, Dashboard Tab 3, PreviewRenderer | Live preview interface |
| `weatheragent.png` | Weather Agent Visual Guide | Weather information interface |
| `langhchain-buffer-memory.png` | Conversation Memory Visual Guide | Memory management visualization |

## Image Path Format

All images use relative paths from the README location:

```markdown
![Description](./public/images/image-name.png)
```

## Image Usage in Next.js

In Next.js, images in the `public` folder can be accessed:

1. **In Markdown/README**: Use relative path `./public/images/image.png`
2. **In React Components**: Use absolute path `/images/image.png`
3. **In HTML**: Use absolute path `/images/image.png`

## Adding New Images

1. Place new images in `frontend/public/images/`
2. Use descriptive filenames (lowercase with hyphens)
3. Update this reference document
4. Add image reference in appropriate README section

## Image Optimization Tips

- Use PNG format for screenshots
- Compress images before committing (use tools like TinyPNG)
- Keep file sizes reasonable (< 1MB recommended)
- Use descriptive alt text for accessibility
- Consider using Next.js Image component for production

## Next.js Image Component Usage

For production React components, use Next.js Image component:

```tsx
import Image from 'next/image'

<Image 
  src="/images/dashboard.png" 
  alt="Dashboard Screenshot"
  width={1200}
  height={800}
/>
```

---

**Total Images**: 12  
**Last Updated**: Current

