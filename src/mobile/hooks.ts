import { useEffect, useRef, useState } from 'react'

// Loads the next page when the sentinel scrolls near the bottom of the screen's scroll area.
// `version` re-subscribes after each page so a still-visible sentinel keeps loading.
export function useAutoLoad(enabled: boolean, onLoad: () => void, version: number) {
  const [node, setNode] = useState<HTMLElement | null>(null)
  const onLoadRef = useRef(onLoad)

  useEffect(() => {
    onLoadRef.current = onLoad
  })

  useEffect(() => {
    if (!enabled || !node || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) onLoadRef.current()
      },
      { root: node.closest('.fsm-scroll'), rootMargin: '0px 0px 240px 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [enabled, node, version])

  return setNode
}
