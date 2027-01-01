import { cn } from "@/utils/cn";
import "./style.css";
export function Loading(props: { className?: string }) {
  const { className } = props;
  return (
    <div className={cn("loader", className)}>
      <span></span>
      <span></span>
      <span></span>
      <span></span>
    </div>
  );
}
