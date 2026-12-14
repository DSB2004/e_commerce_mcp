import { memo } from "react";
import Markdown, { defaultUrlTransform, type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const components: Components = {
  table: ({ children }) => (
    <div
      role="region"
      aria-label="Table"
      tabIndex={0}
      className="overflow-x-auto rounded-lg border focus-visible:outline-2 focus-visible:outline-ring"
    >
      <table className="w-full border-collapse text-left">
        {children}
      </table>
    </div>
  ),
};

export const AssistantMarkdown = memo(function AssistantMarkdown({ content }: { content: string }) {
  return (
    <div className="min-w-0 space-y-3 wrap-break-word
      [&_a[href]]:underline [&_a[href]]:decoration-primary [&_a[href]]:underline-offset-2
      [&_blockquote]:border-s-2 [&_blockquote]:ps-3 [&_blockquote]:text-muted-foreground
      [&_code]:rounded [&_code]:bg-muted [&_code]:px-1
      [&_:is(h1,h2,h3,h4,h5,h6)]:font-semibold [&_h1]:text-lg [&_h2]:text-base
      [&_ol]:list-decimal [&_ul]:list-disc [&_:is(ul,ol)]:ps-5
      [&_p]:whitespace-pre-line
      [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3
      [&_pre_code]:p-0
      [&_thead]:border-b [&_thead]:bg-muted [&_tbody]:divide-y
      [&_:is(th,td)]:px-3 [&_:is(th,td)]:py-2"
    >
      <Markdown
        components={components}
        remarkPlugins={[remarkGfm]}
        skipHtml
        disallowedElements={["img"]}
        urlTransform={(url) => defaultUrlTransform(url) || undefined}
      >
        {content}
      </Markdown>
    </div>
  );
});
