import type { Author } from "@/lib/types";

interface AvatarProps {
  author: Pick<Author, "name" | "initials" | "palette">;
  size?: "sm" | "md" | "lg" | "xl";
  ringed?: boolean;
  className?: string;
}

const SIZES = { sm: "avatar-sm", md: "", lg: "avatar-lg", xl: "avatar-xl" } as const;

export function Avatar({ author, size = "md", ringed, className = "" }: AvatarProps) {
  const classes = `avatar ${SIZES[size]} palette-${author.palette} ${className}`.trim();
  const label = author.name || "Neighbour";

  if (ringed) {
    return (
      <span className={`${classes} avatar-ringed`} title={label} aria-hidden>
        <span>{author.initials}</span>
      </span>
    );
  }

  return (
    <span className={classes} title={label} aria-hidden>
      {author.initials}
    </span>
  );
}
