import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { LocationSuggestionsPanel } from './LocationSearchPanal'

const AddressAutocomplete = ({
  id,
  placeholder,
  value,
  onChange,
  className
}) => {
  const [suggestions, setSuggestions] = useState([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const skipNextSearch = useRef(false)
  const inputIsFocused = useRef(false)

  useEffect(() => {
    if (skipNextSearch.current) {
      skipNextSearch.current = false
      return undefined
    }

    const input = value.trim()
    if (input.length < 3 || !inputIsFocused.current) {
      return undefined
    }

    const controller = new AbortController()
    const timeoutId = window.setTimeout(async () => {
      setIsLoading(true)
      setError('')

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_BASE_URL}/maps/autocomplete`,
          {
            params: { input },
            signal: controller.signal
          }
        )
        if (!controller.signal.aborted) {
          setSuggestions(response.data.suggestions)
          setActiveIndex(-1)
          setIsOpen(response.data.suggestions.length > 0)
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setSuggestions([])
          setIsOpen(false)
          setError(
            requestError.response?.data?.message ||
              'Address suggestions are unavailable right now.'
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }, 300)

    return () => {
      window.clearTimeout(timeoutId)
      controller.abort()
    }
  }, [value])

  const selectSuggestion = (suggestion) => {
    if (suggestion.description !== value) {
      skipNextSearch.current = true
      onChange(suggestion.description)
    }
    setSuggestions([])
    setActiveIndex(-1)
    setIsOpen(false)
    setError('')
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      setIsOpen(false)
      return
    }

    if (!suggestions.length) return

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((index) => (index + 1) % suggestions.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) =>
        index <= 0 ? suggestions.length - 1 : index - 1
      )
    } else if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault()
      selectSuggestion(suggestions[activeIndex])
    }
  }

  const handleChange = (event) => {
    const nextValue = event.target.value
    onChange(nextValue)
    setError('')
    setActiveIndex(-1)

    if (nextValue.trim().length < 3) {
      setSuggestions([])
      setIsOpen(false)
      setIsLoading(false)
    } else {
      setIsOpen(true)
    }
  }

  return (
    <div
      className="relative min-w-0 flex-1"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          inputIsFocused.current = false
          setIsOpen(false)
        }
      }}
    >
      <input
        id={id}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={isOpen && (isLoading || suggestions.length > 0)}
        aria-controls={`${id}-suggestions`}
        aria-activedescendant={
          activeIndex >= 0 ? `${id}-suggestion-${activeIndex}` : undefined
        }
        autoComplete="off"
        placeholder={placeholder}
        value={value}
        onChange={handleChange}
        onFocus={() => {
          inputIsFocused.current = true
          if (suggestions.length > 0) setIsOpen(true)
        }}
        onKeyDown={handleKeyDown}
        required
        className={className}
      />

      {isOpen && (isLoading || suggestions.length > 0) && (
        <LocationSuggestionsPanel
          id={`${id}-suggestions`}
          suggestions={suggestions}
          activeIndex={activeIndex}
          isLoading={isLoading}
          onSelectSuggestion={selectSuggestion}
        />
      )}

      {error && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

export default AddressAutocomplete
