// Outline · sun · beUI Icons
import type { SVGProps } from "react";

const DRAWING = "<g><g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7.75 12 a4.25 4.25 0 1 0 8.5 0 a4.25 4.25 0 1 0 -8.5 0 Z\"></path><path d=\"M19 12 L21.25 12\"></path><path d=\"M16.95 16.95 L18.54 18.54\"></path><path d=\"M12 19 L12 21.25\"></path><path d=\"M7.05 16.95 L5.46 18.54\"></path><path d=\"M5 12 L2.75 12\"></path><path d=\"M7.05 7.05 L5.46 5.46\"></path><path d=\"M12 5 L12 2.75\"></path><path d=\"M16.95 7.05 L18.54 5.46\"></path></g></g>";

export type OutlineSunIconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Width and height in pixels, or any CSS length. */
  size?: number | string;
  /** Accessible label; leave empty when the icon is decorative. */
  title?: string;
};

export function OutlineSunIcon({ size = 24, title, ...props }: OutlineSunIconProps) {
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
