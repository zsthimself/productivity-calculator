/**
 * [INPUT]: React useState, lucide-react Copy/Check 图标, formula 字符串与可选 label
 * [OUTPUT]: CopyFormulaButton 客户端微组件 —— 一键复制 Excel 公式并显示复制成功反馈状态
 * [POS]: src/components 的轻量客户端按钮，供服务端渲染的 PtoAccrualSeoContent 按需挂载以保持最小 JS 体积
 * [PROTOCOL]: 变更时更新此头部，并确保保留 data-copy-formula 属性供回归断言识别
 */
"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyFormulaButtonProps {
    formula: string;
    label?: string;
}

export default function CopyFormulaButton({ formula, label = "Copy Excel Formula" }: CopyFormulaButtonProps) {
    const [copied, setCopied] = useState(false);

    function handleCopy() {
        const markCopied = () => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        };
        if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(formula).then(markCopied).catch(() => {});
            return;
        }
        if (typeof document !== "undefined") {
            const ta = document.createElement("textarea");
            ta.value = formula;
            ta.setAttribute("readonly", "");
            ta.style.position = "absolute";
            ta.style.left = "-9999px";
            document.body.appendChild(ta);
            ta.select();
            try {
                document.execCommand("copy");
                markCopied();
            } catch {
                // ignore copy error in restricted environments
            }
            document.body.removeChild(ta);
        }
    }

    return (
        <button
            type="button"
            onClick={handleCopy}
            data-copy-formula={formula}
            aria-label={`${label}: ${formula}`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-white/15 bg-white/5 text-[11px] font-mono text-slate-200 hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)] transition shrink-0"
        >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? "Copied" : label}</span>
        </button>
    );
}
