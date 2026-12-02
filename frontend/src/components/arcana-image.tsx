import Image from "next/image";
import images from "../data/arcana-images.json";

export default function ArcanaImage({ number, variant = "normal", size = "card" }: {
  number: number;
  variant?: "normal" | "chibi";
  size?: "card" | "detail" | "small" | "result";
}) {
  const image = images.find(image => image.number === (number === 22 ? 0 : number) && image.variant === variant);
  if (!image) return null;
  const sizes = { card: "(max-width: 600px) calc(100vw - 66px), (max-width: 1023px) 40vw, 280px", detail: "(max-width: 600px) 80vw, 360px", small: "64px", result: "180px" };
  return <Image src={image.src} width={image.width} height={image.height} sizes={sizes[size]} alt="" className={`arcana-art arcana-art--${size}`} />;
}
