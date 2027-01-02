import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { motion, useDragControls, useReducedMotion } from "motion/react";
import { X } from "@phosphor-icons/react";
import { sx } from "../lib/format";
import { IconButton } from "./Button";

export type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
};

function ModalSheet({
  open,
  onOpenChange,
  title,
  eyebrow,
  children,
  footer,
  className,
}: SheetProps) {
  const controls = useDragControls();
  const reduce = useReducedMotion();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-overlay" />
        <Dialog.Content asChild aria-describedby={undefined}>
          <motion.div
            className={sx("sheet", className)}
            drag={reduce ? false : "y"}
            dragControls={controls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 1 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 650) onOpenChange(false);
            }}
          >
            {/* Only the header starts a drag, so the body keeps its own scrolling. */}
            <header
              className="sheet-header"
              onPointerDown={(event) => {
                if (!(event.target as Element).closest("button")) controls.start(event);
              }}
            >
              <div className="sheet-grabber" aria-hidden />
              <div className="sheet-heading">
                {eyebrow && <small className="eyebrow">{eyebrow}</small>}
                <Dialog.Title className="sheet-title">{title}</Dialog.Title>
              </div>
              <Dialog.Close asChild>
                <IconButton label="Close">
                  <X size={18} weight="bold" />
                </IconButton>
              </Dialog.Close>
            </header>
            <div className="sheet-body">{children}</div>
            {footer && <div className="sheet-footer">{footer}</div>}
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** shadcn-style bottom sheet for settings and record detail. */
export function Sheet(props: SheetProps) {
  return <ModalSheet {...props} />;
}

/** shadcn-style bottom drawer used by the Ask surface. */
export function Drawer(props: SheetProps) {
  return <ModalSheet {...props} className={sx("drawer", props.className)} />;
}
