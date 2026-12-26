/**
 * [INPUT]: 无外部依赖（纯静态 SSR GEO 事实文案）
 * [OUTPUT]: 导出 OvertimePayGeoNote —— /calculator/overtime-pay 首屏 Hero 副标题下方 SSR GEO 事实说明（含 free + no signup）
 * [POS]: src/components 的服务端首屏事实组件，零客户端 JS 体积，确保原始 HTML 首屏可被 AI 爬虫与搜索摘要直接读取（BL-293）
 * [PROTOCOL]: 变更时更新此头部，并同步检查 page.tsx 调用条件与 scripts/test-arch-guard.mjs 的 BL-293 断言
 */

export default function OvertimePayGeoNote() {
    return (
        <p
            data-geo-note="overtime-pay"
            className="mt-4 max-w-2xl mx-auto text-sm md:text-base text-[var(--text-secondary)] font-body leading-relaxed"
        >
            100% free overtime pay calculator with no signup or account required—runs locally in your browser with instant 1.5x time-and-a-half and 2x double-time results.
        </p>
    );
}
