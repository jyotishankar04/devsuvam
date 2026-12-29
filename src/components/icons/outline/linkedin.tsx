// Outline · linkedin · beUI Icons
import type { SVGProps } from "react";

const DRAWING = "<g><g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M 19.65 3.02 L 4.35 3.02 C 3.62 3.02 3.02 3.6 3.02 4.32 L 3.02 19.68 C 3.02 20.4 3.62 20.98 4.35 20.98 L 19.65 20.98 C 20.38 20.98 20.98 20.4 20.98 19.68 L 20.98 4.32 C 20.98 3.6 20.38 3.02 19.65 3.02 L 19.65 3.02 Z\"></path></g><path d=\"M 18.32 18.32 L 15.66 18.32 L 15.66 14.16 C 15.66 13.16 15.64 11.88 14.27 11.88 C 12.89 11.88 12.68 12.97 12.68 14.08 L 12.68 18.32 L 10.02 18.32 L 10.02 9.76 L 12.57 9.76 L 12.57 10.92 L 12.61 10.92 C 12.96 10.25 13.83 9.54 15.13 9.54 C 17.82 9.54 18.32 11.31 18.32 13.62 L 18.32 18.32 Z M 7.02 8.58 C 6.16 8.58 5.47 7.89 5.47 7.04 C 5.47 6.19 6.16 5.5 7.02 5.5 C 7.87 5.5 8.56 6.19 8.56 7.04 C 8.56 7.89 7.87 8.58 7.02 8.58 Z M 8.35 18.32 L 5.68 18.32 L 5.68 9.76 L 8.35 9.76 L 8.35 18.32 Z\" fill=\"currentColor\" fill-rule=\"evenodd\"></path><g fill=\"currentColor\" stroke-linejoin=\"round\"></g></g>";

export type OutlineLinkedinIconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Width and height in pixels, or any CSS length. */
  size?: number | string;
  /** Accessible label; leave empty when the icon is decorative. */
  title?: string;
};

export function OutlineLinkedinIcon({ size = 24, title, ...props }: OutlineLinkedinIconProps) {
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
