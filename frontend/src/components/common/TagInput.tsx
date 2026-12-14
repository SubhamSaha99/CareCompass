import { useState, type KeyboardEvent } from 'react'
import { Plus, X } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface TagInputProps {
  id?: string
  values: string[]
  onChange: (nextValues: string[]) => void
  placeholder?: string
  suggestions?: string[]
  maxItems?: number
  className?: string
}

export function TagInput({
  id,
  values,
  onChange,
  placeholder = 'Type and press Enter',
  suggestions = [],
  maxItems = 20,
  className,
}: TagInputProps) {
  const [draft, setDraft] = useState('')

  const addValue = (rawValue: string) => {
    const trimmed = rawValue.trim()
    if (!trimmed) return
    if (values.length >= maxItems) return
    const alreadyExists = values.some(
      (item) => item.toLowerCase() === trimmed.toLowerCase(),
    )
    if (alreadyExists) {
      setDraft('')
      return
    }
    onChange([...values, trimmed])
    setDraft('')
  }

  const removeValue = (target: string) => {
    onChange(values.filter((item) => item !== target))
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      addValue(draft)
    } else if (event.key === 'Backspace' && !draft && values.length > 0) {
      onChange(values.slice(0, -1))
    }
  }

  const availableSuggestions = suggestions.filter(
    (suggestion) =>
      !values.some(
        (existing) => existing.toLowerCase() === suggestion.toLowerCase(),
      ),
  )

  return (
    <div className={cn('space-y-2.5', className)}>
      <div className="flex gap-2">
        <Input
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={values.length >= maxItems}
        />
        <Button
          type="button"
          variant="outline"
          size="default"
          onClick={() => addValue(draft)}
          disabled={!draft.trim() || values.length >= maxItems}
        >
          <Plus className="size-4" />
          Add
        </Button>
      </div>

      {values.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {values.map((item) => (
            <Badge
              key={item}
              variant="secondary"
              className="gap-1.5 py-1 pl-2.5 pr-1.5 text-xs font-medium"
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => removeValue(item)}
                className="rounded-full p-0.5 text-secondary-foreground/70 hover:bg-primary/15 hover:text-foreground cursor-pointer"
                aria-label={`Remove ${item}`}
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {availableSuggestions.length > 0 && values.length < maxItems && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted-foreground mr-1">Quick add:</span>
          {availableSuggestions.slice(0, 6).map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => addValue(suggestion)}
              className="rounded-full border border-dashed border-border bg-muted/40 px-2.5 py-0.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:bg-secondary/60 hover:text-foreground cursor-pointer"
            >
              + {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
