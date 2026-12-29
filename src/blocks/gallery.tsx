'use client'

import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Download, Heart } from 'lucide-react'
import { useContentTransition } from '../components/foundations/use-content-transition.js'
import { Button } from '../components/ui/button.js'
import { Dialog, DialogContent, DialogTitle } from '../components/ui/dialog.js'
import { Empty } from '../components/ui/empty.js'
import { SearchInput } from '../components/ui/search-input.js'
import { TopNav } from '../layouts/navigation.js'

export type GalleryPhoto = { src: string; title: string; category: string; alt: string }
export type PhotoGalleryProps = {
  brand: ReactNode
  photos: readonly GalleryPhoto[]
  defaultFavorites?: readonly string[]
  onFavoritesChange?: (sources: string[]) => void
}

const featured = '精选'
const saved = '我的收藏'

export function PhotoGallery({ brand, photos, defaultFavorites, onFavoritesChange }: PhotoGalleryProps) {
  const [filter, setFilter] = useState(featured)
  const gridRef = useContentTransition(filter)
  const [query, setQuery] = useState('')
  const [favorites, setFavorites] = useState(() => new Set(defaultFavorites))
  const [selection, setSelection] = useState<{
    photos: readonly GalleryPhoto[]
    index: number
    opener: HTMLButtonElement
  }>()
  const search = useRef<HTMLInputElement>(null)
  const categories = useMemo(() => {
    const labels = new Set([featured])
    for (const photo of photos) labels.add(photo.category)
    labels.add(saved)
    return [...labels]
  }, [photos])
  const savedOnly = filter === saved ? favorites : null
  const term = query.trim().toLowerCase()
  const title = term ? '搜索结果' : filter === featured ? '本周精选' : filter
  const heading = useContentTransition<HTMLHeadingElement>(title)
  const collection = useMemo(() => {
    if (filter === featured) return photos
    return photos.filter(p => savedOnly ? savedOnly.has(p.src) : p.category === filter)
  }, [filter, photos, savedOnly])
  const searching = !!term
  const keys = useMemo(() => searching
    ? collection.map(p => (p.title + p.category + p.alt).toLowerCase())
    : null, [collection, searching])
  const results = useMemo(() => keys
    ? collection.filter((_, index) => keys[index].includes(term))
    : collection, [collection, keys, term])
  const current = selection?.photos[selection.index]

  const favorite = useCallback((photo: GalleryPhoto) => {
    const active = favorites.has(photo.src)
    return (
      <Button variant="secondary" size="icon" className="zx-photo-heart"
        aria-label={(active ? '取消收藏' : '收藏') + photo.title} aria-pressed={active}
        onClick={() => {
          const next = new Set(favorites)
          if (active) next.delete(photo.src)
          else next.add(photo.src)
          setFavorites(next)
          onFavoritesChange?.([...next])
        }}>
        <Heart size={18} fill={active ? 'currentColor' : 'none'} aria-hidden />
      </Button>
    )
  }, [favorites, onFavoritesChange])

  // Moving between photos in the lightbox leaves the entire grid untouched.
  const grid = useMemo(() => (
    <div ref={gridRef} className="zx-photo-grid" data-mosaic={results.length >= 4}>
      {results.map((photo, index) => (
        <div className="zx-photo-cell" key={photo.src}>
          <button type="button" className="zx-photo-open" aria-label={'查看' + photo.title} onClick={event => {
            setSelection({ photos: results, index, opener: event.currentTarget })
          }}>
            <img src={photo.src} alt={photo.alt} loading={index < 4 ? 'eager' : 'lazy'} />
            <span>{photo.title}</span>
          </button>
          {favorite(photo)}
        </div>
      ))}
    </div>
  ), [results, favorite, gridRef])

  function move(step: number) {
    setSelection(value => {
      if (!value) return
      const count = value.photos.length
      return { ...value, index: (value.index + step + count) % count }
    })
  }

  return (
    <div className="zx-gallery">
      <TopNav brand={brand}
        items={categories.map(label => ({
          label, active: filter === label,
          onClick: () => { setFilter(label); setQuery('') },
        }))}
        actions={
          <div className="zx-photo-search">
            <SearchInput ref={search} placeholder="搜索图片" aria-label="搜索图片" value={query}
              onChange={event => setQuery(event.target.value)} />
          </div>
        } />
      <main className="zx-page-container">
        <h1 ref={heading} className="zx-layout-title">{title}</h1>
        {grid}
        {!results.length && (
          <Empty role="status" title={term ? '没有匹配的图片' : '还没有收藏的图片'}>
            {term && <Button variant="link" onClick={() => { setQuery(''); search.current?.focus() }}>清除搜索</Button>}
          </Empty>
        )}
      </main>
      {selection && current && (
        <Dialog defaultOpen>
          <DialogContent className="zx-lightbox" aria-describedby={undefined}
            onCloseAutoFocus={event => {
              event.preventDefault()
              // Radix calls this after the exit. Keep the photo and title until then.
              setSelection(undefined)
              const target = selection.opener.isConnected ? selection.opener : search.current
              target?.focus({ preventScroll: true })
            }}
            onKeyDown={event => {
              if (event.currentTarget.dataset.state !== 'open') return
              if (event.key === 'ArrowRight') move(1)
              if (event.key === 'ArrowLeft') move(-1)
            }}>
            <DialogTitle aria-live="polite">{current.title}</DialogTitle>
            <img key={current.src} src={current.src} alt={current.alt} />
            <div>
              {selection.photos.length > 1 && <>
                <Button size="icon" aria-label="上一张" variant="secondary" onClick={() => move(-1)}><ArrowLeft /></Button>
                <Button size="icon" aria-label="下一张" variant="secondary" onClick={() => move(1)}><ArrowRight /></Button>
              </>}
              {favorite(current)}
              <Button asChild variant="secondary"><a download href={current.src}><Download />下载</a></Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
