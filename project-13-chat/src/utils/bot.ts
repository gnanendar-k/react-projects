interface Rule {
  pattern: RegExp
  replies: string[]
}

const RULES: Rule[] = [
  {
    pattern: /\b(how are you|how's it going|how is it going)\b/,
    replies: [
      'Running great, thanks for asking! How about you?',
      'All systems normal on my end. What can I do for you?',
    ],
  },
  {
    pattern: /\b(who are you|what are you)\b/,
    replies: [
      'I am a practice assistant built to teach async message handling. Ask me anything!',
      'A friendly simulated chat bot — no network, no server, just rules and timers.',
    ],
  },
  {
    pattern: /\b(your name|what is your name)\b/,
    replies: [
      'You can call me Chatty. Nice to meet you!',
      'I go by Chatty around here.',
    ],
  },
  {
    pattern: /\b(help|what can you do)\b/,
    replies: [
      'Try asking about the time, the weather, a joke, or just say hi. I respond to keywords!',
      'I can tell you the time, crack a joke, or chat. Try “tell me a joke”.',
    ],
  },
  {
    pattern: /\b(weather|rain|sunny|temperature)\b/,
    replies: [
      'I am offline right now, so I cannot check the weather — but the forecast looks good if you ask me.',
      'I wish I could check the weather! Try one of the real weather apps we built earlier.',
    ],
  },
  {
    pattern: /\b(joke|funny|make me laugh)\b/,
    replies: [
      'Why do programmers prefer dark mode? Because light attracts bugs.',
      'There are only 10 kinds of people: those who understand binary and those who don’t.',
      'I told my computer I needed a break. It said it would reboot my energy levels.',
    ],
  },
  {
    pattern: /\b(thanks|thank you|thx)\b/,
    replies: [
      'Anytime!',
      'You are welcome.',
      'Happy to help!',
    ],
  },
  {
    pattern: /\b(bye|goodbye|see you|later)\b/,
    replies: [
      'Goodbye! Come back anytime.',
      'See you later!',
    ],
  },
  {
    pattern: /\b(i love you|love)\b/,
    replies: [
      'That is very kind! I am just a collection of rules, but I appreciate it.',
    ],
  },
  {
    pattern: /\b(hi|hello|hey|yo|good (morning|afternoon|evening))\b/,
    replies: [
      'Hello! What is on your mind today?',
      'Hey there! How can I help?',
    ],
  },
]

const FALLBACKS: string[] = [
  'Interesting! Tell me more about that.',
  'I am not sure I follow — could you rephrase?',
  'That sounds important. What would you like to do about it?',
  'I have no strong opinion on that, but I am listening.',
  'Good point. Let me think about that for a moment.',
]

function pick(options: string[]): string {
  return options[Math.floor(Math.random() * options.length)]
}

export function botReply(userText: string): string {
  const text = userText.toLowerCase().trim()

  if (/\b(time|clock)\b/.test(text)) {
    return `It is ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} right now.`
  }

  if (/\b(date)\b/.test(text)) {
    return `Today is ${new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}.`
  }

  for (const rule of RULES) {
    if (rule.pattern.test(text)) return pick(rule.replies)
  }

  return pick(FALLBACKS)
}
