import { useEffect, useMemo } from "react";
import type { PointerEvent } from "react";
import {
  createCanvasChannel,
  IS_RENDERED_BY_UNIFORM_ATTRIBUTE,
  type ComponentInstance,
} from "@uniformdev/canvas";
import { useUniformContextualEditingState } from "@uniformdev/canvas-react";

/**
 * Helpers for components that show only part of themselves at a time
 * (carousels, accordions, tabs). In the Canvas editor the author's selection
 * decides what is visible, so a slide picked in the component tree scrolls
 * into view instead of staying hidden.
 */

/** True in Canvas edit mode. Canvas preview mode behaves like the live site. */
export function useIsCanvasEditor() {
  const { previewMode } = useUniformContextualEditingState({ global: true });
  return previewMode === "editor";
}

/** Every component id in a subtree, including the subtree's own. */
function subtreeIds(node: ComponentInstance | undefined, into = new Set<string>()) {
  if (!node) return into;
  if (node._id) into.add(node._id);
  for (const children of Object.values(node.slots ?? {})) {
    for (const child of children ?? []) subtreeIds(child, into);
  }
  return into;
}

/**
 * Inside a pattern Canvas uses `patternInstance|component` ids, and copies made
 * by a `$loop` arrive as `$V:<loop>-<n>><template>`. Both forms match the plain id.
 */
function idsMatch(a: string, b: string) {
  if (a === b || a.endsWith(`|${b}`) || b.endsWith(`|${a}`)) return true;
  return loopTemplateId(a) === b || loopTemplateId(b) === a;
}

function loopTemplateId(id: string): string | undefined {
  return id.startsWith("$V:") ? id.slice(id.lastIndexOf(">") + 1) : undefined;
}

/**
 * Whether the Canvas selection is `component` or anything inside it, for
 * something that is open or closed as a whole (a dropdown, a mobile menu).
 * `undefined` outside the editor: the component keeps its own behavior.
 */
export function useSelectionWithin(component?: ComponentInstance): boolean | undefined {
  const { selectedComponentReference, previewMode } = useUniformContextualEditingState({
    global: true,
  });
  const selectedId = selectedComponentReference?.id;
  const ids = useMemo(() => subtreeIds(component), [component]);

  if (previewMode !== "editor") return undefined;
  return Boolean(selectedId && [...ids].some((id) => idsMatch(id, selectedId)));
}

/**
 * The id of the child that holds the Canvas selection (the child itself or
 * anything inside it). `undefined` outside the editor or when the selection is
 * elsewhere, so the component keeps the visitor's choice.
 */
export function useSelectedBranch(children?: ComponentInstance[]): string | undefined {
  const { selectedComponentReference, previewMode } = useUniformContextualEditingState({
    global: true,
  });
  const selectedId = selectedComponentReference?.id;
  const isEditing = previewMode === "editor";

  return useMemo(() => {
    if (!isEditing || !selectedId) return undefined;
    return children?.find((child) =>
      [...subtreeIds(child)].some((id) => idsMatch(id, selectedId))
    )?._id;
  }, [children, isEditing, selectedId]);
}

/**
 * Select a component in the Canvas tree from inside the preview, so its
 * fields open. Posts to the Canvas window and to this one, as a click in the
 * preview does, so the highlighter moves too.
 */
export function useSelectInCanvas() {
  const isEditing = useIsCanvasEditor();
  const channel = useMemo(() => {
    if (!isEditing || typeof window === "undefined") return undefined;
    const parent = window.opener ?? window.top;
    const broadcastTo = parent && parent !== window ? [parent, window] : [window];
    return createCanvasChannel({ broadcastTo, listenTo: [window] });
  }, [isEditing]);

  useEffect(() => () => channel?.destroy(), [channel]);

  return (id: string | undefined) => {
    if (!id || !channel) return;
    channel.selectComponent(id);
  };
}

/**
 * Props that keep a control (carousel arrow, dot) working in the Canvas
 * editor. In edit mode Canvas turns every click on the preview into "select
 * the component under the pointer". `data-is-rendered-by-uniform` lets the
 * control through, and the action runs on pointerdown in the capture phase so
 * Canvas never sees the click. Outside the editor it returns nothing and the
 * control keeps its own `onClick`.
 */
export function canvasControlProps(isEditing: boolean, action: () => void) {
  if (!isEditing) return {};
  return {
    [IS_RENDERED_BY_UNIFORM_ATTRIBUTE]: true,
    onPointerDownCapture: (event: PointerEvent) => {
      if (event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      action();
    },
  };
}
