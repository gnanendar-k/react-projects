import { useEffect, useRef, useState } from 'react'

interface ComposerProps {
  disabled: boolean
  onSend: (text: string) => void
}

function Composer({ disabled, onSend }: ComposerProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const element = textareaRef.current
    if (!element) return
    element.style.height = 'auto'
    element.style.height = `${Math.min(element.scrollHeight, 140)}px`
  }, [value])

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      handleSend()
    }
  }

  const handleSend = () => {
    const text = value.trim()
    if (text === '' || disabled) return
    onSend(text)
    setValue('')
  }

  return (
    <footer className="chat-window__composer">
      <textarea
        ref={textareaRef}
        className="chat-window__input"
        rows={1}
        value={value}
        placeholder={disabled ? 'Start a conversation first' : 'Type a message…'}
        disabled={disabled}
        onKeyDown={handleKeyDown}
        onChange={(event) => setValue(event.target.value)}
      />
      <button
        type="button"
        className="chat-window__send"
        disabled={disabled || value.trim() === ''}
        onClick={handleSend}
      >
        Send
      </button>
    </footer>
  )
}

export default Composer
