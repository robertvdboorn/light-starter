import React, { useSyncExternalStore } from "react";
import { UniformPlayground } from "@uniformdev/canvas-react";
import "../../components/page/page"; // Registers every component with Uniform
import { ResizablePlaygroundDecorator } from "../../components/playground/resizable-playground-decorators";

/**
 * Uniform Component Playground
 *
 * Canvas opens this page (`/uniform-playground/pattern-playground`, set as
 * `playgroundPath` in `pages/api/preview.ts`) to preview a single component
 * or component pattern. `ResizablePlaygroundDecorator` adds breakpoint
 * controls under the preview.
 *
 * The playground only works in the browser, so the server renders a
 * placeholder and the client renders the playground.
 */
const subscribe = () => () => {};

export const PlaygroundPage = () => {
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  if (!isClient) {
    return <div>Loading playground...</div>;
  }

  return (
    <UniformPlayground
      decorators={[ResizablePlaygroundDecorator]}
      contextualEditingDefaultPlaceholder="Placeholder Text"
    />
  );
};

export default PlaygroundPage;
