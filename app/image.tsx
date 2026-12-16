import NextImage, { type ImageProps } from "next/image";
import { basePath } from "./products";
export default function Image({ src, ...props }: ImageProps) {
  return (
    <NextImage
      {...props}
      src={typeof src === "string" ? basePath + src : src}
      alt={props.alt}
    />
  );
}
