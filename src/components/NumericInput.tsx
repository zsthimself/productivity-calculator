/**
 * [INPUT]: 依赖 react (useState) 与 src/lib/numericInput 纯状态机辅助函数
 * [OUTPUT]: 导出 NumericInput 受控数字输入组件及 NumericInputProps 类型
 * [POS]: src/components 的统一受控数字输入原子组件，根治输入中途 Math.max/Number() 清空弹回问题
 * [PROTOCOL]: 变更时更新此头部，并同步更新 src/components/_META.md 与 src/components/CLAUDE.md
 */
"use client";

import React, { useState } from "react";
import {
  applyNumericDraftChange,
  commitNumericDraft,
  formatNumericValue,
} from "@/lib/numericInput";

export interface NumericInputProps
  extends Omit<
    React.ComponentProps<"input">,
    "value" | "onChange" | "type" | "min" | "max"
  > {
  value: number;
  onValueChange: (val: number) => void;
  min?: number;
  max?: number;
  emptyFallback?: number;
}

export function NumericInput({
  value,
  onValueChange,
  min,
  max,
  emptyFallback,
  inputMode,
  onFocus,
  onBlur,
  ...rest
}: NumericInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState(() => formatNumericValue(value));

  const displayValue = isFocused ? draft : formatNumericValue(value);
  const resolvedInputMode = inputMode ?? (min === undefined || min < 0 ? "text" : "decimal");

  const handleFocus = (event: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    setDraft(formatNumericValue(value));
    onFocus?.(event);
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const result = applyNumericDraftChange(event.target.value, { min, max, emptyFallback });
    if (!result.accept) return;
    setDraft(result.draft);
    if (result.emittedValue !== null) {
      onValueChange(result.emittedValue);
    }
  };

  const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    const committed = commitNumericDraft(draft, { min, max, emptyFallback });
    setIsFocused(false);
    setDraft(committed.draft);
    onValueChange(committed.value);
    onBlur?.(event);
  };

  return (
    <input
      {...rest}
      type="text"
      inputMode={resolvedInputMode}
      min={min}
      max={max}
      value={displayValue}
      onFocus={handleFocus}
      onChange={handleChange}
      onBlur={handleBlur}
    />
  );
}

export default NumericInput;
