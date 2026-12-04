import { readFileSync } from "node:fs";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { compileBlogMdx } from "@/lib/blog/mdx";
import { blogFilePath, isSafeSegment } from "@/lib/blog/paths";
import type { BlogPost } from "@/lib/blog/types";

async function loadPost(
  category: string,
  slug: string,
): Promise<BlogPost | null> {
  if (!isSafeSegment(category) || !isSafeSegment(slug)) {
    return null;
  }

  const filePath = blogFilePath(category, slug);
  let source: string;

  try {
    source = readFileSync(filePath, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return null;
    }
    throw error;
  }

  const { content, frontmatter } = await compileBlogMdx({
    source,
    filePath,
  });

  return {
    ...frontmatter,
    category,
    slug,
    content,
  };
}

async function getCachedPost(
  category: string,
  slug: string,
): Promise<BlogPost | null> {
  "use cache";
  cacheTag(`blog:${category}:${slug}`);
  cacheLife("max");

  return loadPost(category, slug);
}

/**
 * Cached in production (required to prerender with Cache Components).
 * Uncached in development so `.mdx` edits show up without restarting.
 */
export async function getPost(
  category: string,
  slug: string,
): Promise<BlogPost | null> {
  if (process.env.NODE_ENV === "production") {
    return getCachedPost(category, slug);
  }

  // Dev: compile MDX uncached so edits show up without a restart. Opt into
  // dynamic rendering to avoid Next's prerender error about unstable values
  // during the uncached compile.
  await connection();
  return loadPost(category, slug);
}
