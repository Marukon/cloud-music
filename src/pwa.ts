import { registerSW } from "virtual:pwa-register";
import { toast } from "@/utils/toast";

export function registerPWA() {
  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      toast.info({
        title: "发现新版本",
        description: "即将刷新以完成更新",
        timeout: 4000,
        showClose: true,
      });
      window.setTimeout(() => {
        void updateSW(true);
      }, 4000);
    },
  });
}
