Update the "End Scenario" button in `src/components/Chat.tsx` (header, ~line 163) to be more visible:

- Import `LogOut` icon from `lucide-react`.
- Replace the muted button styling with:
  - `border-white/20`, `bg-white/[0.06]`, `text-foreground/90`, `font-medium`
  - `px-3.5 py-2`, flex with gap for icon
  - Hover: `hover:bg-amber-500/10 hover:border-amber-500/30 hover:text-amber-200`
- Add the `LogOut` icon (size 14) before the "End Scenario" label.

No other files affected.