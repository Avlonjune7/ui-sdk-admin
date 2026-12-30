import { type DialogFinalFocus } from '@ui-sdk/react/dialog'

export function resolveFinalFocus(
  finalFocus: DialogFinalFocus | undefined,
  onCloseAutoFocus?: (event: Event) => void
): DialogFinalFocus | undefined {
  if (finalFocus !== undefined) return finalFocus
  if (!onCloseAutoFocus) return undefined

  return () => {
    const event = new Event('closeautofocus', { cancelable: true })
    onCloseAutoFocus(event)
    if (event.defaultPrevented) {
      return document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    }
    return undefined
  }
}
