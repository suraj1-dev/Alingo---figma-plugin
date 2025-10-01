// code.ts (plugin side)
import * as Networker from "monorepo-networker";
import { initializeNetwork } from "@common/network/init";
import { NetworkSide } from "@common/network/sides";
import { NetworkMessages } from "@common/network/messages";

const UI_WIDTH = 420;
const UI_HEIGHT = 600;

// Helper functions
function isTopLevelFrame(node: SceneNode): node is FrameNode {
  return node && node.type === "FRAME" && node.parent === figma.currentPage;
}

function findMisalignedFrames() {
  const frames = figma.currentPage.children.filter(isTopLevelFrame);
  const out = frames.filter(f => {
    const xDecimal = Math.abs(f.x - Math.round(f.x)) > 1e-6;
    const yDecimal = Math.abs(f.y - Math.round(f.y)) > 1e-6;
    return xDecimal || yDecimal;
  }).map(f => ({
    id: f.id,
    name: f.name,
    x: f.x,
    y: f.y
  }));
  return out;
}

async function bootstrap() {
  // Initialize the network layer
  initializeNetwork(NetworkSide.PLUGIN);

  // Show UI based on editor type
  if (figma.editorType === "figma") {
    figma.showUI(__html__, {
      width: UI_WIDTH,
      height: UI_HEIGHT,
      title: "Aligno - Frame Alignment Tool",
    });
  } else if (figma.editorType === "figjam") {
    figma.showUI(__html__, {
      width: UI_WIDTH,
      height: UI_HEIGHT,
      title: "Aligno - FigJam Edition",
    });
  }

  console.log("Bootstrapped @", Networker.Side.current.getName());

  // Register message handlers for UI requests
  // @ts-expect-error: ANALYZE_FRAMES may not be present on NetworkMessages type
  NetworkMessages?.ANALYZE_FRAMES?.onRequest(() => {
    const frames = findMisalignedFrames();
    return { frames };
  });

  // @ts-expect-error: HIGHLIGHT_FRAME may not be present on NetworkMessages type
  NetworkMessages?.HIGHLIGHT_FRAME?.onRequest(({ id }: { id: string }) => {
    const node = figma.getNodeById(id);
    if (node && node.type !== "DOCUMENT") {
      // Only SceneNode can be selected and zoomed into
      figma.currentPage.selection = [node as SceneNode];
      figma.viewport.scrollAndZoomIntoView([node as SceneNode]);
      return { success: true };
    }
    return { success: false };
  });

  // @ts-expect-error: RENAME_FRAME may not be present on NetworkMessages type
  NetworkMessages?.RENAME_FRAME?.onRequest(({ id, newName }: { id: string, newName?: string }) => {
    const node = figma.getNodeById(id);
    if (node && node.type === "FRAME") {
      node.name = newName || node.name;
      const frames = findMisalignedFrames();
      return { frames, success: true };
    }
    return { success: false };
  });

  // @ts-expect-error: SNAP_FRAMES may not be present on NetworkMessages type
  NetworkMessages?.SNAP_FRAMES?.onRequest(({ ids }: { ids: string[] }) => {
    const frameIds = Array.isArray(ids) ? ids : [];
    let snappedCount = 0;

    for (const id of frameIds) {
      const node = figma.getNodeById(id);
      // Ensure node is a SceneNode, a top-level frame, and not a PageNode or DocumentNode before accessing x/y
      if (
        node &&
        node.type === "FRAME" &&
        isTopLevelFrame(node)
      ) {
        // node is FrameNode here
        node.x = Math.round(node.x);
        node.y = Math.round(node.y);
        snappedCount++;
      }
    }
    figma.notify(`✨ Snapped ${snappedCount} frame${snappedCount === 1 ? "" : "s"} into alignment!`);

    const frames = findMisalignedFrames();
    return { frames, snappedCount };
  });

  // @ts-expect-error: CLOSE_PLUGIN may not be present on NetworkMessages type
  NetworkMessages?.CLOSE_PLUGIN?.onRequest(() => {
    figma.closePlugin();
    return { success: true };
  });

  // Send initial greeting to UI
  NetworkMessages.HELLO_UI.send({ text: "Hey there, UI! Plugin initialized." });
}

// Error handling wrapper
bootstrap().catch((err) => {
  console.error("Plugin error:", err);
  figma.notify("⚠️ Aligno encountered an error. Check console.");
  figma.closePlugin();
});
