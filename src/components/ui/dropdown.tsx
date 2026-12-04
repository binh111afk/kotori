"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CaretDown, Check } from "@phosphor-icons/react";
import { ModalPortal } from "./modal-portal";
import { cn } from "@/lib/cn";

export interface DropdownOption { value: string; label: string; disabled?: boolean }

function menuPosition(button: HTMLButtonElement): CSSProperties {
  const rect = button.getBoundingClientRect();
  const below = innerHeight - rect.bottom - 20;
  const above = rect.top - 20;
  const upwards = below < 200 && above > below;
  const width = Math.min(rect.width, innerWidth - 24);
  return { width, left: Math.max(12, Math.min(rect.left, innerWidth - width - 12)),
    maxHeight: Math.max(48, Math.min(300, upwards ? above : below)),
    ...(upwards ? { bottom: innerHeight - rect.top + 8 } : { top: rect.bottom + 8 }) };
}

export function Dropdown({ id, label, value, options, onChange, placeholder = "Chọn một mục", disabled = false, name, className }: {
  id?: string; label: string; value: string; options: readonly DropdownOption[];
  onChange: (value: string) => void; placeholder?: string; disabled?: boolean; name?: string; className?: string;
}) {
  const generatedId = useId();
  const listId = `${generatedId}-options`;
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [position, setPosition] = useState<CSSProperties>({});
  const reduce = useReducedMotion();
  const selected = options.findIndex((option) => option.value === value);

  function show(index = selected >= 0 ? selected : options.findIndex((option) => !option.disabled)) {
    if (disabled || !options.some((option) => !option.disabled)) return;
    setPosition(menuPosition(trigger.current!));
    setActive(index);
    setOpen(true);
  }

  function choose(index: number) {
    if (!options[index] || options[index].disabled) return;
    onChange(options[index].value);
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Tab" || event.key === "Escape") { setOpen(false); return; }
    if (["Enter", " "].includes(event.key)) {
      event.preventDefault();
      if (open) choose(active); else show();
      return;
    }
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      const enabled = options.map((option, i) => option.disabled ? -1 : i).filter((i) => i >= 0);
      if (!enabled.length) return;
      const step = event.key === "ArrowUp" ? -1 : 1;
      const index = event.key === "Home" ? enabled[0] : event.key === "End" ? enabled.at(-1)! :
        enabled[(enabled.indexOf(active) + step + enabled.length) % enabled.length];
      if (open) setActive(index); else show(event.key === "ArrowUp" ? enabled.at(-1)! : selected >= 0 ? selected : enabled[0]);
    } else if (event.key.length === 1) {
      const index = options.findIndex((option) => !option.disabled && option.label.toLocaleLowerCase().startsWith(event.key.toLocaleLowerCase()));
      if (index >= 0) { event.preventDefault(); if (open) setActive(index); else show(index); }
    }
  }

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!trigger.current?.contains(event.target as Node) && !list.current?.contains(event.target as Node)) setOpen(false);
    };
    const reposition = () => {
      if (!trigger.current) return;
      const rect = trigger.current.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) setOpen(false);
      else setPosition(menuPosition(trigger.current));
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", reposition);
    // Scrolling the list itself should not close it.
    const scroll = (event: Event) => { if (!list.current?.contains(event.target as Node)) reposition(); };
    window.addEventListener("scroll", scroll, true);
    return () => { document.removeEventListener("pointerdown", outside); window.removeEventListener("resize", reposition); window.removeEventListener("scroll", scroll, true); };
  }, [open]);

  useEffect(() => {
    const menu = list.current;
    const option = document.getElementById(`${listId}-${active}`);
    if (!open || !menu || !option) return;
    // Scroll only the menu; scrollIntoView can move the page and dismiss it.
    if (option.offsetTop < menu.scrollTop) menu.scrollTop = option.offsetTop;
    else if (option.offsetTop + option.offsetHeight > menu.scrollTop + menu.clientHeight) {
      menu.scrollTop = option.offsetTop + option.offsetHeight - menu.clientHeight;
    }
  }, [active, listId, open]);

  return <>
    {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
    <button ref={trigger} id={id} type="button" role="combobox" aria-label={label} aria-haspopup="listbox" aria-controls={open ? listId : undefined}
      aria-expanded={open} aria-activedescendant={open ? `${listId}-${active}` : undefined} disabled={disabled}
      onClick={() => open ? setOpen(false) : show()} onKeyDown={onKeyDown} onBlur={() => setOpen(false)}
      className={cn("flex min-h-11 w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-border-strong bg-background px-3.5 py-3 text-left text-base outline-none transition-colors hover:bg-surface-2 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50", className)}>
      <span className={cn("min-w-0 flex-1 truncate", selected < 0 && "text-muted")}>{options[selected]?.label ?? placeholder}</span>
      <CaretDown size={16} weight="bold" aria-hidden className={cn("shrink-0 text-muted transition-transform motion-reduce:transition-none", open && "rotate-180")} />
    </button>
    <ModalPortal><AnimatePresence>{open && <motion.ul ref={list} id={listId} role="listbox" aria-label={label}
      initial={reduce ? false : { opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
      style={position} className="fixed z-[80] overflow-y-auto overscroll-contain rounded-2xl border border-border-strong bg-surface p-1.5 shadow-lift">
      {options.map((option, index) => <li key={option.value} id={`${listId}-${index}`} role="option" aria-selected={option.value === value} aria-disabled={option.disabled || undefined}
        onPointerDown={(event) => event.preventDefault()} onPointerMove={() => !option.disabled && setActive(index)} onClick={() => choose(index)}
        className={cn("flex min-h-11 cursor-pointer items-start gap-3 rounded-xl px-3 py-2.5 text-sm leading-relaxed transition-colors",
          active === index && "bg-surface-2", option.value === value && "font-semibold text-primary-text", option.disabled && "cursor-not-allowed opacity-40")}>
        <span className="min-w-0 flex-1 break-words">{option.label}</span>
        <span className="mt-0.5 grid size-5 shrink-0 place-items-center">{option.value === value && <Check size={16} weight="bold" aria-hidden />}</span>
      </li>)}
    </motion.ul>}</AnimatePresence></ModalPortal>
  </>;
}
