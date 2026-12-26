import { useState, useRef } from 'react'

function HeroSlider({ updates }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const touchStartRef = useRef(null)

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % updates.length)
  }

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + updates.length) % updates.length)
  }

  const handleTouchStart = (e) => {
    const touch = e.touches[0]
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current) return
    const touch = e.changedTouches[0]
    const dx = touch.clientX - touchStartRef.current.x
    const dy = touch.clientY - touchStartRef.current.y
    touchStartRef.current = null

    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) nextSlide()
      else prevSlide()
    }
  }

  if (!updates || updates.length === 0) return null

  return (
    <div
      className="hero-slider"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="slider-container">
        {updates.map((update, index) => (
          <div
            key={update.id}
            className={`slide ${index === currentIndex ? 'active' : ''}`}
            style={{
              opacity: index === currentIndex ? 1 : 0,
              transform: `translateX(${(index - currentIndex) * 100}%)`
            }}
          >
            <div className="slide-image">
              <img
                src={update.image}
                alt={update.title}
                onError={(e) => {
                  console.error('Image failed to load:', update.image)
                  e.target.style.display = 'none'
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button className="slider-arrow prev" onClick={prevSlide} aria-label="Previous slide">
        ‹
      </button>
      <button className="slider-arrow next" onClick={nextSlide} aria-label="Next slide">
        ›
      </button>
    </div>
  )
}

export default HeroSlider
