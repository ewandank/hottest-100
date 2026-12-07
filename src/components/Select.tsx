import { cn } from "cn";
import ChevronDown from "lucide-solid/icons/chevron-down";
import { type JSX, splitProps } from "solid-js";

type SelectProps = Omit<JSX.SelectHTMLAttributes<HTMLSelectElement>, "size"> & {
  size?: "sm" | "default";
};

function Select(props: SelectProps) {
  const [local, others] = splitProps(props, ["class", "size"]);
  const size = () => local.size ?? "default";

  return (
    <div
      class={cn("group/select relative w-fit has-[select:disabled]:opacity-50", local.class)}
      data-slot="select-wrapper"
      data-size={size()}
    >
      <select
        data-slot="select"
        data-size={size()}
        class="border-input selection:bg-primary selection:text-primary-foreground aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 h-8 w-full min-w-0 appearance-none rounded-lg border bg-transparent py-1 pr-8 pl-2.5 text-sm transition-colors outline-none select-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed aria-invalid:ring-3 data-[size=sm]:h-7 data-[size=sm]:rounded-[min(var(--radius-md),10px)] data-[size=sm]:py-0.5"
        {...others}
      />
      <ChevronDown
        class="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground select-none"
        aria-hidden="true"
        data-slot="select-icon"
      />
    </div>
  );
}

function SelectOption(props: JSX.OptionHTMLAttributes<HTMLOptionElement>) {
  const [local, others] = splitProps(props, ["class"]);

  return (
    <option
      data-slot="select-option"
      class={cn("bg-[Canvas] text-[CanvasText]", local.class)}
      {...others}
    />
  );
}

function SelectOptGroup(props: JSX.OptgroupHTMLAttributes<HTMLOptGroupElement>) {
  const [local, others] = splitProps(props, ["class"]);

  return (
    <optgroup
      data-slot="select-optgroup"
      class={cn("bg-[Canvas] text-[CanvasText]", local.class)}
      {...others}
    />
  );
}

export { Select, SelectOptGroup, SelectOption };
