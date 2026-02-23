# RightTabs

**RightTabs** is a lightweight Chromium extension (Chrome, Edge, Brave) that helps you organize your browser workspace. With a single click or shortcut, it moves the current tab and all tabs to its right into a brand new window.

## Features

- **Context Menu Integration**: Right-click any tab and select "Move tabs to the right into a new window".
- **Keyboard Shortcut**: Use `Alt+Shift+Right` to trigger the action instantly.
- **Smart Handling**:
  - Preserves tab order.
  - Respects pinned tabs (keeps them pinned in the new window if the active tab is pinned).
  - Focuses the new window immediately.

## Installation

Since this is a developer version or not yet published to the Web Store, you can install it manually:

1.  Download or clone this repository.
2.  Open your browser and navigate to the extensions management page:
    - **Chrome**: `chrome://extensions`
    - **Edge**: `edge://extensions`
3.  Enable **Developer mode** (usually a toggle in the top-right or bottom-left corner).
4.  Click **Load unpacked**.
5.  Select the folder containing this extension's files (where `manifest.json` is located).

## Usage

### Method 1: Context Menu
1.  **Right-click** on the tab you want to be the *start* of the new window.
2.  Select **"Move tabs to the right into a new window"**.

### Method 2: Keyboard Shortcut
1.  Click to activate the tab you want to split from.
2.  Press **`Alt` + `Shift` + `Right Arrow`**.

## Permissions

This extension uses the minimum permissions required for its functionality:
- `tabs`: To query tab information and move them.
- `windows`: To create the new window.
- `contextMenus`: To add the right-click menu item.

## License

MIT
