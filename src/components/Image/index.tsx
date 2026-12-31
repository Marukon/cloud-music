import { DEFAULT_IMG } from "@/constant/config";
import { cn } from "@/utils/cn";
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
  const [isLoad, setIsLoad] = useState(false);
  const [url, setUrl] = useState(src);
  useEffect(() => {
    setUrl(src);
  }, [src]);
  return (
    <img
      src={url}
      alt={alt}
      className={cn(
        className,
        opacityDuration && "transition-opacity duration-300",
        (!isLoad && opacityDuration) ? "opacity-0" : "opacity-100",
      )}
      onLoad={(e) => {
        setIsLoad(true);
        onLoad?.(e);
      }}
      onError={(e) => {
        setUrl(DEFAULT_IMG);
        setIsLoad(true);
        onError?.(e);
      }}
      {...rest}
    />
  );
}
