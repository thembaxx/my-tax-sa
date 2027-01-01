import * as S from "@radix-ui/react-select";
import * as Toggle from "@radix-ui/react-switch";
import { Children, isValidElement, type ReactNode } from "react";
import { CaretUpDown, Check } from "./icons";
// Local shadcn Select and Switch variants.
export function Select({
  children,
  value,
  onChange,
  ...props
}: {
  value: string | number;
  onChange: (e: { target: { value: string } }) => void;
  children: ReactNode;
  "aria-label"?: string;
}) {
  return (
    <S.Root value={String(value)} onValueChange={(v) => onChange({ target: { value: v } })}>
      <S.Trigger
        {...props}
        className="choice inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold"
      >
        <S.Value />
        <S.Icon>
          <CaretUpDown />
        </S.Icon>
      </S.Trigger>
      <S.Portal>
        <S.Content
          position="popper"
          sideOffset={5}
          className="choices z-[150] overflow-auto rounded-3xl p-1.5 shadow-xl"
        >
          <S.Viewport>
            {Children.map(
              children,
              (c) =>
                isValidElement<{ value?: string | number; children: ReactNode }>(c) && (
                  <S.Item
                    className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 outline-none"
                    value={String(c.props.value ?? c.props.children)}
                  >
                    <S.ItemText>{c.props.children}</S.ItemText>
                    <S.ItemIndicator>
                      <Check />
                    </S.ItemIndicator>
                  </S.Item>
                ),
            )}
          </S.Viewport>
        </S.Content>
      </S.Portal>
    </S.Root>
  );
}
export function Switch(props: Toggle.SwitchProps) {
  return (
    <Toggle.Root
      {...props}
      className="switch ml-auto flex h-8 w-[52px] shrink-0 items-center rounded-full p-0.5 data-[state=checked]:bg-emerald-500"
    >
      <Toggle.Thumb className="block size-7 rounded-full bg-white shadow-sm transition-transform data-[state=checked]:translate-x-5" />
    </Toggle.Root>
  );
}
