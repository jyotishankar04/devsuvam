// Outline · next · beUI Icons
import type { SVGProps } from "react";

const DRAWING = "<g><g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M2.75 12 a9.25 9.25 0 1 0 18.5 0 a9.25 9.25 0 1 0 -18.5 0 Z\"></path><path d=\"M6.75 12 L16.47 12\"></path><path d=\"M13.11 8.11 L15.94 10.94 Q17 12 15.94 13.06 L13.11 15.89\"></path></g></g>";

export type OutlineNextIconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Width and height in pixels, or any CSS length. */
  size?: number | string;
  /** Accessible label; leave empty when the icon is decorative. */
  title?: string;
};

export function OutlineNextIcon({ size = 24, title, ...props }: OutlineNextIconProps) {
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
