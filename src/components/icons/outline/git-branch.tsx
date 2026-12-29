// Outline · git-branch · beUI Icons
import type { SVGProps } from "react";

const DRAWING = "<g><g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4.25 5.25 a2.5 2.5 0 1 0 5 0 a2.5 2.5 0 1 0 -5 0 Z\"></path><path d=\"M4.25 18.75 a2.5 2.5 0 1 0 5 0 a2.5 2.5 0 1 0 -5 0 Z\"></path><path d=\"M6.75 7.75 V16.25\"></path><path d=\"M14.75 5.25 a2.5 2.5 0 1 0 5 0 a2.5 2.5 0 1 0 -5 0 Z\"></path><path d=\"M17.25 7.75 V9.5 c0 5 -3.5 8.75 -8 9.25\"></path></g></g>";

export type OutlineGitBranchIconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Width and height in pixels, or any CSS length. */
  size?: number | string;
  /** Accessible label; leave empty when the icon is decorative. */
  title?: string;
};

export function OutlineGitBranchIcon({ size = 24, title, ...props }: OutlineGitBranchIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <g dangerouslySetInnerHTML={{ __html: DRAWING }} />
    </svg>
  );
}
