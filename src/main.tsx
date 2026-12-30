import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App.tsx";

import "./style.css";
import "@/styles/global.css";
import { ToastProvider } from "@/baseUi/Toast/index.tsx";
import { registerPWA } from "./pwa";
import { usePlayerStore } from "./stores/usePlayerStore";
import { usePlayeListStore } from "./stores/usePlayListStore";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // 1分钟内数据视为新鲜
      retry: 2, // 失败重试1次
      refetchOnWindowFocus: false,
    },
  },
});

// 列表恢复后再挂载播放器，避免初始化或用户操作读到空列表。
void Promise.all([
  usePlayerStore.persist.rehydrate(),
  usePlayeListStore.persist.rehydrate(),
]).then(() => {
  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <App />
        </ToastProvider>
      </QueryClientProvider>
    </React.StrictMode>,
  );
});

registerPWA();
