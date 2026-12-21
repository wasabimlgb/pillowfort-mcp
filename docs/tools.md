# Tool reference

All names below have the pillowfort_ prefix. Tool schemas contain required arguments and accepted values. Indices are zero-based. Read after each mutation. For a long read, use the returned next offset.

| Tool names | Usage |
| --- | --- |
| tabs, switch_tab, open | Select by index and URL. Open defaults to the homepage. |
| read, wait | Select main, studio or game. Wait for text to appear or disappear. |
| get_project, list_projects, gallery | Inspect the current page. Use all=true on the home page for the full project view. Only loaded titles are returned. Recheck after asynchronous filtering. |
| open_project, project | Select a unique title. Use project for the menu and cover options. |
| rename_project, duplicate_project, delete_project | Supply title and confirm. Rename needs newTitle. A copy may still need a dialog response. |
| showcase, remix_game | Play or remix a showcase card by index. |
| create_game, edit_game | Supply prompt. Draft by default. To send, explicitly approve and supply submit=true and confirm=true. |
| configure_game, control | Set Guide me, Engine or Mobile support. Control also handles audio, camera, full screen, chat, annotation, attachments and settings. |
| get_chat_history | Inspect loaded chat messages or a Studio snapshot if no log region exists. |
| get_generation_status, wait_for_generation | UI-based estimates. Unknown and timedOut are inconclusive. Polling lasts up to 45 seconds per call. |
| play_game, pause_game, restart_game | Activate a unique playback control. Resume takes precedence. |
| list_versions, restore_version | Inspect history, then specify an exact version label and confirm. |
| publish_game | Inspect the publish dialog first. Submit only after reviewing the title, audience and confirmation. |
| upload_asset, upload | Set a file input using filename, base64 data and confirm. Maximum 14 million base64 characters. No arbitrary local path reads. |
| export_game | Open export options first. Supply role, name and confirm for the actual download trigger. Only browser download events are supported. |
| click, hover, fill | Use visible role and exact name, optional frame and index. Text menus use role=text. |
| take_screenshot, screenshot | JPEG image of the web viewport in CSS pixels. |
| mouse_input, pointer, drag | Supply x, y and a path of points for dragging. Mouse tools also support wheel and click actions. |
| keyboard_input, key | Focus the intended game or editor before sending a supported key. |

Read-only mode exposes tabs, switch_tab, open, read, wait, screenshot, take_screenshot, get_project, list_projects, get_generation_status and wait_for_generation. Search, sorting and opening the full gallery are disabled there.
