// Outline · messages · beUI Icons
import type { SVGProps } from "react";

const DRAWING = "<g><g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3 c5.1 0 9.25 3.7 9.25 8.25 S17.1 19.5 12 19.5 c-1.1 0 -2.2 -.2 -3.2 -.5 L4.6 20.9 c-.6 .2 -1.1 -.35 -.9 -.9 l1.1 -3.1 C3.6 15.4 2.75 13.4 2.75 11.25 2.75 6.7 6.9 3 12 3 Z\"></path></g><g fill=\"currentColor\"><circle cx=\"8\" cy=\"11.25\" r=\"1.1\"></circle><circle cx=\"12\" cy=\"11.25\" r=\"1.1\"></circle><circle cx=\"16\" cy=\"11.25\" r=\"1.1\"></circle></g></g>";

export type OutlineMessagesIconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Width and height in pixels, or any CSS length. */
  size?: number | string;
  /** Accessible label; leave empty when the icon is decorative. */
  title?: string;
};

export function OutlineMessagesIcon({ size = 24, title, ...props }: OutlineMessagesIconProps) {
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
