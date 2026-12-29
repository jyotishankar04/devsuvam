// Outline · home · beUI Icons
import type { SVGProps } from "react";

const DRAWING = "<g><g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9.95 4.1 Q12 2.5 14.05 4.1 L19.2 8.15 Q21.25 9.75 21.25 12.35 L21.25 17.25 Q21.25 21.25 17.25 21.25 L6.75 21.25 Q2.75 21.25 2.75 17.25 L2.75 12.35 Q2.75 9.75 4.8 8.15 Z\"></path><path d=\"M9.5 21.25 V17.5 a2.5 2.5 0 0 1 5 0 V21.25\"></path></g></g>";

export type OutlineHomeIconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Width and height in pixels, or any CSS length. */
  size?: number | string;
  /** Accessible label; leave empty when the icon is decorative. */
  title?: string;
};

export function OutlineHomeIcon({ size = 24, title, ...props }: OutlineHomeIconProps) {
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
