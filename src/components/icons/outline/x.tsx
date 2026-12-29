// Outline · x · beUI Icons
import type { SVGProps } from "react";

const DRAWING = "<g><g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></g><g fill=\"currentColor\" stroke-linejoin=\"round\"><path d=\"M 13.77 10.54 L 20.69 2.5 L 19.05 2.5 L 13.04 9.48 L 8.24 2.5 L 2.7 2.5 L 9.96 13.06 L 2.7 21.5 L 4.34 21.5 L 10.69 14.12 L 15.76 21.5 L 21.3 21.5 Z M 11.52 13.16 L 10.79 12.1 L 4.93 3.73 L 7.45 3.73 L 12.18 10.49 L 12.91 11.54 L 19.05 20.32 L 16.53 20.32 Z\"></path></g></g>";

export type OutlineXIconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Width and height in pixels, or any CSS length. */
  size?: number | string;
  /** Accessible label; leave empty when the icon is decorative. */
  title?: string;
};

export function OutlineXIcon({ size = 24, title, ...props }: OutlineXIconProps) {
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
