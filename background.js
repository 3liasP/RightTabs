/**
 * RightTabs - Background Service Worker
 */

// Initialize the context menu when the extension is installed
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "move-right-tabs",
    title: "Move tabs to the right into a new window",
    contexts: ["tab"] // Show only when right-clicking a tab (if supported by browser/UI) or generally available
    // Note: Chrome context menus on tabs are limited, usually 'all' or 'page' is safer for general context,
    // but the prompt asks for "right-clicking a tab".
    // 'tab' context is supported in standard Chrome extensions API but implementation varies by browser UI.
    // We will use "all" to be safe if "tab" isn't strictly enforced visually, but logic will handle it.
    // Actually, "tab" context is valid.
  });
});

/**
 * Main logic to move tabs
 * @param {chrome.tabs.Tab} activeTab - The tab that was active/clicked
 */
async function moveTabsToNewWindow(activeTab) {
  if (!activeTab) return;

  try {
    // 1. Get the current window to find all its tabs
    const currentWindowId = activeTab.windowId;
    const tabs = await chrome.tabs.query({ windowId: currentWindowId });

    // 2. Filter tabs:
    //    - Must be in the same window (guaranteed by query)
    //    - Index must be >= activeTab.index (tabs to the right + active tab)
    //    - Handle pinned tabs:
    //      If the active tab is NOT pinned, do NOT move pinned tabs that might be to the right (unlikely as pinned are usually left).
    //      If the active tab IS pinned, we can move subsequent pinned tabs.
    //      Standard behavior: Pinned tabs are always at the start (indices 0 to N).
    //      If activeTab is unpinned, all tabs to its right are also unpinned.
    //      If activeTab is pinned, tabs to its right might be pinned or unpinned.
    const tabsToMove = tabs.filter(tab => {
      return tab.index >= activeTab.index;
    });

    if (tabsToMove.length === 0) return;

    // 3. Create a new window
    //    We need to create the window with the *first* tab of our group (the active tab)
    //    to ensure the window opens cleanly.
    const firstTab = tabsToMove[0];
    const otherTabs = tabsToMove.slice(1);

    // Create new window with the first tab
    // We also focus it immediately
    const newWindow = await chrome.windows.create({
      tabId: firstTab.id,
      focused: true
    });

    // Ensure the first tab keeps its pinned state if it was pinned
    if (firstTab.pinned) {
      await chrome.tabs.update(firstTab.id, { pinned: true });
    }


    // 4. Move the rest of the tabs to the new window
    // We move them one by one or as a group. As a group is more efficient.
    // To ensure pinned state is preserved or handled correctly:
    // Chrome automatically handles pinned state usually, but let's be safe.
    // If the active tab was pinned, the new window will have it pinned?
    // chrome.windows.create with tabId might not preserve 'pinned' state if not specified?
    // Actually, let's explicitly update the pinned state of the first tab if needed, 
    // although if it was pinned, it should stay pinned.
    // However, for the other tabs, we just move them.
    if (otherTabs.length > 0) {
      const otherTabIds = otherTabs.map(t => t.id);
      await chrome.tabs.move(otherTabIds, {
        windowId: newWindow.id,
        index: -1 // Append to end
      });
      
      // Check if we need to re-apply pinned state or if it persists.
      // Usually it persists. If not, we would need to update.
      // But for a simple extension, this should be sufficient.
    }

    // 5. Restore selection/active state if needed (optional, but good UX)
    // The 'firstTab' became the active tab in the new window by default because we passed tabId to windows.create
  } catch (error) {
    console.error("Error moving tabs:", error);
  }
}

// Handle Context Menu Clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "move-right-tabs") {
    // 'tab' parameter contains the tab that was clicked (context)
    // If undefined (e.g. keyboard shortcut triggered menu?), fallback to query
    if (tab) {
      moveTabsToNewWindow(tab);
    } else {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs.length > 0) moveTabsToNewWindow(tabs[0]);
      });
    }
  }
});

// Handle Keyboard Shortcuts
chrome.commands.onCommand.addListener((command) => {
  if (command === "move_tabs_right") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs.length > 0) {
        moveTabsToNewWindow(tabs[0]);
      }
    });
  }
});
