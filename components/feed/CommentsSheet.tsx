"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Send } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Sheet } from "@/components/ui/Sheet";
import { TimeAgo } from "@/components/ui/TimeAgo";
import { useToast } from "@/components/ui/Toast";
import { useApp } from "@/lib/store";
import { scanText } from "@/lib/safety";
import type { Post } from "@/lib/types";

export function CommentsSheet({ post, onClose }: { post: Post | null; onClose: () => void }) {
  const { state, addComment } = useApp();
  const { push } = useToast();
  const [body, setBody] = useState("");

  if (!post) return null;
  const item = post;

  const findings = scanText(body);

  function submit() {
    if (!body.trim()) return;
    if (body.trim().length > 500) {
      push("Keep comments under 500 characters.", "error");
      return;
    }
    addComment(item.id, body.trim());
    setBody("");
    push("Comment added.", "info");
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title="Neighbourhood chat"
      description={post.title}
      footer={null}
    >
      <div className="comment-list">
        {post.comments.length ? (
          post.comments.map((comment) => (
            <div key={comment.id} className="comment">
              <Avatar author={comment.author} size="sm" />
              <div className="comment-body">
                <div className="comment-meta">
                  <b>{comment.author.name}</b>
                  <span>@{comment.author.handle}</span>
                  <TimeAgo iso={comment.createdAt} />
                </div>
                <p>{comment.body}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="empty" style={{ padding: 24 }}>
            <p>No replies yet. A small helpful note goes a long way.</p>
          </div>
        )}
      </div>

      <div className="comment-compose">
        <Avatar author={state.profile} size="sm" />
        <input
          value={body}
          onChange={(event) => setBody(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              submit();
            }
          }}
          placeholder="Add a helpful note…"
          aria-label="Write a comment"
          maxLength={500}
        />
        <button type="button" className="btn btn-primary btn-sm" onClick={submit} disabled={!body.trim()}>
          <Send size={15} aria-hidden /> <span className="sr-only">Send comment</span>
        </button>
      </div>

      {findings.length ? (
        <p className="hint" style={{ marginTop: 8, color: "var(--amber)" }}>
          Careful: {findings[0].advice}
        </p>
      ) : null}

      <Link href={`/item/${post.id}`} className="comment-thread-link">
        Open the full post <ArrowUpRight size={13} aria-hidden />
      </Link>
    </Sheet>
  );
}
