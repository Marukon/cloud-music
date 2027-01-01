import { DEFAULT_IMG } from "@/constant/config";
import { useEffect, useState } from "react";

type CustomImageProps = {
  opacityDuration?: boolean;
};

export function Images(
  props: React.ImgHTMLAttributes<HTMLImageElement> & CustomImageProps,
) {
  const {
    opacityDuration = true,
    src,
    alt,
    className,
    onLoad,
    onError,
    ...rest
  } = props;
  const [url, setUrl] = useState(src);
  useEffect(() => {
    setUrl(src);
  }, [src]);
  return (
    <img
      src={url}
      alt={alt}
      className={className}
      onLoad={(e) => {
        onLoad?.(e);
      }}
      onError={(e) => {
        setUrl(DEFAULT_IMG);
        onError?.(e);
      }}
      {...rest}
    />
  );
}
