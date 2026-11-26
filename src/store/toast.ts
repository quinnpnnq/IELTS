import { create } from "zustand";

interface ToastState { msg: string; key: number; show(msg: string): void }
export const useToast = create<ToastState>(set => ({ msg: "", key: 0, show: msg => set(s => ({ msg, key: s.key + 1 })) }));
export const toast = (msg: string) => useToast.getState().show(msg);
