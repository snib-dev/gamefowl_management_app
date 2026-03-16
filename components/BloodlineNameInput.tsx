import React, { useEffect, useRef, useState } from 'react'
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { Colors, KNOWN_BLOODLINES } from '../src/constants'
import { getDistinctBloodlineNames } from '../src/db/bloodlinesRepo'

interface Props {
  value: string
  onChange: (name: string) => void
  placeholder?: string
}

export default function BloodlineNameInput({ value, onChange, placeholder = 'Bloodline name' }: Props) {
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [allNames, setAllNames] = useState<string[]>([])
  const [isFocused, setIsFocused] = useState(false)
  const inputRef = useRef<TextInput>(null)

  // Load all known + previously used bloodline names once
  useEffect(() => {
    loadNames()
  }, [])

  async function loadNames() {
    try {
      const used = await getDistinctBloodlineNames()
      // Merge used names + known list, deduplicated (case-insensitive), sort alphabetically
      const combined = [...new Set(
        [...used, ...KNOWN_BLOODLINES].map((n) => n.trim())
      )].sort((a, b) => a.localeCompare(b))
      setAllNames(combined)
    } catch {
      setAllNames([...KNOWN_BLOODLINES].sort())
    }
  }

  function handleChangeText(text: string) {
    onChange(text)
    if (text.trim().length === 0) {
      setSuggestions([])
      return
    }
    const q = text.trim().toLowerCase()
    const filtered = allNames.filter((n) => n.toLowerCase().includes(q))
    setSuggestions(filtered.slice(0, 8)) // max 8 suggestions
  }

  function handleSelect(name: string) {
    onChange(name)
    setSuggestions([])
    inputRef.current?.blur()
  }

  function handleFocus() {
    setIsFocused(true)
    // On focus with no text, show top suggestions
    if (!value.trim()) {
      setSuggestions(allNames.slice(0, 8))
    }
  }

  function handleBlur() {
    setIsFocused(false)
    // Small delay so tap on suggestion registers before blur hides it
    setTimeout(() => setSuggestions([]), 150)
  }

  const showDropdown = isFocused && suggestions.length > 0

  return (
    <View style={styles.wrapper}>
      <TextInput
        ref={inputRef}
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={Colors.subText}
        value={value}
        onChangeText={handleChangeText}
        onFocus={handleFocus}
        onBlur={handleBlur}
        autoCapitalize="words"
        autoCorrect={false}
      />
      {showDropdown && (
        <View style={styles.dropdown}>
          {suggestions.map((item, index) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.suggestion,
                index === suggestions.length - 1 && styles.suggestionLast,
              ]}
              onPress={() => handleSelect(item)}
              activeOpacity={0.7}
            >
              <Text style={styles.suggestionText}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    zIndex: 999,
  },
  input: {
    fontSize: 14,
    color: Colors.text,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingVertical: 4,
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: -8,
    right: -8,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 6,
    zIndex: 9999,
  },
  suggestion: {
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  suggestionLast: {
    borderBottomWidth: 0,
  },
  suggestionText: {
    fontSize: 14,
    color: Colors.text,
  },
})
