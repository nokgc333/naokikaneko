import { compileMDX } from "next-mdx-remote/rsc";
import rehypeSanitize from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import TaskListCheckbox from "./task-list-checkbox";

type ArticleBodyProps = {
  source: string;
  className: string;
  headingIds?: boolean;
};

export default async function ArticleBody({
  source,
  className,
  headingIds = false,
}: ArticleBodyProps) {
  const { content } = await compileMDX({
    source,
    components: { input: TaskListCheckbox },
    options: {
      mdxOptions: {
        remarkPlugins: [remarkGfm],
        // Sanitizing comes last, so that nothing is added to the page after it.
        rehypePlugins: headingIds ? [rehypeSlug, rehypeSanitize] : [rehypeSanitize],
      },
    },
  });

  return <div className={`prose mt-6 [&_img]:mx-auto [&_img]:block ${className}`}>{content}</div>;
}
