// Router siêu nhẹ theo #hash: nút Back của trình duyệt hoạt động, chạy được trên mọi static server.
import { useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => { addEventListener("hashchange", cb); return () => removeEventListener("hashchange", cb); };
const getPath = () => decodeURIComponent(location.hash.replace(/^#\/?/, "")) || "today";

export function useRoute() {
  const path = useSyncExternalStore(subscribe, getPath, () => "today");
  const [page, ...rest] = path.split("/");
  return { path, page, param: rest.join("/") || undefined };
}
export const navigate = (path: string) => { location.hash = "/" + path; };
export const href = (path: string) => "#/" + path;
