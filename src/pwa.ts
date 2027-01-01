import { registerSW } from "virtual:pwa-register";
import { toast } from "@/utils/toast";

export function registerPWA() {
  const duration = 4000;
  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      toast.info({
        description: "发现新版本,即将刷新以完成更新~",
        timeout: duration,
        showClose: true,
      });
      window.setTimeout(() => {
        void updateSW(true);
      }, duration);
    },
  });
}
