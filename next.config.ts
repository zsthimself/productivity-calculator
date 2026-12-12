import fs from "fs";
import path from "path";
import type { NextConfig } from "next";

// 工作树里的 node_modules 是指向主仓的符号链接，Turbopack 会拒绝 root 之外的符号链接。
// 仅在检测到符号链接时把 root 上提到父目录；主仓（真实目录）行为完全不变。
function resolveTurbopackRoot(): string | undefined {
  try {
    const nodeModules = path.join(process.cwd(), "node_modules");
    if (fs.lstatSync(nodeModules).isSymbolicLink()) {
      return path.dirname(process.cwd());
    }
  } catch {
    // node_modules 不存在时交给 Next 默认行为
  }
  return undefined;
}

const turbopackRoot = resolveTurbopackRoot();

const nextConfig: NextConfig = {
  output: "export", // 静态导出，兼容 Cloudflare Pages
  reactCompiler: true,
  ...(turbopackRoot ? { turbopack: { root: turbopackRoot } } : {}),
  images: {
    unoptimized: true, // 静态导出需要禁用图片优化
  },
};

export default nextConfig;
