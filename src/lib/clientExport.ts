/**
 * @INPUT: 浏览器环境可选（SSR 安全防护）；接收文本、CSV 字符串与下载文件名
 * @OUTPUT: 导出 copyTextWithFallback、downloadCsvFile 与 printCurrentPage 纯客户端副作用封装
 * @POS: src/lib 的浏览器导出与剪贴板共用 helper，消除 Calculator / PhysicalTherapyCalculator / DataEntryProductivityCalculator 重复样板代码
 *
 * @SYNC: 变更导出行为或降级策略时同步更新本文件头部
 */

/* ==================== Clipboard / CSV / Print Helpers ==================== */

export async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 降级到隐藏 textarea + execCommand
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "true");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function downloadCsvFile(csv: string, filename: string): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function printCurrentPage(): void {
  if (typeof window !== "undefined" && typeof window.print === "function") {
    window.print();
  }
}
