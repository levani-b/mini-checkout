export function openDialog(dialog: HTMLDialogElement | null) {
  if (!dialog || dialog.open) {
    return;
  }

  if (!document.querySelector("dialog[open]")) {
    const page = document.documentElement;
    const scrollbarWidth = window.innerWidth - page.offsetWidth;
    page.style.setProperty("--scrollbar-width", `${scrollbarWidth}px`);
  }

  dialog.showModal();
}
